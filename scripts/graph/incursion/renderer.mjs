// @ts-check
/** @fileoverview WebGL2 renderer for the graph scene: shadow cascades, HDR scene, depth of field, glow. */
import { add, cross, dot, length, lookAt, matMul, normalize, orthographic, perspective, project, quatRotate, scale, smoothstep, sub } from "./math.mjs";
import { fallOf } from "./physics.mjs";
import { FLOATS_PER_VERTEX, buildShardMesh } from "./worlds.mjs";
import {
  AIR_FRAGMENT, AIR_VERTEX, BACKDROP_FRAGMENT, BOKEH_FRAGMENT, COPY_FRAGMENT, CORE_FRAGMENT, CORE_VERTEX, DATA_WIDTH, DEBRIS_FRAGMENT, DEBRIS_VERTEX,
  DOWN_FRAGMENT, DUST_FRAGMENT, DUST_VERTEX, FIGURE_FRAGMENT, FIGURE_VERTEX, FOCUS_FRAGMENT, FULLSCREEN, GRADE_FRAGMENT, HOME_FRAGMENT, HOME_VERTEX,
  LINK_FRAGMENT, LINK_VERTEX,
  MAX_CONTACTS, MAX_WORLDS_GL, POWER_FRAGMENT, POWER_VERTEX, RING_FRAGMENT, RING_VERTEX, SEA_FRAGMENT, SEA_VERTEX,
  SHADOW_FRAGMENT, SHARD_FRAGMENT, SHARD_VERTEX, SKY_FRAGMENT, SMEAR_FRAGMENT, STAR_FRAGMENT, UP_FRAGMENT,
} from "./shaders.mjs";

/** @typedef {import("./math.mjs").Vec3} Vec3 */
/** @typedef {import("./worlds.mjs").Shard} Shard */
/** @typedef {import("./physics.mjs").Incursion} Incursion */
/** @typedef {import("./guardians.mjs").Guardians} Guardians */
/** @typedef {{ program: WebGLProgram, at: (name: string) => WebGLUniformLocation | null }} Program */
/** @typedef {{ texture: WebGLTexture, buffer: WebGLFramebuffer, width: number, height: number }} Target */
/** @typedef {{ eye: Vec3, target: Vec3, fov: number, shift: number, reach: number }} View */
/** @typedef {{ selected: number, world: number, pair: [number, number], marks: Float32Array, still: boolean }} Emphasis */

/** Low and from the side, so towers throw long shadows. */
const SUN = normalize([0.86, 0.36, 0.12]);
const SKY_SIZE = 1024;
const SHADOW_SIZE = 2048;
const DEBRIS = 300;
const DUST = 16;
/** Lines of force for each guardian. */
const STREAMS = 150;
/** Seconds that the picture is exposed. It sets the length of the motion blur. */
const SHUTTER = 1 / 26;
const GLOW_LEVELS = 5;
const MAX_PIXELS = 2_600_000;

/** Place and brightness of the fourth guardian's light, at the chest. @param {Guardians} guardians */
const starOf = ({ all, star, size }) => {
  const [x, y, z] = all[3]?.place ?? [0, 0, 0];
  return [x, y + size * 0.15, z, star.glow];
};

