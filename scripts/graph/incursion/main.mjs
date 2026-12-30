// @ts-check
/** @fileoverview Page logic: camera, pointer and keyboard input, the panel, and the frame loop. */
import { add, cross, dot, length, normalize, project, quatRotate, scale, sub } from "./math.mjs";
import { fractureWorld, layoutWorlds, rayPrism } from "./worlds.mjs";
import { Guardians } from "./guardians.mjs";
import { Incursion } from "./physics.mjs";
import { Renderer } from "./renderer.mjs";

/** @typedef {import("./math.mjs").Vec3} Vec3 */
/** @typedef {import("./math.mjs").Quat} Quat */
/** @typedef {import("./worlds.mjs").FileNode} FileNode */
/** @typedef {{ nodes: FileNode[], edges: Array<[number, number]>, cycles: string[][] }} Graph */

/** Colours of real architectural glass: sea green, bronze, grey, silver blue, champagne, green, copper, slate. */
const GLASS = ["#5f8f95", "#a07a4e", "#80898f", "#8ea9c2", "#b8a57c", "#6a9272", "#a3664a", "#56707f"];
const FOV = (36 * Math.PI) / 180;
const LIST_LIMIT = 40;

/** @param {string} id */
const byId = (id) => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element: ${id}`);
  return node;
};
/**
 * Creates an element. Text is always set as text, so file names can never become markup.
 * @template {keyof HTMLElementTagNameMap} T
 * @param {T} tag @param {string} name Class name. @param {Array<Node | string>} children
 */
const make = (tag, name, ...children) => {
  const node = document.createElement(tag);
  if (name) node.className = name;
  node.append(...children);
  return node;
};
/** @param {number} n @param {string} one @param {string} many */
const count = (n, one, many) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
/** @param {number} i */
const glassOf = (i) => GLASS[i % GLASS.length] ?? "#80898f";
/** @param {string} hex @returns {Vec3} */
const linear = (hex) => {
  /** @param {number} at */
  const part = (at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2;
  return [part(1), part(3), part(5)];
};

/** @type {Graph} */
const graph = JSON.parse(byId("graph-data").textContent ?? "{}");
const files = graph.nodes;
const worlds = layoutWorlds(files);
const shards = worlds.flatMap((world, i) => fractureWorld(files, world, i));
const shardOf = new Map(shards.map((shard, i) => [shard.file, i]));
/** @param {number} file */
const importsOf = (file) => graph.edges.filter(([from]) => from === file).map(([, to]) => to);
/** @param {number} file */
const importersOf = (file) => graph.edges.filter(([, to]) => to === file).map(([from]) => from);

/** @param {number} file */
const worldOf = (file) => shards[shardOf.get(file) ?? -1]?.world ?? -1;
/** @param {number} from @param {number} to World indexes. */
const linksBetween = (from, to) => graph.edges.filter(([a, b]) => worldOf(a) === from && worldOf(b) === to);
/** Imports that cross from one folder to another, busiest first. */
const crossings = (() => {
  /** @type {Map<string, { from: number, to: number, count: number }>} */
  const found = new Map();
  for (const [a, b] of graph.edges) {
    const from = worldOf(a);
    const to = worldOf(b);
    if (from === to) continue;
    const entry = found.get(`${from},${to}`) ?? { from, to, count: 0 };
    entry.count += 1;
    found.set(`${from},${to}`, entry);
  }
  return [...found.values()].sort((a, b) => b.count - a.count);
})();
/** @param {number} world */
const nameOf = (world) => worlds[world]?.name ?? "";

const canvas = /** @type {HTMLCanvasElement} */ (byId("scene"));
const query = /** @type {HTMLInputElement} */ (byId("query"));
const panel = byId("panel");
const content = byId("content");
const status = byId("status");
const tip = byId("tip");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const physics = new Incursion(worlds, shards);
/** @type {[number, number]} */
const NO_PAIR = [-1, -1];
const emphasis = { selected: -1, world: -1, pair: NO_PAIR, marks: new Float32Array(shards.length), still: calm.matches };
/** @type {Renderer | null} */
let renderer = null;
try {
  const lamps = new Float32Array(
    shards.map((shard) => Math.min(0.92, 0.07 + 0.2 * Math.log2(1 + (files[shard.file]?.inDegree ?? 0)))),
  );
  const links = graph.edges.flatMap(([from, to]) => {
    const a = shardOf.get(from);
    const b = shardOf.get(to);
    return a === undefined || b === undefined ? [] : [/** @type {[number, number]} */ ([a, b])];
  });
  renderer = new Renderer(canvas, shards, links, worlds.map((_, i) => linear(glassOf(i))), lamps);
} catch (error) {
  console.error(error);
  const notice = byId("notice");
  notice.textContent = "This browser cannot draw the 3D scene, because WebGL2 is off or not supported. The panel still lists every file.";
  notice.hidden = false;
  byId("reset").hidden = true;
}

/* Camera */

/** Middle and size of a sphere that holds these worlds. @param {Vec3[]} centers */
function frameOf(centers) {
  const [first] = centers;
  if (!first) return { middle: /** @type {Vec3} */ ([0, 0, 0]), radius: 2 };
  const low = [...first];
  const high = [...first];
  centers.forEach((center, i) => {
    const r = worlds[i]?.radius ?? 0;
    center.forEach((value, axis) => {
      low[axis] = Math.min(Number(low[axis]), value - r);
      high[axis] = Math.max(Number(high[axis]), value + r);
    });
  });
  /** @param {number} axis */
  const mid = (axis) => (Number(low[axis]) + Number(high[axis])) / 2;
  /** @type {Vec3} */
  const middle = [mid(0), mid(1), mid(2)];
  return { middle, radius: Math.max(2, ...centers.map((c, i) => length(sub(c, middle)) + (worlds[i]?.radius ?? 0))) };
}
const together = frameOf(physics.bodies.map((body) => body.rest));
const spread = frameOf(physics.bodies.map((body) => body.away));
/** The frame moves with the worlds, so the camera never has to catch up. */
const frameNow = () => frameOf(physics.bodies.map((body) => body.center));
const { middle } = together;
const reach = Math.max(together.radius, spread.radius) + 3;
/** Slightly to the left, so the gap between the two largest worlds is open to the viewer. */
const START = { yaw: -0.12, pitch: 0.12 };
const PARTING = "A guardian is pulling the worlds apart";
const guardians = new Guardians(physics, normalize([Math.sin(START.yaw), START.pitch, Math.cos(START.yaw)]));
const camera = { yaw: START.yaw - 0.5, pitch: 0.42, distance: reach * 7, target: middle, shift: 0 };
const goal = { ...START, distance: reach * 3, target: middle };

/** Width of the scene that the panel covers, as a fraction. */
const covered = () => {
  const p = panel.getBoundingClientRect();
  const c = canvas.getBoundingClientRect();
  return p.top < c.bottom - 1 && p.right > c.left ? Math.min(0.6, (p.right - c.left) / Math.max(1, c.width)) : 0;
};
/** Distance at which a sphere fills the free part of the view. @param {number} radius */
const fit = (radius) => {
  const tall = Math.tan(FOV / 2);
  const wide = (tall * canvas.clientWidth * (1 - covered())) / Math.max(1, canvas.clientHeight);
  return radius / Math.sin(Math.atan(Math.min(tall, wide)));
};
/** What the camera still follows by itself. Dragging takes over the angle, and zooming takes over the distance. */
const follow = { angle: true, frame: true };
const home = () => Object.assign(follow, { angle: true, frame: true });
const track = () => {
  if (follow.frame) {
    const { middle: target, radius } = frameNow();
    Object.assign(goal, { target, distance: fit(radius + 2.5) });
  }
  if (follow.angle) {
    // The separated worlds face forward, so the view turns to them as they part.
    const part = 1 - physics.spread;
    Object.assign(goal, { yaw: nearestTurn(START.yaw * part), pitch: 0.08 + (START.pitch - 0.08) * part });
  }
};
/** @returns {Vec3} */
const eye = () => [
  camera.target[0] + Math.sin(camera.yaw) * Math.cos(camera.pitch) * camera.distance,
  camera.target[1] + Math.sin(camera.pitch) * camera.distance,
  camera.target[2] + Math.cos(camera.yaw) * Math.cos(camera.pitch) * camera.distance,
];
/** @param {number} shard @returns {Vec3} */
const placeOf = (shard) => [
  Number(physics.position[shard * 3]),
  Number(physics.position[shard * 3 + 1]),
  Number(physics.position[shard * 3 + 2]),
];
/** @param {number} shard @returns {Quat} */
const poseOf = (shard) => [
  Number(physics.orientation[shard * 4]),
  Number(physics.orientation[shard * 4 + 1]),
  Number(physics.orientation[shard * 4 + 2]),
  Number(physics.orientation[shard * 4 + 3]),
];

/* Selection */

/** Towers linked to the open file, most used first. @type {number[]} */
let linkedShards = [];

function markShards() {
  const { selected, world, marks } = emphasis;
  if (selected >= 0) {
    const file = shards[selected]?.file ?? -1;
    marks.fill(-1);
    linkedShards = [...new Set([...importersOf(file), ...importsOf(file)])]
      .sort((a, b) => (files[b]?.inDegree ?? 0) - (files[a]?.inDegree ?? 0))
      .map((other) => shardOf.get(other) ?? 0);
    for (const other of linkedShards) marks[other] = 1;
    marks[selected] = 2;
  } else if (emphasis.pair[0] >= 0) {
    marks.fill(-1);
    for (const [from, to] of linksBetween(...emphasis.pair)) {
      marks[shardOf.get(from) ?? 0] = 1;
      marks[shardOf.get(to) ?? 0] = 1;
    }
  } else {
    shards.forEach((shard, i) => {
      marks[i] = world >= 0 && shard.world !== world ? -1 : 0;
    });
  }
}

/**
 * Direction to look from: beside the tower rather than above it, and never from inside another world.
 * Starts on the side the camera is already on.
 * @param {Vec3} at @param {Vec3} up @param {number} distance
 */
function clearView(at, up, distance) {
  const toward = normalize(sub(eye(), at));
  const side = normalize(sub(toward, scale(up, dot(toward, up) * 0.999)));
  const other = cross(up, side);
  let best = up;
  let room = -Infinity;
  for (const rise of [0.62, 1.1, 2]) {
    for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 2, -2, 3]) {
      const view = normalize(add(scale(up, rise), add(scale(side, Math.cos(turn) * 0.78), scale(other, Math.sin(turn) * 0.78))));
      const space = Math.min(
        ...physics.bodies.flatMap((body) =>
          [0.35, 0.65, 1].map((part) => length(sub(add(at, scale(view, distance * part)), body.center)) - body.radius),
        ),
      );
      if (space > 2.6) return view;
      if (space > room) [best, room] = [view, space];
    }
  }
  return best;
}

/** Fixed point to look at while a file is open, or null to follow its tower. @type {Vec3 | null} */
let watched = null;

/** @param {number} file */
function selectFile(file) {
  const shard = shardOf.get(file);
  const node = files[file];
  if (shard === undefined || !node) return;
  emphasis.selected = shard;
  emphasis.world = -1;
  emphasis.pair = NO_PAIR;
  markShards();
  showFile(file, node);
  const at = placeOf(shard);
  const up = quatRotate(poseOf(shard), [0, 0, 1]);
  Object.assign(follow, { angle: false, frame: false });
  goal.target = at;
  goal.distance = 9 + (shards[shard]?.height ?? 1) * 2;
  const linked = [...importsOf(file), ...importersOf(file)].map((other) => placeOf(shardOf.get(other) ?? 0));
  watched = null;
  if (physics.apart && linked.length) {
    // With the worlds apart there is room to show the file and everything it touches.
    const all = [at, ...linked];
    const target = scale(all.reduce(add), 1 / all.length);
    watched = target;
    goal.target = target;
    goal.distance = Math.min(fit(spread.radius + 2.5), Math.max(goal.distance, fit(Math.max(...all.map((p) => length(sub(p, target)))) + 3)));
  }
  const view = clearView(at, up, goal.distance);
  goal.yaw = nearestTurn(Math.atan2(view[0], view[2]));
  goal.pitch = Math.max(-1.3, Math.min(1.3, Math.asin(view[1])));
  status.textContent = `${node.label} selected`;
}

/** @param {number} world */
function selectWorld(world) {
  const same = emphasis.world === world;
  emphasis.selected = -1;
  emphasis.pair = NO_PAIR;
  emphasis.world = same ? -1 : world;
  markShards();
  const chosen = worlds[world];
  if (same || !chosen) home();
  else {
    follow.frame = false;
    Object.assign(goal, { target: chosen.center, distance: fit(chosen.radius + 2.4) });
  }
  for (const row of content.querySelectorAll(".world")) {
    row.setAttribute("aria-pressed", String(row.getAttribute("data-world") === String(emphasis.world)));
  }
  history.replaceState(null, "", emphasis.world < 0 || !chosen ? "#" : `#world=${encodeURIComponent(chosen.name)}`);
}

