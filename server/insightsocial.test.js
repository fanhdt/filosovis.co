import assert from "node:assert/strict";
import { after, test } from "node:test";

process.env.INSIGHTSOCIAL_API_KEY = "isk_test_only";
const {
  estimateSocialResearch,
  getSocialAccounts,
  scrapeSocialResearch,
} = await import("./insightsocial.js");
const originalFetch = globalThis.fetch;
const providerRequests = [];

globalThis.fetch = async (input) => {
  const url = new URL(input);
  providerRequests.push(url);

  if (url.searchParams.has("dry_run")) {
    return Response.json({
      success: true,
      data: { dry_run: { credits_min: 1, credits_max: 2 } },
    });
  }

  if (url.pathname.endsWith("/videos") || url.pathname.endsWith("/posts") || url.pathname.endsWith("/tweets")) {
    return Response.json({
      success: true,
      credits_used: 3,
      credits_remaining: 97,
      request_id: "mock-posts",
      data: {
        items: Array.from({ length: 12 }, (_, index) => ({
          post: {
            url: `https://source.example/post/${index}`,
            title: `Posting ${index}`,
            engagement: { likes: index, comments: index + 1 },
          },
        })),
      },
    });
  }

  return Response.json({
    success: true,
    credits_used: 2,
    credits_remaining: 97,
    request_id: "mock-profile",
    data: {
      author: {
        id: "12345",
        display_name: "Acme",
        username: "acme",
        followers: 42,
        url: "https://source.example/acme",
      },
    },
  });
};

after(() => {
  globalThis.fetch = originalFetch;
  delete process.env.INSIGHTSOCIAL_API_KEY;
});

test("estimates supported accounts and validates quote against unchanged handles", async () => {
  const channels = {
    TikTok: "@acme",
    YouTube: "https://www.youtube.com/channel/UCabc",
    LinkedIn: "https://www.linkedin.com/company/acme",
    "X/Twitter": "@acme",
  };
  const accounts = getSocialAccounts(channels);
  assert.equal(accounts.length, 4);

  const { quote, quoteToken } = await estimateSocialResearch(channels);
  assert.equal(quote.items.length, 8);
  assert.ok(quote.totalMin > 0);

  const youtubeRequest = providerRequests.find((url) => url.pathname.endsWith("/youtube/channel/videos") && url.searchParams.has("dry_run"));
  assert.equal(youtubeRequest.searchParams.get("channelId"), "UCabc");

  await assert.rejects(
    scrapeSocialResearch(quoteToken, { ...channels, TikTok: "@changed" }),
    /berubah setelah estimasi/,
  );
  const { results, warnings, usage } = await scrapeSocialResearch(quoteToken, channels);
  assert.equal(warnings.length, 0);
  assert.equal(results.length, 4);
  assert.equal(results.find((account) => account.platform === "YouTube").posts.length, 10);
  assert.equal(results[0].posts[0].metrics.comments, 1);
  assert.equal(results[0].posts[0].metrics.shares, null);
  assert.equal(usage.creditsUsed, 20);
  assert.ok(providerRequests.some((url) => url.pathname.endsWith("/youtube/channel/videos") && url.searchParams.get("channelId") === "UCabc"));

  await assert.rejects(
    scrapeSocialResearch(quoteToken, channels),
    /sudah digunakan/,
  );
});
