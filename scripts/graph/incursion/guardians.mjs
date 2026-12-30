// @ts-check
/**
 * @fileoverview Four original guardians and the small universe they come from. Three of them hold the worlds
 * apart in a strict order: metal reroutes the ionosphere, wind releases seven glass hoops that grow and change, and the sea
 * rises through them while its guardian swims from inside one world to the next. The fourth joins them in the middle of the gap, shines like a star, and its wave
 * pushes each world away. The three let go only when every world is apart.
 * Each one is a moving body with limits on speed, acceleration, and turning. Needs no WebGL.
 */
import { add, cross, dot, length, normalize, quatAxis, quatFromBasis, quatMul, quatRotate, scale, smoothstep, sub } from "./math.mjs";
import { END, HOLD } from "./physics.mjs";

/** @typedef {import("./math.mjs").Vec3} Vec3 */
/** @typedef {import("./math.mjs").Quat} Quat */
/** @typedef {import("./physics.mjs").Incursion} Incursion */
/** @typedef {{ place: Vec3, velocity: Vec3, turn: Quat, right: Vec3, up: Vec3, forward: Vec3, power: number, force: number, there: boolean, fly: number, brake: number, work: number }} Guardian */
/** @typedef {{ a: number, b: number, point: Vec3, axis: Vec3, space: number }} Gap */
/** @typedef {{ hold: number, from: number, to: number, fills: number[] }} Crossing One way through a gap, and the gaps that fill with water on it. */
/** @typedef {"outside" | "enter" | "inside" | "gather" | "cross" | "surface" | "leave"} Phase */

/** Collisions that can be held at once. The largest come first. */
export const MAX_HOLDS = 12;
const [METAL, SEA, WIND, SUN_BEARER] = [0, 1, 2, 3];
/** Time on the clock of the worlds at which each of the three leaves home, one after the other. */
const LEAVE = [15, 24, 19];
/** Seconds that each stage takes. The next one starts only when the one before it is complete. */
const TAKES = { bend: 8, thrown: 3, grown: 7, changed: 4 };
/** Seconds that the sea guardian turns the water inside a world, and the most gaps that it crosses first. */
const GATHER = 1.6;
const MAX_CROSSINGS = 5;
/** The fourth comes without a call when the shield has failed this much, or when the ruins have stayed for some seconds. */
const CALL = 0.3;
const RUIN = 6;
const HOLDING = 30;
const FAILING = 20;
const WEIGHT = 3;
const CHARGE = 4;
/** Radians a second for a ring in place, which is one turn in four seconds, and for a guardian that turns around. */
const RING_SPIN = Math.PI / 2;
const TURN = 2.4;
/** Seconds for most of the way, and to reach full speed. */
const CRUISE = 6.6;
const PICKUP = 1.7;
/** Where each one stands around the gap, and how far its route swings to the side. */
const ANGLES = [1.15, -1.2, 0.25];
/** @type {Array<[number, number]>} */
const ROUTES = [[0.5, 0.16], [-0.34, -0.42], [0.1, 0.52], [-0.42, 0.24]];

/** @param {Vec3} a @param {Vec3} b @param {number} t @returns {Vec3} */
const between = (a, b, t) => add(scale(a, 1 - t), scale(b, t));
/** Part of v at a right angle to the axis. @param {Vec3} v @param {Vec3} axis @returns {Vec3} */
const across = (v, axis) => sub(v, scale(axis, dot(v, axis)));
/** Rotation whose y axis is up and whose z axis is close to front. @param {Vec3} up @param {Vec3} front @returns {Quat} */
const stance = (up, front) => {
  const y = normalize(up);
  const flat = across(front, y);
  const z = normalize(length(flat) > 0.05 ? flat : across([0.3, 0.2, 1], y));
  return quatFromBasis(cross(y, z), y, z);
};
/** Moves x toward a goal at a steady rate. @param {number} x @param {number} goal @param {number} step */
const toward = (x, goal, step) => (x < goal ? Math.min(goal, x + step) : Math.max(goal, x - step));

