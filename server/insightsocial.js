import { createHmac, timingSafeEqual } from "node:crypto";

const API_BASE = "https://api.insightsocial.app/v1";
const API_KEY = process.env.INSIGHTSOCIAL_API_KEY;
const MAX_POSTS_PER_ACCOUNT = 10;
const QUOTE_TTL_MS = 10 * 60 * 1000;
const MAX_CONSUMED_QUOTES = 10000;
const consumedQuotes = new Map();
const accountDefinitions = {
  TikTok: {
    id: "tiktok",
    platform: "TikTok",
    hostname: "tiktok.com",
    profilePath: "/tiktok/profile",
    postsPath: "/tiktok/profile/videos",
    bareHandle: true,
  },
  YouTube: {
    id: "youtube",
    platform: "YouTube",
    hostname: "youtube.com",
    profilePath: "/youtube/channel",
    postsPath: "/youtube/channel/videos",
    bareHandle: true,
  },
  LinkedIn: {
    id: "linkedin",
    platform: "LinkedIn Company",
    hostname: "linkedin.com",
    profilePath: "/linkedin/company",
    postsPath: "/linkedin/company/posts",
    bareHandle: false,
  },
  "X/Twitter": {
    id: "twitter",
    platform: "X/Twitter",
    hostname: "x.com",
    alternateHostnames: ["twitter.com"],
    profilePath: "/twitter/profile",
    postsPath: "/twitter/user/tweets",
    bareHandle: true,
  },
};

function providerError(status, payload) {
  const type = payload?.error?.type;
  if (status === 401 || type === "MISSING_API_KEY" || type === "INVALID_API_KEY") {
    return Object.assign(new Error("Insight Social menolak API key. Periksa INSIGHTSOCIAL_API_KEY di file .env."), { status: 502 });
  }
  if (status === 402 || type === "INSUFFICIENT_CREDITS") {
    return Object.assign(new Error("Kredit Insight Social tidak cukup untuk mengambil data akun ini."), { status: 402 });
  }
  if (status === 429 || type === "RATE_LIMITED") {
    return Object.assign(new Error("Batas permintaan Insight Social tercapai. Tunggu sebentar lalu coba lagi."), { status: 429 });
  }
  if (status === 400 || type === "UNSUPPORTED_PARAMETER" || type === "UNKNOWN_PLATFORM" || type === "UNKNOWN_ENDPOINT") {
    return Object.assign(new Error("Insight Social tidak dapat memproses akun atau platform tersebut. Periksa URL dan username."), { status: 400 });
  }
  return Object.assign(new Error("Insight Social gagal mengambil data. Coba lagi nanti."), { status: 502 });
}

function ensureApiKey() {
  if (!API_KEY) {
    throw Object.assign(new Error("API key Insight Social belum dikonfigurasi. Tambahkan INSIGHTSOCIAL_API_KEY ke file .env lalu mulai ulang backend."), { status: 503 });
  }
}

function isAllowedHostname(hostname, definition) {
  const allowed = [definition.hostname, ...(definition.alternateHostnames || [])];
  return allowed.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
}

