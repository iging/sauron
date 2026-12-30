// @ts-check
/**
 * @fileoverview Motion of the worlds, their towers, and their plates. Worlds drift together and stop with an open
 * gap while a shield holds them. Without it they crash. A tower breaks when something hits it, or when the pull of
 * the other world tears it off. To part the worlds, a wave leaves the middle, and each world starts to move when
 * the wave reaches it. Needs no WebGL.
 */
import { add, cross, dot, length, normalize, quatAxis, quatMul, quatRotate, scale, smoothstep, sub } from "./math.mjs";
import { hash01, spreadWorlds } from "./worlds.mjs";

/** @typedef {import("./math.mjs").Vec3} Vec3 */
/** @typedef {import("./math.mjs").Quat} Quat */
/** @typedef {import("./worlds.mjs").World} World */
/** @typedef {import("./worlds.mjs").Shard} Shard */
/** @typedef {{ a: number, b: number, rest: number, last: number }} Pair Two worlds that will collide, with the gap at which they are held and the one after the crash. */
/** @typedef {Pair & { point: Vec3, axis: Vec3, gap: number, reach: number, heat: number, front: number, press: number }} Contact */
/** @typedef {{ home: Vec3, away: Vec3, rest: Vec3, fall: Vec3, center: Vec3, aside: Vec3, axis: Vec3, spin: number, turn: Quat, radius: number, open: number, flow: number }} Body */

const STEP = 1 / 60;
const BOUNCE = 0.2;
/** Seconds on the clock when the page opens, when the worlds reach the place where they are held, and when the crash ends. */
const OPENING = 14;
export const HOLD = 54;
export const END = HOLD + 45;
/** Speed of the wave that parts the worlds, and how long one world takes to move away. */
const WAVE_SPEED = 6;
const PART = 23;
/** Fastest that a world turns aside for another one. */
const ASIDE = 0.7;
/** Seconds between two checks for hits, and between two towers that the pull tears off. */
const LOOK = 0.15;
const TEAR = 2.8;
/** Fastest a plate may fly, and the most a collision may move it in one step. Big things move slowly. */
const TOP_SPEED = 0.9;
const NUDGE = 0.01;
const LOOSE = 0.06;

/** Direction in which a tower falls, as a part of a full turn. @param {Shard} shard */
export const fallOf = (shard) => (shard.seed * 17) % 1;

/** Middle of a box that holds every world. @param {World[]} worlds @param {Vec3[]} centers @returns {Vec3} */
function middleOf(worlds, centers) {
  /** @param {number} axis */
  const mid = (axis) => {
    const low = Math.min(...centers.map((center, i) => Number(center[axis]) - (worlds[i]?.radius ?? 0)));
    const high = Math.max(...centers.map((center, i) => Number(center[axis]) + (worlds[i]?.radius ?? 0)));
    return centers.length ? (low + high) / 2 : 0;
  };
  return [mid(0), mid(1), mid(2)];
}

/**
 * Moves worlds out until every pair has an open gap.
 * @param {Vec3[]} centers @param {number[]} radii @param {number} rounds @returns {Vec3[]}
 */
function openGaps(centers, radii, rounds) {
  const out = [...centers];
  for (let round = 0; round < rounds; round++) {
    let moved = 0;
    radii.forEach((a, i) => {
      radii.slice(i + 1).forEach((b, n) => {
        const k = i + 1 + n;
        const [from, to] = [out[i], out[k]];
        if (!from || !to) return;
        const across = sub(to, from);
        const short = a + b + Math.max(3.7, Math.min(6.4, (a + b) * 0.4)) - length(across);
        if (short <= 0) return;
        moved = Math.max(moved, short);
        const way = scale(normalize(across), short);
        out[i] = sub(from, scale(way, b / (a + b)));
        out[k] = add(to, scale(way, a / (a + b)));
      });
    });
    if (moved < 1e-3) break;
  }
  return out;
}

