// @ts-check
/**
 * @fileoverview Turns the graph into worlds. One world per top-level folder, one Voronoi plate per file.
 * Everything here is deterministic: the same graph always gives the same worlds.
 */
import { add, cross, dot, length, normalize, quatFromBasis, scale, sub } from "./math.mjs";

/** @typedef {import("./math.mjs").Vec3} Vec3 */
/** @typedef {import("./math.mjs").Quat} Quat */
/** @typedef {[number, number]} Point */
/** @typedef {{ id: string, label: string, category: string, lineCount: number, functions: string[], classes: string[], types: string[], inDegree: number, outDegree: number }} FileNode */
/** @typedef {{ name: string, files: number[], radius: number, center: Vec3 }} World */
/**
 * @typedef {Object} Shard
 * @property {number} file Index into the file list.
 * @property {number} world Index into the world list.
 * @property {Vec3} dir Direction from the world centre.
 * @property {Quat} frame Rotation from plate space (z is up) to world space.
 * @property {Point[]} plate Outline of the ground plate.
 * @property {Point[]} tower Outline of the tower.
 * @property {number} height Tower height, from the line count.
 * @property {number} reach Radius of a sphere that holds the plate.
 * @property {number} seed Stable random value from 0 to 1.
 */

/** Surface area given to each file. */
const PLATE_AREA = 1.6;
const PLATE_GAP = 0.05;
/** More worlds than this would be too small to read, so the smallest share one. */
const MAX_WORLDS = 40;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** FNV-1a hash as a fraction from 0 to 1. @param {string} text */
export function hash01(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x2c1b3c6d);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
}

/** Evenly spread directions on a sphere. @param {number} count @returns {Vec3[]} */
export function spherePoints(count) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * i + 1) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * GOLDEN_ANGLE;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
}

/**
 * Groups files by folder and places the worlds so that each one presses against another.
 * @param {FileNode[]} files
 * @returns {World[]}
 */
