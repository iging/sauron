// @ts-check
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateHtmlVisualizer } from "../../scripts/graph/generate-graph.mjs";
import { length, normalize, sub } from "../../scripts/graph/incursion/math.mjs";
import { Guardians, MAX_HOLDS } from "../../scripts/graph/incursion/guardians.mjs";
import { END, HOLD, Incursion } from "../../scripts/graph/incursion/physics.mjs";
import { fractureWorld, layoutWorlds, spreadWorlds } from "../../scripts/graph/incursion/worlds.mjs";

/** @param {string} category @param {number} count */
const make = (category, count) =>
  Array.from({ length: count }, (_, i) => ({
    id: `${category}/file${i}.ts`,
    label: `file${i}.ts`,
    type: "file",
    category,
    lineCount: 20 + i * 7,
    functions: [],
    classes: [],
    interfaces: [],
    inDegree: i % 5,
    outDegree: i % 3,
  }));
const files = [...make("backend", 120), ...make("frontend", 90), ...make("packages", 30), ...make("root", 1)];

const build = () => {
  const worlds = layoutWorlds(files);
  const shards = worlds.flatMap((world, i) => fractureWorld(files, world, i));
  return { worlds, shards };
};
/** Smallest space between two worlds. @param {ReturnType<typeof layoutWorlds>} worlds @param {Array<[number, number, number]>} centers */
const closest = (worlds, centers) =>
  Math.min(
    ...worlds.flatMap((a, i) =>
      worlds.slice(i + 1).map((b, k) => {
        const from = centers[i];
        const to = centers[i + 1 + k];
        assert.ok(from && to);
        return length(sub(from, to)) - a.radius - b.radius;
      }),
    ),
  );
/** @param {Incursion} physics @param {number} seconds */
const run = (physics, seconds) => {
  for (let i = 0; i < seconds * 60; i++) physics.step(1 / 60);
};
/** The scene with its guardians, and a way to play it. @param {Array<ReturnType<typeof make>>} folders */
const stage = (folders = [files]) => {
  const list = folders.flat();
  const worlds = layoutWorlds(list);
  const shards = worlds.flatMap((world, i) => fractureWorld(list, world, i));
  const physics = new Incursion(worlds, shards);
  const guardians = new Guardians(physics, normalize([-0.12, 0.12, 1]));
  /** @param {number} seconds @param {() => boolean | void} [until] Runs after every frame. True stops. */
  const play = (seconds, until) => {
    for (let i = 0; i < seconds * 60; i++) {
      physics.advance(1 / 60);
      guardians.advance(1 / 60);
      if (until?.()) return;
    }
  };
  return { worlds, shards, physics, guardians, play };
};
/** Folders of different sizes. @param {number} total */
const folders = (total) => Array.from({ length: total }, (_, i) => make(`folder${i}`, 6 + ((i * 37) % 90)));
/** Standing and fallen towers on both sides of a pair, nearest first. @param {Incursion} physics */
const sidesOf = (physics) => {
  const [pair] = physics.pairs;
  assert.ok(pair);
  return [[pair.a, pair.b], [pair.b, pair.a]].map(([own = 0, other = 0]) => {
    const target = physics.bodies[other]?.center ?? [0, 0, 0];
    return (physics.members[own] ?? [])
      .map((shard) => ({ shard, far: length(sub(physics.tower(shard)?.foot ?? [0, 0, 0], target)) }))
      .sort((x, y) => x.far - y.far);
  });
};

