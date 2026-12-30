// @ts-check
/** @fileoverview Small vector, quaternion, and matrix helpers for the graph scene. */

/** @typedef {[number, number, number]} Vec3 */
/** @typedef {[number, number, number, number]} Quat */

/** @param {Vec3} a @param {Vec3} b @returns {Vec3} */
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** @param {Vec3} a @param {Vec3} b @returns {Vec3} */
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** @param {Vec3} a @param {number} s @returns {Vec3} */
export const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
/** @param {Vec3} a @param {Vec3} b */
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** @param {Vec3} a @param {Vec3} b @returns {Vec3} */
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
/** @param {Vec3} a */
export const length = (a) => Math.hypot(a[0], a[1], a[2]);
/** @param {Vec3} a @returns {Vec3} */
export const normalize = (a) => scale(a, 1 / (length(a) || 1));
/** @param {number} lo @param {number} hi @param {number} x */
export const smoothstep = (lo, hi, x) => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

/** @param {Quat} a @param {Quat} b @returns {Quat} */
export const quatMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
/** @param {Vec3} axis Unit length. @param {number} angle @returns {Quat} */
export const quatAxis = (axis, angle) => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
/** @param {Quat} q @param {Vec3} v @returns {Vec3} */
export const quatRotate = (q, v) => {
  /** @type {Vec3} */
  const u = [q[0], q[1], q[2]];
  const t = cross(u, add(cross(u, v), scale(v, q[3])));
  return add(v, scale(t, 2));
};
/** Quaternion for the frame whose x, y, z axes are u, v, w. @param {Vec3} u @param {Vec3} v @param {Vec3} w @returns {Quat} */
export const quatFromBasis = (u, v, w) => {
  const trace = u[0] + v[1] + w[2];
  /** @type {Quat} */
  let q;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    q = [(v[2] - w[1]) / s, (w[0] - u[2]) / s, (u[1] - v[0]) / s, s / 4];
  } else if (u[0] > v[1] && u[0] > w[2]) {
    const s = Math.sqrt(1 + u[0] - v[1] - w[2]) * 2;
    q = [s / 4, (v[0] + u[1]) / s, (w[0] + u[2]) / s, (v[2] - w[1]) / s];
  } else if (v[1] > w[2]) {
    const s = Math.sqrt(1 + v[1] - u[0] - w[2]) * 2;
    q = [(v[0] + u[1]) / s, s / 4, (w[1] + v[2]) / s, (w[0] - u[2]) / s];
  } else {
    const s = Math.sqrt(1 + w[2] - u[0] - v[1]) * 2;
    q = [(w[0] + u[2]) / s, (w[1] + v[2]) / s, s / 4, (u[1] - v[0]) / s];
  }
  return q;
};

/** Column-major matrix product. @param {ArrayLike<number>} a @param {ArrayLike<number>} b @returns {Float32Array} */
export const matMul = (a, b) => {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++)
        out[c * 4 + r] =
          Number(out[c * 4 + r]) + Number(a[k * 4 + r]) * Number(b[c * 4 + k]);
  return out;
};
/** @param {Vec3} eye @param {Vec3} target @param {Vec3} up */
export const lookAt = (eye, target, up) => {
  const z = normalize(sub(eye, target));
  const x = normalize(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);
};
/**
 * Perspective matrix whose centre is moved by shiftX in clip space, so the scene can sit beside the panel.
 * @param {number} fovY @param {number} aspect @param {number} near @param {number} far @param {number} shiftX
 */
export const perspective = (fovY, aspect, near, far, shiftX) => {
  const f = 1 / Math.tan(fovY / 2);
  const d = near - far;
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    -shiftX, 0, (far + near) / d, -1,
    0, 0, (2 * far * near) / d, 0,
  ]);
};
/** Orthographic box of half size `half`, centred on x and y, for shadow maps. @param {number} half @param {number} near @param {number} far */
export const orthographic = (half, near, far) =>
  new Float32Array([
    1 / half, 0, 0, 0,
    0, 1 / half, 0, 0,
    0, 0, -2 / (far - near), 0,
    0, 0, -(far + near) / (far - near), 1,
  ]);
/** @param {ArrayLike<number>} m @param {Vec3} p @returns {Quat} Clip-space position. */
export const project = (m, p) => {
  /** @param {number} r */
  const row = (r) =>
    Number(m[r]) * p[0] + Number(m[4 + r]) * p[1] + Number(m[8 + r]) * p[2] + Number(m[12 + r]);
  return [row(0), row(1), row(2), row(3)];
};
