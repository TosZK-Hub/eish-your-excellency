// Hettie rig: attach points on the flight body and the wing-beat sampler.
// The wings are the three painted v4 frames (up, mid, down). In-betweens are
// made by rotating each painted frame about the shoulder toward its neighbour
// and dissolving across, so a beat never pops from one pose to the next.

// Attach points as fractions of the 804 x 387 flight-body master.
export const ATTACH = {
  beak: [0.9192, 0.3669], // bill tip
  crown: [0.6206, 0.0336], // top of the head
  crownW: 0.168, // head width, for sizing hats
  eye: [0.6583, 0.2098],
  nape: [0.528, 0.3521], // doek knot
  chest: [0.58, 0.55],
  wingRoot: [0.48, 0.36],
};

// Painted frames on the stroke scalar (+1 = top of the upstroke, -1 = bottom
// of the downbeat) with each frame's root-to-centroid angle in radians.
const KEYS = [
  { key: "wing_up", s: 1, ang: (-91 * Math.PI) / 180 },
  { key: "wing_mid", s: 0.1, ang: (-169 * Math.PI) / 180 },
  { key: "wing_down", s: -1, ang: (-222 * Math.PI) / 180 },
];

// The eight named frames of the flap cycle, for the sheet and the docs.
export const FLAP_FRAMES = [
  ["Up", 1],
  ["Up to mid", 0.68],
  ["Mid-up", 0.36],
  ["Mid", 0.1],
  ["Mid-down", -0.3],
  ["Down-beat", -0.66],
  ["Down", -1],
  ["Recover", 0.6, true],
];

function smooth(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

// Layers to draw for a stroke value. Each layer: painted key, extra rotation
// about the shoulder, alpha and span scale. `rising` folds the wing a touch on
// the recovery stroke, as a real bird does.
export function wingLayers(w, rising = false) {
  const s = Math.max(-1, Math.min(1, w));
  let a = KEYS[0];
  let b = KEYS[1];
  if (s < KEYS[1].s) {
    a = KEYS[1];
    b = KEYS[2];
  }
  const t = (a.s - s) / (a.s - b.s);
  const ang = a.ang + (b.ang - a.ang) * t;
  const mixB = smooth(0.44, 0.56, t);
  const fold = rising ? 0.9 + 0.1 * Math.abs(s) : 1;
  const A = { key: a.key, rot: ang - a.ang, alpha: 1, scale: fold };
  const B = { key: b.key, rot: ang - b.ang, alpha: 1, scale: fold };
  if (mixB <= 0.001) return [A];
  if (mixB >= 0.999) return [B];
  // Hand-over: both paintings sit at the same angle, fully opaque (a one- or
  // two-frame smear), and the outgoing one dissolves on top. No see-through
  // wing ever shows.
  return [A, B, { ...A, alpha: 1 - mixB }];
}

// Stroke curve after a tap, in seconds. The downbeat (power stroke) starts on
// the tap so the lift and the painted beat agree; the recovery lifts the wing
// back up for the next beat.
export const BEAT = { down: 0.085, hold: 0.03, up: 0.17 };
export function strokeAt(t, from) {
  if (t < BEAT.down) {
    const u = t / BEAT.down;
    return { w: from + (-1 - from) * (u * u * (3 - 2 * u)), rising: false };
  }
  if (t < BEAT.down + BEAT.hold) return { w: -1, rising: false };
  const u = Math.min(1, (t - BEAT.down - BEAT.hold) / BEAT.up);
  return { w: -1 + 1.85 * (u * u * (3 - 2 * u)), rising: true };
}
export const BEAT_LEN = BEAT.down + BEAT.hold + BEAT.up;