export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas @param {Shard[]} shards @param {Array<[number, number]>} links Shard pairs.
   * @param {Vec3[]} tints Linear glass colour of each world. @param {Float32Array} lamps Share of lit windows per shard.
   */
  constructor(canvas, shards, links, tints, lamps) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) throw new Error("WebGL2 with float targets is not available");
    gl.getExtension("OES_texture_float_linear");
    this.gl = gl;
    this.canvas = canvas;
    this.shards = shards;
    this.lamps = lamps;
    this.detail = 1;
    this.width = 0;
    this.height = 0;
    this.programs = {
      sky: this.program(FULLSCREEN, SKY_FRAGMENT),
      backdrop: this.program(FULLSCREEN, BACKDROP_FRAGMENT),
      shard: this.program(SHARD_VERTEX, SHARD_FRAGMENT),
      shadow: this.program(SHARD_VERTEX, SHADOW_FRAGMENT),
      core: this.program(CORE_VERTEX, CORE_FRAGMENT),
      coreShadow: this.program(CORE_VERTEX, SHADOW_FRAGMENT),
      debris: this.program(DEBRIS_VERTEX, DEBRIS_FRAGMENT),
      dust: this.program(DUST_VERTEX, DUST_FRAGMENT),
      link: this.program(LINK_VERTEX, LINK_FRAGMENT),
      focus: this.program(FULLSCREEN, FOCUS_FRAGMENT),
      figure: this.program(FIGURE_VERTEX, FIGURE_FRAGMENT),
      power: this.program(POWER_VERTEX, POWER_FRAGMENT),
      ring: this.program(RING_VERTEX, RING_FRAGMENT),
      sea: this.program(SEA_VERTEX, SEA_FRAGMENT),
      home: this.program(HOME_VERTEX, HOME_FRAGMENT),
      star: this.program(FULLSCREEN, STAR_FRAGMENT),
      air: this.program(AIR_VERTEX, AIR_FRAGMENT),
      copy: this.program(FULLSCREEN, COPY_FRAGMENT),
      smear: this.program(FULLSCREEN, SMEAR_FRAGMENT),
      bokeh: this.program(FULLSCREEN, BOKEH_FRAGMENT),
      down: this.program(FULLSCREEN, DOWN_FRAGMENT),
      up: this.program(FULLSCREEN, UP_FRAGMENT),
      grade: this.program(FULLSCREEN, GRADE_FRAGMENT),
    };
    this.empty = gl.createVertexArray();

    const mesh = buildShardMesh(shards);
    this.vertices = mesh.length / FLOATS_PER_VERTEX;
    this.shardArray = gl.createVertexArray();
    gl.bindVertexArray(this.shardArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    let offset = 0;
    [3, 3, 2, 2, 4].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, offset * 4);
      offset += size;
    });

    this.links = links.length;
    // Many links together would hide the worlds, so each one is fainter.
    const crossing = links.filter(([a, b]) => shards[a]?.world !== shards[b]?.world).length;
    this.faint = Math.min(1, Math.sqrt(250 / Math.max(1, crossing)));
    this.segments = crossing > 3000 ? 18 : 54;
    this.linkArray = gl.createVertexArray();
    gl.bindVertexArray(this.linkArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(links.flat()), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 1);

    this.dataRows = Math.max(1, Math.ceil((shards.length * 3) / DATA_WIDTH));
    this.data = new Float32Array(DATA_WIDTH * this.dataRows * 4);
    this.dataTexture = this.texture(gl.RGBA32F, DATA_WIDTH, this.dataRows, gl.NEAREST);
    this.tints = new Float32Array(MAX_WORLDS_GL * 3);
    tints.forEach((tint, i) => this.tints.set(tint, i * 3));
    this.worldData = new Float32Array(MAX_WORLDS_GL * 4);
    this.turnData = new Float32Array(MAX_WORLDS_GL * 4);

    this.sky = this.drawSky();
    this.shadow = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.shadow);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 3);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.shadowBuffer = gl.createFramebuffer();
    /** @type {(() => void) | null} */
    this.release = null;
  }

  /** @param {string} vertex @param {string} fragment @returns {Program} */
  program(vertex, fragment) {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, source] of /** @type {Array<[number, string]>} */ ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]])) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("The graphics context was lost");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Link failed");
    /** @type {Map<string, WebGLUniformLocation | null>} */
    const known = new Map();
    return {
      program,
      at: (name) => {
        if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
        return known.get(name) ?? null;
      },
    };
  }

  /** @param {number} format @param {number} width @param {number} height @param {number} filter */
  texture(format, width, height, filter) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  /** @param {number} width @param {number} height @returns {Target} */
  target(width, height) {
    const { gl } = this;
    const texture = this.texture(gl.RGBA16F, width, height, gl.LINEAR);
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, buffer, width, height };
  }

  drawSky() {
    const { gl } = this;
    const sky = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, sky);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.log2(SKY_SIZE) + 1, gl.R11F_G11F_B10F, SKY_SIZE, SKY_SIZE);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.viewport(0, 0, SKY_SIZE, SKY_SIZE);
    const { program, at } = this.programs.sky;
    gl.useProgram(program);
    gl.uniform3fv(at("uSun"), SUN);
    gl.bindVertexArray(this.empty);
    for (let face = 0; face < 6; face++) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, sky, 0);
      gl.uniform1i(at("uFace"), face);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.deleteFramebuffer(buffer);
    return sky;
  }

  /** Matches the drawing size to the element. @param {number} cssWidth @param {number} cssHeight @param {number} ratio */
  resize(cssWidth, cssHeight, ratio) {
    const wanted = cssWidth * cssHeight * ratio * ratio;
    const fit = Math.min(1, Math.sqrt(MAX_PIXELS / Math.max(1, wanted))) * ratio * this.detail;
    const width = Math.max(2, Math.round(cssWidth * fit));
    const height = Math.max(2, Math.round(cssHeight * fit));
    if (width === this.width && height === this.height) return;
    this.width = this.canvas.width = width;
    this.height = this.canvas.height = height;
    this.release?.();
    const { gl } = this;
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const sceneBuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneBuffer);
    const color = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA16F, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const flat = this.target(width, height);
    const flatDepth = this.texture(gl.DEPTH_COMPONENT24, width, height, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, flatDepth, 0);
    /** @param {number} divide */
    const part = (divide) => this.target(Math.max(1, width >> divide), Math.max(1, height >> divide));
    const focus = part(1);
    const bokeh = part(1);
    const air = part(1);
    const flight = part(0);
    const glow = Array.from({ length: GLOW_LEVELS }, (_, i) => part(i + 1));
    this.buffers = { sceneBuffer, flat, flatDepth, focus, bokeh, air, flight, glow };
    this.release = () => {
      for (const target of [flat, focus, bokeh, air, flight, ...glow]) {
        gl.deleteTexture(target.texture);
        gl.deleteFramebuffer(target.buffer);
      }
      gl.deleteTexture(flatDepth);
      gl.deleteRenderbuffer(color);
      gl.deleteRenderbuffer(depth);
      gl.deleteFramebuffer(sceneBuffer);
    };
  }

  /** @param {Program} program @param {string} name @param {number} unit @param {number} kind @param {WebGLTexture | null} texture */
  bind(program, name, unit, kind, texture) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(kind, texture);
    gl.uniform1i(program.at(name), unit);
  }

  /** Copies the physics state to the graphics card. @param {Incursion} physics @param {Emphasis} emphasis */
  upload(physics, emphasis) {
    const { gl, data } = this;
    this.shards.forEach((shard, i) => {
      const o = i * 12;
      for (let k = 0; k < 3; k++) data[o + k] = Number(physics.position[i * 3 + k]);
      data[o + 3] = shard.height;
      for (let k = 0; k < 4; k++) data[o + 4 + k] = Number(physics.orientation[i * 4 + k]);
      data[o + 8] = Number(emphasis.marks[i]);
      data[o + 9] = Number(this.lamps[i]);
      data[o + 10] = shard.world + fallOf(shard) * 0.98;
      data[o + 11] = Number(physics.damage[i]) + Number(physics.drift[i]);
    });
    gl.bindTexture(gl.TEXTURE_2D, this.dataTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, DATA_WIDTH, this.dataRows, gl.RGBA, gl.FLOAT, data);
    physics.bodies.slice(0, MAX_WORLDS_GL).forEach((body, i) => {
      this.worldData.set([...body.center, body.radius], i * 4);
      this.turnData.set(body.turn, i * 4);
    });
  }

  /** View and projection for a camera. @param {View} view @param {number} aspect @param {number} [beyond] Distance that must still be in view. */
  camera(view, aspect, beyond = 0) {
    const distance = length(sub(view.eye, view.target));
    const near = Math.max(0.15, distance - view.reach * 1.6);
    const far = Math.max(distance + view.reach * 3, beyond);
    const matrix = matMul(perspective(view.fov, aspect, near, far, view.shift), lookAt(view.eye, view.target, [0, 1, 0]));
    const forward = normalize(sub(view.target, view.eye));
    const right = normalize(cross(forward, [0, 1, 0]));
    return { matrix, near, far, forward, right, up: cross(right, forward) };
  }

  /** Fits one shadow map to each slice of the view. @param {View} view @param {ReturnType<Renderer["camera"]>} camera */
  cascades(view, camera) {
    const { near, forward, right, up } = camera;
    const far = Math.min(camera.far, length(sub(view.eye, view.target)) + view.reach * 1.3);
    const tall = Math.tan(view.fov / 2);
    const wide = (tall * this.width) / this.height;
    const splits = [1, 2, 3].map((i) => {
      const even = near + ((far - near) * i) / 3;
      return 0.55 * near * (far / near) ** (i / 3) + 0.45 * even;
    });
    let start = near;
    const maps = splits.map((end) => {
      const middle = (start + end) / 2;
      const center = add(add(view.eye, scale(forward, middle)), scale(right, -view.shift * wide * middle));
      const half = Math.hypot((end - start) / 2, end * tall, end * wide * (1 + Math.abs(view.shift)));
      const radius = Math.min(half, view.reach * 1.35);
      const focus = half > view.reach * 1.35 ? view.target : center;
      const light = lookAt(SUN, [0, 0, 0], [0, 1, 0]);
      // Move in whole texels, so shadow edges do not crawl when the camera turns.
      const texel = (radius * 2) / SHADOW_SIZE;
      const lx = Math.round((Number(light[0]) * focus[0] + Number(light[4]) * focus[1] + Number(light[8]) * focus[2]) / texel) * texel;
      const ly = Math.round((Number(light[1]) * focus[0] + Number(light[5]) * focus[1] + Number(light[9]) * focus[2]) / texel) * texel;
      const lz = dot(focus, SUN);
      light[12] = -lx;
      light[13] = -ly;
      light[14] = -lz;
      start = end;
      return { matrix: matMul(orthographic(radius, -view.reach * 3, view.reach * 3), light), texel };
    });
    return { maps, splits };
  }

  /** @param {Incursion} physics @param {View} view @param {Emphasis} emphasis @param {number} focus Distance that is sharp. @param {number} aperture Blur strength. @param {Guardians} guardians */
  draw(physics, view, emphasis, focus, aperture, guardians) {
    const { gl, programs, buffers } = this;
    if (!buffers || gl.isContextLost()) return;
    const time = physics.time;
    this.upload(physics, emphasis);
    const camera = this.camera(view, this.width / this.height, length(sub(guardians.home.place, view.eye)) + guardians.home.radius * 4);
    const moving = this.motions(camera.matrix, view, guardians);
    const { maps, splits } = this.cascades(view, camera);
    const worlds = Math.min(MAX_WORLDS_GL, physics.bodies.length);
    const contacts = [...physics.contacts].sort((a, b) => b.heat * b.reach - a.heat * a.reach).slice(0, MAX_CONTACTS);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowBuffer);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    maps.forEach((map, layer) => {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, this.shadow, 0, layer);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.drawShards(programs.shadow, map.matrix, guardians);
      this.drawCores(programs.coreShadow, map.matrix, worlds);
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers.sceneBuffer);
    gl.viewport(0, 0, this.width, this.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    /** @param {Program} program */
    const light = (program) => {
      gl.useProgram(program.program);
      this.bind(program, "uSky", 1, gl.TEXTURE_CUBE_MAP, this.sky);
      this.bind(program, "uShadow", 2, gl.TEXTURE_2D_ARRAY, this.shadow);
      gl.uniformMatrix4fv(program.at("uCascade[0]"), false, new Float32Array(maps.flatMap((m) => [...m.matrix])));
      gl.uniform3fv(program.at("uSplit"), splits);
      gl.uniform3fv(program.at("uTexel"), maps.map((m) => m.texel));
      gl.uniform3fv(program.at("uSun"), SUN);
      gl.uniform3fv(program.at("uEye"), view.eye);
      gl.uniform3fv(program.at("uForward"), camera.forward);
      gl.uniform4fv(program.at("uWorld[0]"), this.worldData);
      gl.uniform1i(program.at("uWorldCount"), worlds);
      gl.uniform4fv(program.at("uStar"), starOf(guardians));
      this.sendContacts(program, contacts);
    };
    light(programs.shard);
    gl.uniform3fv(programs.shard.at("uTint[0]"), this.tints);
    const open = emphasis.selected * 3;
    const aim = emphasis.selected < 0 ? [0, 0, 0, 0] : [...physics.position.subarray(open, open + 3), 1];
    gl.uniform4fv(programs.shard.at("uAim"), aim);
    this.drawShards(programs.shard, camera.matrix, guardians);
    light(programs.core);
    gl.uniform1f(programs.core.at("uFocusWorld"), emphasis.world);
    this.drawCores(programs.core, camera.matrix, worlds);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(this.empty);
    if (contacts.length > 0) {
      light(programs.debris);
      gl.uniformMatrix4fv(programs.debris.at("uView"), false, camera.matrix);
      gl.uniform1f(programs.debris.at("uTime"), time);
      gl.uniform1i(programs.debris.at("uPerContact"), DEBRIS);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, DEBRIS * contacts.length);
    }
    const active = guardians.all.some((guardian) => guardian.power > 0);
    /** Gets the body shader ready. @param {boolean[]} shown @param {boolean} apart True when they are drawn outside the scene. */
    const figures = (shown, apart) => {
      light(programs.figure);
      gl.uniformMatrix4fv(programs.figure.at("uView"), false, camera.matrix);
      gl.uniform3fv(programs.figure.at("uRight"), camera.right);
      gl.uniform3fv(programs.figure.at("uUp"), camera.up);
      gl.uniform1f(programs.figure.at("uTime"), time);
      this.sendGuardians(programs.figure, guardians);
      gl.uniform1fv(programs.figure.at("uPower[0]"), guardians.all.map((guardian, k) => (shown[k] ? guardian.power : 0)));
      gl.uniform1f(programs.figure.at("uMoving"), Number(apart));
      this.bind(programs.figure, "uDepth", 3, gl.TEXTURE_2D, apart ? buffers.flatDepth : null);
    };
    if (active) {
      figures(moving.map((motion) => !motion), false);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 4);
    }
    const { holds, stage } = guardians;
    if (holds.length > 0 && stage.thrown > 0) {
      light(programs.ring);
      gl.uniformMatrix4fv(programs.ring.at("uView"), false, camera.matrix);
      gl.uniform1f(programs.ring.at("uTime"), time);
      this.sendGuardians(programs.ring, guardians);
      this.sendHolds(programs.ring, guardians, physics);
      // Seven in each gap, and fewer when there are many gaps, to keep the speed.
      const hoops = Math.max(3, Math.min(7, Math.floor(28 / holds.length)));
      gl.uniform1i(programs.ring.at("uHoops"), hoops);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 128 * 8 * 6, hoops * holds.length);
    }
    this.drawBackdrop(camera.matrix, view, contacts, time);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    if (physics.bodies.length > 1) this.drawHome(camera, view, guardians, physics);
    this.drawAir(camera, view.eye, emphasis, worlds, time, guardians.shield);
    moving.forEach((motion, k) => {
      if (!motion) return;
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(motion.left, motion.bottom, motion.wide, motion.tall);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffers.flight.buffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      figures(moving.map((_, i) => i === k), true);
      gl.bindVertexArray(this.empty);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 4);
      gl.enable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffers.sceneBuffer);
      gl.useProgram(programs.smear.program);
      this.bind(programs.smear, "uColor", 0, gl.TEXTURE_2D, buffers.flight.texture);
      this.bind(programs.smear, "uDepth", 3, gl.TEXTURE_2D, buffers.flatDepth);
      gl.uniform2f(programs.smear.at("uMotion"), motion.x, motion.y);
      gl.uniform1f(programs.smear.at("uFar"), motion.depth);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.DEPTH_TEST);
    });
    if (holds.length > 0 && stage.sea > 0) {
      light(programs.sea);
      gl.uniformMatrix4fv(programs.sea.at("uView"), false, camera.matrix);
      gl.uniform1f(programs.sea.at("uTime"), time);
      this.sendHolds(programs.sea, guardians, physics);
      gl.bindVertexArray(this.empty);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 120 * 44 * 6, holds.length);
    }
    if (active) this.drawPowers(camera.matrix, guardians, physics, worlds);
    this.drawLinks(camera.matrix, emphasis, time, physics.spread);
    if (contacts.length > 0) {
      const dust = programs.dust;
      gl.useProgram(dust.program);
      this.sendContacts(dust, contacts);
      gl.uniformMatrix4fv(dust.at("uView"), false, camera.matrix);
      gl.uniform3fv(dust.at("uRight"), camera.right);
      gl.uniform3fv(dust.at("uUp"), camera.up);
      gl.uniform1f(dust.at("uTime"), time);
      gl.uniform1i(dust.at("uPerContact"), DUST);
      gl.bindVertexArray(this.empty);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, DUST * contacts.length);
    }
    if (guardians.star.glow > 0.01) this.drawStar(camera, view, guardians, physics);
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buffers.sceneBuffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buffers.flat.buffer);
    gl.blitFramebuffer(0, 0, this.width, this.height, 0, 0, this.width, this.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    this.finish(camera, focus, aperture, emphasis.still ? 0 : time);
  }

  /**
   * How each guardian moves across the screen while the picture is exposed, or null when it hardly moves.
   * @param {Float32Array} matrix @param {View} view @param {Guardians} guardians
   */
  motions(matrix, view, { all, size }) {
    const { width, height } = this;
    return all.map(({ place, velocity, power }) => {
      const [x, y, , w] = project(matrix, place);
      const [px, py, , pw] = project(matrix, sub(place, scale(velocity, SHUTTER)));
      const [, , nz, nw] = project(matrix, sub(place, scale(normalize(sub(place, view.eye)), size * 0.6)));
      if (power === 0 || w < size * 0.6 || pw <= 0 || nw <= 0) return null;
      const motion = { x: (x / w - px / pw) / 2, y: (y / w - py / pw) / 2 };
      const swept = Math.hypot(motion.x * width, motion.y * height);
      if (swept < 2) return null;
      const reach = (size * 0.9 * height) / (2 * w * Math.tan(view.fov / 2)) + swept;
      const left = Math.max(0, Math.floor((x / w / 2 + 0.5) * width - reach));
      const bottom = Math.max(0, Math.floor((y / w / 2 + 0.5) * height - reach));
      const wide = Math.min(width, Math.ceil((x / w / 2 + 0.5) * width + reach)) - left;
      const tall = Math.min(height, Math.ceil((y / w / 2 + 0.5) * height + reach)) - bottom;
      return wide > 0 && tall > 0 ? { ...motion, left, bottom, wide, tall, depth: nz / nw / 2 + 0.5 } : null;
    });
  }

  /** @param {Program} program @param {Incursion["contacts"]} contacts */
  sendContacts(program, contacts) {
    const { gl } = this;
    gl.uniform1i(program.at("uContactCount"), contacts.length);
    if (contacts.length === 0) return;
    gl.uniform4fv(program.at("uContact[0]"), contacts.flatMap((c) => [...c.point, c.heat]));
    gl.uniform4fv(program.at("uAxis[0]"), contacts.flatMap((c) => [...c.axis, c.front]));
    gl.uniform1fv(program.at("uReach[0]"), contacts.map((c) => c.reach));
    gl.uniform1fv(program.at("uGap[0]"), contacts.map((c) => Math.max(0, c.gap) / 2));
  }

  /** @param {Program} program @param {Float32Array} matrix @param {Guardians} guardians */
  drawShards(program, matrix, { holds, ring, stage, sizes }) {
    const { gl } = this;
    gl.useProgram(program.program);
    this.bind(program, "uData", 0, gl.TEXTURE_2D, this.dataTexture);
    gl.uniformMatrix4fv(program.at("uView"), false, matrix);
    gl.uniform1i(program.at("uSweptCount"), stage.grown > 0 ? holds.length : 0);
    if (holds.length > 0) {
      const part = ring / sizes.full;
      gl.uniform4fv(program.at("uSwept[0]"), holds.flatMap(({ point, space }) => [...point, Math.min(space * 0.62, sizes.full) * part]));
      gl.uniform4fv(program.at("uSweptAxis[0]"), holds.flatMap(({ axis, space }) => [...axis, Math.max(0, space / 2)]));
    }
    gl.bindVertexArray(this.shardArray);
    gl.drawArrays(gl.TRIANGLES, 0, this.vertices);
  }

  /** @param {Program} program @param {Float32Array} matrix @param {number} worlds */
  drawCores(program, matrix, worlds) {
    const { gl } = this;
    gl.useProgram(program.program);
    gl.uniformMatrix4fv(program.at("uView"), false, matrix);
    gl.uniform4fv(program.at("uWorld[0]"), this.worldData);
    gl.uniform4fv(program.at("uTurn[0]"), this.turnData);
    gl.bindVertexArray(this.empty);
    gl.disable(gl.CULL_FACE);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 72 * 36 * 6, worlds);
    gl.enable(gl.CULL_FACE);
  }

  /** @param {Float32Array} matrix @param {View} view @param {Incursion["contacts"]} contacts @param {number} time */
  drawBackdrop(matrix, view, contacts, time) {
    const { gl } = this;
    const program = this.programs.backdrop;
    gl.useProgram(program.program);
    this.bind(program, "uSky", 1, gl.TEXTURE_CUBE_MAP, this.sky);
    gl.uniformMatrix4fv(program.at("uInverse"), false, invert(matrix));
    gl.uniform3fv(program.at("uEye"), view.eye);
    gl.uniform1f(program.at("uPixelAngle"), (2 * Math.tan(view.fov / 2)) / this.height);
    gl.uniform1f(program.at("uTime"), time);
    this.sendContacts(program, contacts);
    // The triangle sits at depth 0, so push it to the far plane.
    gl.depthRange(1, 1);
    gl.depthFunc(gl.LEQUAL);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthRange(0, 1);
    gl.depthFunc(gl.LESS);
  }

  /** @param {Program} program @param {Guardians} guardians */
  sendGuardians(program, { all, size, speed }) {
    const { gl } = this;
    gl.uniform4fv(program.at("uGuard[0]"), all.flatMap((g) => [...g.place, size]));
    gl.uniform3fv(program.at("uSide[0]"), all.flatMap((g) => g.right));
    gl.uniform3fv(program.at("uFront[0]"), all.flatMap((g) => g.forward));
    gl.uniform3fv(program.at("uPose[0]"), all.flatMap((g) => [g.fly, g.brake, smoothstep(0, 1, g.work)]));
    gl.uniform4fv(program.at("uTrail[0]"), all.flatMap((g) => [...scale(g.velocity, 0.5), g.power * smoothstep(0.1, 0.5, length(g.velocity) / speed)]));
    gl.uniform1fv(program.at("uPower[0]"), all.map((g) => g.power));
    gl.uniform1fv(program.at("uForce[0]"), all.map((g) => g.force));
  }

  /** @param {Program} program @param {Guardians} guardians @param {Incursion} physics */
  sendHolds(program, guardians, physics) {
    const { gl } = this;
    const { holds, shield, stage, fail, ring, sizes, spun } = guardians;
    gl.uniform1i(program.at("uHoldCount"), holds.length);
    gl.uniform1f(program.at("uShield"), shield);
    gl.uniform4f(program.at("uStage"), stage.thrown, stage.grown, stage.changed, fail);
    gl.uniform4f(program.at("uRing"), ring, sizes.full, smoothstep(0, 1, stage.sea), spun);
    if (holds.length === 0) return;
    gl.uniform1fv(program.at("uSea[0]"), guardians.levels.map((level) => smoothstep(0, 1, level)));
    gl.uniform1i(program.at("uTide"), guardians.crossing?.hold ?? 0);
    const sun = guardians.all[3];
    if (sun) gl.uniform4f(program.at("uSunPlace"), ...sun.place, sun.power * guardians.size * (0.35 + 0.65 * smoothstep(0, 1, guardians.weight)));
    gl.uniform4fv(program.at("uHold[0]"), holds.flatMap((hold) => [...hold.point, 1]));
    gl.uniform4fv(program.at("uHoldAxis[0]"), holds.flatMap((hold) => [...hold.axis, hold.space]));
    gl.uniform2fv(program.at("uHoldSize[0]"), holds.flatMap(({ a, b }) => [physics.bodies[a]?.radius ?? 1, physics.bodies[b]?.radius ?? 1]));
  }

  /** @param {Float32Array} matrix @param {Guardians} guardians @param {Incursion} physics @param {number} worlds */
  drawPowers(matrix, guardians, physics, worlds) {
    const { gl } = this;
    const program = this.programs.power;
    gl.useProgram(program.program);
    this.sendGuardians(program, guardians);
    this.sendHolds(program, guardians, physics);
    gl.uniformMatrix4fv(program.at("uView"), false, matrix);
    gl.uniform2f(program.at("uPixel"), 1 / this.width, 1 / this.height);
    gl.uniform1f(program.at("uTime"), physics.time);
    gl.uniform1f(program.at("uPush"), guardians.star.push);
    gl.uniform4fv(program.at("uWorld[0]"), this.worldData);
    gl.uniform1i(program.at("uWorldCount"), worlds);
    gl.uniform1i(program.at("uPer"), STREAMS);
    gl.uniform1i(program.at("uSegments"), 48);
    gl.bindVertexArray(this.empty);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 98, STREAMS * 4);
  }

  /** @param {ReturnType<Renderer["camera"]>} camera @param {View} view @param {Guardians} guardians @param {Incursion} physics */
  drawHome(camera, view, guardians, physics) {
    const { gl } = this;
    const program = this.programs.home;
    const { place, radius } = guardians.home;
    gl.useProgram(program.program);
    gl.uniformMatrix4fv(program.at("uView"), false, camera.matrix);
    gl.uniform4f(program.at("uHome"), ...place, radius);
    gl.uniform3fv(program.at("uRight"), camera.right);
    gl.uniform3fv(program.at("uUp"), camera.up);
    gl.uniform3fv(program.at("uEye"), view.eye);
    gl.uniform3fv(program.at("uSun"), SUN);
    gl.uniform1f(program.at("uTime"), physics.time);
    // It lights up while someone is away from it.
    gl.uniform1f(program.at("uCall"), Math.max(...guardians.all.map((guardian) => guardian.power * smoothstep(1, 0.6, length(sub(guardian.place, place)) / (guardians.speed * 6)))));
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** @param {ReturnType<Renderer["camera"]>} camera @param {View} view @param {Guardians} guardians @param {Incursion} physics */
  drawStar(camera, view, guardians, physics) {
    const { gl } = this;
    const program = this.programs.star;
    gl.useProgram(program.program);
    gl.uniformMatrix4fv(program.at("uInverse"), false, invert(camera.matrix));
    gl.uniform3fv(program.at("uEye"), view.eye);
    gl.uniform3fv(program.at("uRight"), camera.right);
    gl.uniform3fv(program.at("uUp"), camera.up);
    gl.uniform4fv(program.at("uStar"), starOf(guardians));
    // From far away it is a small point of light. A world in front of it hides it.
    const at = guardians.all[3]?.place ?? guardians.home.place;
    const far = length(sub(at, view.eye));
    const way = normalize(sub(at, view.eye));
    const seen = physics.bodies.reduce((least, { center, radius }) => {
      const to = sub(center, view.eye);
      const along = dot(to, way);
      return along > 0 && along < far ? Math.min(least, smoothstep(radius * 0.9, radius * 1.1, length(sub(to, scale(way, along))))) : least;
    }, 1);
    gl.uniform1f(program.at("uSeen"), seen);
    gl.uniform1f(program.at("uSize"), Math.max(guardians.size, far * 0.02));
    gl.uniform1f(program.at("uWave"), physics.wave);
    gl.uniform4f(program.at("uHeart"), ...physics.heart(0), 1);
    gl.uniform1f(program.at("uTime"), physics.time);
    gl.bindVertexArray(this.empty);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
  }

  /** @param {ReturnType<Renderer["camera"]>} camera @param {Vec3} eye @param {Emphasis} emphasis @param {number} worlds @param {number} time @param {number} shield */
  drawAir(camera, eye, emphasis, worlds, time, shield) {
    const { gl, buffers } = this;
    if (!buffers) return;
    // The air needs to know how far away the towers are, so copy the depth first.
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buffers.sceneBuffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buffers.flat.buffer);
    gl.blitFramebuffer(0, 0, this.width, this.height, 0, 0, this.width, this.height, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    // Air is soft, so half the size is enough and four times cheaper.
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers.air.buffer);
    gl.viewport(0, 0, buffers.air.width, buffers.air.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const program = this.programs.air;
    gl.useProgram(program.program);
    this.bind(program, "uDepth", 3, gl.TEXTURE_2D, buffers.flatDepth);
    gl.uniform2f(program.at("uRange"), camera.near, camera.far);
    gl.uniform3fv(program.at("uForward"), camera.forward);
    gl.uniform3fv(program.at("uTint[0]"), this.tints);
    gl.uniform1i(program.at("uWorldCount"), worlds);
    gl.uniform3fv(program.at("uEye"), eye);
    gl.uniform3fv(program.at("uSun"), SUN);
    gl.uniform1f(program.at("uTime"), time);
    gl.uniform1f(program.at("uShield"), shield);
    gl.uniform1f(program.at("uFocusWorld"), emphasis.world);
    // The air steps back while one file or one pair of folders is open.
    gl.uniform1f(program.at("uQuiet"), emphasis.selected >= 0 || emphasis.pair[0] >= 0 ? 0.35 : 1);
    gl.disable(gl.DEPTH_TEST);
    this.drawCores(program, camera.matrix, worlds);
    gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers.sceneBuffer);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.programs.copy.program);
    this.bind(this.programs.copy, "uColor", 0, gl.TEXTURE_2D, buffers.air.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
  }

  /** @param {Float32Array} matrix @param {Emphasis} emphasis @param {number} time @param {number} spread */
  drawLinks(matrix, emphasis, time, spread) {
    if (this.links === 0) return;
    const { gl } = this;
    const program = this.programs.link;
    gl.useProgram(program.program);
    this.bind(program, "uData", 0, gl.TEXTURE_2D, this.dataTexture);
    gl.uniformMatrix4fv(program.at("uView"), false, matrix);
    gl.uniform2f(program.at("uPixel"), 1 / this.width, 1 / this.height);
    gl.uniform4fv(program.at("uWorld[0]"), this.worldData);
    gl.uniform1i(program.at("uSelected"), emphasis.selected);
    gl.uniform1f(program.at("uFocusWorld"), emphasis.world);
    gl.uniform2iv(program.at("uPair"), emphasis.pair);
    gl.uniform1f(program.at("uSpread"), spread);
    gl.uniform1f(program.at("uFaint"), this.faint);
    gl.uniform1i(program.at("uSegments"), this.segments);
    gl.uniform1f(program.at("uTime"), time);
    gl.bindVertexArray(this.linkArray);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (this.segments + 1) * 2, this.links);
  }

  /** Depth of field, glow, and grading. @param {ReturnType<Renderer["camera"]>} camera @param {number} focus @param {number} aperture @param {number} time */
  finish(camera, focus, aperture, time) {
    const { gl, programs, buffers } = this;
    if (!buffers) return;
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.empty);
    /** @param {Program} program @param {Target | null} target @param {WebGLTexture} source */
    const pass = (program, target, source) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.buffer : null);
      gl.viewport(0, 0, target ? target.width : this.width, target ? target.height : this.height);
      gl.useProgram(program.program);
      this.bind(program, "uColor", 0, gl.TEXTURE_2D, source);
    };
    const go = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

    pass(programs.focus, buffers.focus, buffers.flat.texture);
    this.bind(programs.focus, "uDepth", 3, gl.TEXTURE_2D, buffers.flatDepth);
    gl.uniform2f(programs.focus.at("uRange"), camera.near, camera.far);
    gl.uniform1f(programs.focus.at("uFocus"), focus);
    gl.uniform1f(programs.focus.at("uAperture"), aperture);
    go();
    pass(programs.bokeh, buffers.bokeh, buffers.focus.texture);
    gl.uniform2f(programs.bokeh.at("uPixel"), 1 / buffers.focus.width, 1 / buffers.focus.height);
    gl.uniform1f(programs.bokeh.at("uSize"), buffers.focus.height * 0.013);
    go();

    let source = buffers.flat;
    buffers.glow.forEach((target, i) => {
      pass(programs.down, target, source.texture);
      gl.uniform2f(programs.down.at("uPixel"), 1 / source.width, 1 / source.height);
      gl.uniform1f(programs.down.at("uCut"), i === 0 ? 1.1 : 0);
      go();
      source = target;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = buffers.glow.length - 2; i >= 0; i--) {
      const target = buffers.glow[i];
      const from = buffers.glow[i + 1];
      if (!target || !from) continue;
      pass(programs.up, target, from.texture);
      gl.uniform2f(programs.up.at("uPixel"), 1 / from.width, 1 / from.height);
      go();
    }
    gl.disable(gl.BLEND);

    pass(programs.grade, null, buffers.flat.texture);
    this.bind(programs.grade, "uSoft", 3, gl.TEXTURE_2D, buffers.bokeh.texture);
    this.bind(programs.grade, "uGlow", 4, gl.TEXTURE_2D, buffers.glow[0]?.texture ?? null);
    gl.uniform1f(programs.grade.at("uTime"), time);
    go();
  }
}

/** Inverse of a 4 by 4 matrix, by Gauss-Jordan elimination. @param {ArrayLike<number>} m */
export function invert(m) {
  const rows = [0, 1, 2, 3].map((r) => [
    ...[0, 1, 2, 3].map((c) => Number(m[c * 4 + r])),
    ...[0, 1, 2, 3].map((c) => (c === r ? 1 : 0)),
  ]);
  for (let c = 0; c < 4; c++) {
    let best = c;
    for (let r = c; r < 4; r++) if (Math.abs(Number(rows[r]?.[c])) > Math.abs(Number(rows[best]?.[c]))) best = r;
    const pivot = rows[best] ?? [];
    rows[best] = rows[c] ?? [];
    const lead = pivot[c] || 1;
    const unit = pivot.map((x) => x / lead);
    rows[c] = unit;
    for (let r = 0; r < 4; r++) {
      if (r === c) continue;
      const factor = Number(rows[r]?.[c]);
      rows[r] = (rows[r] ?? []).map((x, i) => x - factor * Number(unit[i]));
    }
  }
  return new Float32Array([0, 1, 2, 3].flatMap((c) => rows.map((row) => Number(row[4 + c]))));
}