export class Incursion {
  /** @param {World[]} worlds @param {Shard[]} shards */
  constructor(worlds, shards) {
    this.time = 0;
    this.turning = true;
    this.turned = 0;
    /** True holds the worlds apart. The pieces then settle back into place. */
    this.apart = false;
    /** Seconds into the incursion. The page opens with the worlds already on their way. */
    this.clock = OPENING;
    this.rate = 1;
    /** True while someone keeps the worlds from crashing. They stop with the gap open. */
    this.shielded = false;
    /** True while the wave that parts the worlds has to wait. */
    this.wait = false;
    /** Seconds since that wave left. */
    this.pushed = 0;
    /** Above 1 when someone asked for one pair of folders and should not have to wait. */
    this.haste = 1;
    /** How far apart they are now, from 0 to 1. */
    this.spread = 1 - smoothstep(0, HOLD, this.clock);
    const away = spreadWorlds(worlds);
    const rest = openGaps(worlds.map((world) => world.center), worlds.map((world) => world.radius), 400);
    this.shards = shards;
    /** Shard numbers of each world. */
    this.members = worlds.map((_, w) => shards.flatMap((shard, i) => (shard.world === w ? [i] : [])));
    /** Tallest tower of each world. */
    this.tallest = this.members.map((list) => list.reduce((top, i) => Math.max(top, shards[i]?.height ?? 0), 0));
    /** @type {Body[]} */
    this.bodies = worlds.map((world, i) => {
      const seed = hash01(world.name);
      const nearest = worlds
        .filter((other) => other !== world)
        .sort(
          (a, b) =>
            length(sub(a.center, world.center)) - a.radius - (length(sub(b.center, world.center)) - b.radius),
        )[0];
      // The largest world holds still. The others are the ones that fall in.
      const pull = i > 0 && nearest ? scale(normalize(sub(nearest.center, world.center)), 0.55 * Math.min(world.radius, nearest.radius)) : /** @type {Vec3} */ ([0, 0, 0]);
      return {
        home: world.center,
        away: away[i] ?? world.center,
        rest: rest[i] ?? world.center,
        fall: add(world.center, pull),
        center: world.center,
        aside: [0, 0, 0],
        axis: normalize([seed - 0.5, 1, 0.35 - seed * 0.5]),
        spin: (i % 2 ? -1 : 1) * (0.018 + 0.05 / world.radius),
        turn: [0, 0, 0, 1],
        radius: world.radius,
        open: 0,
        flow: 0,
      };
    });
    /** Pairs that will collide, the largest first. @type {Pair[]} */
    this.pairs = this.bodies
      .flatMap((one, a) =>
        this.bodies.slice(a + 1).map((two, n) => {
          const sum = one.radius + two.radius;
          return { a, b: a + 1 + n, rest: length(sub(two.rest, one.rest)) - sum, last: length(sub(two.fall, one.fall)) - sum };
        }),
      )
      .filter((pair) => pair.last < 0)
      .sort((x, y) => this.sizeOf(y) - this.sizeOf(x));
    /** Middle of the worlds, held and apart. @type {[Vec3, Vec3]} */
    this.middles = [middleOf(worlds, rest), worlds.length === 2 ? middleOf(worlds, away) : [0, 0, 0]];
    const n = shards.length;
    this.offset = new Float32Array(n * 3);
    this.velocity = new Float32Array(n * 3);
    this.rotation = new Float32Array(n * 3);
    this.spin = new Float32Array(n * 3);
    this.position = new Float32Array(n * 3);
    this.orientation = new Float32Array(n * 4);
    /** @type {Contact[]} */
    this.contacts = [];
    /** 1 for each tower that was hit. */
    this.hit = new Uint8Array(n);
    /** How far each tower has come down, from 0 to 1, and how far its pieces have floated off since. */
    this.damage = new Float32Array(n);
    this.drift = new Float32Array(n);
    /** How far the ground under each tower has been torn up, from 0 to 1. */
    this.torn = new Float32Array(n);
    /** Towers that a falling neighbour will hit, with the time. @type {Array<{ shard: number, at: number }>} */
    this.falling = [];
    this.look = 0;
    /** Seconds until the next tower is torn off, for each pair. */
    this.tears = this.pairs.map(() => 0);
    /** Towers torn off so far, for each pair. Both sides lose them in turn. */
    this.lost = this.pairs.map(() => 0);
    /** @type {number[]} */
    this.loose = [];
    /** Tumbling axis of each plate. @type {Vec3[]} */
    this.tumble = shards.map((s) =>
      normalize([Math.sin(s.seed * 91), Math.cos(s.seed * 57), Math.sin(s.seed * 33 + 1)]),
    );
    this.carry = 0;
    this.moveWorlds(Infinity);
  }

  /** @param {{ a: number, b: number }} pair */
  sizeOf({ a, b }) {
    const [one, two] = [this.bodies[a]?.radius ?? 0, this.bodies[b]?.radius ?? 0];
    return Math.min(one, two) * 10 + Math.max(one, two);
  }