function parseAccountInput(platformName, rawValue) {
  const definition = accountDefinitions[platformName];
  if (!definition || typeof rawValue !== "string" || !rawValue.trim()) return null;

  const value = rawValue.trim();
  const mayBeUrl = /^(https?:\/\/|www\.)/i.test(value);
  if (mayBeUrl) {
    let url;
    try {
      url = new URL(value.startsWith("www.") ? `https://${value}` : value);
    } catch {
      throw Object.assign(new Error(`URL ${platformName} tidak valid.`), { status: 400 });
    }

    if (url.protocol !== "https:" || !isAllowedHostname(url.hostname.toLowerCase(), definition)) {
      throw Object.assign(new Error(`Gunakan URL publik resmi untuk ${platformName}.`), { status: 400 });
    }

    const segments = url.pathname.split("/").filter(Boolean);
    if (definition.id === "linkedin") {
      if (segments.length < 2 || segments[0].toLowerCase() !== "company") {
        throw Object.assign(new Error("LinkedIn harus berupa URL halaman perusahaan, misalnya https://www.linkedin.com/company/nama-brand/."), { status: 400 });
      }
      return {
        ...definition,
        handle: segments[1],
        params: { url: url.toString() },
        postsParams: { handle: segments[1] },
      };
    }

    if (definition.id === "youtube") {
      if (!segments.length || !/^(@|channel$|c$|user$)/i.test(segments[0])) {
        throw Object.assign(new Error("Masukkan URL channel YouTube atau handle channel, bukan URL video."), { status: 400 });
      }
      const videoLookup = segments[0].toLowerCase() === "channel"
        ? { channelId: segments[1] }
        : { handle: (segments[0].startsWith("@") ? segments[0].slice(1) : segments[1]) || "" };
      if (Object.values(videoLookup).some((item) => !item)) {
        throw Object.assign(new Error("URL channel YouTube tidak lengkap."), { status: 400 });
      }
      return {
        ...definition,
        handle: segments.join("/"),
        params: { url: url.toString() },
        postsParams: videoLookup,
      };
    }

    const handleSegment = segments[0] || "";
    const handle = definition.id === "tiktok" ? handleSegment.replace(/^@/, "") : handleSegment;
    if (!/^[\w.-]{1,100}$/.test(handle)) {
      throw Object.assign(new Error(`URL ${platformName} harus mengarah langsung ke profil.`), { status: 400 });
    }
    return { ...definition, handle, params: { handle }, postsParams: { handle } };
  }

  if (!definition.bareHandle) {
    throw Object.assign(new Error("LinkedIn perlu URL halaman Company Page, bukan nama atau profil personal."), { status: 400 });
  }

  const handle = value.replace(/^@/, "");
  if (!/^[\w.-]{1,100}$/.test(handle)) {
    throw Object.assign(new Error(`Username ${platformName} tidak valid.`), { status: 400 });
  }
  return { ...definition, handle, params: { handle }, postsParams: { handle } };
}

export function getSocialAccounts(channels) {
  return Object.keys(accountDefinitions)
    .map((platformName) => parseAccountInput(platformName, channels?.[platformName]))
    .filter(Boolean);
}