export class Guardians {
  /** @param {Incursion} physics @param {Vec3} view Direction from the scene to the opening camera. Nobody moves when it turns later. */
  constructor(physics, view) {
    this.physics = physics;
    this.view = view;
    const { bodies, pairs } = physics;
    /** @param {(body: typeof bodies[number]) => Vec3} at @param {number} spread */
    const sizeOf = (at, spread) => Math.max(2, ...bodies.map((body) => length(sub(at(body), physics.heart(spread))) + body.radius));
    /** Size of the scene. */
    this.reach = Math.max(sizeOf((body) => body.rest, 0), sizeOf((body) => body.away, 1));
    this.size = Math.max(2.3, Math.min(4.6, (pairs[0]?.rest ?? 3) * 0.76));
    const side = normalize(cross([0, 1, 0], view));
    const rise = cross(view, side);
    /** Where the guardians live: far behind the worlds, up and to the right. It never moves. */
    this.home = {
      place: add(physics.heart(0), scale(add(add(scale(side, 1.9), scale(rise, 2.3)), scale(view, -8)), this.reach)),
      radius: this.reach * 0.11,
    };
    const way = length(sub(this.home.place, physics.heart(0)));
    this.speed = way / CRUISE;
    this.thrust = this.speed / PICKUP;
    /** How far each stage has come, from 0 to 1. */
    this.stage = { bend: 0, thrown: 0, grown: 0, changed: 0, sea: 0 };
    /** Seconds of the hold, how far the shield has failed, and whether it is used up. */
    this.held = 0;
    this.fail = 0;
    this.spent = false;
    /** True while the three put everything back: after the worlds are apart, or after a crash. */
    this.releasing = false;
    /** Whether the fourth has already come during this incursion. */
    this.called = false;
    /** Seconds since the crash ended. */
    this.ruined = 0;
    /** How far the fourth has taken the weight and gathered light. */
    this.weight = 0;
    this.charge = 0;
    /** Angle that the rings have turned. */
    this.spun = 0;
    /** The light of the fourth guardian. */
    this.star = { glow: 0, push: 0 };
    /** @type {Gap[]} */
    this.holds = [];
    this.posts = this.choosePosts();
    this.route = this.chooseRoute();
    /** How far the sea has crossed each gap, and where its guardian is on the route. */
    this.levels = pairs.slice(0, MAX_HOLDS).map(() => 0);
    this.leg = 0;
    this.phase = /** @type {Phase} */ ("outside");
    this.gathered = 0;
    /** @type {Guardian[]} */
    this.all = Array.from({ length: 4 }, () => ({
      place: this.home.place, velocity: [0, 0, 0], turn: stance([0, 1, 0], view), right: [1, 0, 0], up: [0, 1, 0], forward: view,
      power: 0, force: 0, there: false, fly: 0, brake: 0, work: 0,
    }));
    this.measure();
  }

  /** How much of the ionosphere feeds the gaps, from 0 to 1. */
  get shield() {
    return smoothstep(0, 1, this.stage.bend) * (1 - 0.85 * this.fail);
  }

  /** Radius of a hoop when it unfolds, and of one that spans the gap. It comes from the gap, never from a world. */
  get sizes() {
    const { rest = 3, a = 0, b = 0 } = this.physics.pairs[0] ?? {};
    const small = Math.min(this.physics.bodies[a]?.radius ?? 3, this.physics.bodies[b]?.radius ?? 3);
    return { arm: this.size * 0.045, full: Math.min(rest * 0.62, small * 0.85) };
  }

  /** Whether nobody called the fourth, and the others cannot hold much longer or have failed. */
  get overdue() {
    return !this.physics.apart && ((!this.called && this.fail > CALL) || this.ruined > RUIN);
  }

  /** Radius of the rings now. */
  get ring() {
    const { arm, full } = this.sizes;
    return arm + (full - arm) * smoothstep(0, 1, this.stage.grown) * (1 - 0.35 * this.fail);
  }

  /** The gap of each collision, the largest first. */
  measure() {
    const { bodies, pairs } = this.physics;
    this.holds = pairs.slice(0, MAX_HOLDS).flatMap((pair, i) => {
      // The sea crosses a gap from the world that its guardian enters.
      const swap = i > 0 && this.route.some(({ from, fills, hold }) => hold === i && from === pair.b && fills.includes(i));
      const [a, b] = swap ? [pair.b, pair.a] : [pair.a, pair.b];
      const [one, two] = [bodies[a], bodies[b]];
      if (!one || !two) return [];
      const line = sub(two.center, one.center);
      const axis = normalize(line);
      const space = length(line) - one.radius - two.radius;
      return [{ a, b, point: add(one.center, scale(axis, one.radius + space / 2)), axis, space }];
    });
  }

