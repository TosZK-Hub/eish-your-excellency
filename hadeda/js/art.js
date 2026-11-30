// Painted world. Sprites are compressed WebP; this file only places them.
import { wingLayers, ATTACH } from "./rig.js";

const R = 390 / 1080;

export const GROUND_Y = 726;

const PIECE = {
  crane_top: { w: 270, cap: 584, body: 164 },
  jojo_bot: { w: 250, cap: 517, body: 179 },
  gantry_top: { w: 280, cap: 298, body: 289 },
  overpass_bot: { w: 270, cap: 229, body: 915 },
  washing_top: { w: 150, cap: 582, body: 388 },
  brickpillar_bot: { w: 210, cap: 256, body: 1074 },
  jacaranda_top: { w: 270, cap: 283, body: 360 },
  palisade_bot: { w: 270, cap: 110, body: 331 },
};

export const GATE = {
  site: { w: 270 * R, hit: [0, 270 * R], yForgive: 16, top: "crane_top", bot: "jojo_bot", anchor: "crane" },
  freeway: { w: 280 * R, hit: [0, 280 * R], yForgive: 14, top: "gantry_top", bot: "overpass_bot", anchor: "gantry" },
  yard: { w: 210 * R, hit: [0, 210 * R], yForgive: 16, top: "washing_top", bot: "brickpillar_bot", anchor: "wash" },
  jac: { w: 270 * R, hit: [8 * R, 270 * R - 8 * R], yForgive: 18, top: "jacaranda_top", bot: "palisade_bot", anchor: "limb" },
};

const FILES = [
  "sky_dawn", "sky_day", "sky_sunset", "sky_night",
  "houses", "ground",
  "body", "wing_up", "wing_mid", "wing_down",
  "crane_top_cap", "crane_top_body", "jojo_bot_cap", "jojo_bot_body",
  "gantry_top_cap", "gantry_top_body", "overpass_bot_cap", "overpass_bot_body",
  "washing_top_cap", "washing_top_body", "brickpillar_bot_cap", "brickpillar_bot_body",
  "jacaranda_top_cap", "jacaranda_top_body", "palisade_bot_cap", "palisade_bot_body",
  "anchor_crane", "anchor_gantry", "anchor_wash", "anchor_limb",
];

// v4 Joburg pack: shipped inline (pack-art.js) so the web preview and the APK read the same bytes.
const PACKED = [
  "hills_v4", "skyline_day", "skyline_sunset", "hillbrow_tower", "hillbrow_tower_sunset",
  "powerlines", "pylon", "coin10c", "body_hettie", "body_hettie_shock", "body_hettie_crash", "scarf_bow",
];

const HAT_FILES = ["hat_protea_back", "hat_protea_front", "hat_beanie", "hat_straw"];
const img = {};
const darkWing = {};
const nightTint = {};

// Doek variants: shift only the pink neckerchief pixels, keeping the painted
// shading and print. Match-day green, and the earned Launch Week gold.
const DOEK = { scarf: [30, 128, 78], launch: [200, 136, 38] };
const doekSet = { scarf: {}, launch: {} };
function recolourScarf(source, minY = 0, pal = DOEK.scarf) {
  const c = document.createElement("canvas");
  c.width = source.width;
  c.height = source.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(source, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  const start = Math.floor(minY * c.height) * c.width * 4; // skip the head (crest tints)
  for (let i = start; i < d.length; i += 4) {
    const r = d[i], gr = d[i + 1], b = d[i + 2];
    if (d[i + 3] < 200 || r < gr + 45 || r < b + 15 || b < gr - 15) continue;
    const l = r * 0.3 + gr * 0.59 + b * 0.11;
    const k = l / 150;
    d[i] = Math.min(255, pal[0] * k + 8); d[i + 1] = Math.min(255, pal[1] * k + 10); d[i + 2] = Math.min(255, pal[2] * k + 8);
  }
  g.putImageData(data, 0, 0);
  return c;
}
const bronzeWing = {};
let ready = false;

function loadOne(name, src) {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(name));
    el.src = src || "assets/" + name + ".webp";
  });
}