  /** The point that the worlds part from. @param {number} spread @returns {Vec3} */
  heart(spread) {
    return add(scale(this.middles[0], 1 - spread), scale(this.middles[1], spread));
  }

  /** How far the wave has travelled. */
  get wave() {
    return this.apart ? this.pushed * WAVE_SPEED : 0;
  }

  /** Runs fixed steps for the time that passed. @param {number} seconds */
  advance(seconds) {
    this.carry = Math.min(this.carry + seconds, STEP * 4);
    while (this.carry >= STEP) {
      this.step(STEP);
      this.carry -= STEP;
    }
  }

  /** Goes straight to the end of the current motion, for people who ask for less of it. */
  finish() {
    this.clock = this.apart ? 0 : END;
    for (const body of this.bodies) body.open = body.flow = 0;
    this.moveWorlds(Infinity);
    this.findContacts();
    this.falling = [];
    this.movePlates(0, true);
    for (const contact of this.contacts) {
      for (const { shard, clear } of this.facing(contact).flat()) if (clear < 0.05) this.hit[shard] = 1;
    }
    this.shards.forEach((_, i) => {
      if (this.apart) this.hit[i] = 0;
      this.damage[i] = Number(this.hit[i]);
      this.drift[i] = Number(this.hit[i]) * 0.5;
    });
    this.place();
  }

  /** @param {number} dt */
  step(dt) {
    this.time += dt;
    if (this.turning && !this.apart) this.turned += dt;
    if (!this.apart) this.pushed = 0;
    else if (!this.wait) this.pushed += dt * this.haste;
    this.part(dt);
    // Speed changes gradually, so neither button makes the worlds jump.
    const speed = this.apart || this.bodies.some((body) => body.open > 0) ? 0 : 1;
    this.rate += (speed - this.rate) * (1 - Math.exp(-dt * 1.2));
    const limit = this.shielded && this.clock <= HOLD ? HOLD : END;
    this.clock = Math.max(0, Math.min(limit, this.clock + this.rate * dt));
    this.moveWorlds(dt);
    this.findContacts();
    if (!this.apart) this.strike(dt);
    this.movePlates(dt, false);
    // Plates on their way home would jam against each other, so they pass through.
    if (!this.apart) this.collide();
    this.place();
  }

  /** Each world moves away by itself, once the wave has reached it. @param {number} dt */
  part(dt) {
    if (this.clock === 0) return;
    const from = this.heart(0);
    for (const body of this.bodies) {
      const reached = this.wave > Math.max(0.01, length(sub(body.rest, from)) - body.radius);
      const wanted = this.apart ? Number(reached) * this.haste : -1;
      body.flow += (wanted - body.flow) * (1 - Math.exp(-dt * 1.5));
      body.open = Math.max(0, Math.min(1, body.open + (body.flow * dt) / PART));
    }
    if (!this.bodies.every((body) => body.open === 1)) return;
    // Fully apart is the same place as the start of the incursion.
    this.clock = this.rate = 0;
    for (const body of this.bodies) body.open = body.flow = 0;
  }

  /** @param {number} dt */
  moveWorlds(dt) {
    const apart = 1 - smoothstep(0, HOLD, this.clock);
    const press = smoothstep(HOLD, END, this.clock);
    this.spread = 0;
    for (const body of this.bodies) {
      body.turn = quatAxis(body.axis, this.turned * body.spin);
      const near = add(scale(body.rest, 1 - press), scale(body.fall, press));
      const spread = 1 - (1 - apart) * (1 - smoothstep(0, 1, body.open));
      body.center = add(scale(near, 1 - spread), scale(body.away, spread));
      this.spread += spread / this.bodies.length;
    }
    // On the way in, worlds that would brush past each other go around, and they turn aside slowly.
    const centers = this.bodies.map((body) => body.center);
    const open = this.clock > HOLD ? centers : openGaps(centers, this.bodies.map((body) => body.radius), 6);
    this.bodies.forEach((body, i) => {
      const wanted = sub(open[i] ?? body.center, body.center);
      const turn = scale(sub(wanted, body.aside), 1 - Math.exp(-dt * 0.8));
      body.aside = add(body.aside, scale(turn, Math.min(1, (ASIDE * dt) / (length(turn) || 1))));
      body.center = add(body.center, body.aside);
    });
  }