  /** One open place beside the largest gap for each of the three. They are chosen once, from the opening view. @returns {Vec3[]} */
  choosePosts() {
    const { bodies, pairs } = this.physics;
    const [pair] = pairs;
    const [one, two] = [bodies[pair?.a ?? 0], bodies[pair?.b ?? 1]];
    if (!pair || !one || !two) return ANGLES.map(() => this.home.place);
    const axis = normalize(sub(two.rest, one.rest));
    const point = add(one.rest, scale(axis, one.radius + pair.rest / 2));
    const u = normalize(across(this.view, axis));
    const v = cross(axis, u);
    const room = 2.6 + this.size * 0.5;
    const start = Math.max(this.sizes.full + this.size * 0.6, Math.sqrt(Math.max(0, ...[one, two].map(({ radius }) => (radius + room) ** 2 - (radius + pair.rest / 2) ** 2))));
    /** @type {Vec3[]} */
    const posts = [];
    for (const wanted of ANGLES) {
      let best = { place: point, cost: Infinity };
      for (const far of [1, 1.25, 1.6, 2.1]) {
        for (let i = 0; i < 36; i++) {
          const angle = (i / 36) * Math.PI * 2;
          const place = add(point, scale(add(scale(u, Math.cos(angle)), scale(v, Math.sin(angle))), start * far));
          let cost = (1 - Math.cos(angle - wanted)) * 2 + (far - 1) * 1.5;
          for (const body of bodies) {
            // Outside every world, both while they are held and after the crash.
            const open = Math.min(length(sub(place, body.rest)), length(sub(place, body.fall))) - body.radius;
            if (open < room) cost += 6 + (room - open) * 4;
            const to = sub(body.rest, place);
            const hidden = dot(to, this.view) > 0 && length(across(to, this.view)) < body.radius + this.size * 0.4;
            if (hidden) cost += 3;
          }
          for (const other of posts) cost += Math.max(0, 2 - length(sub(place, other)) / this.size) * 4;
          if (cost < best.cost) best = { place, cost };
        }
      }
      posts.push(best.place);
    }
    return posts;
  }

  /** The way of the sea guardian: through one gap after another, and back. Inside a world it goes from mouth to mouth. @returns {Crossing[]} */
  chooseRoute() {
    const pairs = this.physics.pairs.slice(0, MAX_HOLDS);
    const [first] = pairs;
    if (!first) return [];
    /** @type {Crossing[]} */
    const route = [{ hold: 0, from: first.a, to: first.b, fills: [0] }];
    const seen = new Set([first.a, first.b]);
    const filled = new Set([0]);
    let here = first.b;
    while (filled.size < Math.min(MAX_CROSSINGS, pairs.length)) {
      // The nearest empty gap that can be reached through gaps that already hold water.
      /** @type {Array<{ world: number, way: Crossing[] }>} */
      const open = [{ world: here, way: [] }];
      const been = new Set([here]);
      /** @type {Crossing[] | null} */
      let found = null;
      for (let next = open.shift(); next && !found; next = open.shift()) {
        const { world, way } = next;
        for (const [hold, { a, b }] of pairs.entries()) {
          if (a !== world && b !== world) continue;
          const other = a === world ? b : a;
          if (!filled.has(hold)) {
            found = [...way, { hold, from: world, to: other, fills: [hold] }];
            break;
          }
          if (!been.has(other)) {
            been.add(other);
            open.push({ world: other, way: [...way, { hold, from: world, to: other, fills: [] }] });
          }
        }
      }
      const last = found?.at(-1);
      if (!found || !last) break;
      route.push(...found);
      filled.add(last.hold);
      seen.add(last.to);
      here = last.to;
    }
    // Any other gap fills together with one on the way.
    pairs.forEach((_, i) => {
      if (!filled.has(i)) route.filter(({ fills }) => fills.length > 0)[i % filled.size]?.fills.push(i);
    });
    return [...route, ...route.map(({ hold, from, to }) => ({ hold, from: to, to: from, fills: [] })).reverse()];
  }