/** Shows only the imports that run from one folder to another. @param {number} from @param {number} to */
function selectPair(from, to) {
  const a = worlds[from];
  const b = worlds[to];
  if (!a || !b) return;
  setApart(true);
  // Someone who picks a pair wants to read it, not wait for it.
  physics.haste = 3;
  emphasis.selected = -1;
  emphasis.world = -1;
  emphasis.pair = [from, to];
  markShards();
  const across = length(sub(physics.bodies[from]?.away ?? middle, physics.bodies[to]?.away ?? middle));
  Object.assign(follow, { angle: true, frame: false });
  goal.distance = fit((across + a.radius + b.radius) / 2 + 2.5);
  showPair(from, to);
  status.textContent = `${a.name} uses ${b.name}`;
}

/** Holds the worlds apart, or lets them fall together again. @param {boolean} apart */
function setApart(apart) {
  physics.apart = apart;
  physics.haste = 1;
  byId("mode").textContent = apart ? "Start the incursion" : "Separate the worlds";
  // Without motion there is nothing to watch, so go straight to the end.
  if (calm.matches) physics.finish();
}

function reset() {
  emphasis.selected = -1;
  emphasis.world = -1;
  emphasis.pair = NO_PAIR;
  query.value = "";
  status.textContent = "";
  markShards();
  showOverview();
  home();
  history.replaceState(null, "", "#");
}