  findContacts() {
    this.contacts = this.pairs.flatMap((pair) => {
      const a = this.bodies[pair.a];
      const b = this.bodies[pair.b];
      if (!a || !b) return [];
      const between = sub(b.center, a.center);
      const gap = length(between) - a.radius - b.radius;
      const heat = 1 - smoothstep(-0.9, pair.rest * 1.55 + 0.6, gap);
      if (heat <= 0) return [];
      const small = Math.min(a.radius, b.radius);
      const axis = normalize(between);
      // How far the crash has come. It follows the real movement of the worlds, not a timer.
      const press = this.clock > HOLD ? Math.max(0, Math.min(1, (pair.rest - gap) / (pair.rest - pair.last))) : 0;
      return [{
        ...pair,
        point: add(a.center, scale(axis, a.radius + gap / 2)),
        axis,
        gap,
        reach: (1.6 + small * 0.95) * (0.5 + 0.5 * press),
        heat,
        front: Math.max(0, gap) / 2 + small * (0.3 + 1.4 * press),
        press,
      }];
    });
  }

  /** Both ends of a tower, or null. @param {number} i @returns {{ foot: Vec3, top: Vec3 } | null} */
  tower(i) {
    const shard = this.shards[i];
    const body = this.bodies[shard?.world ?? -1];
    if (!shard || !body) return null;
    const up = quatRotate(body.turn, shard.dir);
    const foot = add(body.center, scale(up, body.radius));
    return { foot, top: add(foot, scale(up, shard.height)) };
  }

  /** Standing towers on each side that are close to the other world, with the space above them. @param {Contact} contact */
  facing({ a, b, gap }) {
    return [[a, b], [b, a]].map(([own = 0, other = 0]) => {
      const body = this.bodies[other];
      if (!body) return [];
      const limit = Math.max(gap, 0) + 0.6;
      return (this.members[own] ?? []).flatMap((shard) => {
        const tower = this.hit[shard] ? null : this.tower(shard);
        const clear = tower ? length(sub(tower.top, body.center)) - body.radius : Infinity;
        return tower && clear < limit ? [{ shard, clear, ...tower }] : [];
      });
    });
  }

  /** Finds the towers that touch something from the other world, and the next one that the pull tears off. @param {number} dt */
  strike(dt) {
    const due = this.falling.filter(({ at }) => at <= this.time);
    this.falling = this.falling.filter(({ at }) => at > this.time);
    for (const { shard } of due) this.breakTower(shard, false);
    this.look -= dt;
    if (this.look > 0) return;
    this.look = LOOK;
    for (const contact of this.contacts) {
      const [ones = [], twos = []] = this.facing(contact);
      for (const one of [...ones, ...twos]) if (one.clear < 0.05) this.breakTower(one.shard, true);
      const reach = this.tallest[contact.b] ?? 0;
      for (const one of ones) {
        if (one.clear > reach) continue;
        const wide = (this.shards[one.shard]?.reach ?? 0) * 0.45;
        for (const two of twos) {
          const room = wide + (this.shards[two.shard]?.reach ?? 0) * 0.45;
          const line = sub(two.top, two.foot);
          const touches = [0.5, 0.75, 1].some((part) => {
            const from = sub(add(one.foot, scale(sub(one.top, one.foot), part)), two.foot);
            const along = Math.max(0, Math.min(1, dot(from, line) / dot(line, line)));
            return length(sub(from, scale(line, along))) < room;
          });
          if (!touches) continue;
          this.breakTower(one.shard, true);
          this.breakTower(two.shard, true);
        }
      }
      const pair = this.pairs.findIndex(({ a, b }) => a === contact.a && b === contact.b);
      const left = Number(this.tears[pair]) - LOOK;
      this.tears[pair] = left;
      if (contact.gap > contact.rest + 1.5 || left > 0) continue;
      const sides = [ones, twos].map((list) => list.filter(({ shard }) => !this.hit[shard]).sort((x, y) => x.clear - y.clear)[0]);
      const next = sides[Number(this.lost[pair]) % 2] ?? sides[0] ?? sides[1];
      if (next) this.breakTower(next.shard, true);
      this.lost[pair] = Number(this.lost[pair]) + 1;
      this.tears[pair] = (TEAR + 1.6 * (this.shards[next?.shard ?? 0]?.seed ?? 0)) * Math.max(1, this.pairs.length * 0.45);
    }
  }