  /** Where the sea guardian is on its way now. @returns {Crossing | undefined} */
  get crossing() {
    return this.route[this.leg % Math.max(1, this.route.length)];
  }

  /** A place inside a world, under the mouth of a gap. @param {number} world @param {Vec3} point @returns {Vec3} */
  under(world, point) {
    const body = this.physics.bodies[world];
    if (!body) return point;
    return add(body.center, scale(normalize(sub(point, body.center)), Math.max(0, body.radius - this.size * 0.8)));
  }

  /**
   * Takes the sea guardian into the worlds, through the water, and out again. The sea follows it across each gap.
   * @param {Guardian} guardian @param {number} dt @returns {boolean} False when it is outside and flies like the others.
   */
  travel(guardian, dt) {
    const { physics, stage } = this;
    const stay = stage.changed === 1 && physics.clock > 0 && !this.releasing && this.fail < 0.5;
    if (this.phase === "outside") {
      if (!stay || !guardian.there) return false;
      this.phase = "enter";
      this.leg = 0;
    }
    const step = this.crossing;
    const gap = this.holds[step?.hold ?? -1];
    if (!step || !gap) return false;
    // It leaves through the gap it is closest to.
    if (!stay && this.phase !== "leave") this.phase = this.phase === "inside" || this.phase === "gather" ? "surface" : "leave";
    const [start, end] = [this.under(step.from, gap.point), this.under(step.to, gap.point)];
    const goal = { enter: gap.point, leave: gap.point, inside: start, surface: start, gather: start, cross: end }[this.phase] ?? gap.point;
    this.slip(guardian, goal, this.size * (this.phase === "cross" || this.phase === "gather" ? 0.95 : 2.4), dt);
    const near = length(sub(goal, guardian.place)) < this.size * 0.2;
    /** @param {number} level */
    const fill = (level) => {
      for (const i of step.fills) this.levels[i] = Math.max(this.levels[i] ?? 0, level);
    };
    if (this.phase === "gather") {
      // Inside the world it turns the water until the sea breaks through the ground.
      this.gathered = toward(this.gathered, 1, dt / (step.fills.length > 0 ? GATHER : 0.1));
      fill(0.12 * this.gathered);
      if (this.gathered === 1) this.phase = "cross";
    } else if (this.phase === "cross") {
      const line = sub(end, start);
      fill(Math.min(0.99, Math.max(0.12, dot(sub(guardian.place, start), line) / (dot(line, line) || 1))));
      if (near) {
        fill(1);
        this.leg = (this.leg + 1) % this.route.length;
        this.phase = "inside";
      }
    } else if (near) {
      if (this.phase === "leave") this.phase = "outside";
      else if (this.phase === "enter") this.phase = "inside";
      else if (this.phase === "surface") this.phase = "leave";
      else {
        this.gathered = 0;
        this.phase = "gather";
      }
    }
    return true;
  }

  /** Swims to a goal in a straight line, head first. @param {Guardian} guardian @param {Vec3} goal @param {number} pace @param {number} dt */
  slip(guardian, goal, pace, dt) {
    const to = sub(goal, guardian.place);
    const wish = scale(normalize(to), Math.min(pace, length(to) * 3));
    // It swims around the fourth guardian, who stands in the middle of the water.
    const sun = this.all[SUN_BEARER];
    const apartFrom = sun && sun.power > 0 ? sub(guardian.place, sun.place) : null;
    const close = apartFrom ? smoothstep(this.size * 1.1, this.size * 0.5, length(apartFrom)) : 0;
    const aside = apartFrom ? normalize(add(across(apartFrom, normalize(to)), scale(normalize(across([0.1, -1, 0.2], normalize(to))), this.size * 0.05))) : wish;
    const change = scale(sub(add(wish, scale(aside, close * pace * 1.2)), guardian.velocity), 4);
    guardian.velocity = add(guardian.velocity, scale(change, dt * Math.min(1, this.thrust / (length(change) || 1))));
    guardian.place = add(guardian.place, scale(guardian.velocity, dt));
    const swim = smoothstep(0.1, 0.6, length(guardian.velocity) / (this.size * 0.95));
    guardian.fly += (swim - guardian.fly) * (1 - Math.exp(-dt * 3));
    guardian.brake += (0 - guardian.brake) * (1 - Math.exp(-dt * 3));
    const along = normalize(guardian.velocity);
    this.face(guardian, stance(add(scale([0, 1, 0], 1 - guardian.fly), scale(along, guardian.fly * 1.2)), this.view), dt);
    guardian.there = true;
  }

