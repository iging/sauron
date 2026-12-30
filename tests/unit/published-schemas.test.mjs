// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { checkSchema } from "./_json-schema-lite.mjs";
import { validateTraceEvent } from "../../dist/adapters/tracing.js";

/** @param {string} file */
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
/** @param {string} file */
const frontmatter = (file) => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(file, "utf8"));
  assert.ok(match, `${file} has frontmatter`);
  return parseYaml(match[1] ?? "");
};

describe("fellowship-agent.schema.json", () => {
  const schema = readJson("schema/fellowship-agent.schema.json");
  const dir = "core/fellowship";
  const specs = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));

  it("covers nine specs", () => assert.equal(specs.length, 9));

  for (const spec of specs) {
    it(`${spec} validates`, () => {
      const data = frontmatter(path.join(dir, spec));
      assert.deepEqual(checkSchema(schema, data), []);
      assert.equal(data.id, spec.replace(/\.md$/, ""));
    });
  }

  it("rejects the broken fixture", () => {
    const errors = checkSchema(
      schema,
      frontmatter("tests/fixtures/schema/broken-agent.md"),
    );
    assert.ok(errors.length >= 5, errors.join("\n"));
  });
});

describe("trace-event.schema.json", () => {
  const schema = readJson("schema/trace-event.schema.json");
  /** @type {Record<string, unknown>} */
  const base = {
    traceId: "t1",
    agent: "frodo",
    span: "tool:Edit",
    inputTokens: 10,
    outputTokens: 5,
    startedAt: "2026-01-01T00:00:00Z",
    endedAt: "2026-01-01T00:00:01Z",
    skillTag: null,
    status: "ok",
  };
  const { skillTag: _omit, ...withoutSkillTag } = base;
  const corpus = [
    ["valid minimal", base, true],
    ["valid with skill tag", { ...base, skillTag: "skill:plan-feature" }, true],
    ["valid without skillTag", withoutSkillTag, true],
    ["valid retried", { ...base, status: "retried" }, true],
    ["valid extra field", { ...base, extra: 1 }, true],
    ["not an object", "event", false],
    ["null", null, false],
    ["missing traceId", { ...base, traceId: undefined }, false],
    ["empty agent", { ...base, agent: "  " }, false],
    ["empty span", { ...base, span: "" }, false],
    ["bad status", { ...base, status: "done" }, false],
    ["negative tokens", { ...base, inputTokens: -1 }, false],
    ["fractional tokens", { ...base, outputTokens: 1.5 }, false],
    ["string tokens", { ...base, inputTokens: "10" }, false],
    ["missing endedAt", { ...base, endedAt: undefined }, false],
  ];

  for (const [label, event, expected] of corpus) {
    it(`agrees on: ${label}`, () => {
      const schemaOk = checkSchema(schema, JSON.parse(JSON.stringify(event ?? null))).length === 0;
      let validatorOk = true;
      try {
        validateTraceEvent(JSON.parse(JSON.stringify(event ?? null)));
      } catch {
        validatorOk = false;
      }
      assert.equal(schemaOk, expected, "schema verdict");
      assert.equal(validatorOk, expected, "validator verdict");
    });
  }
});