function tinted(source, color, alpha) {
  const c = document.createElement("canvas");
  c.width = source.width;
  c.height = source.height;
  const g = c.getContext("2d");
  g.drawImage(source, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = color;
  g.globalAlpha = alpha;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Bronze sheen finish: an overlay grade from warm gold at the leading edge to
// deep bronze at the tips, keeping the painted feather detail underneath.
function bronzed(source) {
  const c = document.createElement("canvas");
  c.width = source.width;
  c.height = source.height;
  const g = c.getContext("2d");
  g.drawImage(source, 0, 0);
  const grad = g.createLinearGradient(c.width, 0, 0, c.height);
  grad.addColorStop(0, "#f2c27a");
  grad.addColorStop(0.45, "#c98a44");
  grad.addColorStop(1, "#6e4220");
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = 0.55;
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.08;
  g.fillStyle = "#c4843c";
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.globalAlpha = 1;
  g.drawImage(source, 0, 0);
  return c;
}

export function loadArt() {
  if (ready) return Promise.resolve();
  const jobs = FILES.map((name) => loadOne(name).then((el) => { img[name] = el; }));
  jobs.push(
    import("./pack-art.js").then((m) =>
      Promise.all(PACKED.map((name) => loadOne(name, m.ART[name]).then((el) => { img[name] = el; })))
    )
  );
  jobs.push(
    import("./pack-wardrobe.js").then((m) =>
      Promise.all(HAT_FILES.map((name) => loadOne(name, m.WARDROBE[name]).then((el) => { img[name] = el; })))
    )
  );
  return Promise.all(jobs).then(() => {
    img.hills = img.hills_v4;
    for (const key of HAT_FILES) nightTint[key] = tinted(img[key], "#1c2752", 0.36);
    // Hettie Hadida: a side-on painted flight body with her mascot face,
    // aligned to the v4 rig so the wing pivots stay put. Shock and crash
    // are painted faces on the same pose; the doek bow is drawn last.
    img.body = img.body_hettie;
    for (const id of Object.keys(DOEK)) {
      const set = doekSet[id];
      set.body = recolourScarf(img.body_hettie, 0.33, DOEK[id]);
      set.shock = recolourScarf(img.body_hettie_shock, 0.33, DOEK[id]);
      set.crash = recolourScarf(img.body_hettie_crash, 0.33, DOEK[id]);
      set.bow = recolourScarf(img.scarf_bow, 0, DOEK[id]);
      set.nBody = tinted(set.body, "#1c2752", 0.36);
      set.nShock = tinted(set.shock, "#1c2752", 0.36);
      set.nCrash = tinted(set.crash, "#1c2752", 0.36);
      set.nBow = tinted(set.bow, "#1c2752", 0.36);
    }
    for (const key of ["wing_up", "wing_mid", "wing_down"]) {
      darkWing[key] = tinted(img[key], "#140e16", 0.48);
      bronzeWing[key] = bronzed(img[key]);
    }
    // Night grade for the bird: a cool moonlit wash drawn over each piece.
    for (const key of ["body_hettie", "body_hettie_shock", "body_hettie_crash", "scarf_bow", "wing_up", "wing_mid", "wing_down"]) {
      nightTint[key] = tinted(img[key], "#1c2752", 0.36);
    }
    nightTint.dark = {};
    for (const key of ["wing_up", "wing_mid", "wing_down"]) nightTint.dark[key] = tinted(darkWing[key], "#1c2752", 0.36);
    ready = true;
  });
}

export function artReady() {
  return ready;
}

export function clearThemeCaches() {}

export function ensureTheme() {
  return ready;
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

// ---------------------------------------------------------------------------
// Time-of-day grading. Each layer is graded once per key (dawn, day, sunset,
// night) into an offscreen canvas, then neighbouring keys are cross-faded.
// No full-screen multiply rectangles, so no hard horizontal seams.
// ---------------------------------------------------------------------------

const KEYS = ["dawn", "day", "sunset", "night"];
const graded = {};
let curTod = 1;
let lightPhase = 0;

// Window panes on houses_tile (1216 px wide master), lit at night.
const WINDOWS = [
  [1, 155, 12, 17], [48, 151, 18, 21], [147, 152, 19, 20], [232, 156, 16, 16],
  [299, 150, 12, 9], [329, 150, 13, 9], [383, 149, 17, 24], [521, 152, 22, 20],
  [689, 155, 16, 17], [757, 154, 20, 18], [873, 155, 20, 17], [951, 157, 13, 15],
  [1051, 154, 36, 18], [1138, 153, 19, 19],
];

function gradePixels(d, key) {
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    let r = d[i], g = d[i + 1], b = d[i + 2];
    const l = r * 0.3 + g * 0.59 + b * 0.11;
    if (key === "dawn") {
      r = r * 0.9 + l * 0.08 + 14; g = g * 0.84 + l * 0.06 + 4; b = b * 0.86 + l * 0.06 + 16;
    } else if (key === "sunset") {
      r = r * 0.96 + l * 0.1 + 18; g = g * 0.76 + l * 0.06; b = b * 0.56 + l * 0.04 + 6;
    } else if (key === "night") {
      const m = l * 0.55 + (r + g + b) * 0.15;
      r = m * 0.26 + 6; g = m * 0.32 + 10; b = m * 0.52 + 24;
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
}

function makeGraded(name, key) {
  const painted = key === "sunset" && img[name + "_sunset"];
  const source = painted || img[name];
  const c = document.createElement("canvas");
  c.width = source.width;
  c.height = source.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(source, 0, 0);
  if (key === "day" || painted) return c;
  const data = g.getImageData(0, 0, c.width, c.height);
  gradePixels(data.data, key);
  g.putImageData(data, 0, 0);
  if (key === "night" && name === "houses") litWindows(g, img.houses, c.width / 1216);
  if (key === "night" && name === "hillbrow_tower") podLights(g, c.width, c.height);
  if (key === "night" && name === "skyline") cityLights(g, img.skyline_day);
  return c;
}

function litWindows(g, source, s) {
  const tmp = document.createElement("canvas");
  tmp.width = source.width;
  tmp.height = source.height;
  const t = tmp.getContext("2d", { willReadFrequently: true });
  t.drawImage(source, 0, 0);
  const glow = document.createElement("canvas");
  glow.width = source.width;
  glow.height = source.height;
  const gg = glow.getContext("2d");
  WINDOWS.forEach(([x, y, w, h], n) => {
    const X = Math.round(x * s), Y = Math.round(y * s), Wd = Math.max(2, Math.round(w * s)), Hd = Math.max(2, Math.round(h * s));
    const px = t.getImageData(X, Y, Wd, Hd);
    const d = px.data;
    const warm = n % 4 === 3 ? [255, 228, 170] : [255, 192, 104];
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      const k = clamp(1.15 - l * 1.25, 0.18, 1);
      d[i] = warm[0] * k; d[i + 1] = warm[1] * k; d[i + 2] = warm[2] * k; d[i + 3] = 255;
    }
    g.putImageData(px, X, Y);
    gg.fillStyle = "rgba(255, 186, 96, 0.55)";
    gg.fillRect(X, Y, Wd, Hd);
  });
  g.save();
  g.globalCompositeOperation = "lighter";
  g.filter = "blur(" + Math.max(3, Math.round(9 * s)) + "px)";
  g.globalAlpha = 0.85;
  g.drawImage(glow, 0, 0);
  g.restore();
}

// Scattered office windows on the far CBD at night (deterministic).
function cityLights(g, source) {
  const t = document.createElement("canvas");
  t.width = source.width;
  t.height = source.height;
  const tc = t.getContext("2d", { willReadFrequently: true });
  tc.drawImage(source, 0, 0);
  const a = tc.getImageData(0, 0, t.width, t.height).data;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.save();
  g.globalCompositeOperation = "lighter";
  const n = Math.round((t.width * t.height) / 260);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd() * t.width);
    const y = Math.floor(rnd() * t.height * 0.82);
    const o = (y * t.width + x) * 4;
    if (a[o + 3] < 250) continue;
    const warm = rnd() < 0.8;
    g.fillStyle = warm ? "rgba(255, 196, 110, 0.75)" : "rgba(200, 225, 255, 0.6)";
    g.fillRect(x, y, 2, 2);
  }
  g.restore();
}

function podLights(g, w, h) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 9; i++) {
    const x = w * (0.16 + i * 0.085);
    for (const fy of [0.152, 0.172, 0.236]) {
      if ((i * 7 + Math.round(fy * 1000)) % 3 === 0) continue;
      g.fillStyle = "rgba(255, 200, 120, 0.85)";
      g.fillRect(x, h * fy, Math.max(1.5, w * 0.03), Math.max(1.5, h * 0.004));
    }
  }
  g.restore();
}

