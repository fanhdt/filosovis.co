import assert from "node:assert/strict";
import { test } from "node:test";
import { requestGeminiWithFallback } from "./gemini-client.js";

test("tries the fallback model once after Gemini returns 503", async () => {
  const requestedModels = [];
  const result = await requestGeminiWithFallback({
    apiKey: "test-key",
    models: ["gemini-helium", "gemini-4-neon"],
    requestBody: { contents: [] },
    fetchImpl: async (url) => {
      requestedModels.push(decodeURIComponent(new URL(url).pathname.split("/").pop().split(":")[0]));
      if (requestedModels.length === 1) return Response.json({ error: { message: "Unavailable" } }, { status: 503 });
      return Response.json({ candidates: [{ content: { parts: [{ text: "{}" }] } }] });
    },
  });

  assert.deepEqual(requestedModels, ["gemini-helium", "gemini-4-neon"]);
  assert.equal(result.model, "gemini-4-neon");
  assert.ok(result.payload.candidates);
});

test("surfaces 503 clearly if both primary and fallback models are unavailable", async () => {
  let requests = 0;
  await assert.rejects(
    requestGeminiWithFallback({
      apiKey: "test-key",
      models: ["gemini-helium", "gemini-4-neon"],
      requestBody: { contents: [] },
      fetchImpl: async () => {
        requests += 1;
        return Response.json({ error: { message: "Unavailable" } }, { status: 503 });
      },
    }),
    (error) => error.status === 503 && /tidak tersedia/.test(error.message),
  );
  assert.equal(requests, 2);
});

test("does not switch models for a non-503 Gemini error", async () => {
  let requests = 0;
  await assert.rejects(
    requestGeminiWithFallback({
      apiKey: "test-key",
      models: ["gemini-helium", "gemini-4-neon"],
      requestBody: { contents: [] },
      fetchImpl: async () => {
        requests += 1;
        return Response.json({ error: { message: "Forbidden" } }, { status: 403 });
      },
    }),
    (error) => error.status === 502 && /menolak API key/.test(error.message),
  );
  assert.equal(requests, 1);
});