/** The same angle, written so the camera takes the short way round. @param {number} angle */
const nearestTurn = (angle) => angle + Math.round((camera.yaw - angle) / (Math.PI * 2)) * Math.PI * 2;

/* Panel */

/** @param {number} file @param {string} amount */
function fileRow(file, amount) {
  const node = files[file];
  const name = make("span", "name", make("span", "", node?.label ?? ""), make("span", "where", folderOf(node?.id ?? "")));
  const row = make("button", "row", name, make("span", "amount", amount));
  row.type = "button";
  row.addEventListener("click", () => selectFile(file));
  return make("li", "", row);
}
/** @param {string} id */
const folderOf = (id) => id.split("/").slice(0, -1).join("/") || "project root";

/** @param {string} title @param {string} name @param {HTMLElement[]} rows @param {number} total */
function listOf(title, name, rows, total) {
  const section = make("section", name, ...(title ? [make("h3", "", title)] : []), make("ul", "", ...rows));
  if (total > rows.length) section.append(make("p", "quiet", `Showing ${rows.length} of ${total.toLocaleString("en")}.`));
  return section;
}

function showOverview() {
  const folders = worlds.map((world, i) => {
    const pane = make("span", "pane");
    pane.style.setProperty("--glass", glassOf(i));
    const row = make("button", "row world", pane, make("span", "name", world.name), make("span", "amount", world.files.length.toLocaleString("en")));
    row.type = "button";
    row.dataset.world = String(i);
    row.setAttribute("aria-pressed", String(emphasis.world === i));
    row.setAttribute("aria-label", `${world.name}, ${count(world.files.length, "file", "files")}`);
    row.addEventListener("click", () => selectWorld(i));
    return make("li", "", row);
  });
  const hubs = files
    .map((file, i) => ({ i, links: file.inDegree + file.outDegree }))
    .filter((hub) => hub.links > 0)
    .sort((a, b) => b.links - a.links)
    .slice(0, 5);
  const parts = [
    make("section", "", make("h2", "", "Folders"), make("ul", "", ...folders)),
  ];
  if (crossings.length) {
    const rows = crossings.slice(0, 8).map(({ from, to, count: links }) => {
      const text = `${nameOf(from)} uses ${nameOf(to)}`;
      const row = make("button", "row", make("span", "name", text), make("span", "amount", links.toLocaleString("en")));
      row.type = "button";
      row.setAttribute("aria-label", `${text}, ${count(links, "import", "imports")}`);
      row.addEventListener("click", () => selectPair(from, to));
      return make("li", "", row);
    });
    const section = make("section", "", make("h2", "", "Between folders"), make("ul", "", ...rows));
    if (crossings.length > rows.length) section.append(make("p", "quiet", `Showing ${rows.length} of ${crossings.length}.`));
    parts.push(section);
  }
  if (hubs.length) {
    parts.push(make("section", "", make("h2", "", "Most connected files"), make("ul", "", ...hubs.map((hub) => fileRow(hub.i, String(hub.links))))));
  }
  const looped = [...new Set(graph.cycles.flat())].map((id) => files.findIndex((file) => file.id === id)).filter((i) => i >= 0);
  if (looped.length) {
    const rows = looped.slice(0, LIST_LIMIT).map((i) => fileRow(i, ""));
    const section = make("section", "", make("h2", "", "Files that import each other in a circle"), make("ul", "", ...rows));
    if (looped.length > rows.length) section.append(make("p", "quiet", `Showing ${rows.length} of ${looped.length}.`));
    parts.push(section);
  }
  parts.push(
    make("section", "", make("h2", "", "How to read it"),
      make("p", "", "Each world is a folder. Each tower is a file. Taller towers have more lines, and more lit windows mean more files import it. Lines are imports that cross between folders. Separate the worlds to see which folder uses which."),
      make("p", "", "Four guardians, Anchor, Tide, Loom, and Ember, live in their own small universe. Three fly in to keep the worlds from crashing. First the ionosphere is pulled into the gap, then glass hoops grow and close into a standing globe, and then Tide swims from inside one world to the next and draws the sea through it. When they tire, Ember comes to the middle and pushes the worlds apart, and the others hold on until that is done. Towers still break where the worlds come too close. The damage is only a picture. It says nothing about your code."),
      make("p", "quiet", "Drag to turn, scroll to zoom, and select a tower to open it. Arrow keys, plus, and minus work too.")),
  );
  content.replaceChildren(...parts);
}

