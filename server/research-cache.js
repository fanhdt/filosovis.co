import { randomUUID } from "node:crypto";

const RETRY_TTL_MS = 10 * 60 * 1000;
const MAX_RETRY_SESSIONS = 500;
const retrySessions = new Map();

function accountSignature(accounts) {
  return JSON.stringify(accounts.map(({ id, handle, params }) => ({ id, handle, params })));
}

function removeExpiredSessions(now) {
  for (const [token, session] of retrySessions) {
    if (session.expiresAt <= now) retrySessions.delete(token);
  }
}

export function cacheSocialResearch(accounts, research, now = Date.now()) {
  removeExpiredSessions(now);
  while (retrySessions.size >= MAX_RETRY_SESSIONS) {
    retrySessions.delete(retrySessions.keys().next().value);
  }

  const token = randomUUID();
  retrySessions.set(token, {
    accountSignature: accountSignature(accounts),
    research,
    expiresAt: now + RETRY_TTL_MS,
  });
  return token;
}

export function getCachedSocialResearch(token, accounts, now = Date.now()) {
  removeExpiredSessions(now);
  if (typeof token !== "string" || token.length > 64) {
    throw Object.assign(new Error("Sesi riset untuk percobaan ulang tidak valid."), { status: 400 });
  }

  const session = retrySessions.get(token);
  if (!session) {
    throw Object.assign(new Error("Data riset untuk percobaan ulang sudah kedaluwarsa. Estimasi dan riset baru diperlukan."), { status: 410 });
  }
  if (session.accountSignature !== accountSignature(accounts)) {
    throw Object.assign(new Error("Akun media sosial berubah. Data riset tersimpan tidak cocok; buat estimasi baru."), { status: 400 });
  }
  return session.research;
}

export function clearCachedSocialResearch(token) {
  retrySessions.delete(token);
}
