// @ts-check
/**
 * @fileoverview Snapshot of the shapes of `status --json` and `list-installed --json`.
 * These shapes are documented in docs/01-getting-started/building-on-core.md.
 */

import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const CLI_PATH = path.resolve("bin", "sauron.mjs");

/** @param {unknown} value */
const sortedKeys = (value) => Object.keys(/** @type {object} */ (value)).sort();

describe("E2E: stable --json shapes", () => {
  /** @type {string} */
  let dir;
  /** @param {string[]} args */
  const run = (args) =>
    execFileAsync("node", [CLI_PATH, ...args], {
      cwd: dir,
      maxBuffer: 16 * 1024 * 1024,
    });

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "sauron-e2e-json-"));
  });

  after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("status --json has the documented shape", async () => {
    const { stdout } = await run(["status", "--json"]);
    const status = JSON.parse(stdout);
    assert.deepEqual(sortedKeys(status), [
      "agents",
      "domainCount",
      "runtimes",
      "schemaVersion",
      "skillCount",
      "version",
    ]);
    assert.equal(status.schemaVersion, 1);
    const pkg = JSON.parse(
      fs.readFileSync(path.resolve("package.json"), "utf8"),
    );
    assert.equal(status.version, pkg.version);
    assert.equal(status.agents.length, 9);
    assert.deepEqual(sortedKeys(status.agents[0]), ["id", "name", "role"]);
    assert.ok(status.runtimes.length >= 20);
    assert.deepEqual(sortedKeys(status.runtimes[0]), [
      "file",
      "id",
      "name",
      "tier",
    ]);
    assert.ok(Number.isInteger(status.skillCount) && status.skillCount > 0);
    assert.ok(Number.isInteger(status.domainCount) && status.domainCount > 0);
  });

  it("list-installed --json reports a missing manifest", async () => {
    const { stdout } = await run(["list-installed", "--json"]);
    assert.deepEqual(JSON.parse(stdout), { manifest: "missing", files: [] });
  });

  it("list-installed --json has the documented shape after init", async () => {
    await run(["init", "--yes", "--skills=none"]);
    const { stdout } = await run(["list-installed", "--json"]);
    const inspection = JSON.parse(stdout);
    assert.deepEqual(sortedKeys(inspection), ["files", "manifest"]);
    assert.equal(inspection.manifest, "ok");
    const states = new Set(["clean", "edited", "merged", "missing", "unsafe"]);
    const allowed = ["blockPresent", "path", "runtime", "state"];
    for (const file of inspection.files) {
      assert.equal(typeof file.path, "string");
      assert.equal(typeof file.runtime, "string");
      assert.ok(states.has(file.state), file.state);
      assert.ok(sortedKeys(file).every((k) => allowed.includes(k)));
    }
  });
});