/** @param {number} from @param {number} to */
function showPair(from, to) {
  /** @type {Map<number, number>} */
  const users = new Map();
  for (const [, file] of linksBetween(from, to)) users.set(file, (users.get(file) ?? 0) + 1);
  const rows = [...users].sort((a, b) => b[1] - a[1]);
  const heading = make("h2", "", `${nameOf(from)} uses ${nameOf(to)}`);
  heading.tabIndex = -1;
  content.replaceChildren(
    backButton(),
    make("section", "file", heading, make("p", "quiet", `Files in ${nameOf(to)}, with the number of files in ${nameOf(from)} that import each one.`)),
    listOf("", "", rows.slice(0, LIST_LIMIT).map(([file, links]) => fileRow(file, String(links))), rows.length),
  );
  panel.scrollTop = 0;
  heading.focus({ preventScroll: true });
}

function backButton() {
  const back = make("button", "text", "All folders");
  back.type = "button";
  back.addEventListener("click", reset);
  return back;
}

/** @param {number} file @param {FileNode} node */
function showFile(file, node) {
  /** @param {string} name @param {number} value */
  const fact = (name, value) => make("div", "", make("dt", "", name), make("dd", "", value.toLocaleString("en")));
  const heading = make("h2", "", node.label);
  heading.tabIndex = -1;
  const parts = [
    backButton(),
    make("section", "file", heading, make("p", "quiet path", folderOf(node.id)), make("dl", "facts", fact(node.lineCount === 1 ? "line" : "lines", node.lineCount))),
  ];
  const into = importersOf(file);
  const from = importsOf(file);
  if (into.length) parts.push(listOf(`Imported by ${into.length}`, "into", into.slice(0, LIST_LIMIT).map((i) => fileRow(i, "")), into.length));
  if (from.length) parts.push(listOf(`Imports ${from.length}`, "from", from.slice(0, LIST_LIMIT).map((i) => fileRow(i, "")), from.length));
  if (!into.length && !from.length) parts.push(make("p", "", "No imports to or from other files in this project."));
  for (const [title, names] of /** @type {Array<[string, string[]]>} */ ([["Functions", node.functions], ["Classes", node.classes], ["Types", node.types]])) {
    if (names.length) parts.push(make("section", "", make("h3", "", title), make("p", "symbols", names.join(", "))));
  }
  content.replaceChildren(...parts);
  panel.scrollTop = 0;
  if (panel.contains(document.activeElement) || document.activeElement === document.body) heading.focus({ preventScroll: true });
}