  /** @param {number} i @param {boolean} spreads True when the falling top may hit a neighbour. */
  breakTower(i, spreads) {
    const shard = this.shards[i];
    const body = this.bodies[shard?.world ?? -1];
    const tower = this.tower(i);
    if (!shard || !body || !tower || this.hit[i]) return;
    this.hit[i] = 1;
    if (!spreads) return;
    const angle = fallOf(shard) * Math.PI * 2;
    const way = quatRotate(quatMul(body.turn, shard.frame), [Math.cos(angle), Math.sin(angle), 0]);
    for (const other of this.members[shard.world] ?? []) {
      const foot = this.hit[other] ? null : this.tower(other)?.foot;
      if (!foot) continue;
      const to = sub(foot, tower.foot);
      const far = length(to);
      if (far < shard.height + 0.3 && dot(to, way) > far * 0.8) this.falling.push({ shard: other, at: this.time + 1.6 });
    }
  }

  /** @param {number} dt @param {boolean} instant */
  movePlates(dt, instant) {
    this.loose = [];
    this.shards.forEach((shard, i) => {
      const body = this.bodies[shard.world];
      if (!body) return;
      const up = quatRotate(body.turn, shard.dir);
      const ground = add(body.center, scale(up, body.radius));
      /** @type {Vec3} */
      let target = [0, 0, 0];
      /** @type {Vec3} */
      let lean = [0, 0, 0];
      let reached = 0;
      for (const contact of this.contacts) {
        if (contact.a !== shard.world && contact.b !== shard.world) continue;
        const from = sub(ground, contact.point);
        const far = length(from);
        // Plates are squeezed out sideways, away from the line between the two worlds.
        const side = normalize(sub(from, scale(contact.axis, dot(from, contact.axis))));
        // Before anything breaks, the ground shakes and the towers lean toward the other world.
        const near = Math.max(0, 1 - (far - Math.max(0, contact.gap) / 2) / (contact.reach * 1.2)) * contact.heat;
        const shake = near * 0.07 * Math.sin(this.time * (1.1 + shard.seed) + shard.seed * 40);
        const broken = (1 - smoothstep(-1.6, 0, far - contact.front + shard.seed * 1.4)) * smoothstep(0.05, 0.45, contact.press);
        target = add(target, add(scale(side, broken * (0.8 + 5.5 * shard.seed)), scale(up, shake + broken * (0.6 + 3.4 * ((shard.seed * 13) % 1)))));
        lean = add(lean, scale(cross(up, scale(contact.axis, contact.a === shard.world ? 1 : -1)), near * 0.16));
        reached = Math.max(reached, broken);
      }
      const mending = this.apart && (body.open > 0.4 || this.clock === 0);
      if (mending) {
        reached = 0;
        // Pieces come back in the order they left.
        if (Number(this.drift[i]) > 0) this.drift[i] = Math.max(0, Number(this.drift[i]) - dt / 4);
        else this.damage[i] = Math.max(0, Number(this.damage[i]) - dt / (4 + 3 * shard.seed));
        if (this.damage[i] === 0) this.hit[i] = 0;
      } else if (this.hit[i]) {
        this.damage[i] = Math.min(1, Number(this.damage[i]) + dt / (2.4 + 1.6 * shard.seed));
        if (this.damage[i] === 1) this.drift[i] = Math.min(1, Number(this.drift[i]) + dt / 50);
      }
      const hurt = Number(this.torn[i]);
      const torn = instant ? reached : hurt + (reached - hurt) * (1 - Math.exp(-dt * (mending ? 0.4 : 0.35)));
      this.torn[i] = torn;
      if (torn > 0.25 && !mending) this.hit[i] = 1;
      // A sound plate is held firmly. A broken one is almost free, so it floats off slowly.
      const [stiffness, damping] = mending ? [0.7, 1.7] : [11 * (1 - torn) ** 3 + 0.1, 5.2 * (1 - torn) ** 2 + 0.62];
      const axis = this.tumble[i] ?? up;
      const turn = torn * (0.4 + 2.6 * shard.seed);
      let away = 0;
      const pace = Math.hypot(Number(this.velocity[i * 3]), Number(this.velocity[i * 3 + 1]), Number(this.velocity[i * 3 + 2]));
      const limit = mending ? 1 : Math.min(1, TOP_SPEED / (pace || 1));
      for (let k = 0; k < 3; k++) {
        const j = i * 3 + k;
        const twisted = Number(axis[k]) * turn + Number(lean[k]) * (1 - torn);
        if (instant) {
          this.offset[j] = Number(target[k]);
          this.rotation[j] = twisted;
          this.velocity[j] = this.spin[j] = 0;
        }
        const push = stiffness * (Number(target[k]) - Number(this.offset[j])) - damping * Number(this.velocity[j]);
        this.velocity[j] = Number(this.velocity[j]) + push * dt;
        this.velocity[j] = Number(this.velocity[j]) * limit;
        this.offset[j] = Number(this.offset[j]) + Number(this.velocity[j]) * dt;
        const twist = stiffness * (twisted - Number(this.rotation[j])) - damping * Number(this.spin[j]);
        this.spin[j] = Number(this.spin[j]) + twist * dt;
        this.rotation[j] = Number(this.rotation[j]) + Number(this.spin[j]) * dt;
        this.position[j] = Number(ground[k]) + Number(this.offset[j]);
        away += Number(this.offset[j]) ** 2;
      }
      if (away > LOOSE * LOOSE && torn > 0.1) this.loose.push(i);
    });
  }