async function requestInsightSocial(path, params) {
  ensureApiKey();
  const url = new URL(`${API_BASE}${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));

  let response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { "x-api-key": API_KEY },
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      throw Object.assign(new Error("Insight Social terlalu lama merespons. Coba lagi nanti."), { status: 504 });
    }
    throw Object.assign(new Error("Tidak dapat terhubung ke Insight Social. Periksa koneksi backend."), { status: 502 });
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw Object.assign(new Error("Insight Social mengembalikan respons yang tidak dapat dibaca."), { status: 502 });
  }

  if (!response.ok || payload?.success !== true) {
    throw providerError(response.status, payload);
  }
  return payload;
}

function accountRequests(account) {
  if (account.id === "linkedin") {
    return [
      { path: account.profilePath, params: account.params, label: "Profil" },
      { path: account.postsPath, params: null, label: "Posting" },
    ];
  }
  if (account.id === "youtube") {
    return [
      { path: account.profilePath, params: account.params, label: "Profil" },
      { path: account.postsPath, params: { ...account.postsParams, max_pages: 1, includeExtras: "true" }, label: "Posting" },
    ];
  }
  if (account.id === "tiktok") {
    return [
      { path: account.profilePath, params: account.params, label: "Profil" },
      { path: account.postsPath, params: { ...account.postsParams, max_pages: 1 }, label: "Posting" },
    ];
  }
  return [
    { path: account.profilePath, params: account.params, label: "Profil" },
    { path: account.postsPath, params: { ...account.postsParams, max_pages: 1 }, label: "Posting" },
  ];
}

function readEstimate(envelope) {
  const estimate = envelope?.data?.dry_run;
  const min = Number(estimate?.credits_min);
  const max = Number(estimate?.credits_max);
  if (
    !estimate
    || estimate.credits_min === null
    || estimate.credits_max === null
    || estimate.credits_min === ""
    || estimate.credits_max === ""
    || !Number.isFinite(min)
    || !Number.isFinite(max)
    || min < 0
    || max < min
  ) {
    throw Object.assign(new Error("Insight Social tidak mengembalikan estimasi kredit yang valid."), { status: 502 });
  }
  return { min, max };
}

function quoteSigningKey() {
  ensureApiKey();
  return createHmac("sha256", API_KEY).update("campaign-builder-social-quote-v1").digest();
}

function createQuoteToken(accounts) {
  const payload = Buffer.from(JSON.stringify({ accounts, expiresAt: Date.now() + QUOTE_TTL_MS })).toString("base64url");
  const signature = createHmac("sha256", quoteSigningKey()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function consumeQuoteToken(token, channels) {
  if (typeof token !== "string" || token.length > 12000) {
    throw Object.assign(new Error("Konfirmasi estimasi tidak valid. Hitung estimasi lagi."), { status: 400 });
  }

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) {
    throw Object.assign(new Error("Konfirmasi estimasi tidak valid. Hitung estimasi lagi."), { status: 400 });
  }

  const expected = createHmac("sha256", quoteSigningKey()).update(payload).digest();
  let received;
  try {
    received = Buffer.from(signature, "base64url");
  } catch {
    throw Object.assign(new Error("Konfirmasi estimasi tidak valid. Hitung estimasi lagi."), { status: 400 });
  }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    throw Object.assign(new Error("Konfirmasi estimasi tidak valid. Hitung estimasi lagi."), { status: 400 });
  }

  let decoded;
  try {
    decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    throw Object.assign(new Error("Konfirmasi estimasi tidak valid. Hitung estimasi lagi."), { status: 400 });
  }
  if (!Array.isArray(decoded.accounts) || !Number.isFinite(decoded.expiresAt) || decoded.expiresAt < Date.now()) {
    throw Object.assign(new Error("Estimasi sudah kedaluwarsa. Hitung estimasi lagi sebelum mengambil data."), { status: 400 });
  }

  for (const [usedSignature, expiresAt] of consumedQuotes) {
    if (expiresAt < Date.now()) consumedQuotes.delete(usedSignature);
  }

  const currentAccounts = getSocialAccounts(channels);
  const accountSignature = (account) => JSON.stringify({ id: account.id, handle: account.handle, params: account.params });
  if (JSON.stringify(decoded.accounts.map(accountSignature)) !== JSON.stringify(currentAccounts.map(accountSignature))) {
    throw Object.assign(new Error("Akun media sosial berubah setelah estimasi. Hitung estimasi baru sebelum melanjutkan."), { status: 400 });
  }
  if (consumedQuotes.has(signature)) {
    throw Object.assign(new Error("Konfirmasi ini sudah digunakan. Hitung estimasi baru untuk melanjutkan."), { status: 409 });
  }
  if (consumedQuotes.size >= MAX_CONSUMED_QUOTES) {
    throw Object.assign(new Error("Sistem sedang sibuk memproses konfirmasi. Coba lagi beberapa saat."), { status: 503 });
  }

  consumedQuotes.set(signature, decoded.expiresAt);
  return decoded.accounts;
}

export async function estimateSocialResearch(channels) {
  const accounts = getSocialAccounts(channels);
  if (accounts.length === 0) {
    return {
      accounts: [],
      quoteToken: "",
      quote: { items: [], totalMin: 0, totalMax: 0, maxPostsPerAccount: MAX_POSTS_PER_ACCOUNT },
    };
  }

  ensureApiKey();
  const items = [];
  for (const account of accounts) {
    for (const request of accountRequests(account)) {
      if (account.id === "linkedin" && request.label === "Posting") {
        items.push({ platform: account.platform, handle: account.handle, type: request.label, creditsMin: 50, creditsMax: 50 });
        continue;
      }
      const params = { ...request.params, dry_run: 1 };
      const envelope = await requestInsightSocial(request.path, params);
      const estimate = readEstimate(envelope);
      items.push({
        platform: account.platform,
        handle: account.handle,
        type: request.label,
        creditsMin: estimate.min,
        creditsMax: estimate.max,
      });
    }
  }

  const quote = {
    items,
    totalMin: items.reduce((sum, item) => sum + item.creditsMin, 0),
    totalMax: items.reduce((sum, item) => sum + item.creditsMax, 0),
    maxPostsPerAccount: MAX_POSTS_PER_ACCOUNT,
  };
  return { accounts, quoteToken: createQuoteToken(accounts), quote };
}

function normalizePublicUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString().slice(0, 500) : null;
  } catch {
    return null;
  }
}

function normalizeAuthor(author = {}) {
  return {
    displayName: typeof author.display_name === "string" ? author.display_name.slice(0, 160) : null,
    username: typeof author.username === "string" ? author.username.slice(0, 120) : null,
    bio: typeof author.bio === "string" ? author.bio.slice(0, 800) : null,
    followers: Number.isFinite(author.followers) ? author.followers : null,
    following: Number.isFinite(author.following) ? author.following : null,
    postsCount: Number.isFinite(author.posts_count) ? author.posts_count : null,
    likesCount: Number.isFinite(author.likes_count) ? author.likes_count : null,
    verified: typeof author.verified === "boolean" ? author.verified : null,
    url: normalizePublicUrl(author.url),
  };
}

function normalizePosts(envelope) {
  const items = Array.isArray(envelope?.data?.items) ? envelope.data.items : [];
  return items.slice(0, MAX_POSTS_PER_ACCOUNT).flatMap((item) => {
    const post = item?.post;
    if (!post || typeof post !== "object") return [];
    const content = post.content && typeof post.content === "object" ? post.content : {};
    const engagement = post.engagement && typeof post.engagement === "object" ? post.engagement : {};
    const text = typeof content.text === "string" ? content.text : typeof post.title === "string" ? post.title : "";
    return [{
      url: normalizePublicUrl(post.url),
      text: text.slice(0, 900),
      publishedAt: typeof post.published_at === "string" ? post.published_at : null,
      metrics: {
        views: Number.isFinite(engagement.views) ? engagement.views : null,
        likes: Number.isFinite(engagement.likes) ? engagement.likes : null,
        comments: Number.isFinite(engagement.comments) ? engagement.comments : null,
        shares: Number.isFinite(engagement.shares) ? engagement.shares : null,
      },
    }];
  });
}

function accountFallbackUrl(account) {
  if (account.id === "tiktok") return `https://www.tiktok.com/@${encodeURIComponent(account.handle)}`;
  if (account.id === "youtube") return account.params.url || `https://www.youtube.com/@${encodeURIComponent(account.handle)}`;
  if (account.id === "linkedin") return account.params.url;
  return `https://x.com/${encodeURIComponent(account.handle)}`;
}

function addUsage(summary, envelope) {
  summary.creditsUsed += Number.isFinite(envelope?.credits_used) ? envelope.credits_used : 0;
  if (Number.isFinite(envelope?.credits_remaining)) summary.creditsRemaining = envelope.credits_remaining;
  if (envelope?.request_id) summary.requestIds.push(envelope.request_id);
}

export async function scrapeSocialResearch(quoteToken, channels) {
  const accounts = consumeQuoteToken(quoteToken, channels);
  const results = [];
  const warnings = [];
  const usage = { creditsUsed: 0, creditsRemaining: null, requestIds: [] };

  for (const account of accounts) {
    const research = {
      platform: account.platform,
      handle: account.handle,
      profile: null,
      posts: [],
      sourceUrl: accountFallbackUrl(account),
      retrievedAt: new Date().toISOString(),
    };

    try {
      const profileEnvelope = await requestInsightSocial(account.profilePath, account.params);
      addUsage(usage, profileEnvelope);
      const author = profileEnvelope?.data?.author;
      if (!author || typeof author !== "object") {
        throw Object.assign(new Error("Respons profil Insight Social tidak memiliki data akun."), { status: 502 });
      }
      research.profile = normalizeAuthor(author);
      research.sourceUrl = research.profile.url || research.sourceUrl;

      const postsRequest = accountRequests(account).find((request) => request.label === "Posting");
      let postParams = postsRequest.params;
      if (account.id === "linkedin") {
        const companyId = author.id;
        if (!companyId || !/^\d+$/.test(String(companyId))) {
          throw Object.assign(new Error("ID LinkedIn Company Page tidak tersedia; posting LinkedIn tidak dapat diambil."), { status: 502 });
        }
        postParams = { company_id: companyId, max_pages: 1, sort_by: "recent" };
      }

      const postsEnvelope = await requestInsightSocial(postsRequest.path, postParams);
      addUsage(usage, postsEnvelope);
      research.posts = normalizePosts(postsEnvelope);
    } catch (error) {
      warnings.push({
        platform: account.platform,
        message: error instanceof Error ? error.message : "Data platform ini tidak berhasil diambil.",
      });
    }

    if (research.profile || research.posts.length > 0) results.push(research);
  }

  if (accounts.length > 0 && results.length === 0) {
    const message = warnings.map((warning) => `${warning.platform}: ${warning.message}`).join(" ");
    throw Object.assign(new Error(`Data sosial tidak berhasil diambil. ${message}`), { status: 502, warnings });
  }

  return { results, warnings, usage };
}

export function getInsightSocialStatus() {
  return Boolean(API_KEY);
}
