import assert from "node:assert/strict";
import { test } from "node:test";
import { parseGeminiJson } from "./gemini-response.js";

test("parses JSON responses with or without a Markdown code fence", () => {
  assert.deepEqual(parseGeminiJson('{"title":"Draft"}'), { title: "Draft" });
  assert.deepEqual(parseGeminiJson('```json\n{"title":"Draft"}\n```'), { title: "Draft" });
});

test("rejects malformed or empty Gemini responses", () => {
  assert.throws(() => parseGeminiJson("{ invalid"), SyntaxError);
  assert.throws(() => parseGeminiJson("  "), /empty response/);
});