  /** Plates that broke loose bounce off each other and off the worlds. */
  collide() {
    const cell = 1.6;
    /** @type {Map<number, number[]>} */
    const grid = new Map();
    /** @param {number} x @param {number} y @param {number} z */
    const cellAt = (x, y, z) => ((x + 512) * 1024 + y + 512) * 1024 + z + 512;
    /** @param {number} i @returns {Vec3} */
    const at = (i) => [Number(this.position[i * 3]), Number(this.position[i * 3 + 1]), Number(this.position[i * 3 + 2])];
    for (const i of this.loose) {
      const shard = this.shards[i];
      if (!shard) continue;
      const p = at(i);
      this.bodies.forEach((body, w) => {
        if (w === shard.world) return;
        const away = sub(p, body.center);
        const depth = body.radius + shard.reach * 0.5 - length(away);
        if (depth > 0) this.push(i, normalize(away), depth * 0.03, 1);
      });
      const [x, y, z] = [Math.floor(p[0] / cell), Math.floor(p[1] / cell), Math.floor(p[2] / cell)];
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dz = -1; dz <= 1; dz++)
            for (const j of grid.get(cellAt(x + dx, y + dy, z + dz)) ?? []) {
              const other = this.shards[j];
              if (!other) continue;
              const gap = sub(p, at(j));
              const depth = (shard.reach + other.reach) * 0.5 - length(gap);
              if (depth <= 0) continue;
              const normal = normalize(gap);
              // Taller towers are heavier, so they move less.
              const share = other.height / (shard.height + other.height);
              this.push(i, normal, depth * 0.05, share);
              this.push(j, scale(normal, -1), depth * 0.05, 1 - share);
            }
      const key = cellAt(x, y, z);
      const list = grid.get(key);
      if (list) list.push(i);
      else grid.set(key, [i]);
    }
  }

  /** @param {number} i @param {Vec3} normal @param {number} depth @param {number} share */
  push(i, normal, depth, share) {
    /** @type {Vec3} */
    const v = [Number(this.velocity[i * 3]), Number(this.velocity[i * 3 + 1]), Number(this.velocity[i * 3 + 2])];
    const closing = Math.min(0, dot(v, normal));
    const kick = cross(normal, v);
    for (let k = 0; k < 3; k++) {
      const j = i * 3 + k;
      const move = Number(normal[k]) * Math.min(NUDGE, depth * share);
      this.offset[j] = Number(this.offset[j]) + move;
      this.position[j] = Number(this.position[j]) + move;
      this.velocity[j] = Number(this.velocity[j]) - Number(normal[k]) * closing * (1 + BOUNCE) * share;
      this.spin[j] = Number(this.spin[j]) + Number(kick[k]) * 0.25 * share;
    }
  }

  place() {
    this.shards.forEach((shard, i) => {
      const body = this.bodies[shard.world];
      if (!body) return;
      /** @type {Vec3} */
      const r = [Number(this.rotation[i * 3]), Number(this.rotation[i * 3 + 1]), Number(this.rotation[i * 3 + 2])];
      const angle = length(r);
      let q = quatMul(body.turn, shard.frame);
      if (angle > 1e-4) q = quatMul(quatAxis(scale(r, 1 / angle), angle), q);
      this.orientation.set(q, i * 4);
    });
  }
}