function gradedOf(name, key) {
  const id = name + "|" + key;
  if (!graded[id]) graded[id] = makeGraded(name, key);
  return graded[id];
}

function todPair() {
  const t = clamp(curTod, 0, 3);
  const k = Math.min(2, Math.floor(t));
  return [KEYS[k], KEYS[k + 1], t - k];
}

// Draw a layer with the current grade (cross-fade between the two nearest keys).
function dl(ctx, name, x, y, w, h) {
  const [ka, kb, u] = todPair();
  if (u < 0.985) ctx.drawImage(gradedOf(name, ka), x, y, w, h);
  if (u > 0.015) {
    const a = ctx.globalAlpha;
    if (u < 0.985) ctx.globalAlpha = a * u;
    ctx.drawImage(gradedOf(name, kb), x, y, w, h);
    ctx.globalAlpha = a;
  }
}

export function setTod(tod) {
  curTod = tod;
}

// Pre-grade the big layers for one key so the first fade does not hitch.
export function warmArt(key) {
  if (!ready) return;
  for (const n of ["hills", "houses", "ground", "skyline", "hillbrow_tower", "powerlines", "pylon"]) gradedOf(n, key || "day");
}

function skyWeights(tod) {
  const t = clamp(tod, 0, 3);
  if (t < 1) return { sky_dawn: 1 - t, sky_day: t };
  if (t < 2) return { sky_day: 2 - t, sky_sunset: t - 1 };
  const u = Math.min(1, t - 2);
  return { sky_sunset: 1 - u, sky_night: u };
}