  /** Where the fourth one works: in the largest gap, inside the hoops, then in the middle of all worlds as they open. @returns {Vec3} */
  heartOfWork() {
    const { physics } = this;
    const [gap] = this.holds;
    if (!gap) return physics.heart(physics.spread);
    return this.outside(between(gap.point, physics.heart(physics.spread), smoothstep(0.1, 0.7, physics.spread)), this.size * 0.55);
  }

  /** The closest place that has this much room from every world. @param {Vec3} spot @param {number} room */
  outside(spot, room) {
    const { bodies } = this.physics;
    let place = spot;
    for (let round = 0; round < 8; round++) {
      for (const { center, radius } of bodies) {
        const out = sub(place, center);
        if (length(out) < radius + room) place = add(center, scale(normalize(out), radius + room));
      }
    }
    // Between worlds that overlap there may be no open place at all. Then step out toward the opening view.
    const closed = () => bodies.some(({ center, radius }) => length(sub(place, center)) < radius + room * 0.9);
    for (let i = 0; i < 200 && closed(); i++) place = add(place, scale(this.view, room * 0.25));
    return place;
  }

  /** Runs the stages of the hold and of the separation. @param {number} dt */
  direct(dt) {
    const { physics, stage, all } = this;
    if (physics.clock === 0) {
      this.held = this.fail = 0;
      this.spent = this.called = false;
    }
    this.ruined = !physics.apart && physics.clock >= END ? this.ruined + dt : 0;
    /** @param {keyof typeof TAKES} name @param {boolean} ready */
    const run = (name, ready) => {
      if (ready) stage[name] = toward(stage[name], 1, dt / TAKES[name]);
    };
    // After a crash there is no gap left to hold.
    if (!physics.apart && physics.clock > HOLD && this.fail === 0 && stage.sea < 1) this.spent = true;
    if (physics.clock === 0 || this.spent) this.releasing = true;
    // While the fourth is on its way, the others go on with their work.
    if (!this.releasing && (!physics.apart || physics.wait)) {
      run("bend", all[METAL]?.there === true);
      run("thrown", stage.bend === 1 && all[WIND]?.there === true);
      run("grown", stage.thrown === 1);
      run("changed", stage.grown === 1);
    }
    if (!physics.apart && !this.releasing) {
      if (stage.sea === 1 && physics.clock >= HOLD) this.held += dt;
      if (this.held > HOLDING) this.fail = toward(this.fail, 1, dt / FAILING);
      if (this.fail === 1) this.spent = true;
    }
    physics.shielded = !this.spent && this.fail === 0;

    const called = physics.apart && physics.clock > 0;
    if (called) this.called = true;
    this.weight = called ? toward(this.weight, 1, all[SUN_BEARER]?.there ? dt / WEIGHT : 0) : 0;
    // With the fourth beside them, the others get their strength back.
    if (this.weight === 1 && !this.spent) this.fail = toward(this.fail, 0, dt / 6);
    // Everyone lets go in the opposite order.
    if (this.releasing) {
      this.levels = this.levels.map((level) => toward(level, 0, dt / 2));
      stage.bend = toward(stage.bend, 0, dt / 3.8);
      if (stage.changed > 0) stage.changed = toward(stage.changed, 0, dt);
      else if (stage.grown > 0) stage.grown = toward(stage.grown, 0, dt / 1.7);
      else stage.thrown = toward(stage.thrown, 0, dt / 1.3);
    }
    stage.sea = this.levels.reduce((sum, level) => sum + level, 0) / Math.max(1, this.levels.length);
    if (Object.values(stage).every((part) => part === 0)) this.releasing = this.spent;
    this.charge = called ? toward(this.charge, 1, this.weight === 1 ? dt / CHARGE : 0) : 0;
    physics.wait = this.charge < 1;
    this.spun += dt * RING_SPIN * (1 + 1.6 * this.fail);
  }

