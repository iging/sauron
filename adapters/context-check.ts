/**
 * @fileoverview Structural check of a project context folder. It finds problems a code
 * check can prove: nested folders, files missing from the index, missing sources,
 * leftover placeholder text, empty sections, and broken links. It cannot tell whether a
 * sentence is true, so a person still reviews the content.
 */
import * as fs from "node:fs";
import * as path from "node:path";

export type ContextRule =
  | "nested-folder"
  | "missing-index"
  | "not-in-index"
  | "missing-sources"
  | "placeholder"
  | "empty-section"
  | "broken-link";

export interface ContextFinding {
  file: string;
  rule: ContextRule;
  message: string;
  line?: number;
}

const PLACEHOLDER =
  /\[PLACEHOLDER|\[DATE\]|\{\{[^}]*\}\}|<!--\s*\[|\bTODO\b|\bTBD\b|\[e\.g\.,/i;
const HEADING = /^(#{1,6})\s+\S/;
const LINK = /\]\((?!https?:|mailto:|#)([^)#\s]+)(?:#[^)]*)?\)/g;

/** Checks every Markdown file directly inside `dir`. Returns an empty list for a clean folder. */
export function checkContextDir(dir: string): ContextFinding[] {
  const findings: ContextFinding[] = [];

  if (!fs.existsSync(dir)) return findings;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  for (const entry of entries) {
    if (entry.isDirectory()) {
      findings.push({
        file: entry.name,
        rule: "nested-folder",
        message: "The context folder is flat. Move these files up or remove the folder.",
      });
    }
  }

  const documents = files.filter((name) => name !== "README.md");

  if (documents.length === 0) return findings;

  const index = files.includes("README.md")
    ? fs.readFileSync(path.join(dir, "README.md"), "utf8")
    : undefined;

  if (index === undefined) {
    findings.push({
      file: "README.md",
      rule: "missing-index",
      message: "There is no README.md index listing the files and what each one owns.",
    });
  }

  for (const name of files) {
    const text = fs.readFileSync(path.join(dir, name), "utf8").replace(/\r\n/g, "\n");
    const lines = text.split("\n");
    let inFence = false;

    if (name !== "README.md") {
      if (index !== undefined && !index.includes(`(${name})`) && !index.includes(`](./${name})`)) {
        findings.push({
          file: name,
          rule: "not-in-index",
          message: "The index does not link this file.",
        });
      }
      if (!/^##\s+Sources\s*$/m.test(text)) {
        findings.push({
          file: name,
          rule: "missing-sources",
          message: "The file has no Sources section naming the answers and files it comes from.",
        });
      }
    }

    lines.forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return;
      if (PLACEHOLDER.test(line)) {
        findings.push({
          file: name,
          rule: "placeholder",
          message: `Leftover placeholder or template text: ${line.trim().slice(0, 80)}`,
          line: i + 1,
        });
      }
      if (HEADING.test(line)) {
        let next = i + 1;

        while (next < lines.length && (lines[next] ?? "").trim() === "") next++;

        const after = lines[next];

        if (next >= lines.length || (after !== undefined && HEADING.test(after))) {
          const level = (HEADING.exec(line)?.[1] ?? "").length;
          const nextLevel = after === undefined ? 0 : (HEADING.exec(after)?.[1] ?? "").length;

          // A heading that only introduces deeper headings is not empty.
          if (!(after !== undefined && nextLevel > level)) {
            findings.push({
              file: name,
              rule: "empty-section",
              message: `Empty section: ${line.trim()}`,
              line: i + 1,
            });
          }
        }
      }
      for (const match of line.matchAll(LINK)) {
        const target = decodeURI(match[1] ?? "");
        const resolved = path.resolve(dir, target);

        if (!fs.existsSync(resolved)) {
          findings.push({
            file: name,
            rule: "broken-link",
            message: `Link to ${target} does not resolve.`,
            line: i + 1,
          });
        }
      }
    });
  }

  return findings;
}
