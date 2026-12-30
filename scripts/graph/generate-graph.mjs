#!/usr/bin/env node
// @ts-check

/**
 * @fileoverview Codebase Knowledge Graph Generator for Sauron.
 * Extracts symbols, functions, classes, interfaces, and module import dependencies.
 * Generates graph.json, graph-report.md, and standalone interactive graph.html.
 */

import fs from "node:fs";
import path from "node:path";

/**
 * @typedef {Object} GraphNode
 * @property {string} id - Canonical relative file path.
 * @property {string} label - File basename.
 * @property {string} category - Top-level directory category.
 * @property {number} lineCount - Lines of code in file.
 * @property {string[]} functions - Exported or declared function names.
 * @property {string[]} classes - Exported or declared class names.
 * @property {string[]} types - Interfaces or type aliases.
 * @property {number} inDegree - Number of incoming import references.
 * @property {number} outDegree - Number of outgoing imports.
 */

/**
 * @typedef {Object} GraphEdge
 * @property {string} source - Importer file relative path.
 * @property {string} target - Imported file relative path.
 * @property {string} importPath - Raw import path literal.
 */

const IGNORED_DIRECTORIES = new Set([
  "node_modules",
  "dist",
  "build",
  ".git",
  ".sauron",
  "coverage",
  ".nyc_output",
  // Framework build output and caches (generated code, not source).
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".astro",
  ".output",
  ".vercel",
  ".netlify",
  ".turbo",
  ".expo",
  ".angular",
  ".parcel-cache",
  ".cache",
  "__pycache__",
  ".venv",
  "venv",
  ".pytest_cache",
  ".mypy_cache",
  ".gradle",
  "target",
]);

const SUPPORTED_EXTENSIONS = new Set([
  // JavaScript & TypeScript
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  // Python
  ".py",
  // Go
  ".go",
  // Rust
  ".rs",
  // Java & Kotlin
  ".java",
  ".kt",
  // PHP
  ".php",
  // Ruby
  ".rb",
  // C & C++
  ".c",
  ".cpp",
  ".cc",
  ".h",
  ".hpp",
  // C#
  ".cs",
]);

/**
 * Recursively find all supported code files in target directory.
 * @param {string} directory
 * @param {string} rootDir
 * @returns {string[]}
 */
export function scanSourceFiles(directory, rootDir = directory) {
  const results = [];
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory()) {
      // Agent worktrees (.claude/worktrees) are full repository copies and would duplicate every module.
      const isAgentWorktrees =
        entry.name === "worktrees" && path.basename(directory) === ".claude";
      if (!IGNORED_DIRECTORIES.has(entry.name) && !isAgentWorktrees) {
        results.push(
          ...scanSourceFiles(path.join(directory, entry.name), rootDir),
        );
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTENSIONS.has(ext)) {
        results.push(path.join(directory, entry.name));
      }
    }
  }

  return results;
}

/**
 * Polyglot AST symbol & dependency extractor.
 * Supports TypeScript, JavaScript, Python, Go, Rust, Java, Kotlin, PHP, Ruby, C/C++, and C#.
 * @param {string} filePath
 * @param {string} rootDir
 * @returns {{ node: GraphNode, rawImports: string[] }}
 */