function search() {
  const text = query.value.trim().toLowerCase();
  if (!text) {
    reset();
    return;
  }
  /** @param {string[]} names */
  const some = (names) => names.some((name) => name.toLowerCase().includes(text));
  const found = files
    .map((file, i) => ({ file, i }))
    .filter(({ file }) => file.id.toLowerCase().includes(text) || some(file.functions) || some(file.classes) || some(file.types))
    .sort((a, b) => Number(b.file.label.toLowerCase().includes(text)) - Number(a.file.label.toLowerCase().includes(text)) || b.file.inDegree - a.file.inDegree);
  emphasis.selected = -1;
  emphasis.world = -1;
  emphasis.pair = NO_PAIR;
  emphasis.marks.fill(-1);
  for (const { i } of found) emphasis.marks[shardOf.get(i) ?? 0] = 1;
  home();
  status.textContent = found.length ? count(found.length, "file matches", "files match") : "Nothing matches. Try part of a file or function name.";
  content.replaceChildren(make("ul", "", ...found.slice(0, LIST_LIMIT).map(({ i }) => fileRow(i, ""))));
}

const lines = files.reduce((sum, file) => sum + file.lineCount, 0);
byId("summary").textContent = files.length
  ? `${count(files.length, "file", "files")}, ${count(lines, "line", "lines")}, and ${count(graph.edges.length, "import", "imports")} between them.`
  : "No source files were found here. Run the graph command from the root of a project.";

/* Pointer and keyboard */

/** Ray through a point of the canvas. @param {number} x @param {number} y */
function rayAt(x, y) {
  const from = eye();
  const forward = normalize(sub(camera.target, from));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const tall = Math.tan(FOV / 2);
  const nx = (x / canvas.clientWidth) * 2 - 1 - camera.shift;
  const ny = 1 - (y / canvas.clientHeight) * 2;
  const wide = (tall * canvas.clientWidth) / Math.max(1, canvas.clientHeight);
  return { from, ray: normalize(add(forward, add(scale(right, nx * wide), scale(up, ny * tall)))) };
}
/** Nearest plate under a point, or -1. @param {number} x @param {number} y */
function pick(x, y) {
  const { from, ray } = rayAt(x, y);
  let best = Infinity;
  let found = -1;
  for (const body of physics.bodies) {
    const o = sub(from, body.center);
    const b = dot(o, ray);
    const inner = body.radius - 0.35;
    const h = b * b - dot(o, o) + inner * inner;
    if (h > 0 && -b - Math.sqrt(h) > 0) best = Math.min(best, -b - Math.sqrt(h));
  }
  shards.forEach((shard, i) => {
    const at = sub(from, placeOf(i));
    const b = dot(at, ray);
    const bound = shard.reach + shard.height * 1.3;
    if (dot(at, at) - b * b > bound * bound) return;
    const q = poseOf(i);
    /** @type {Quat} */
    const back = [-q[0], -q[1], -q[2], q[3]];
    const o = quatRotate(back, at);
    const r = quatRotate(back, ray);
    const t = Math.min(rayPrism(o, r, shard.plate, -0.3, 0.05), rayPrism(o, r, shard.tower, 0, shard.height));
    if (t < best) {
      best = t;
      found = i;
    }
  });
  return found;
}