export function layoutWorlds(files) {
  /** @type {Map<string, number[]>} */
  const groups = new Map();
  files.forEach((file, i) => {
    const list = groups.get(file.category);
    if (list) list.push(i);
    else groups.set(file.category, [i]);
  });
  let sorted = [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  if (sorted.length > MAX_WORLDS) {
    const rest = sorted.slice(MAX_WORLDS - 1).flatMap(([, list]) => list);
    sorted = [...sorted.slice(0, MAX_WORLDS - 1), ["other folders", rest]];
  }

  /** @type {World[]} */
  const worlds = [];
  // Flattened towards the camera plane, so worlds sit side by side instead of behind each other.
  const directions = spherePoints(180).map((p) => normalize([p[0], p[1] * 0.75, p[2] * 0.45]));
  const preferred = normalize([-0.8, 0.42, 0.35]);
  for (const [name, list] of sorted) {
    const radius = Math.max(1.15, Math.sqrt((list.length * PLATE_AREA) / (4 * Math.PI)));
    /** @type {{ center: Vec3, cost: number } | null} */
    let best = null;
    for (const anchor of worlds) {
      for (const direction of directions) {
        const center = add(anchor.center, scale(direction, anchor.radius + radius + 0.5));
        const clear = worlds.every(
          (other) =>
            other === anchor || length(sub(center, other.center)) > other.radius + radius + 2.2,
        );
        if (!clear) continue;
        const side = worlds.length === 1 ? -dot(direction, preferred) * radius : 0;
        const cost = length(center) + Math.abs(center[2]) * 0.4 + side * 3;
        if (!best || cost < best.cost) best = { center, cost };
      }
    }
    worlds.push({ name, files: list, radius, center: best ? best.center : [0, 0, 0] });
  }
  return worlds;
}

/**
 * Places the same worlds apart, on a ring that faces the camera. The empty middle is where their links cross.
 * Each world keeps the direction it had, so none of them crosses the path of another.
 * @param {World[]} worlds
 * @returns {Vec3[]}
 */
export function spreadWorlds(worlds) {
  const gap = 7;
  const [first, second] = worlds;
  if (!first || worlds.length === 1) return worlds.map(() => [0, 0, 0]);
  if (!second || worlds.length === 2) {
    const half = (first.radius + (second?.radius ?? 0)) / 2 + gap;
    return [[half, 0, 0], [-half, 0, 0]];
  }
  /** Angle that a world takes up on a ring of this size. @param {World} world @param {number} ring */
  const width = (world, ring) => 2 * Math.asin(Math.min(1, (world.radius + gap / 2) / ring));
  /** @param {number} ring */
  const total = (ring) => worlds.reduce((sum, world) => sum + width(world, ring), 0);
  let ring = first.radius + gap;
  while (total(ring) > Math.PI * 2) ring *= 1.04;
  const spare = (Math.PI * 2 - total(ring)) / worlds.length;
  const middle = scale(worlds.reduce((sum, world) => add(sum, world.center), /** @type {Vec3} */ ([0, 0, 0])), 1 / worlds.length);
  const placed = worlds
    .map((world, i) => ({ i, world, was: Math.atan2(world.center[1] - middle[1], world.center[0] - middle[0]), angle: 0 }))
    .sort((a, b) => a.was - b.was);
  let end = 0;
  for (const slot of placed) {
    const own = width(slot.world, ring) + spare;
    slot.angle = end + own / 2;
    end += own;
  }
  // Turn the ring to where the worlds already are.
  const turn = Math.atan2(
    placed.reduce((sum, { was, angle }) => sum + Math.sin(was - angle), 0),
    placed.reduce((sum, { was, angle }) => sum + Math.cos(was - angle), 0),
  );
  /** @type {Vec3[]} */
  const out = [];
  for (const { i, angle } of placed) out[i] = [Math.cos(angle + turn) * ring * 1.2, Math.sin(angle + turn) * ring, 0];
  return out;
}

/**
 * Gives neighbouring positions to files from the same subfolder, by halving both lists together.
 * @param {number[]} order File indexes sorted by path.
 * @param {Vec3[]} points
 * @returns {Map<number, Vec3>}
 */
function assignPoints(order, points) {
  /** @type {Map<number, Vec3>} */
  const out = new Map();
  /** @param {number[]} items @param {Vec3[]} spots */
  const split = (items, spots) => {
    const [item] = items;
    const [spot] = spots;
    if (item === undefined || !spot) return;
    if (items.length === 1) {
      out.set(item, spot);
      return;
    }
    const spread = [0, 1, 2].map((axis) => {
      const values = spots.map((p) => Number(p[axis]));
      return Math.max(...values) - Math.min(...values);
    });
    const axis = spread.indexOf(Math.max(...spread));
    const ranked = [...spots].sort((a, b) => Number(a[axis]) - Number(b[axis]));
    const half = items.length >> 1;
    split(items.slice(0, half), ranked.slice(0, half));
    split(items.slice(half), ranked.slice(half));
  };
  split(order, points);
  return out;
}

/** Keeps the part of a convex polygon where a*x + b*y <= c. @param {Point[]} polygon @param {number} a @param {number} b @param {number} c */
function clip(polygon, a, b, c) {
  /** @type {Point[]} */
  const out = [];
  polygon.forEach((p, i) => {
    const q = polygon[(i + 1) % polygon.length] ?? p;
    const dp = a * p[0] + b * p[1] - c;
    const dq = a * q[0] + b * q[1] - c;
    if (dp <= 0) out.push(p);
    if (dp < 0 !== dq < 0 && dp !== dq) {
      const t = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
}

/** @param {Point[]} polygon @returns {Point[]} */
function dropShortEdges(polygon) {
  return polygon.filter((p, i) => {
    const q = polygon[(i + 1) % polygon.length] ?? p;
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.04;
  });
}

/**
 * Cuts one world into its Voronoi plates.
 * @param {FileNode[]} files
 * @param {World} world
 * @param {number} index
 * @returns {Shard[]}
 */
export function fractureWorld(files, world, index) {
  const { radius } = world;
  const count = world.files.length;
  const spacing = Math.sqrt((4 * Math.PI) / count);
  const points = spherePoints(count).map((p, i) => {
    /** @param {string} axis */
    const jitter = (axis) => (hash01(`${world.name}${i}${axis}`) - 0.5) * spacing * 0.75;
    return count < 4 ? p : normalize([p[0] + jitter("x"), p[1] + jitter("y"), p[2] + jitter("z")]);
  });
  /** @param {number} i */
  const pathOf = (i) => files[i]?.id ?? "";
  const order = [...world.files].sort((a, b) => pathOf(a).localeCompare(pathOf(b)));
  const spots = assignPoints(order, points);
  const nearest = Math.cos(Math.min(Math.PI, spacing * 3.4));
  const limit = Math.min(1.1, (Math.sqrt(PLATE_AREA) * 0.95) / radius);

  /** @type {Shard[]} */
  const shards = [];
  for (const [file, dir] of spots) {
    const node = files[file];
    if (!node) continue;
    const u = normalize(cross(Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], dir));
    const v = cross(dir, u);
    /** @type {Point[]} */
    let polygon = Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      return [Math.cos(a) * limit, Math.sin(a) * limit];
    });
    // On the plane that touches the sphere here, the border with each neighbour is a straight line.
    for (const other of points) {
      const d = dot(dir, other);
      if (other === dir || d < nearest) continue;
      const a = dot(other, u);
      const b = dot(other, v);
      polygon = clip(polygon, a, b, 1 - d - (Math.hypot(a, b) * PLATE_GAP) / radius);
    }
    let plate = dropShortEdges(polygon.map((p) => [p[0] * radius, p[1] * radius]));
    if (plate.length < 3) plate = [[-0.2, -0.2], [0.2, -0.2], [0, 0.25]];
    const cx = plate.reduce((sum, p) => sum + p[0], 0) / plate.length;
    const cy = plate.reduce((sum, p) => sum + p[1], 0) / plate.length;
    const seed = hash01(node.id);
    const fill = 0.5 + 0.2 * seed;
    const height = Math.min(0.35 + 0.44 * Math.log2(1 + node.lineCount / 24), radius * 1.1);
    shards.push({
      file,
      world: index,
      dir,
      frame: quatFromBasis(u, v, dir),
      plate,
      tower: plate.map((p) => [cx + (p[0] - cx) * fill, cy + (p[1] - cy) * fill]),
      height,
      reach: Math.max(...plate.map((p) => Math.hypot(p[0], p[1]))),
      seed,
    });
  }
  return shards;
}

/** @param {Point} p @param {number} s @returns {Point} */
const scaleTo = (p, s) => [p[0] * s, p[1] * s];

/** Distance along the outline at which the edge from p to q starts, or null when it is not on the outline. @param {Point[]} outline @param {Point} p @param {Point} q */
function alongEdge(outline, p, q) {
  let along = 0;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length] ?? a;
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    /** @param {Point} at */
    const off = (at) => Math.abs((b[0] - a[0]) * (at[1] - a[1]) - (b[1] - a[1]) * (at[0] - a[0])) / width;
    if (off(p) < 1e-6 && off(q) < 1e-6) return along + Math.hypot(p[0] - a[0], p[1] - a[1]);
    along += width;
  }
  return null;
}

