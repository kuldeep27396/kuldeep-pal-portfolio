import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import { promisify } from "node:util";
import { fileURLToPath, pathToFileURL } from "node:url";

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundleDir = await mkdtemp(path.join(tmpdir(), "portfolio-transcribe-test-"));
const bundle = path.join(bundleDir, "transcribe-handler.mjs");

after(async () => {
  await rm(bundleDir, { recursive: true, force: true });
});

let handlerPromise;
function loadHandler() {
  handlerPromise ??= (async () => {
    await execFileAsync(
      path.join(root, "node_modules", ".bin", process.platform === "win32" ? "esbuild.cmd" : "esbuild"),
      [
        path.join(root, "api", "transcribe.ts"),
        "--bundle",
        "--platform=node",
        "--format=esm",
        `--outfile=${bundle}`,
        "--log-level=warning",
      ],
      { cwd: root },
    );
    return (await import(`${pathToFileURL(bundle).href}?v=${Date.now()}`)).default;
  })();
  return handlerPromise;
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

let ipCounter = 0;

async function invokeHandler(body, headerOverrides = {}) {
  const handler = await loadHandler();
  const res = response();
  await handler(
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        host: "www.kuldeep-pal.in",
        origin: "https://www.kuldeep-pal.in",
        "x-forwarded-for": `203.0.113.${++ipCounter}`,
        ...headerOverrides,
      },
      body,
    },
    res,
  );
  return res;
}

async function withFetchMock(mockFetch, fn) {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-key";
  globalThis.fetch = mockFetch;
  try {
    return await fn();
  } finally {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = originalApiKey;
  }
}

test("transcription handler sends base64 audio to Groq and returns text", async () => {
  let requestUrl = "";
  let requestBody;
  const mockFetch = async (url, init) => {
    requestUrl = String(url);
    requestBody = init.body;
    return new Response(JSON.stringify({ text: "hello from the microphone" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const res = await withFetchMock(mockFetch, () =>
    invokeHandler({
      audio: Buffer.from("fake audio").toString("base64"),
      mimeType: "audio/webm",
    }),
  );

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { text: "hello from the microphone" });
  assert.equal(requestUrl, "https://api.groq.com/openai/v1/audio/transcriptions");
  assert.equal(requestBody.get("model"), "whisper-large-v3-turbo");
  assert.equal(requestBody.get("file").type, "audio/webm");
});

test("transcription handler rejects audio over Vercel's request body limit", async () => {
  let fetchCalls = 0;
  const mockFetch = async () => {
    fetchCalls += 1;
    return new Response("{}", { status: 200 });
  };

  const res = await withFetchMock(mockFetch, () =>
    invokeHandler({
      audio: Buffer.alloc(3 * 1024 * 1024 + 1).toString("base64"),
      mimeType: "audio/webm",
    }),
  );

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { error: "Audio must be smaller than 3 MB" });
  assert.equal(fetchCalls, 0);
});

test("transcription handler relays Groq rate limits and Retry-After", async () => {
  const mockFetch = async () =>
    new Response(JSON.stringify({ error: { message: "rate limit exceeded" } }), {
      status: 429,
      headers: { "Content-Type": "application/json", "retry-after": "17" },
    });

  const res = await withFetchMock(mockFetch, () =>
    invokeHandler({
      audio: Buffer.from("fake audio").toString("base64"),
      mimeType: "audio/webm",
    }),
  );

  assert.equal(res.statusCode, 429);
  assert.deepEqual(res.body, { error: "Voice transcription is temporarily rate-limited. Please try again." });
  assert.equal(res.headers["Retry-After"], "17");
});

test("transcription handler returns 502 when Groq fails", async () => {
  const mockFetch = async (url, init) => {
    assert.ok(init.signal instanceof AbortSignal);
    throw new Error("network error");
  };

  const res = await withFetchMock(mockFetch, () =>
    invokeHandler({
      audio: Buffer.from("fake audio").toString("base64"),
      mimeType: "audio/webm",
    }),
  );

  assert.equal(res.statusCode, 502);
  assert.deepEqual(res.body, { error: "Voice transcription is unavailable right now." });
});

test("transcription handler rejects cross-origin and origin-less requests", async () => {
  let fetchCalls = 0;
  const mockFetch = async () => {
    fetchCalls += 1;
    return new Response("{}", { status: 200 });
  };
  const body = {
    audio: Buffer.from("fake audio").toString("base64"),
    mimeType: "audio/webm",
  };

  const crossOrigin = await withFetchMock(mockFetch, () =>
    invokeHandler(body, { origin: "https://evil.example" }),
  );
  assert.equal(crossOrigin.statusCode, 403);
  assert.deepEqual(crossOrigin.body, { error: "Forbidden" });

  const noOrigin = await withFetchMock(mockFetch, () =>
    invokeHandler(body, { origin: "", referer: "" }),
  );
  assert.equal(noOrigin.statusCode, 403);
  assert.equal(fetchCalls, 0);
});

test("transcription handler rate limits repeated requests per IP", async () => {
  const mockFetch = async () =>
    new Response(JSON.stringify({ text: "ok" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  const body = {
    audio: Buffer.from("fake audio").toString("base64"),
    mimeType: "audio/webm",
  };
  const headers = { "x-forwarded-for": "198.51.100.77" };

  let lastResponse;
  for (let i = 0; i < 7; i += 1) {
    lastResponse = await withFetchMock(mockFetch, () => invokeHandler(body, headers));
  }

  assert.equal(lastResponse.statusCode, 429);
  assert.ok(Number(lastResponse.headers["Retry-After"]) >= 1);
});