/** @type {Map<number, { x: number, y: number }>} */
const pointers = new Map();
let travelled = 0;
/** @type {{ x: number, y: number } | null} */
let hover = null;
canvas.addEventListener("pointerdown", (event) => {
  if (pointers.size === 0) travelled = 0;
  pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  const last = pointers.get(event.pointerId);
  hover = event.pointerType === "mouse" && !last ? { x: event.offsetX, y: event.offsetY } : null;
  if (!last) return;
  const dx = event.offsetX - last.x;
  const dy = event.offsetY - last.y;
  const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
  if (other) {
    const before = Math.hypot(last.x - other.x, last.y - other.y);
    const after = Math.hypot(event.offsetX - other.x, event.offsetY - other.y);
    zoom(before / Math.max(1, after));
  } else turnCamera(-dx * 0.006, dy * 0.006);
  travelled += Math.abs(dx) + Math.abs(dy);
  pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
});
canvas.addEventListener("pointerup", (event) => {
  const single = pointers.size === 1;
  pointers.delete(event.pointerId);
  if (!single || travelled > 6) return;
  const hit = pick(event.offsetX, event.offsetY);
  if (hit >= 0) selectFile(shards[hit]?.file ?? -1);
  else if (emphasis.selected >= 0 || emphasis.world >= 0 || emphasis.pair[0] >= 0) reset();
});
canvas.addEventListener("pointercancel", (event) => pointers.delete(event.pointerId));
canvas.addEventListener("pointerleave", () => {
  hover = null;
});
canvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  zoom(Math.exp(Math.max(-60, Math.min(60, event.deltaY)) * 0.0022));
}, { passive: false });