function blitCover(ctx, image, camera, time, w, h) {
  const drift = Math.sin(time * 0.05) * 16 + camera * 0.01;
  const srcH = Math.round(image.height * 0.58);
  ctx.drawImage(image, 0, 0, image.width, srcH, -28 - (drift % 40), -30, w + 56, Math.round(h * 0.7));
}

function tileLayer(ctx, name, camera, y, height, parallax, w) {
  const image = img[name];
  if (!image) return;
  const width = height * (image.width / image.height);
  const shift = ((camera * parallax) % width + width) % width;
  const start = -shift;
  for (let x = start; x < (w || 390); x += width) {
    dl(ctx, name, Math.floor(x), y, Math.ceil(width) + 1, height);
  }
}

// Landmark on a long loop: returns screen x, or null when off screen.
function loopX(camera, parallax, period, offset, width, w) {
  const p = (((offset - camera * parallax) % period) + period) % period;
  const x = p - width - 40;
  return x > w + 40 || x < -width - 40 ? null : x;
}

const TOWER = { h: 340, y: 196 };

function drawTowerLights(ctx, x, w, night, time) {
  if (night < 0.05) return;
  const blink = Math.sin(time * 4.2) > 0.35 ? 1 : 0.18;
  const pts = [[0.5, 0.012, 1], [0.5, 0.06, 0.8], [0.5, 0.11, 0.7]];
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [fx, fy, s] of pts) {
    const cx = x + w * fx;
    const cy = TOWER.y + TOWER.h * fy;
    const a = night * blink * s;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 12);
    g.addColorStop(0, "rgba(255, 70, 50," + a + ")");
    g.addColorStop(0.25, "rgba(255, 40, 30," + a * 0.6 + ")");
    g.addColorStop(1, "rgba(255, 30, 20, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - 12, cy - 12, 24, 24);
  }
  ctx.restore();
}

