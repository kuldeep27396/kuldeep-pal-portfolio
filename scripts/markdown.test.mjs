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
const bundleDir = await mkdtemp(path.join(tmpdir(), "portfolio-markdown-test-"));
const bundle = path.join(bundleDir, "markdown.mjs");

after(async () => {
  await rm(bundleDir, { recursive: true, force: true });
});

let formatPromise;
function loadFormatMessage() {
  formatPromise ??= (async () => {
    await execFileAsync(
      path.join(root, "node_modules", ".bin", process.platform === "win32" ? "esbuild.cmd" : "esbuild"),
      [
        path.join(root, "src", "lib", "markdown.ts"),
        "--bundle",
        "--platform=node",
        "--format=esm",
        `--outfile=${bundle}`,
        "--log-level=warning",
      ],
      { cwd: root },
    );
    return (await import(`${pathToFileURL(bundle).href}?v=${Date.now()}`)).formatMessage;
  })();
  return formatPromise;
}

test("markdown formatter groups bullet lines into one semantic list", async () => {
  const formatMessage = await loadFormatMessage();
  const html = formatMessage("- **FastAPI** — APIs\n- **Kafka** — streaming\n- **Spark** — batch");
  assert.equal(
    html,
    '<ul class="my-2 ml-5 list-disc space-y-1 first:mt-0 last:mb-0">' +
      '<li><strong class="font-semibold">FastAPI</strong> — APIs</li>' +
      '<li><strong class="font-semibold">Kafka</strong> — streaming</li>' +
      '<li><strong class="font-semibold">Spark</strong> — batch</li>' +
      "</ul>",
  );
  assert.ok(!html.includes("<br"));
});

test("markdown formatter switches between ordered, unordered and plain paragraphs", async () => {
  const formatMessage = await loadFormatMessage();
  const html = formatMessage("Intro line\n\n1. First\n2. Second\n\n- Bullet\n\nOutro");
  assert.equal(
    html,
    '<p class="my-2 first:mt-0 last:mb-0">Intro line</p>' +
      '<ol class="my-2 ml-5 list-decimal space-y-1 first:mt-0 last:mb-0"><li>First</li><li>Second</li></ol>' +
      '<ul class="my-2 ml-5 list-disc space-y-1 first:mt-0 last:mb-0"><li>Bullet</li></ul>' +
      '<p class="my-2 first:mt-0 last:mb-0">Outro</p>',
  );
});

test("markdown formatter escapes HTML before adding its own markup", async () => {
  const formatMessage = await loadFormatMessage();
  const html = formatMessage('### <img src=x onerror="alert(1)">\n\n**<script>alert(1)</script>** & <b>bold</b>');
  assert.ok(!html.includes("<img"));
  assert.ok(!html.includes("<script"));
  assert.ok(!html.includes("<b>"));
  assert.ok(html.includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(html.includes('<strong class="font-semibold">&lt;script&gt;alert(1)&lt;/script&gt;</strong>'));
  assert.ok(html.includes("&amp; &lt;b&gt;bold&lt;/b&gt;"));
});

test("markdown formatter keeps single newlines inside a paragraph as line breaks", async () => {
  const formatMessage = await loadFormatMessage();
  const html = formatMessage("Line one\nLine two");
  assert.equal(html, '<p class="my-2 first:mt-0 last:mb-0">Line one<br />Line two</p>');
});
