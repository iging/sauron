// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkContextDir } from "../../dist/adapters/context-check.js";
import {
  contextDir,
  resolveContextDir,
  parseConfig,
  validateConfig,
} from "../../dist/adapters/config.js";

const CLI = path.resolve("bin/sauron.mjs");
const ROOT = path.resolve(".");

/** @param {(dir: string) => void} body */
function sandbox(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sauron-ctx-"));
  try {
    body(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** @param {string} dir @param {Record<string, string>} files */
function write(dir, files) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, text] of Object.entries(files))
    fs.writeFileSync(path.join(dir, name), text);
}

const GOOD = {
  "README.md":
    "# Project context\n\n| File | Owns |\n| --- | --- |\n| [product-requirements.md](product-requirements.md) | Goal and scope |\n",
  "product-requirements.md":
    "# Product requirements\n\n## Goal\n\nA photo renamer.\n\n## Sources\n\nThe owner's answers.\n",
};

/** @param {import("../../dist/adapters/context-check.js").ContextFinding[]} findings */
const rules = (findings) => findings.map((finding) => finding.rule).sort();

describe("context check", () => {
  it("passes a folder that follows the contract", () =>
    sandbox((dir) => {
      write(dir, GOOD);
      assert.deepEqual(checkContextDir(dir), []);
    }));

  it("treats a missing or empty folder as clean", () =>
    sandbox((dir) => {
      assert.deepEqual(checkContextDir(path.join(dir, "none")), []);
      assert.deepEqual(checkContextDir(dir), []);
    }));

  it("reports each rule it can prove", () =>
    sandbox((dir) => {
      write(dir, {
        "product-requirements.md":
          "# Reqs\n\n## Goal\n\n[PLACEHOLDER: x]\n\n## Empty\n\n## Sources\n\nSee [x](missing.md) and [web](https://example.com)\n",
        "notes.md": "# Notes\n\nText.\n",
      });
      fs.mkdirSync(path.join(dir, "sub"));
      const found = rules(checkContextDir(dir));
      for (const rule of [
        "nested-folder",
        "missing-index",
        "missing-sources",
        "placeholder",
        "empty-section",
        "broken-link",
      ]) {
        assert.ok(found.includes(/** @type {never} */ (rule)), rule);
      }
    }));

  it("flags a file the index does not link", () =>
    sandbox((dir) => {
      write(dir, {
        ...GOOD,
        "testing.md": "# Testing\n\nText.\n\n## Sources\n\nOwner.\n",
      });
      assert.deepEqual(rules(checkContextDir(dir)), ["not-in-index"]);
    }));

  it("ignores placeholder words inside code fences, and accepts a heading that only holds subsections", () =>
    sandbox((dir) => {
      write(dir, {
        ...GOOD,
        "product-requirements.md":
          "# Product requirements\n\n## Part\n\n### Sub\n\nText.\n\n```text\n[PLACEHOLDER: shown as an example]\n```\n\n## Sources\n\nOwner.\n",
      });
      assert.deepEqual(checkContextDir(dir), []);
    }));
});

describe("context.dir", () => {
  it("defaults to docs/context and accepts a folder inside the project", () => {
    assert.equal(contextDir({}), "docs/context");
    assert.equal(
      contextDir({ context: { dir: "context/core-domains/" } }),
      "context/core-domains",
    );
    assert.equal(
      resolveContextDir(ROOT, { context: { dir: "a/b" } }),
      path.resolve(ROOT, "a/b"),
    );
  });

  it("rejects paths that leave the project or reach into git or node_modules", () => {
    for (const dir of [
      "../x",
      "/abs",
      "C:/x",
      "a/../b",
      ".git/x",
      "node_modules/x",
      "",
    ]) {
      assert.throws(() => contextDir({ context: { dir } }), /context.dir/, dir);
    }
  });

  it("is part of the config schema", () => {
    const head =
      'version: "2.0.0"\nproject:\n  name: p\nruntimes:\n  claude: true\nskills: none\n';
    const ok = parseConfig(`${head}context:\n  dir: docs/spec\n`);
    assert.doesNotThrow(() => validateConfig(ok, ROOT));
    const bad = parseConfig(`${head}context:\n  dir: ../outside\n`);
    assert.throws(() => validateConfig(bad, ROOT));
    const extra = parseConfig(`${head}context:\n  other: x\n`);
    assert.throws(() => validateConfig(extra, ROOT));
  });
});

describe("sauron context check and doctor", () => {
  it("checks the configured folder, exits 1 on findings, and doctor warns", () =>
    sandbox((dir) => {
      execFileSync(
        process.execPath,
        [CLI, "init", "--yes", "--runtimes=claude", "--skills=none"],
        { cwd: dir, stdio: "pipe" },
      );
      const config = path.join(dir, "sauron.config.yaml");
      fs.appendFileSync(config, "\ncontext:\n  dir: spec\n");
      write(path.join(dir, "spec"), { "a.md": "# A\n\n[PLACEHOLDER: x]\n" });
      const run = spawnSync(
        process.execPath,
        [CLI, "context", "check", "--json"],
        { cwd: dir, encoding: "utf8" },
      );
      assert.equal(run.status, 1);
      const report = JSON.parse(run.stdout);
      assert.equal(report.folder, "spec");
      assert.ok(
        report.findings.some(
          (/** @type {{ rule: string }} */ f) => f.rule === "placeholder",
        ),
      );
      const doctor = spawnSync(process.execPath, [CLI, "doctor"], {
        cwd: dir,
        encoding: "utf8",
      });
      assert.match(doctor.stdout, /Context folder has \d+ problem/);
      write(path.join(dir, "spec"), {
        "README.md": "# Index\n\n| [a.md](a.md) | x |\n",
        "a.md": "# A\n\nText.\n\n## Sources\n\nOwner.\n",
      });
      const clean = spawnSync(process.execPath, [CLI, "context", "check"], {
        cwd: dir,
        encoding: "utf8",
      });
      assert.equal(clean.status, 0);
    }));

  it("refuses a folder outside the project", () =>
    sandbox((dir) => {
      const run = spawnSync(process.execPath, [CLI, "context", "check", ".."], {
        cwd: dir,
        encoding: "utf8",
      });
      assert.notEqual(run.status, 0);
    }));
});
