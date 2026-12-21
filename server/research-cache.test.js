import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cacheSocialResearch,
  clearCachedSocialResearch,
  getCachedSocialResearch,
} from "./research-cache.js";

test("reuses fetched social research only for the same accounts before expiry", () => {
  const accounts = [{ id: "tiktok", handle: "acme", params: { handle: "acme" } }];
  const research = { results: [{ platform: "TikTok", posts: [] }], usage: { creditsUsed: 4 } };
  const token = cacheSocialResearch(accounts, research, 1000);

  assert.deepEqual(getCachedSocialResearch(token, accounts, 2000), research);
  assert.throws(
    () => getCachedSocialResearch(token, [{ ...accounts[0], handle: "other" }], 2000),
    (error) => error.status === 400,
  );
  assert.throws(
    () => getCachedSocialResearch(token, accounts, 601001),
    (error) => error.status === 410,
  );
});

test("clears cached social research after successful strategy generation", () => {
  const accounts = [{ id: "tiktok", handle: "acme", params: { handle: "acme" } }];
  const token = cacheSocialResearch(accounts, { results: [] });
  clearCachedSocialResearch(token);

  assert.throws(
    () => getCachedSocialResearch(token, accounts),
    (error) => error.status === 410,
  );
});