/** Kinds of surface, read by the fragment shader. */
const KIND = { ground: 0, glass: 1, roof: 2, broken: 3 };
export const FLOATS_PER_VERTEX = 14;
const PLATE_DEPTH = 0.42;
const PLATE_TOP = 0.05;

/**
 * Builds one mesh for every plate and tower. Vertices stay in plate space and carry their shard number,
 * so the vertex shader can move each piece as a rigid body.
 * @param {Shard[]} shards
 * @returns {Float32Array} Position, normal, facade coordinates, shard number, surface kind, and the middle and number of the piece.
 */
export function buildShardMesh(shards) {
  /** @type {number[]} */
  const out = [];
  // Towers are stacked from separate pieces, so they can come apart. Large projects get fewer of them.
  const [most, floor, halves] = shards.length > 2500 ? [2, 0.7, false] : shards.length > 500 ? [5, 0.5, false] : [7, 0.36, true];
  shards.forEach((shard, id) => {
    /** Middle and number of the piece being built. Piece 0 is the plate. */
    let block = [0, 0, 0, 0];
    /** @param {Point[]} polygon @param {(p: Point) => number} z @param {boolean} up @param {number} kind */
    const cap = (polygon, z, up, kind) => {
      /** @param {number} i @returns {Vec3} */
      const at = (i) => {
        const p = polygon[i] ?? [0, 0];
        return [p[0], p[1], z(p)];
      };
      const n = normalize(cross(sub(at(1), at(0)), sub(at(2), at(0))));
      const s = up ? 1 : -1;
      for (let i = 1; i < polygon.length - 1; i++) {
        for (const k of up ? [0, i, i + 1] : [0, i + 1, i]) {
          const p = at(k);
          out.push(...p, n[0] * s, n[1] * s, n[2] * s, p[0], p[1], id, kind, ...block);
        }
      }
    };
    /**
     * @param {Point[]} low @param {Point[]} high @param {number} z0 @param {(p: Point) => number} z1 @param {number} kind
     * @param {Array<number | null>} [starts] Where each wall starts along the facade, or null for a wall inside the tower.
     */
    const walls = (low, high, z0, z1, kind, starts) => {
      let along = 0;
      low.forEach((a, i) => {
        const j = (i + 1) % low.length;
        const b = low[j] ?? a;
        const c = high[j] ?? b;
        const d = high[i] ?? a;
        const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
        /** @type {Vec3} */
        const pa = [a[0], a[1], z0];
        /** @type {Vec3} */
        const pb = [b[0], b[1], z0];
        /** @type {Vec3} */
        const pc = [c[0], c[1], z1(c)];
        /** @type {Vec3} */
        const pd = [d[0], d[1], z1(d)];
        const n = normalize(cross(sub(pb, pa), sub(pd, pa)));
        /** @type {Array<[Vec3, number]>} */
        const quad = [[pa, along], [pb, along + width], [pc, along + width], [pa, along], [pc, along + width], [pd, along]];
        const start = starts?.[i];
        for (const [p, x] of quad) out.push(...p, ...n, x - along + (start ?? along), p[2] - PLATE_TOP, id, start === null ? KIND.broken : kind, ...block);
        along += width;
      });
    };
    const { plate, tower, height, seed } = shard;
    const tip = 0.8 + 0.2 * ((seed * 7) % 1);
    const lean = (seed - 0.5) * 1.1;
    const turn = seed * 40;
    /** @param {Point} p */
    const roof = (p) => height + lean * (p[0] * Math.cos(turn) + p[1] * Math.sin(turn));
    const root = plate.map((p) => /** @type {Point} */ ([p[0] * 0.72, p[1] * 0.72]));
    walls(root, plate, -PLATE_DEPTH, () => PLATE_TOP, KIND.broken);
    cap(root, () => -PLATE_DEPTH, false, KIND.broken);
    cap(plate, () => PLATE_TOP, true, KIND.ground);
    const blocks = Math.max(2, Math.min(most, Math.round(height / floor)));
    const rise = height - PLATE_TOP;
    const middle = scaleTo(tower.reduce((sum, p) => [sum[0] + p[0], sum[1] + p[1]], /** @type {Point} */ ([0, 0])), 1 / tower.length);
    let number = 0;
    for (let k = 0; k < blocks; k++) {
      const [low, high] = [PLATE_TOP + (rise * k) / blocks, PLATE_TOP + (rise * (k + 1)) / blocks];
      const [wide, narrow] = [1 + ((tip - 1) * k) / blocks, 1 + ((tip - 1) * (k + 1)) / blocks];
      const last = k === blocks - 1;
      const angle = seed * 60 + k * 1.9;
      const [nx, ny] = [Math.cos(angle), Math.sin(angle)];
      const line = nx * middle[0] + ny * middle[1];
      const parts = halves ? [clip(tower, nx, ny, line), clip(tower, -nx, -ny, -line)] : [tower];
      for (const part of parts) {
        if (part.length < 3) continue;
        const own = scaleTo(part.reduce((sum, p) => [sum[0] + p[0], sum[1] + p[1]], /** @type {Point} */ ([0, 0])), wide / part.length);
        number += 1;
        block = [...own, (low + high) / 2, number];
        // The windows run on across the cut, so a whole tower shows no seam.
        const starts = part.map((p, i) => alongEdge(tower, p, part[(i + 1) % part.length] ?? p));
        const [bottom, top] = [part.map((p) => scaleTo(p, wide)), part.map((p) => scaleTo(p, narrow))];
        walls(bottom, top, low, last ? roof : () => high, KIND.glass, starts);
        cap(bottom, () => low, false, KIND.broken);
        cap(top, last ? roof : () => high, true, last ? KIND.roof : KIND.broken);
      }
    }
  });
  return new Float32Array(out);
}

/**
 * Distance along a ray to an upright prism, or Infinity. The ray is in plate space.
 * @param {Vec3} origin @param {Vec3} ray @param {Point[]} polygon Counter-clockwise. @param {number} low @param {number} high
 */
export function rayPrism(origin, ray, polygon, low, high) {
  let near = 0;
  let far = Infinity;
  /** Keeps the part of the ray where start + t * slope <= 0. @param {number} start @param {number} slope */
  const cut = (start, slope) => {
    if (Math.abs(slope) < 1e-9) {
      if (start > 0) far = -1;
    } else if (slope > 0) far = Math.min(far, -start / slope);
    else near = Math.max(near, -start / slope);
  };
  cut(low - origin[2], -ray[2]);
  cut(origin[2] - high, ray[2]);
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length] ?? a;
    const nx = b[1] - a[1];
    const ny = a[0] - b[0];
    cut((origin[0] - a[0]) * nx + (origin[1] - a[1]) * ny, ray[0] * nx + ray[1] * ny);
  });
  return near <= far ? near : Infinity;
}