describe("Graph incursion scene", () => {
  it("gives every file one plate, in one world per folder", () => {
    const { worlds, shards } = build();
    assert.deepEqual(worlds.map((world) => world.name).sort(), ["backend", "frontend", "packages", "root"]);
    assert.deepEqual(shards.map((shard) => shard.file).sort((a, b) => a - b), files.map((_, i) => i));
  });

  it("is deterministic", () => {
    assert.deepEqual(build(), build());
  });

  it("collides slowly, breaks the worlds, and puts them back together", () => {
    const { worlds, shards } = build();
    const physics = new Incursion(worlds, shards);
    physics.step(1 / 60);
    let fastest = 0;
    for (let i = 0; i < 95 * 60; i++) {
      const before = physics.bodies.map((body) => body.center);
      physics.step(1 / 60);
      physics.bodies.forEach((body, k) => {
        fastest = Math.max(fastest, length(sub(body.center, before[k] ?? body.center)) * 60);
      });
    }
    assert.ok(fastest < 1.5, `a world moved ${fastest} units a second`);
    assert.ok(MAX_HOLDS >= physics.contacts.length);
    assert.ok(physics.contacts.length > 0);
    assert.ok(physics.damage.filter((damage) => damage > 0.5).length > shards.length * 0.1, "plates stay broken");

    physics.apart = true;
    run(physics, 45);
    assert.equal(physics.contacts.length, 0);
    assert.ok(closest(worlds, physics.bodies.map((body) => body.center)) > 6, "the air around them does not touch");
    assert.ok(Math.max(...physics.offset.map(Math.abs)) < 0.05, "every plate is back in place");

    physics.apart = false;
    run(physics, 60);
    assert.ok(physics.contacts.length > 0);
  });

  it("jumps to the end of the motion on request", () => {
    const { worlds, shards } = build();
    const physics = new Incursion(worlds, shards);
    physics.finish();
    assert.ok(Math.max(...physics.damage) > 0.9);
    physics.apart = true;
    physics.finish();
    assert.equal(physics.spread, 1);
    assert.equal(Math.max(...physics.damage), 0);
  });

  it("leaves room between the worlds for any number of folders", () => {
    for (const folders of [1, 2, 3, 7, 40]) {
      const many = layoutWorlds(Array.from({ length: folders }, (_, i) => make(`folder${i}`, 1 + i * 9)).flat());
      if (many.length > 1) assert.ok(closest(many, spreadWorlds(many)) > 6, `${folders} folders`);
    }
  });

  it("keeps file names from ending the script element", () => {
    const [file] = make("src", 1);
    assert.ok(file);
    const html = generateHtmlVisualizer([{ ...file, label: "</script><b>" }], [], [], "<i>demo</i>");
    assert.ok(!html.includes("</script><b>"));
    assert.ok(!html.includes("<i>demo"));
  });

  it("joins into one script that parses", () => {
    const html = generateHtmlVisualizer(files, [], [], "demo");
    const script = html.split('<script type="module">')[1]?.split("</script>")[0] ?? "";
    const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
    assert.ok(script.length > 1000);
    assert.doesNotThrow(() => new AsyncFunction(script));
  });

  it("stops the worlds with an open gap in every collision, then lets them crash", () => {
    const { physics, guardians, play } = stage();
    play(120, () => guardians.held > 15);
    assert.ok(guardians.held > 15);
    const { clock } = physics;
    for (const { gap } of physics.contacts) assert.ok(gap > 2.5, `a gap of ${gap}`);
    assert.equal(physics.contacts.length, physics.pairs.length);
    play(5);
    assert.equal(physics.clock, clock, "the clock stands still");
    assert.equal(clock, HOLD);
    play(80);
    assert.ok(physics.contacts.every(({ gap }) => gap < 0), "without the shield they crash");
  });

  it("breaks the towers that are hit, and more of them in the crash", () => {
    const { physics, guardians, play } = stage();
    const fallen = () => physics.damage.filter((damage) => damage === 1).length;
    play(14);
    assert.equal(Math.max(...physics.damage), 0, "nothing breaks before the worlds are close");
    play(150, () => guardians.held > 15);
    for (const side of sidesOf(physics)) {
      assert.ok(side.slice(0, 12).some(({ shard }) => physics.damage[shard] === 1), "both sides have fallen towers");
      assert.equal(physics.damage[side.at(-1)?.shard ?? -1], 0, "the far side still stands");
    }
    const held = fallen();
    play(90);
    assert.ok(fallen() > held * 1.5, `${held} during the hold, ${fallen()} after the crash`);
    for (const side of sidesOf(physics)) assert.ok(side.some(({ shard }) => physics.damage[shard] === 0), "no world loses everything");
  });

  it("runs the stages in order, and each one waits for the one before it", () => {
    const { physics, guardians, play } = stage();
    const order = /** @type {const} */ (["bend", "thrown", "grown", "changed", "sea"]);
    let radius = 0;
    play(120, () => {
      order.forEach((name, i) => {
        const before = order[i - 1];
        if (before && guardians.stage[name] > 0) assert.equal(guardians.stage[before], 1, `${name} started before ${before} was complete`);
      });
      assert.ok(guardians.ring >= radius, "the rings never shrink before the shield fails");
      radius = guardians.ring;
      return guardians.held > 1;
    });
    assert.ok(guardians.held > 1);
    const [pair] = physics.pairs;
    for (const world of [pair?.a ?? -1, pair?.b ?? -1]) assert.ok(radius < (physics.bodies[world]?.radius ?? 0));
    const from = guardians.spun;
    play(4);
    const turned = guardians.spun - from;
    assert.ok(Math.abs(turned - Math.PI * 2) < 0.05, "one turn in four seconds");
  });

  it("keeps the guardians out of every world and inside their limits, also when a button is pressed midway", () => {
    for (const total of [2, 5, 14]) {
      const { physics, guardians, play } = stage(folders(total));
      let last = guardians.all.map(({ place, velocity }) => ({ place, velocity }));
      const watch = () => {
        guardians.all.forEach((guardian, k) => {
          const before = last[k];
          if (!before || guardian.power === 0) return;
          const speed = length(guardian.velocity);
          assert.ok(speed <= guardians.speed * 1.001, `speed ${speed}`);
          assert.ok(length(sub(guardian.velocity, before.velocity)) * 60 <= guardians.thrust * 1.001, "a sudden change of speed");
          assert.ok(length(sub(guardian.place, before.place)) <= (guardians.speed / 60) * 1.01, "a jump");
          for (const body of physics.bodies) {
            const clear = length(sub(guardian.place, body.center)) - body.radius;
            if (k === 1 && guardians.phase !== "outside") continue;
            assert.ok(clear > 0.4, `${total} worlds, guardian ${k} is ${clear} from a world at ${physics.clock}`);
          }
        });
        last = guardians.all.map(({ place, velocity }) => ({ place, velocity }));
      };
      play(6, watch);
      physics.apart = true;
      play(4, watch);
      physics.apart = false;
      play(50, watch);
      physics.apart = true;
      play(75, watch);
      assert.equal(physics.clock, 0, `${total} worlds are apart`);
      play(15, watch);
      assert.ok(guardians.all.every((guardian) => guardian.power === 0), "everyone is home");
    }
  });

  it("takes the sea guardian through the inside of the worlds, and fills every gap", () => {
    for (const total of [2, 5, 14]) {
      const { physics, guardians, play } = stage(folders(total));
      /** @type {Set<number>} */
      const entered = new Set();
      const watch = () => {
        const sea = guardians.all[1];
        if (guardians.stage.changed < 1) assert.equal(guardians.stage.sea, 0, "the hoops come before the water");
        physics.bodies.forEach(({ center, radius }, i) => {
          if (sea && length(sub(sea.place, center)) < Math.max(radius * 0.5, radius - guardians.size * 0.5)) entered.add(i);
        });
      };
      play(170, () => {
        watch();
        return guardians.held > 0;
      });
      assert.ok(guardians.held > 0, `${total} worlds are held`);
      const crossed = new Set(guardians.route.flatMap(({ from, to }) => [from, to]));
      assert.deepEqual([...entered].sort(), [...crossed].sort(), "it was inside every world on its route");
      assert.ok(guardians.levels.every((level) => level === 1), "every gap has its sea");
      const legs = new Set();
      play(15, () => {
        legs.add(guardians.leg);
      });
      assert.ok(legs.size > 1, "it keeps swimming between the worlds during the hold");
    }
  });

  it("fills every gap again when the incursion restarts while the sea is falling", () => {
    const { physics, guardians, play } = stage(folders(5));
    play(150, () => guardians.held > 1);
    physics.apart = true;
    play(90, () => physics.clock === 0 && guardians.stage.sea < 0.6);
    assert.ok(guardians.stage.sea > 0 && guardians.stage.sea < 0.6);
    physics.apart = false;
    play(180, () => guardians.stage.sea === 1);
    assert.equal(guardians.stage.sea, 1);
  });

  it("calls the fourth guardian by itself while the others still hold, and again after a crash", () => {
    const { physics, guardians, play } = stage();
    play(200, () => guardians.overdue);
    assert.ok(guardians.overdue);
    assert.ok(guardians.held > 25, "the three hold alone for a while first");
    assert.ok(physics.contacts.every(({ gap }) => gap > 1.5), "the worlds have not crashed");
    assert.ok(Object.values(guardians.stage).every((part) => part === 1), "the others still work");
    physics.apart = true;
    play(5);
    physics.apart = false;
    play(1);
    assert.equal(guardians.overdue, false, "someone who starts it again is not stopped at once");
    play(120, () => guardians.overdue);
    assert.ok(guardians.overdue && physics.clock === END, "it comes back for the ruins");
    physics.apart = true;
    play(90, () => physics.clock === 0);
    assert.equal(physics.clock, 0, "the worlds are apart");
    assert.equal(guardians.overdue, false);
  });

  it("lives far away, in a place that does not move", () => {
    const { physics, guardians, play } = stage();
    const { place } = guardians.home;
    assert.ok(length(sub(place, physics.heart(0))) > guardians.reach * 7);
    const start = physics.time;
    play(40, () => guardians.all[0]?.there);
    assert.ok(physics.time - start > 7 && physics.time - start < 13, `the flight takes ${physics.time - start} seconds`);
    physics.apart = true;
    play(60);
    assert.deepEqual(guardians.home.place, place);
  });

  it("keeps the other three at work until every world is apart, with the fourth in the middle of the gap", () => {
    for (const total of [2, 5]) {
      const { physics, guardians, play } = stage(folders(total));
      play(170, () => guardians.held > 5);
      const before = physics.bodies.map((body) => body.center);
      physics.apart = true;
      let arrived = false;
      play(90, () => {
        if (physics.clock === 0) return true;
        assert.ok(Object.values(guardians.stage).every((part) => part === 1), "nobody lets go before the worlds are apart");
        assert.ok(guardians.all.slice(0, 3).every((guardian) => guardian.power === 1 && guardian.there), "nobody leaves");
        if (guardians.charge === 1) return false;
        assert.ok(physics.bodies.every((body, i) => length(sub(body.center, before[i] ?? body.center)) < 0.01), "a world moved too early");
        const [sea, sun] = [guardians.all[1], guardians.all[3]];
        const [gap] = guardians.holds;
        if (guardians.weight === 1 && sea && sun && gap) {
          arrived = true;
          assert.ok(length(sub(sun.place, gap.point)) < guardians.size * 0.4, "the fourth stands inside the hoops");
          assert.ok(length(sub(sun.place, sea.place)) > guardians.size * 0.3, "the sea guardian swims around it");
        }
        return false;
      });
      assert.ok(arrived);
      assert.equal(physics.clock, 0);
      play(40);
      assert.ok(Object.values(guardians.stage).every((part) => part === 0), "then the hoops are back and the sea has fallen");
      assert.ok(guardians.all.every((guardian) => guardian.power === 0), "and everyone is home");
    }
  });

  it("parts every world by itself, after the light is gathered", () => {
    const { physics, guardians, play } = stage();
    play(120, () => guardians.held > 5);
    physics.apart = true;
    play(60, () => guardians.charge === 1);
    assert.equal(guardians.charge, 1);
    play(9);
    assert.ok(guardians.star.glow > 0.7);
    assert.ok(physics.bodies.every((body) => body.open > 0.1), "every world is moving, not only two");
    assert.ok(new Set(physics.bodies.map((body) => body.open)).size > 1, "they do not move as one");
    play(40);
    assert.equal(physics.clock, 0);
    assert.equal(Math.max(...physics.damage), 0, "every tower is whole");
    play(20);
    assert.equal(physics.clock, 0, "it does not start again");
    assert.ok(guardians.all.every((guardian) => guardian.power === 0));
  });
});
