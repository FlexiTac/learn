// The DevTools port of a Chrome started with --remote-debugging-port=0 and --user-data-dir=<profile>: Chrome writes
// it to <profile>/DevToolsActivePort once it is listening. The check and review scripts here used to import this from
// the Anatomy repo (../../anatomy/scripts/chrome-port.mjs), which is not part of this repository, so on a machine with
// only this repository they could not start (2026-12-14). Same call: `const port = await chromePort(chrome, profile)`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * @param {import("node:child_process").ChildProcess} chrome the spawned browser (only watched for an early exit)
 * @param {string} profile its --user-data-dir
 * @param {number} [timeoutMs] how long to wait for the port file
 * @returns {Promise<number>}
 */
export async function chromePort(chrome, profile, timeoutMs = 20000) {
  const file = join(profile, "DevToolsActivePort");
  let exited = null;
  chrome?.once?.("exit", (code) => (exited = code ?? -1));
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    if (existsSync(file)) {
      const port = Number(readFileSync(file, "utf8").split("\n")[0]);
      if (port > 0) return port;
    }
    if (exited !== null) throw new Error(`Chrome exited (code ${exited}) before it opened its DevTools port`);
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`Chrome did not write ${file} within ${timeoutMs} ms`);
}