export function paintWorld(ctx, opt) {
  const w = opt.w || 390;
  const h = opt.h || 844;
  const tod = opt.tod ?? 1;
  const time = opt.time || 0;
  const camera = opt.camera || 0;
  curTod = tod;
  if (!ready) {
    ctx.fillStyle = "#7eb6e6";
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const weights = Object.entries(skyWeights(tod)).filter((pair) => pair[1] >= 0.03);
  weights.sort((a, b) => b[1] - a[1]);
  weights.forEach(([name, a], i) => {
    ctx.globalAlpha = i === 0 ? 1 : a;
    blitCover(ctx, img[name], camera, time, w, h);
  });
  ctx.globalAlpha = 1;
  const night = clamp(tod - 2.2, 0, 0.8) / 0.8;

  // Far Joburg: skyline band, Hillbrow Tower, then the koppies.
  tileLayer(ctx, "skyline", camera, 352, 92, 0.05, w);
  const tw = TOWER.h * (img.hillbrow_tower.width / img.hillbrow_tower.height);
  const tx = loopX(camera, 0.05, 820, 331, tw, w);
  if (tx !== null) {
    dl(ctx, "hillbrow_tower", tx, TOWER.y, tw, TOWER.h);
    drawTowerLights(ctx, tx, tw, night, time);
  }
  tileLayer(ctx, "hills", camera, 428, 204, 0.18, w);
  const ph = 150;
  const pw = ph * (img.pylon.width / img.pylon.height);
  const pxp = loopX(camera, 0.24, 1500, 478, pw, w);
  if (pxp !== null) dl(ctx, "pylon", pxp, 434, pw, ph);
  tileLayer(ctx, "houses", camera, 548, 168, 0.42, w);
  tileLayer(ctx, "powerlines", camera, 584, 128, 0.62, w);

  drawAnchor(ctx, opt.anchor || "limb", w);
}

// The packed skyline uses "skyline_day" as its day art.
Object.defineProperty(img, "skyline", { get() { return img.skyline_day; }, enumerable: false });

export function drawGround(ctx, camera) {
  if (!ready) return;
  tileLayer(ctx, "ground", camera, GROUND_Y - 28, 168, 1);
}

function drawAnchor(ctx, kind, w) {
  const map = {
    crane: ["anchor_crane", 22],
    gantry: ["anchor_gantry", 20],
    wash: ["anchor_wash", 12],
    limb: ["anchor_limb", 30],
  };
  const spec = map[kind] || map.limb;
  if (!img[spec[0]]) return;
  const h = spec[1];
  dl(ctx, spec[0], 0, 0, w, h);
  if (kind === "wash" && img.washing_top_body) {
    dl(ctx, "washing_top_body", 16, 0, 10, 78);
    dl(ctx, "washing_top_body", w - 26, 0, 10, 78);
  }
}

function px(piece, key) {
  return PIECE[piece][key] * R;
}

function tileBody(ctx, name, x, y0, y1, bw, bh, dir) {
  if (!img[name] || bh < 2) return;
  if (dir < 0) {
    let y = y0;
    while (y > y1 - bh) {
      y -= bh;
      dl(ctx, name, x, y, bw, bh + 0.5);
    }
  } else {
    let y = y0;
    while (y < y1) {
      dl(ctx, name, x, y, bw, bh + 0.5);
      y += bh;
    }
  }
}

export function drawGate(ctx, obs) {
  if (!ready) return;
  const spec = GATE[obs.kind];
  if (!spec) return;
  drawHalf(ctx, spec.top, obs.x, spec.w, obs.gapTop, "top");
  drawHalf(ctx, spec.bot, obs.x, spec.w, obs.gapBot, "bot");
}

function drawHalf(ctx, piece, colX, colW, edge, side) {
  const meta = PIECE[piece];
  const cap = img[piece + "_cap"];
  const body = img[piece + "_body"];
  if (!cap || !meta) return;
  const pw = meta.w * R;
  const capH = meta.cap * R;
  const bodyH = meta.body * R;
  const x = colX + (colW - pw) / 2;
  if (side === "top") {
    const capY = edge - capH;
    tileBody(ctx, piece + "_body", x, capY, -bodyH, pw, bodyH, -1);
    dl(ctx, piece + "_cap", x, capY, pw, capH);
  } else {
    dl(ctx, piece + "_cap", x, edge, pw, capH);
    tileBody(ctx, piece + "_body", x, edge + capH, GROUND_Y + 20, pw, bodyH, 1);
  }
}

const BODY_W = 128;
const ROOT = {
  wing_up: [0.55, 0.92],
  wing_mid: [0.86, 0.5],
  wing_down: [0.85, 0.14],
};
const WING_FIT = {
  wing_up: ["height", 0.92],
  wing_mid: ["width", 0.78],
  wing_down: ["width", 0.84],
};

function wingSize(key, image) {
  const [axis, scale] = WING_FIT[key];
  if (axis === "height") {
    const dh = BODY_W * scale;
    return [dh * (image.width / image.height), dh];
  }
  const dw = BODY_W * scale;
  return [dw, dw * (image.height / image.width)];
}


export function drawHadeda(ctx, opt = {}) {
  if (!ready) return;
  const body = img.body;
  const bodyH = BODY_W * (body.height / body.width);
  const shoulderX = -BODY_W / 2 + 0.48 * BODY_W;
  const shoulderY = -bodyH / 2 + 0.36 * bodyH;
  const layers = wingLayers(opt.wing ?? 0, !!opt.rising);
  // Outfit: one headwear item plus a wing finish. `skin` is the old single slot.
  const legacy = opt.skin || "classic";
  const head = opt.head || (legacy === "bronze" ? "classic" : legacy);
  const finish = opt.finish || (legacy === "bronze" ? "bronze" : "natural");
  const skin = finish === "bronze" ? "bronze" : head;
  const pack = finish === "bronze" ? bronzeWing : img;
  const night = Math.max(0, Math.min(1, opt.night || 0));
  const glide = Math.max(0, Math.min(1, opt.glide || 0));
  const shock = Math.max(0, Math.min(1, opt.shock || 0));
  const time = opt.time || 0;
  // Glide: the open wing lifts a touch and holds, primaries trembling.
  const wingTilt = glide * (-0.32 + Math.sin(time * 17) * 0.025);
  const doek = doekSet[head] && doekSet[head].body ? doekSet[head] : null;
  const crash = Math.max(0, Math.min(1, opt.crash || 0));
  const paintedFace = crash > 0.4 || shock > 0.15;

  ctx.save();
  // Far wing: the same beat, a touch behind and darker.
  for (const L of layers) {
    ctx.globalAlpha = L.alpha;
    drawWing(ctx, L.key, darkWing[L.key], shoulderX, shoulderY, bodyH, true, wingTilt * 0.7 + L.rot, L.scale);
    if (night > 0.02) {
      ctx.globalAlpha = L.alpha * night;
      drawWing(ctx, L.key, nightTint.dark[L.key], shoulderX, shoulderY, bodyH, true, wingTilt * 0.7 + L.rot, L.scale);
    }
  }
  ctx.globalAlpha = 1;
  drawHat(ctx, head, bodyH, night, "back");
  let bodyImg = doek ? doek.body : body;
  let bodyNight = doek ? doek.nBody : nightTint.body_hettie;
  if (crash > 0.4 && img.body_hettie_crash) {
    bodyImg = doek ? doek.crash : img.body_hettie_crash;
    bodyNight = doek ? doek.nCrash : nightTint.body_hettie_crash;
  } else if (shock > 0.15 && img.body_hettie_shock) {
    bodyImg = doek ? doek.shock : img.body_hettie_shock;
    bodyNight = doek ? doek.nShock : nightTint.body_hettie_shock;
  }
  ctx.drawImage(bodyImg, -BODY_W / 2, -bodyH / 2, BODY_W, bodyH);
  if (night > 0.02 && bodyNight) {
    ctx.globalAlpha = night;
    ctx.drawImage(bodyNight, -BODY_W / 2, -bodyH / 2, BODY_W, bodyH);
    ctx.globalAlpha = 1;
  }
  drawHat(ctx, head, bodyH, night, "front");
  // Painted shock/crash faces already carry the expression; keep the lid for
  // a blink or for when she is down after a crash.
  if (paintedFace) {
    if (opt.blink > 0.45) drawLid(ctx, BODY_W, bodyH, night);
  } else if (shock > 0.05) {
    drawShock(ctx, BODY_W, bodyH, shock, night);
  } else if (opt.blink > 0.45) {
    drawLid(ctx, BODY_W, bodyH, night);
  }
  for (const L of layers) {
    ctx.globalAlpha = L.alpha;
    const source = pack[L.key];
    drawWing(ctx, L.key, source, shoulderX, shoulderY, bodyH, false, wingTilt + L.rot, L.scale);
    if (night > 0.02 && finish !== "bronze") {
      ctx.globalAlpha = L.alpha * night;
      drawWing(ctx, L.key, nightTint[L.key], shoulderX, shoulderY, bodyH, false, wingTilt + L.rot, L.scale);
    }
  }
  ctx.globalAlpha = 1;
  // The bow rides on top so the wing never hides it.
  drawBow(ctx, doek ? doek.bow : img.scarf_bow, doek ? doek.nBow : nightTint.scarf_bow,
    bodyH, time, opt.vy || 0, night, shock);
  ctx.restore();
}

// Hettie's doek bow, cut from the v7 flight body and drawn last so a wing
// never hides it. Knot is where the bow meets the nape on the 804 px master.
const KNOT = [424.49 / 804, 136.25 / 387];
const BOW_PIVOT = [0.7404, 0.6558];
const BOW_W = 0.18;
function drawBow(ctx, bow, bowNight, bodyH, time, vy, night, shock) {
  if (!bow) return;
  const x = -BODY_W / 2 + KNOT[0] * BODY_W;
  const y = -bodyH / 2 + KNOT[1] * bodyH;
  const w = BODY_W * BOW_W;
  const h = w * (bow.height / bow.width);
  const lift = Math.max(-0.3, Math.min(0.3, vy / 1400));
  const rate = shock > 0.5 ? 2.2 : 1;
  const flap = Math.sin(time * 13.0 * rate) * 0.13 + Math.sin(time * 5.3 * rate + 1.1) * 0.07;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.12 + flap - lift);
  ctx.scale(1 + Math.sin(time * 9.1 * rate) * 0.05, 0.94 + Math.sin(time * 13.0 * rate + 0.8) * 0.08);
  ctx.drawImage(bow, -BOW_PIVOT[0] * w, -BOW_PIVOT[1] * h, w, h);
  if (night > 0.02 && bowNight) {
    ctx.globalAlpha = night;
    ctx.drawImage(bowNight, -BOW_PIVOT[0] * w, -BOW_PIVOT[1] * h, w, h);
  }
  ctx.restore();
}

