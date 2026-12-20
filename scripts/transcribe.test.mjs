import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import test from "node:test";

const execFileAsync = promisify(execFile);
const bundle = "/private/var/folders/5m/_qb4w0_52lb2z9_b79bnqn440000gp/T/transcribe-handler.mjs";

async function loadHandler() {
  await execFileAsync("node_modules/.bin/esbuild", [
    "api/transcribe.ts",
    "--bundle",
    "--platform=node",
    "--format=esm",
    `--outfile=${bundle}`,
    "--log-level=warning",
  ]);
  return (await import(`${bundle}?v=${Date.now()}`)).default;
}

function response() {
  return {
    statusCode: 0,
    body: null,
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    json(body) {
      this.body = body;
    },
  };
}

test("transcription handler sends base64 audio to Groq and returns text", async () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-key";
  let requestUrl = "";
  let requestBody;
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestBody = init.body;
    return new Response(JSON.stringify({ text: "hello from the microphone" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  try {
    const handler = await loadHandler();
    const res = response();
    await handler(
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: {
          audio: Buffer.from("fake audio").toString("base64"),
          mimeType: "audio/webm",
        },
      },
      res,
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { text: "hello from the microphone" });
    assert.equal(requestUrl, "https://api.groq.com/openai/v1/audio/transcriptions");
    assert.equal(requestBody.get("model"), "whisper-large-v3-turbo");
    assert.equal(requestBody.get("file").type, "audio/webm");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = originalApiKey;
  }
});
