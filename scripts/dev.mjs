/**
 * Local dev runner: starts the chat proxy (:8787) and Vite together.
 * Extra args are passed through to Vite, e.g. `npm run dev -- --port 5173`.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const proxy = spawn(process.execPath, [path.join(root, "scripts/dev-proxy.mjs")], {
  cwd: root,
  stdio: "inherit",
});
const vite = spawn(process.execPath, [path.join(root, "node_modules/vite/bin/vite.js"), ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
});

let shuttingDown = false;
function stop(signal = "SIGTERM") {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of [vite, proxy]) {
    if (child.exitCode === null && child.signalCode === null) child.kill(signal);
  }
}

proxy.on("exit", (code) => {
  if (!shuttingDown && code) {
    console.error(`[dev] chat proxy exited (${code}); the site keeps running, but chat is unavailable.`);
  }
});
vite.on("exit", (code, signal) => {
  stop();
  process.exit(signal ? 1 : (code ?? 0));
});
process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));