// Fallback code-drawn near-miss eye (used only if the painted face is missing).
// Iris centre on the 804 px v7 master.
const EYE = [0.6583, 0.2098];
function drawShock(ctx, bw, bh, k, night) {
  const x = -bw / 2 + EYE[0] * bw;
  const y = -bh / 2 + EYE[1] * bh;
  const s = 0.75 + 0.25 * k;
  const dim = 1 - night * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = `rgba(${Math.round(250 * dim)}, ${Math.round(244 * dim)}, ${Math.round(232 * dim)}, 1)`;
  ctx.strokeStyle = "#3a2a22";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.9, 4.3, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2a1b14";
  ctx.beginPath();
  ctx.arc(0.9, 0.2, 1.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(1.4, -0.4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Raised brow and two little lashes.
  ctx.strokeStyle = "#3a2a22";
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0.2, 1.6, 7.4, -2.2, -1.0);
  ctx.stroke();
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-3.3, -2.6);
  ctx.lineTo(-4.8, -4.0);
  ctx.moveTo(-2.2, -3.6);
  ctx.lineTo(-3.0, -5.3);
  ctx.stroke();
  ctx.restore();
  // A startled sweat bead behind the head.
  if (k > 0.4) {
    const a = (k - 0.4) / 0.6;
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.translate(x - 10, y - 7);
    ctx.fillStyle = "#d8ecf7";
    ctx.strokeStyle = "rgba(60, 90, 120, 0.7)";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -3.2);
    ctx.quadraticCurveTo(2.3, 0.4, 0, 1.8);
    ctx.quadraticCurveTo(-2.3, 0.4, 0, -3.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawWing(ctx, key, source, shoulderX, shoulderY, bodyH, far, tilt = 0, span = 1) {
  const [dw, dh] = wingSize(key, img[key]);
  const root = ROOT[key];
  const scale = (far ? 0.72 : 1) * span;
  const ox = far ? BODY_W * 0.04 : 0;
  const oy = far ? -bodyH * 0.08 : 0;
  const w = dw * scale;
  const h = dh * scale;
  const x = shoulderX - root[0] * w + ox;
  const y = shoulderY - root[1] * h + oy;
  if (!tilt) {
    ctx.drawImage(source, x, y, w, h);
    return;
  }
  ctx.save();
  ctx.translate(shoulderX + ox, shoulderY + oy);
  ctx.rotate(tilt);
  ctx.drawImage(source, x - shoulderX - ox, y - shoulderY - oy, w, h);
  ctx.restore();
}

function drawLid(ctx, bw, bh, night = 0) {
  const x = -bw / 2 + EYE[0] * bw;
  const y = -bh / 2 + EYE[1] * bh;
  ctx.fillStyle = night > 0.5 ? "#4f4a55" : "#7d6a5b";
  ctx.beginPath();
  ctx.ellipse(x, y, 5.6, 4.3, -0.22, 0, Math.PI * 2);
  ctx.fill();
}

// Painted headwear on the crown attach point. Each layer is a painting keyed
// to the flight body: `w` is its width as a share of the body, `a` the point
// on the painting that sits on the crown, `d` a nudge in body widths.
const HAT = {
  protea: { back: "hat_protea_back", front: "hat_protea_front", w: 0.215, a: [0.5, 0.78], d: [-0.004, 0.058], rot: -0.2 },
  beanie: { front: "hat_beanie", w: 0.178, a: [0.52, 0.86], d: [-0.008, 0.052], rot: -0.16 },
  straw: { front: "hat_straw", w: 0.25, a: [0.45, 0.8], d: [-0.006, 0.05], rot: -0.1 },
};
export const HEADWEAR_WITH_DOEK = new Set(["protea", "beanie", "straw"]);
function drawHat(ctx, head, bodyH, night, layer) {
  const spec = HAT[head];
  if (!spec || !spec[layer]) return;
  const pic = img[spec[layer]];
  if (!pic) return;
  const cx = -BODY_W / 2 + (ATTACH.crown[0] + spec.d[0]) * BODY_W;
  const cy = -bodyH / 2 + ATTACH.crown[1] * bodyH + spec.d[1] * BODY_W;
  const w = BODY_W * spec.w;
  const h = w * (pic.height / pic.width);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spec.rot);
  ctx.drawImage(pic, -spec.a[0] * w, -spec.a[1] * h, w, h);
  if (night > 0.02 && nightTint[spec[layer]]) {
    ctx.globalAlpha = night;
    ctx.drawImage(nightTint[spec[layer]], -spec.a[0] * w, -spec.a[1] * h, w, h);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// The pickup: a painted 10c coin that spins on its vertical axis.
export function drawCoin(ctx, x, y, time, scale) {
  const pic = img.coin10c;
  if (!pic) return;
  const s = 30 * (scale || 1);
  const h = s * (pic.height / pic.width);
  const spin = Math.cos((time || 0) * 3.1 + x * 0.013);
  const sx = Math.max(0.16, Math.abs(spin));
  ctx.save();
  ctx.translate(x, y + Math.sin((time || 0) * 2.4) * 2);
  ctx.scale(sx, 1);
  if (spin < 0) ctx.filter = "brightness(0.82)";
  ctx.drawImage(pic, -s / 2, -h / 2, s, h);
  ctx.filter = "none";
  ctx.restore();
  const glint = Math.max(0, Math.sin((time || 0) * 3.1 + x * 0.013 + 1.2));
  if (glint > 0.85) {
    ctx.save();
    ctx.globalAlpha = (glint - 0.85) * 5;
    ctx.fillStyle = "#fff6d2";
    ctx.beginPath();
    ctx.arc(x + s * 0.2, y - h * 0.24, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export const drawKoeksister = drawCoin;

export function coinImage() {
  return img.coin10c || null;
}

export function drawFeather(ctx, x, y, rot, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(2, len), Math.max(1.2, len * 0.32), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDust(ctx, x, y, r, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#c4a07a";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

const MEDAL = {
  bronze: ["#E0B07A", "#A86B32", "#F3D7B0"],
  silver: ["#F4F7FB", "#8E9AAB", "#C5CEDA"],
  gold: ["#FFE38A", "#E0A03A", "#FFF6D4"],
  iris: ["#D7FFE8", "#1F8A52", "#F2C14E"],
};

export function drawMedal(ctx, tier) {
  ctx.clearRect(0, 0, 96, 96);
  if (!tier) {
    ctx.strokeStyle = "#C4B09A";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(48, 52, 26, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  const [a, b, c] = MEDAL[tier] || MEDAL.bronze;
  ctx.fillStyle = tier === "iris" ? "#2C6B4A" : "#C4544A";
  roundRect(ctx, 28, 10, 16, 42, 4);
  ctx.fill();
  roundRect(ctx, 52, 10, 16, 42, 4);
  ctx.fill();
  const g = ctx.createLinearGradient(26, 34, 72, 82);
  g.addColorStop(0, c);
  g.addColorStop(0.5, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(48, 56, 26, 0, Math.PI * 2);
  ctx.fill();
}

export function drawAppIcon(ctx, size) {
  if (!ready) {
    ctx.fillStyle = "#E38B86";
    ctx.fillRect(0, 0, size, size);
    return;
  }
  ctx.drawImage(img.sky_dawn, 0, 0, size, size);
  ctx.save();
  ctx.translate(size * 0.48, size * 0.56);
  ctx.scale(size / 220, size / 220);
  drawHadeda(ctx, { wing: 0.85, skin: "classic" });
  ctx.restore();
}

export const ZONE_ANCHOR = {
  suburb: "wash",
  site: "crane",
  freeway: "gantry",
  yard: "wash",
  jac: "limb",
};

export const ZONE_TINT = {
  suburb: "#f0d2c0",
  site: "#d8b48a",
  freeway: "#b7c6d4",
  yard: "#e7c2a4",
  jac: "#d7b4dc",
};