  /** Whether this one should be away from home. @param {number} k */
  wanted(k) {
    const { physics, stage } = this;
    if (k === SUN_BEARER) return physics.apart && physics.clock > 0;
    const own = [stage.bend, stage.sea, stage.thrown][k] ?? 0;
    if (this.releasing || physics.clock === 0) return own > 0;
    return physics.apart ? (this.all[k]?.power ?? 0) > 0 : physics.clock >= (LEAVE[k] ?? 0);
  }

  /** A point to fly at that leads around every world on the way. @param {Vec3} from @param {Vec3} goal @returns {Vec3} */
  around(from, goal) {
    let aim = goal;
    this.physics.bodies.forEach(({ center, radius }, i) => {
      const safe = Math.min(radius + Math.min(3, this.physics.tallest[i] ?? 0) + this.size * 0.5, length(sub(goal, center)) * 0.97);
      const to = sub(aim, from);
      const way = normalize(to);
      const along = dot(sub(center, from), way);
      if (along <= 0 || along >= length(to)) return;
      const miss = sub(add(from, scale(way, along)), center);
      if (length(miss) < safe) aim = add(center, scale(normalize(length(miss) > 0.01 ? miss : [0, 1, 0]), safe * 1.2));
    });
    return aim;
  }

  /** Moves one guardian by its own thrust. @param {Guardian} guardian @param {number} k @param {Vec3} goal @param {Vec3} work Point to look at in place. @param {number} dt */
  move(guardian, k, goal, work, dt) {
    const before = guardian.velocity;
    const to = sub(goal, guardian.place);
    const far = length(to);
    const way = normalize(sub(this.around(guardian.place, goal), guardian.place));
    // The route swings to one side while the goal is far away, so no two of them fly in formation.
    const [aside, rise] = ROUTES[k] ?? [0, 0];
    let swing = smoothstep(0.12, 0.75, far / (this.speed * CRUISE));
    /** Pushes away from a world that is too close. @type {Vec3} */
    let off = [0, 0, 0];
    for (const { center, radius } of this.physics.bodies) {
      const out = sub(guardian.place, center);
      const clear = length(out) - radius;
      swing *= smoothstep(this.size, this.size * 4, clear);
      const wanted = Math.max(this.size * 0.3, Math.min(this.size * 0.8, length(sub(goal, center)) - radius));
      off = add(off, scale(normalize(out), 2.5 * (1 - smoothstep(wanted * 0.5, wanted, clear))));
    }
    const side = normalize(cross([0, 1, 0], way));
    const heading = normalize(add(add(way, off), add(scale(side, aside * swing), scale(cross(way, side), rise * swing))));
    const pace = Math.min(this.speed, Math.sqrt(1.3 * this.thrust * far), far * 1.5);
    const change = scale(sub(scale(heading, pace), before), 2.5);
    const limit = Math.min(1, this.thrust / (length(change) || 1));
    const thrust = scale(change, limit);
    guardian.velocity = add(before, scale(thrust, dt));
    guardian.place = add(guardian.place, scale(guardian.velocity, dt));

    const quick = length(guardian.velocity) / this.speed;
    const slowing = Math.max(0, -dot(thrust, normalize(guardian.velocity)) / this.thrust);
    // Head first at speed. Before arrival they swing upright and put their legs forward.
    const flying = smoothstep(0.1, 0.4, quick) * (1 - 0.95 * smoothstep(0.35, 0.8, slowing) * smoothstep(0.75, 0.45, quick));
    const braking = smoothstep(0.25, 0.8, slowing) * smoothstep(0.05, 0.3, quick);
    guardian.fly += (flying - guardian.fly) * (1 - Math.exp(-dt * 3));
    guardian.brake += (braking - guardian.brake) * (1 - Math.exp(-dt * 3));
    const along = normalize(guardian.velocity);
    const bank = scale(across(thrust, along), 1.3 / this.thrust);
    const look = normalize(sub(work, guardian.place));
    const upright = add([0, 1, 0], scale(along, -0.55 * guardian.brake));
    const goalTurn = stance(
      add(scale(upright, 1 - guardian.fly), scale(along, guardian.fly * 1.2)),
      add(scale(look, 1 - guardian.fly), scale(add([0, 1, 0], bank), -guardian.fly)),
    );
    this.face(guardian, goalTurn, dt);
    guardian.there = guardian.there ? far < this.size * 2 : far < this.size * 0.3 && quick < 0.06;
  }