function parseFileSymbols(filePath, rootDir) {
  const relativePath = path.relative(rootDir, filePath).replace(/\\/g, "/");
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  const lineCount = lines.length;
  const ext = path.extname(filePath).toLowerCase();

  /** @type {string[]} */
  const rawImports = [];
  /** @type {string[]} */
  const functions = [];
  /** @type {string[]} */
  const classes = [];
  /** @type {string[]} */
  const types = [];

  let match;

  if ([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"].includes(ext)) {
    // === JavaScript & TypeScript ===
    const importRegex =
      /(?:import\s+(?:[\s\S]*?from\s+)?|export\s+(?:[\s\S]*?from\s+))["']([^"']+)["']/g;
    while ((match = importRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const dynamicImportRegex = /import\s*\(\s*["']([^"']+)["']\s*\)/g;
    while ((match = dynamicImportRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const requireRegex = /require\s*\(\s*["']([^"']+)["']\s*\)/g;
    while ((match = requireRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const functionRegex =
      /(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z0-9_$]+)\s*\(/g;
    while ((match = functionRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
    const arrowFuncRegex =
      /(?:export\s+)?(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z0-9_$]+)\s*=>/g;
    while ((match = arrowFuncRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
    const classRegex =
      /(?:export\s+)?(?:abstract\s+)?class\s+([a-zA-Z0-9_$]+)/g;
    while ((match = classRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
    const interfaceRegex = /(?:export\s+)?interface\s+([a-zA-Z0-9_$]+)/g;
    while ((match = interfaceRegex.exec(content)) !== null) {
      if (match[1]) types.push(match[1]);
    }
    const typeRegex = /(?:export\s+)?type\s+([a-zA-Z0-9_$]+)\s*=/g;
    while ((match = typeRegex.exec(content)) !== null) {
      if (match[1]) types.push(match[1]);
    }
  } else if (ext === ".py") {
    // === Python ===
    const pyImportRegex =
      /^(?:from\s+([a-zA-Z0-9_.]+)\s+import|import\s+([a-zA-Z0-9_.]+))/gm;
    while ((match = pyImportRegex.exec(content)) !== null) {
      const mod = match[1] || match[2];
      if (mod) rawImports.push(mod);
    }
    const pyDefRegex = /^\s*(?:async\s+)?def\s+([a-zA-Z0-9_]+)\s*\(/gm;
    while ((match = pyDefRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
    const pyClassRegex = /^\s*class\s+([a-zA-Z0-9_]+)(?:\s*\(|\s*:)/gm;
    while ((match = pyClassRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
  } else if (ext === ".go") {
    // === Go ===
    const goImportRegex = /import\s+(?:\(\s*([\s\S]*?)\s*\)|"([^"]+)")/g;
    while ((match = goImportRegex.exec(content)) !== null) {
      if (match[2]) {
        rawImports.push(match[2]);
      } else if (match[1]) {
        const lines = match[1].split("\n");
        for (const line of lines) {
          const m = line.match(/"([^"]+)"/);
          if (m && m[1]) rawImports.push(m[1]);
        }
      }
    }
    const goFuncRegex = /^func\s+(?:\([^)]+\)\s+)?([a-zA-Z0-9_]+)\s*\(/gm;
    while ((match = goFuncRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
    const goTypeRegex = /^type\s+([a-zA-Z0-9_]+)\s+(?:struct|interface)/gm;
    while ((match = goTypeRegex.exec(content)) !== null) {
      if (match[1]) types.push(match[1]);
    }
  } else if (ext === ".rs") {
    // === Rust ===
    const rsUseRegex = /^\s*use\s+([a-zA-Z0-9_:]+)/gm;
    while ((match = rsUseRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const rsFnRegex = /^\s*(?:pub\s+)?(?:async\s+)?fn\s+([a-zA-Z0-9_]+)/gm;
    while ((match = rsFnRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
    const rsStructRegex = /^\s*(?:pub\s+)?(?:struct|enum)\s+([a-zA-Z0-9_]+)/gm;
    while ((match = rsStructRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
    const rsTraitRegex = /^\s*(?:pub\s+)?trait\s+([a-zA-Z0-9_]+)/gm;
    while ((match = rsTraitRegex.exec(content)) !== null) {
      if (match[1]) types.push(match[1]);
    }
  } else if (ext === ".java" || ext === ".kt" || ext === ".cs") {
    // === Java / Kotlin / C# ===
    const javaImportRegex = /^\s*(?:import|using)\s+([a-zA-Z0-9_.]+);?/gm;
    while ((match = javaImportRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const javaClassRegex =
      /(?:public\s+|private\s+|protected\s+)?(?:class|interface|record|enum)\s+([a-zA-Z0-9_]+)/g;
    while ((match = javaClassRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
    const javaMethodRegex =
      /(?:public|private|protected|static|\s)+[\w<>\[\]]+\s+([a-zA-Z0-9_]+)\s*\([^)]*\)\s*\{/g;
    while ((match = javaMethodRegex.exec(content)) !== null) {
      if (
        match[1] &&
        !["if", "for", "while", "switch", "catch"].includes(match[1])
      ) {
        functions.push(match[1]);
      }
    }
  } else if (ext === ".php") {
    // === PHP ===
    const phpUseRegex = /^\s*use\s+([a-zA-Z0-9_\\]+);/gm;
    while ((match = phpUseRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const phpClassRegex = /(?:class|trait|interface)\s+([a-zA-Z0-9_]+)/g;
    while ((match = phpClassRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
    const phpFuncRegex = /function\s+([a-zA-Z0-9_]+)\s*\(/g;
    while ((match = phpFuncRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
  } else if ([".c", ".cpp", ".cc", ".h", ".hpp"].includes(ext)) {
    // === C & C++ ===
    const cIncludeRegex = /#include\s+["<]([^">]+)[">]/g;
    while ((match = cIncludeRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const cClassRegex = /(?:class|struct)\s+([a-zA-Z0-9_]+)\s*[{:]/g;
    while ((match = cClassRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
    const cFuncRegex =
      /^\s*(?:[a-zA-Z0-9_*&<>]+\s+)+([a-zA-Z0-9_]+)\s*\([^;{)]*\)\s*\{/gm;
    while ((match = cFuncRegex.exec(content)) !== null) {
      if (match[1] && !["if", "for", "while", "switch"].includes(match[1])) {
        functions.push(match[1]);
      }
    }
  } else if (ext === ".rb") {
    // === Ruby ===
    const rbRequireRegex =
      /^\s*(?:require|require_relative)\s+["']([^"']+)["']/gm;
    while ((match = rbRequireRegex.exec(content)) !== null) {
      if (match[1]) rawImports.push(match[1]);
    }
    const rbDefRegex = /^\s*def\s+([a-zA-Z0-9_!?]+)/gm;
    while ((match = rbDefRegex.exec(content)) !== null) {
      if (match[1]) functions.push(match[1]);
    }
    const rbClassRegex = /^\s*(?:class|module)\s+([a-zA-Z0-9_:]+)/gm;
    while ((match = rbClassRegex.exec(content)) !== null) {
      if (match[1]) classes.push(match[1]);
    }
  }

  const parts = relativePath.split("/");
  const category = parts.length > 1 ? parts[0] : "root";

  return {
    node: {
      id: relativePath,
      label: path.basename(relativePath),
      category,
      lineCount,
      functions: [...new Set(functions)],
      classes: [...new Set(classes)],
      types: [...new Set(types)],
      inDegree: 0,
      outDegree: 0,
    },
    rawImports: [...new Set(rawImports)],
  };
}

/**
 * Resolve relative import paths to known node IDs.
 * @param {string} sourceId
 * @param {string} importLiteral
 * @param {Map<string, GraphNode>} nodeMap
 * @param {string} rootDir
 * @returns {string | null}
 */
function resolveImport(sourceId, importLiteral, nodeMap, rootDir) {
  const sourceAbsDir = path.dirname(path.join(rootDir, sourceId));

  if (!importLiteral.startsWith(".")) {
    // Path aliases from tsconfig/jsconfig (for example "@/components/x"), then
    // workspace packages by name (for example "@acme/ui"). Anything else is external.
    for (const candidateBase of aliasCandidates(
      sourceAbsDir,
      importLiteral,
      rootDir,
    )) {
      const hit = matchCandidate(candidateBase, nodeMap, rootDir);
      if (hit) return hit;
    }
    if (importLiteral.includes(".") && !importLiteral.includes("/")) {
      const pyPathCandidate = importLiteral.replace(/\./g, "/") + ".py";
      if (nodeMap.has(pyPathCandidate)) return pyPathCandidate;
    }
    return null;
  }

  return matchCandidate(
    path.resolve(sourceAbsDir, importLiteral),
    nodeMap,
    rootDir,
  );
}

/** Cache of path aliases per directory, so each tsconfig is read once. */
const aliasCache = new Map();
/** Cache of workspace packages (name to folder) per repository root. */
const workspaceCache = new Map();

/**
 * Reads JSON that may contain comments and trailing commas (tsconfig style).
 * @param {string} file
 * @returns {any}
 */
function readLooseJson(file) {
  try {
    const raw = fs.readFileSync(file, "utf8");
    const noComments = raw.replace(
      /("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
      (_match, str) => str ?? "",
    );
    return JSON.parse(noComments.replace(/,(\s*[}\]])/g, "$1"));
  } catch {
    return null;
  }
}

/**
 * Finds the nearest tsconfig.json or jsconfig.json at or above `dir` and returns its `paths`
 * aliases as absolute target patterns.
 * @param {string} dir
 * @returns {Array<{ pattern: string, targets: string[] }>}
 */
function aliasesFor(dir) {
  if (aliasCache.has(dir)) return aliasCache.get(dir);
  /** @type {Array<{ pattern: string, targets: string[] }>} */
  let result = [];
  for (const name of ["tsconfig.json", "jsconfig.json"]) {
    const config = readLooseJson(path.join(dir, name));
    const options = config?.compilerOptions;
    if (options?.paths && typeof options.paths === "object") {
      const base = path.resolve(dir, options.baseUrl ?? ".");
      result = Object.entries(options.paths).map(([pattern, targets]) => ({
        pattern,
        targets: (Array.isArray(targets) ? targets : []).map((t) =>
          path.resolve(base, String(t)),
        ),
      }));
      break;
    }
  }
  if (result.length === 0) {
    const parent = path.dirname(dir);
    if (parent !== dir) result = aliasesFor(parent);
  }
  aliasCache.set(dir, result);
  return result;
}

/**
 * Maps workspace package names to their folders by reading package.json files
 * one and two levels below the root (apps/*, packages/*, backend, frontend, and so on).
 * @param {string} rootDir
 * @returns {Map<string, string>}
 */
function workspacePackages(rootDir) {
  if (workspaceCache.has(rootDir)) return workspaceCache.get(rootDir);
  /** @type {Map<string, string>} */
  const packages = new Map();
  /** @param {string} dir @param {number} depth */
  const visit = (dir, depth) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (
        !entry.isDirectory() ||
        IGNORED_DIRECTORIES.has(entry.name) ||
        entry.name.startsWith(".")
      )
        continue;
      const child = path.join(dir, entry.name);
      const pkg = readLooseJson(path.join(child, "package.json"));
      if (pkg && typeof pkg.name === "string") packages.set(pkg.name, child);
      if (depth < 2) visit(child, depth + 1);
    }
  };
  visit(rootDir, 1);
  workspaceCache.set(rootDir, packages);
  return packages;
}

/**
 * Candidate absolute base paths for a bare import (alias or workspace package).
 * @param {string} sourceAbsDir
 * @param {string} importLiteral
 * @param {string} rootDir
 * @returns {string[]}
 */
function aliasCandidates(sourceAbsDir, importLiteral, rootDir) {
  /** @type {string[]} */
  const candidates = [];
  for (const { pattern, targets } of aliasesFor(sourceAbsDir)) {
    const star = pattern.indexOf("*");
    if (star === -1) {
      if (importLiteral === pattern) candidates.push(...targets);
      continue;
    }
    const prefix = pattern.slice(0, star);
    const suffix = pattern.slice(star + 1);
    if (importLiteral.startsWith(prefix) && importLiteral.endsWith(suffix)) {
      const rest = importLiteral.slice(
        prefix.length,
        importLiteral.length - suffix.length,
      );
      candidates.push(...targets.map((t) => t.replace("*", rest)));
    }
  }
  for (const [name, folder] of workspacePackages(rootDir)) {
    if (importLiteral === name) {
      candidates.push(
        path.join(folder, "src", "index"),
        path.join(folder, "index"),
      );
    } else if (importLiteral.startsWith(`${name}/`)) {
      const sub = importLiteral.slice(name.length + 1);
      candidates.push(path.join(folder, "src", sub), path.join(folder, sub));
    }
  }
  return candidates;
}

/**
 * Matches an absolute base path against known nodes, trying the usual extensions.
 * @param {string} candidateBase
 * @param {Map<string, GraphNode>} nodeMap
 * @param {string} rootDir
 * @returns {string | null}
 */
function matchCandidate(candidateBase, nodeMap, rootDir) {
  const candidateExtensions = [
    "",
    ".ts",
    ".js",
    ".mjs",
    ".cjs",
    ".tsx",
    ".jsx",
    ".py",
    ".go",
    ".rs",
    ".java",
    ".kt",
    ".php",
    ".rb",
    ".c",
    ".cpp",
    ".h",
    ".hpp",
    ".cs",
    "/index.ts",
    "/index.tsx",
    "/index.js",
    "/index.jsx",
    "/index.mjs",
    "/__init__.py",
    "/mod.rs",
  ];

  for (const ext of candidateExtensions) {
    const checkPath = candidateBase + ext;
    // Replace .js with .ts or .tsx if the source is TypeScript
    if (ext === "" && candidateBase.endsWith(".js")) {
      for (const tsExt of [".ts", ".tsx"]) {
        const tsAlt = candidateBase.slice(0, -3) + tsExt;
        const relTsAlt = path.relative(rootDir, tsAlt).replace(/\\/g, "/");
        if (nodeMap.has(relTsAlt)) return relTsAlt;
      }
    }
    const relPath = path.relative(rootDir, checkPath).replace(/\\/g, "/");
    if (nodeMap.has(relPath)) {
      return relPath;
    }
  }

  return null;
}

/**
 * Detect cycles in graph edges using DFS.
 * @param {Map<string, GraphNode>} nodeMap
 * @param {GraphEdge[]} edges
 * @returns {string[][]}
 */
function detectCycles(nodeMap, edges) {
  const adj = new Map();
  for (const id of nodeMap.keys()) {
    adj.set(id, []);
  }
  for (const edge of edges) {
    adj.get(edge.source)?.push(edge.target);
  }

  const visited = new Set();
  const recStack = new Set();
  /** @type {string[][]} */
  const cycles = [];

  /**
   * @param {string} current
   * @param {string[]} pathStack
   */
  function dfs(current, pathStack) {
    visited.add(current);
    recStack.add(current);
    pathStack.push(current);

    const neighbors = adj.get(current) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        dfs(neighbor, pathStack);
      } else if (recStack.has(neighbor)) {
        const cycleStartIndex = pathStack.indexOf(neighbor);
        if (cycleStartIndex !== -1) {
          cycles.push(pathStack.slice(cycleStartIndex).concat(neighbor));
        }
      }
    }

    pathStack.pop();
    recStack.delete(current);
  }

  for (const id of nodeMap.keys()) {
    if (!visited.has(id)) {
      dfs(id, []);
    }
  }

  return cycles;
}

/** Browser modules of the graph page, in the order they are joined. */
const PAGE_MODULES = ["math", "worlds", "physics", "guardians", "shaders", "renderer", "main"];
const PAGE_FOLDER = new URL("./incursion/", import.meta.url);

/** @param {string} name */
const readPagePart = (name) =>
  fs.readFileSync(new URL(name, PAGE_FOLDER), "utf8").replaceAll("\r\n", "\n");

/** @param {string} text */
const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Builds the graph page as one file that needs no network: styles, code, and data are all inside it.
 * @param {GraphNode[]} nodes
 * @param {GraphEdge[]} edges
 * @param {string[][]} cycles
 * @param {string} project Name shown as the page heading.
 * @returns {string}
 */
export function generateHtmlVisualizer(nodes, edges, cycles, project) {
  const indexOf = new Map(nodes.map((node, i) => [node.id, i]));
  const pairs = new Map(
    edges.map((edge) => {
      const pair = [indexOf.get(edge.source), indexOf.get(edge.target)];
      return [pair.join(), pair];
    }),
  );
  // Joining the modules into one script leaves no imports to resolve.
  const script = PAGE_MODULES.map((name) =>
    readPagePart(`${name}.mjs`)
      .replace(/^import [^;]*;\n/gm, "")
      .replace(/^export /gm, ""),
  ).join("\n");
  /** @type {Record<string, string>} */
  const parts = {
    title: escapeHtml(project),
    // Let a long name wrap after its separators.
    heading: escapeHtml(project).replace(/[-_.]/g, "$&<wbr>"),
    style: readPagePart("page.css"),
    // A file name can hold "<", which must not end the script element.
    data: JSON.stringify({ nodes, edges: [...pairs.values()], cycles }).replaceAll("<", "\\u003c"),
    script,
  };
  return readPagePart("page.html").replace(
    /\{\{(\w+)\}\}/g,
    (_, name) => parts[name] ?? "",
  );
}

/**
 * Generate Markdown report summary.
 * @param {GraphNode[]} nodes
 * @param {GraphEdge[]} edges
 * @param {string[][]} cycles
 * @returns {string}
 */
function generateMarkdownReport(nodes, edges, cycles) {
  const sortedByDegree = [...nodes].sort(
    (a, b) => b.inDegree + b.outDegree - (a.inDegree + a.outDegree),
  );

  const topHubs = sortedByDegree.slice(0, 10);
  const isolated = nodes.filter((n) => n.inDegree === 0 && n.outDegree === 0);

  const totalLines = nodes.reduce((sum, n) => sum + n.lineCount, 0);

  return `# Codebase Knowledge Graph Report

> Generated by Sauron AI Knowledge Graph Engine.
> Timestamp: ${new Date().toISOString()}

## System Overview

- **Total Analyzed Files (Nodes)**: ${nodes.length}
- **Total Dependencies (Edges)**: ${edges.length}
- **Total Lines of Code**: ${totalLines}
- **Detected Cycles**: ${cycles.length}
- **Isolated Modules**: ${isolated.length}

---

## High-Connectivity Hub Nodes (Top 10)

Files with the highest fan-in and fan-out:

| Module Path | Category | Inbound | Outbound | Total Degree | Lines |
| :--- | :--- | :--- | :--- | :--- | :--- |
${topHubs
  .map(
    (n) =>
      `| \`${n.id}\` | ${n.category} | ${n.inDegree} | ${n.outDegree} | **${n.inDegree + n.outDegree}** | ${n.lineCount} |`,
  )
  .join("\n")}

---

## Architectural Health & Circular Dependencies

${
  cycles.length === 0
    ? "- **Circular Dependencies**: 0 cycles detected. Clean acyclic hierarchy."
    : `### Detected Cycles (${cycles.length})\n\n` +
      cycles
        .map((c, i) => `${i + 1}. ${c.map((p) => `\`${p}\``).join(" -> ")}`)
        .join("\n")
}

---

## Interactive Visualization

Open the visual graph interface in any browser:

\`\`\`bash
# Open directly in browser
start .sauron/graph/graph.html
\`\`\`
`;
}

/**
 * Main execution routine for generating codebase knowledge graph.
 * @param {string} targetDir
 * @param {Object} options
 * @param {string} [options.outputDir]
 * @returns {{ nodes: GraphNode[], edges: GraphEdge[], cycles: string[][] }}
 */
export function buildCodebaseGraph(targetDir, options = {}) {
  const rootDir = path.resolve(targetDir);
  const outputDirectory = options.outputDir
    ? path.resolve(options.outputDir)
    : path.join(rootDir, ".sauron", "graph");

  const filePaths = scanSourceFiles(rootDir, rootDir);

  const nodeMap = new Map();
  const parsedFiles = [];

  for (const filePath of filePaths) {
    const parsed = parseFileSymbols(filePath, rootDir);
    nodeMap.set(parsed.node.id, parsed.node);
    parsedFiles.push(parsed);
  }

  const edges = [];

  for (const { node, rawImports } of parsedFiles) {
    for (const rawImport of rawImports) {
      const resolvedTarget = resolveImport(
        node.id,
        rawImport,
        nodeMap,
        rootDir,
      );
      if (resolvedTarget && resolvedTarget !== node.id) {
        edges.push({
          source: node.id,
          target: resolvedTarget,
          importPath: rawImport,
        });

        node.outDegree += 1;
        const targetNode = nodeMap.get(resolvedTarget);
        if (targetNode) {
          targetNode.inDegree += 1;
        }
      }
    }
  }

  const nodes = Array.from(nodeMap.values());
  const cycles = detectCycles(nodeMap, edges);

  if (!fs.existsSync(outputDirectory)) {
    fs.mkdirSync(outputDirectory, { recursive: true });
  }

  // 1. graph.json
  const graphJsonPath = path.join(outputDirectory, "graph.json");
  fs.writeFileSync(
    graphJsonPath,
    JSON.stringify(
      { nodes, edges, cycles, timestamp: new Date().toISOString() },
      null,
      2,
    ),
    "utf8",
  );

  // 2. graph-report.md
  const graphReportPath = path.join(outputDirectory, "graph-report.md");
  fs.writeFileSync(
    graphReportPath,
    generateMarkdownReport(nodes, edges, cycles),
    "utf8",
  );

  // 3. graph.html
  const graphHtmlPath = path.join(outputDirectory, "graph.html");
  fs.writeFileSync(
    graphHtmlPath,
    generateHtmlVisualizer(nodes, edges, cycles, path.basename(rootDir)),
    "utf8",
  );

  return { nodes, edges, cycles };
}