/** @param {number} factor */
function zoom(factor) {
  follow.frame = false;
  goal.distance = Math.max(3.5, Math.min(fit(frameNow().radius) * 2.2, goal.distance * factor));
}
/** @param {number} yaw @param {number} pitch */
function turnCamera(yaw, pitch) {
  follow.angle = false;
  goal.yaw += yaw;
  goal.pitch = Math.max(-1.35, Math.min(1.35, goal.pitch + pitch));
}
canvas.addEventListener("keydown", (event) => {
  /** @type {Record<string, () => void>} */
  const actions = {
    ArrowLeft: () => turnCamera(-0.15, 0),
    ArrowRight: () => turnCamera(0.15, 0),
    ArrowUp: () => turnCamera(0, 0.12),
    ArrowDown: () => turnCamera(0, -0.12),
    "+": () => zoom(0.85),
    "=": () => zoom(0.85),
    "-": () => zoom(1.18),
  };
  const action = actions[event.key];
  if (!action || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  action();
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") reset();
});
byId("reset").addEventListener("click", reset);
byId("mode").addEventListener("click", () => {
  setApart(!physics.apart);
  reset();
  if (!calm.matches) status.textContent = physics.apart ? PARTING : "The worlds are drifting together";
});
query.addEventListener("input", search);

/* Frames */

const names = worlds.map((world) => make("span", "", world.name));
const chosen = make("span", "chosen");
/** Names of the files linked to the open one. */
const linkedNames = Array.from({ length: 12 }, () => make("span", "linked"));
/** One label for each pair of folders, on the cable between them. */
const cables = (() => {
  /** @type {Map<string, { a: number, b: number, total: number, label: HTMLElement }>} */
  const found = new Map();
  for (const { from, to, count: links } of crossings) {
    const [a, b] = from < to ? [from, to] : [to, from];
    const cable = found.get(`${a},${b}`) ?? { a, b, total: 0, label: make("span", "cable") };
    cable.total += links;
    cable.label.append(make("div", "", `${nameOf(from)} \u2192 ${nameOf(to)}: ${links.toLocaleString("en")}`));
    found.set(`${a},${b}`, cable);
  }
  return [...found.values()].sort((x, y) => y.total - x.total).slice(0, 10);
})();
byId("names").append(...names, ...cables.map((cable) => cable.label), ...linkedNames, chosen);

/**
 * Puts a label over a point of the scene, unless it is off screen or on top of another label.
 * @param {HTMLElement} label @param {Float32Array} matrix @param {Vec3 | null} at
 * @param {Array<{ x: number, y: number, w: number }>} taken
 */
function placeLabel(label, matrix, at, taken) {
  const [x, y, , w] = at ? project(matrix, at) : [0, 0, 0, -1];
  const px = ((x / w) * 0.5 + 0.5) * canvas.clientWidth;
  const py = (0.5 - (y / w) * 0.5) * canvas.clientHeight;
  const half = label.offsetWidth / 2;
  const show =
    w > 0 &&
    px - half > covered() * canvas.clientWidth + 8 &&
    px + half < canvas.clientWidth - 8 &&
    py > 28 &&
    py < canvas.clientHeight - 60 &&
    taken.every((t) => Math.abs(t.x - px) > t.w + half + 6 || Math.abs(t.y - py) > 30);
  label.style.opacity = show ? "1" : "0";
  if (!show) return;
  label.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%)`;
  taken.push({ x: px, y: py, w: half });
}
/** Point just above a tower. @param {number} shard @returns {Vec3} */
const topOf = (shard) => add(placeOf(shard), quatRotate(poseOf(shard), [0, 0, (shards[shard]?.height ?? 0) + 0.6]));
/** Which side of its world each name is on. It changes only when the current side is blocked. */
const sides = worlds.map(() => -1);

/** @param {Float32Array} matrix */
function placeNames(matrix) {
  const { selected } = emphasis;
  chosen.textContent = files[shards[selected]?.file ?? -1]?.label ?? "";
  /** @type {Array<{ x: number, y: number, w: number }>} */
  const taken = [];
  placeLabel(chosen, matrix, selected >= 0 ? topOf(selected) : null, taken);
  const from = eye();
  // Only towers on this side of their world, because the others are hidden behind it.
  const facing = linkedShards.filter((shard) => {
    const body = physics.bodies[shards[shard]?.world ?? -1];
    const at = placeOf(shard);
    return body && dot(sub(at, body.center), sub(from, at)) > 0;
  });
  linkedNames.forEach((label, i) => {
    const shard = facing[i];
    const text = files[shards[shard ?? -1]?.file ?? -1]?.label ?? "";
    if (label.textContent !== text) label.textContent = text;
    placeLabel(label, matrix, selected >= 0 && shard !== undefined ? topOf(shard) : null, taken);
  });
  const edge = covered() * canvas.clientWidth;
  const discs = physics.bodies.map((body) => {
    const [x, y, , w] = project(matrix, body.center);
    const r = ((body.radius + 2.6) / (w * Math.tan(FOV / 2))) * 0.5 * canvas.clientHeight;
    return { x: ((x / w) * 0.5 + 0.5) * canvas.clientWidth, y: (0.5 - (y / w) * 0.5) * canvas.clientHeight, r, w };
  });
  const controls = byId("controls").getBoundingClientRect();
  const stage = canvas.getBoundingClientRect();
  /** True when a name at this place would sit under the buttons. @param {number} x @param {number} y @param {number} half */
  const hidden = (x, y, half) => y > controls.top - stage.top - 8 && x + half > controls.left - stage.left - 8;
  names.forEach((name, i) => {
    const disc = discs[i];
    if (!disc) return;
    const { w } = disc;
    const half = name.offsetWidth / 2;
    // Above the world, or below it when another world is in the way.
    /** @param {number} side */
    const spot = (side) => {
      const y = disc.y + side * disc.r + (side > 0 ? name.offsetHeight : 0);
      const free = discs.every((d, k) => k === i || Math.hypot(d.x - disc.x, d.y - y) > d.r * 0.85);
      return { y, fits: free && y > name.offsetHeight + 8 && y < canvas.clientHeight - 8 && !hidden(disc.x, y, half) };
    };
    const above = spot(-1);
    const below = spot(1);
    if (sides[i] === 1 ? !below.fits && above.fits : !above.fits && below.fits) sides[i] = -Number(sides[i]);
    const px = disc.x;
    // With no room on either side, the name goes over its own world.
    const py = !above.fits && !below.fits ? disc.y + name.offsetHeight / 2 : sides[i] === 1 ? below.y : above.y;
    const clear = taken.every((t) => Math.abs(t.x - px) > t.w + half + 8 || Math.abs(t.y - py) > 34);
    const inside = w > 0 && px - half > edge + 8 && px + half < canvas.clientWidth - 8 && py > 24 && py < canvas.clientHeight - 8 && !hidden(px, py, half);
    const wanted = emphasis.pair[0] >= 0 ? emphasis.pair.includes(i) : emphasis.world < 0 || emphasis.world === i;
    const show = clear && inside && emphasis.selected < 0 && wanted;
    name.style.opacity = show ? "1" : "0";
    name.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
    if (show) taken.push({ x: px, y: py, w: half });
  });
  const [one, two] = emphasis.pair;
  for (const { a, b, label } of cables) {
    const start = physics.bodies[a];
    const end = physics.bodies[b];
    const wanted =
      // The middle belongs to the fourth guardian until the flight home is over.
      physics.spread > 0.9 && guardians.all[3]?.power === 0 && selected < 0 && !query.value &&
      (one >= 0 ? Math.min(one, two) === a && Math.max(one, two) === b : emphasis.world < 0 || emphasis.world === a || emphasis.world === b);
    // Halfway between the two surfaces, not between the centres.
    const axis = start && end ? normalize(sub(end.center, start.center)) : null;
    const at = start && end && axis ? scale(add(add(start.center, scale(axis, start.radius)), sub(end.center, scale(axis, end.radius))), 0.5) : null;
    placeLabel(label, matrix, wanted ? at : null, taken);
  }
}

function showTip() {
  const hit = hover ? pick(hover.x, hover.y) : -1;
  canvas.classList.toggle("over", hit >= 0);
  const node = files[shards[hit]?.file ?? -1];
  tip.hidden = !node;
  if (!node || !hover) return;
  tip.textContent = `${node.id}, ${count(node.lineCount, "line", "lines")}`;
  const left = Math.min(hover.x + 16, canvas.clientWidth - tip.offsetWidth - 8);
  tip.style.transform = `translate(${left}px, ${Math.max(8, hover.y - tip.offsetHeight - 12)}px)`;
}

let last = 0;
let focus = reach * 3;
/** Recent frame times. A slow machine gets fewer pixels, not fewer files. @type {number[]} */
let pace = [];
/** How often the picture may sharpen again after another program slowed it down. */
let retries = 4;

/** @param {number} now */
function frame(now) {
  requestAnimationFrame(frame);
  if (!renderer || document.hidden) return;
  const seconds = Math.min(0.1, (now - last) / 1000);
  last = now;
  emphasis.still = calm.matches;
  // The worlds stop turning while a file is open, so its tower stays in view. The plates keep moving.
  physics.turning = emphasis.selected < 0;
  if (!calm.matches) {
    physics.advance(seconds);
    if (physics.clock === 0 && status.textContent === PARTING) status.textContent = "The worlds are apart";
    guardians.advance(Math.min(seconds, 1 / 15));
    // If nobody presses the button, the fourth guardian comes after the crash.
    if (guardians.overdue) {
      setApart(true);
      status.textContent = PARTING;
    }
  }
  const ease = calm.matches ? 1 : 1 - Math.exp(-seconds * 3.2);
  const [a, b] = emphasis.pair.map((world) => physics.bodies[world]);
  track();
  if (emphasis.selected >= 0) goal.target = watched ?? placeOf(emphasis.selected);
  else if (a && b) goal.target = scale(add(a.center, b.center), 0.5);
  else if (emphasis.world >= 0) goal.target = physics.bodies[emphasis.world]?.center ?? middle;
  camera.yaw += (goal.yaw - camera.yaw) * ease;
  camera.pitch += (goal.pitch - camera.pitch) * ease;
  camera.distance += (goal.distance - camera.distance) * ease;
  camera.shift += (covered() - camera.shift) * ease;
  camera.target = add(camera.target, scale(sub(goal.target, camera.target), ease));

  renderer.resize(canvas.clientWidth, canvas.clientHeight, Math.min(2, devicePixelRatio));
  const from = eye();
  // Sharp on the chosen tower, or on the near face of the worlds when nothing is chosen.
  const near = physics.bodies[Math.max(0, emphasis.world)];
  const depth = emphasis.selected >= 0 || !near ? camera.distance : length(sub(near.center, from)) - near.radius * 0.8;
  focus += (Math.max(1, depth) - focus) * ease;
  const view = { eye: from, target: camera.target, fov: FOV, shift: camera.shift, reach };
  // Strong blur suits a close view. From far away it would only hide the graph.
  renderer.draw(physics, view, emphasis, focus, Math.max(0.5, Math.min(1.8, 20 / camera.distance)), guardians);
  placeNames(renderer.camera(view, renderer.width / renderer.height).matrix);
  showTip();

  if (seconds < 0.1) pace.push(seconds);
  if (pace.length >= 45) {
    const typical = [...pace].sort((a, b) => a - b)[22] ?? 0;
    if (typical > 0.026 && renderer.detail > 0.5) renderer.detail *= 0.84;
    else if (typical < 0.013 && renderer.detail < 1 && retries > 0) {
      renderer.detail = 1;
      retries -= 1;
    }
    pace = [];
  }
}

// One world has nothing to collide with.
byId("mode").hidden = !renderer || worlds.length < 2;
byId("reset").hidden = !renderer || files.length === 0;
markShards();
showOverview();
if (files.length && renderer) {
  // People who ask for less motion start with the worlds apart and still.
  if (calm.matches) setApart(true);
  else physics.step(1 / 60);
  track();
  if (calm.matches) Object.assign(camera, goal);
  const wanted = /^#(?:world|galaxy)=(.+)$/.exec(location.hash)?.[1];
  const linked = worlds.findIndex((world) => wanted && world.name === decodeURIComponent(wanted));
  if (linked >= 0) selectWorld(linked);
  requestAnimationFrame(frame);
}