  /** Turns toward a stance, never faster than the limit. @param {Guardian} guardian @param {Quat} goalTurn @param {number} dt */
  face(guardian, goalTurn, dt) {
    const [x, y, z, w] = guardian.turn;
    const rest = quatMul(goalTurn, [-x, -y, -z, w]);
    const flip = rest[3] < 0 ? -1 : 1;
    const angle = 2 * Math.acos(Math.min(1, Math.abs(rest[3])));
    if (angle > 1e-4) {
      const turned = quatMul(quatAxis(normalize([rest[0] * flip, rest[1] * flip, rest[2] * flip]), Math.min(angle * 3.5 * dt, TURN * dt)), guardian.turn);
      const size = Math.hypot(...turned);
      guardian.turn = [turned[0] / size, turned[1] / size, turned[2] / size, turned[3] / size];
    }
    guardian.right = quatRotate(guardian.turn, [1, 0, 0]);
    guardian.up = quatRotate(guardian.turn, [0, 1, 0]);
    guardian.forward = quatRotate(guardian.turn, [0, 0, 1]);
  }

  /** @param {number} dt */
  shine(dt) {
    const out = Number(this.all[SUN_BEARER]?.power);
    const { apart, pushed, clock } = this.physics;
    const burst = apart && clock > 0 && this.charge === 1 ? smoothstep(0, 1.6, pushed) * Math.exp(-Math.max(0, pushed - 1.6) / 6) : 0;
    const target = out * (0.4 + 0.4 * this.weight + 0.3 * smoothstep(0, 1, this.charge)) + burst * 0.9;
    // It swells and fades. It never flickers.
    this.star.glow += (target - this.star.glow) * (1 - Math.exp(-dt * 2));
    this.star.push += (Number(this.charge === 1 && clock > 0) - this.star.push) * (1 - Math.exp(-dt * 1.2));
  }

  /** @param {number} seconds */
  advance(seconds) {
    const { physics } = this;
    if (physics.pairs.length === 0) return;
    const total = seconds * physics.haste;
    const steps = Math.max(1, Math.ceil(total * 60 - 1e-6));
    for (let i = 0; i < steps; i++) this.step(total / steps);
  }

  /** @param {number} dt */
  step(dt) {
    const { physics } = this;
    this.measure();
    this.direct(dt);
    const point = this.holds[0]?.point ?? physics.heart(0);
    this.all.forEach((guardian, k) => {
      const wanted = this.wanted(k);
      if (!wanted && guardian.power === 0) return;
      guardian.power = 1;
      // A world that drifts through a post pushes its guardian aside for a while.
      const post = k === SUN_BEARER ? this.heartOfWork() : this.outside(this.posts[k] ?? point, this.size * 0.8);
      // Nobody hovers perfectly still.
      const time = physics.time * (0.5 + k * 0.11) + k * 2;
      const sway = scale([Math.sin(time * 0.7), Math.sin(time), Math.cos(time * 0.6)], 0.05 * this.size);
      const goal = wanted ? add(post, sway) : this.home.place;
      if (k !== SEA || !this.travel(guardian, dt)) this.move(guardian, k, goal, k === SUN_BEARER ? add(guardian.place, this.view) : point, dt);
      if (!wanted && length(sub(guardian.place, this.home.place)) < this.home.radius) {
        Object.assign(guardian, { place: this.home.place, velocity: [0, 0, 0], power: 0, there: false, fly: 0, brake: 0 });
      }
      const started = [this.stage.bend, this.stage.sea, this.stage.thrown, this.weight][k] ?? 0;
      const working = guardian.there && wanted && (started > 0 || k === METAL);
      guardian.work = toward(guardian.work, Number(working), dt / 1.4);
      guardian.force = smoothstep(0, 1, guardian.work) * (k === SUN_BEARER ? 1 : 1 - 0.65 * this.fail);
    });
    this.shine(dt);
  }
}
