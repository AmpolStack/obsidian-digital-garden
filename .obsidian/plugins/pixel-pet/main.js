"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => PixelPetPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/engine/math.ts
var TAU = Math.PI * 2;
var clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
var lerp = (a, b, t) => a + (b - a) * t;
var smoothstep = (t) => t * t * (3 - 2 * t);
var rand = (lo, hi) => lo + Math.random() * (hi - lo);
var chance = (p) => Math.random() < p;
function angleDiff(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}
var approach = (cur, target, rate, dt) => target + (cur - target) * Math.exp(-rate * dt);
var approachAngle = (cur, target, rate, dt) => cur + angleDiff(cur, target) * (1 - Math.exp(-rate * dt));
function hash(n) {
  let x = Math.imul(n | 0, 668265261) ^ 2654435769;
  x = Math.imul(x ^ x >>> 15, 2246822507);
  x = Math.imul(x ^ x >>> 13, 3266489909);
  return ((x ^ x >>> 16) >>> 0) / 4294967296;
}
function noise1(t, seed = 0) {
  const i = Math.floor(t);
  const f = t - i;
  const a = hash(i + seed * 1013) * 2 - 1;
  const b = hash(i + 1 + seed * 1013) * 2 - 1;
  return lerp(a, b, smoothstep(f));
}

// src/engine/body.ts
var SPINE = 36;
var NECK = 4;
var SHOULDER = 8;
var HIP = 17;
var SEG = 1;
var SWING_WALK = 0.25;
var SWING_TROT = 0.4;
var WALK_TO_TROT = [12, 42];
var WALK_PHASES = [0.25, 0.75, 0, 0.5];
var PROFILE = [
  0.8,
  1.45,
  1.95,
  2.05,
  1.75,
  // head (0-4), widest across the eyes
  1.2,
  1.25,
  1.45,
  // neck
  1.75,
  1.85,
  1.9,
  1.9,
  1.9,
  1.85,
  1.8,
  1.7,
  1.6,
  1.5,
  // shoulders → pelvis
  ...Array.from({ length: SPINE - 18 }, (_, k) => 0.62 + 0.75 * Math.pow(1 - k / (SPINE - 19), 1.1))
];
function flexShape(i) {
  const mid = (SHOULDER + HIP) / 2;
  if (i <= NECK) return 0;
  if (i < SHOULDER) return -0.5 * (i - NECK) / (SHOULDER - NECK);
  if (i <= mid) return lerp(-0.5, 1, (i - SHOULDER) / (mid - SHOULDER));
  if (i <= HIP) return lerp(1, -0.8, (i - mid) / (HIP - mid));
  return lerp(-0.8, 0, clamp((i - HIP) / 4, 0, 1));
}
var BEND = (i) => i <= NECK + 1 ? 0.42 : i <= HIP ? 0.22 : i < 26 ? 0.28 : 0.36;
var halfWidth = (i) => PROFILE[Math.min(i, PROFILE.length - 1)];
var TORSO_FIRST = SHOULDER;
var TORSO_LAST = HIP - 1;
var TAIL_FIRST = HIP + 1;
var LEGS = [
  { seg: SHOULDER, side: -1, front: true, l1: 2.6, l2: 2.9, restFwd: 1.8, restOut: 2.4, phase: 0 },
  { seg: SHOULDER, side: 1, front: true, l1: 2.6, l2: 2.9, restFwd: 1.8, restOut: 2.4, phase: 0.5 },
  { seg: HIP, side: -1, front: false, l1: 2.8, l2: 3.2, restFwd: -1.9, restOut: 2.6, phase: 0.5 },
  { seg: HIP, side: 1, front: false, l1: 2.8, l2: 3.2, restFwd: -1.9, restOut: 2.6, phase: 0 }
];
var STRIDE_MIN = 6;
var STRIDE_MAX = 8;
var COMFORT = 0.9;
var CURL_TRUNK = 0.05;
var CURL_TAIL = 0.11;
var MAX_STEP_HZ = 8;
var DRAPE_SLOPE = 0.8;
var NEARER = 0.025;
var LIFT = 0.6;
var HELD_Z = 12;
var segH = (dz) => Math.sqrt(Math.max(0.5, SEG * SEG - dz * dz));
var Leg = class {
  constructor(def) {
    this.def = def;
    this.phase = def.phase;
  }
  foot = { x: 0, y: 0 };
  hip = { x: 0, y: 0 };
  knee = { x: 0, y: 0 };
  swinging = false;
  t = 0;
  dur = 0.1;
  from = { x: 0, y: 0 };
  cycle = 0;
  /** 0..1 height of a lifted foot, for shadows. */
  lift = 0;
  /** Where this leg is in the step cycle relative to the others (walk ↔ trot). */
  phase;
  /** The way the toes point, fixed when the foot is set down. */
  toe = 0;
  startSwing(dur) {
    this.swinging = true;
    this.t = 0;
    this.dur = dur;
    this.from = { ...this.foot };
  }
  /** Returns true if the gait cycle for this leg rolled over. */
  rolled(gaitPhase) {
    const c = Math.floor(gaitPhase + this.phase);
    if (c === this.cycle) return false;
    this.cycle = c;
    return true;
  }
  syncCycle(gaitPhase) {
    this.cycle = Math.floor(gaitPhase + this.phase);
  }
  /** `out` is the sideways direction away from the body: the foot swings in an arc. */
  advance(dt, target, out) {
    if (!this.swinging) {
      this.lift = 0;
      return;
    }
    this.t = Math.min(1, this.t + dt / this.dur);
    const e = this.t < 0.5 ? 2 * this.t * this.t : 1 - 2 * (1 - this.t) * (1 - this.t);
    const arc = Math.sin(this.t * Math.PI) * 0.5;
    this.foot.x = lerp(this.from.x, target.x, e) + out.x * arc;
    this.foot.y = lerp(this.from.y, target.y, e) + out.y * arc;
    this.lift = Math.sin(this.t * Math.PI);
    if (this.t >= 1) {
      this.swinging = false;
      this.lift = 0;
    }
  }
};
var Body = class {
  pts = [];
  heading;
  speed = 0;
  headYaw = 0;
  gaitPhase = 0;
  stride = STRIDE_MIN;
  /** Moving faster than the legs can visibly step: planted feet slide instead. */
  skitter = false;
  legs = LEGS.map((d) => new Leg(d));
  time = rand(0, 100);
  /** 0 open → 1 closed. `lidTarget` is the resting value requested by behaviour. */
  lid = 0;
  lidTarget = 0;
  blinkTimer = rand(1.5, 4);
  blinkT = -1;
  mouth = 0;
  mouthTarget = 0;
  tongue = null;
  breath = 0;
  breathRate = 0.55;
  // Hz
  breathDepth = 0.05;
  curl = 0;
  // 0 straight → 1 curled up in a C (sleep)
  curlTarget = 0;
  curlDir = 1;
  /** Lying along a ledge: how far the front and hind leg on the ledge side have let go and hang over it, 0..1. */
  dangle = { front: 0, hind: 0 };
  /** How it lies when it settles: curled round in a C, or stretched out with its tail turned off to one side (over a ledge). */
  curlStyle = "coil";
  tailTwitch = 0;
  // amplitude target 0..1
  /** Winding up to pounce: the hips and tail base wiggle side to side, 0..1. */
  wiggle = 0;
  /** Where along the spine a swallowed mouthful is, or -1. */
  gulp = -1;
  /** A push-up display: how high the front legs are lifting the chest and head, art px. */
  pushup = 0;
  /** Jumping straight up, all four feet off the ground: how high, art px. */
  hop = 0;
  hopWas = 0;
  /**
   * Reaching out with a forefoot — the one nearer (x, y) — to press something there: `k`
   * how far it has gone over to it (0..1), `z` how high above it the hand is (art px).
   * (x, y) is where the hand is drawn when it's down, not a spot on the terrain.
   */
  reach = null;
  /** The forefoot doing the reaching, while it is. */
  reacher = null;
  twitch = 0;
  flexAmp = 0;
  /** Path-following spine (without flexion); `pts` is what is drawn. */
  path = [];
  /** Height of each spine point above the note. */
  z = new Array(SPINE).fill(0);
  /** Width factor per spine point: below 1 while squeezing through a gap. */
  squeeze = new Array(SPINE).fill(1);
  /** Terrain height at (x, y); flat unless the engine supplies the workspace's. */
  ground = () => 0;
  /** Crawling under a panel rather than over the terrain. */
  under = false;
  /** How big the head is relative to the standard profile (width; the neck tapers to match). */
  headScale = 1.2;
  /** Half-width of the body at spine point i, with the head scaled. */
  width(i) {
    const k = i <= NECK ? this.headScale : i <= NECK + 2 ? lerp(this.headScale, 1, (i - NECK) / 3) : 1;
    return halfWidth(i) * k;
  }
  /** How much the body sways side to side as it walks (trunk flex, path snaking, tail wave). */
  sway = 0.55;
  /** Walk in lateral sequence at low speed, blending into the trot. Off: always trot. */
  natural = false;
  /** 0 walking → 1 trotting. */
  trot = 0;
  /** Feet that came down this tick (the engine drains these to make things react). */
  footfalls = [];
  /** Speed factor from the slope ahead: below 1 climbing up, a little below going down. */
  climb = 1;
  /** A pause at the foot of a ledge before scrambling up it; re-armed once clear of it. */
  ledgePause = 0;
  ledgeArmed = true;
  /** Pausing at the top of a drop, looking over. */
  peering = false;
  /** Rearing up at the foot of a step, head and shoulders lifted toward the top (art px). */
  rear = 0;
  rearTarget = 0;
  /** Picked up by the user: which spine point is gripped, and where it is being held. */
  held = null;
  zDrape = new Array(SPINE).fill(0);
  /** Lateral wiggle of head yaw while idle, for life. */
  idleSeed = Math.floor(rand(0, 1e3));
  constructor(x, y, heading) {
    this.heading = heading;
    const bx = -Math.cos(heading), by = -Math.sin(heading);
    for (let i = 0; i < SPINE; i++) {
      const k = i - NECK;
      this.pts.push({ x: x + bx * k * SEG, y: y + by * k * SEG });
      this.path.push({ x: x + bx * k * SEG, y: y + by * k * SEG });
    }
    this.placeLegs(true);
    for (const leg of this.legs) leg.syncCycle(this.gaitPhase);
  }
  get neck() {
    return this.pts[NECK];
  }
  get head() {
    return this.pts[0];
  }
  get headAngle() {
    return this.heading + this.headYaw;
  }
  /** Forward unit vector of the body at spine index i. */
  forward(i) {
    const a = this.pts[Math.max(0, i - 1)];
    const b = this.pts[Math.min(SPINE - 1, i + 1)];
    const dx = a.x - b.x, dy = a.y - b.y;
    const l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l };
  }
  blink() {
    if (this.blinkT < 0) this.blinkT = 0;
  }
  flickTongue(kind = "flick") {
    if (this.tongue) return;
    this.tongue = { kind, t: 0, side: Math.random() < 0.5 ? 1 : -1 };
  }
  get isHeld() {
    return !!this.held;
  }
  /**
   * Where a point at height `z` is drawn: lifted up the screen, and spread out from the
   * middle of the body because it is nearer the camera.
   */
  project(x, y, z) {
    const c = this.pts[12], h = Math.max(0, z), s = 1 + NEARER * h;
    return { x: c.x + (x - c.x) * s, y: c.y + (y - c.y) * s - LIFT * h };
  }
  /**
   * The spot on the terrain that is drawn at (x, y): the inverse of `project` at ground
   * height there. `c` is where the body's middle will be (its middle now, by default).
   */
  unproject(x, y, c = this.pts[12]) {
    let p = { x, y };
    for (let i = 0; i < 3; i++) {
      const h = Math.max(0, this.ground(p.x, p.y)), s = 1 + NEARER * h;
      p = { x: c.x + (x - c.x) / s, y: c.y + (y + LIFT * h - c.y) / s };
    }
    return p;
  }
  /** Pick the gecko up at (x, y), gripping the nearest spine point. */
  grab(x, y) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < SPINE; i++) {
      const p = this.project(this.pts[i].x, this.pts[i].y, this.z[i]);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    this.held = { i: best, x, y };
    this.under = false;
  }
  holdAt(x, y) {
    if (this.held) {
      this.held.x = x;
      this.held.y = y;
    }
  }
  /** Let go: it drops onto whatever is below and carries on from the pose it is in. */
  release() {
    if (!this.held) return;
    this.held = null;
    this.speed = 0;
    this.heading = Math.atan2(this.pts[0].y - this.pts[NECK].y, this.pts[0].x - this.pts[NECK].x);
    this.headYaw = 0;
    for (let i = 0; i < SPINE; i++) {
      this.path[i].x = this.pts[i].x;
      this.path[i].y = this.pts[i].y;
    }
    for (const leg of this.legs) {
      leg.lift = 0;
      leg.swinging = false;
      leg.syncCycle(this.gaitPhase);
    }
  }
  /** Height of a foot: on the ground, raised while it swings or reaches, dangling when held. */
  footZ(leg) {
    if (this.held) return this.z[leg.def.seg];
    const raised = leg === this.reacher && this.reach ? this.reach.z * this.reach.k : 0;
    return this.ground(leg.foot.x, leg.foot.y) + leg.lift * 1.5 + raised + this.hop * 0.85;
  }
  update(dt, drive) {
    this.time += dt;
    if (this.held) {
      this.updateHeld(dt);
      this.lifeSignals(dt);
      return;
    }
    const want = Math.max(0, drive.speed);
    const turnErr = angleDiff(this.heading, drive.heading);
    const pivot = want > 0 && Math.abs(turnErr) > 0.9 ? Math.max(want * 0.35, 7) : want;
    const accel = pivot > this.speed ? drive.accel : drive.accel * 1.8;
    this.speed += clamp(pivot - this.speed, -accel * dt, accel * dt);
    const sNorm = clamp(this.speed / 90, 0, 1);
    const maxTurn = drive.turnRate * (1 - 0.55 * sNorm) * (this.speed > 1 ? 1 : 0.35);
    this.heading += clamp(turnErr, -maxTurn * dt, maxTurn * dt);
    const n = this.pts[NECK];
    const rise = this.ground(n.x + Math.cos(this.heading) * 3, n.y + Math.sin(this.heading) * 3) - this.z[NECK];
    if (Math.abs(rise) > 2.5 && this.speed > 3 && this.speed < 60) {
      if (this.ledgeArmed) {
        const big = Math.abs(rise) > 5.5;
        this.ledgePause = rise > 0 ? big ? rand(0.25, 0.5) : rand(0.08, 0.16) : big ? rand(0.4, 0.8) : rand(0.05, 0.12);
        this.peering = rise < 0 && big;
        this.rearTarget = rise > 0 ? Math.min(rise, 7) * 0.6 : 0;
        this.ledgeArmed = false;
      }
    } else if (Math.abs(rise) < 1) this.ledgeArmed = true;
    this.ledgePause -= dt;
    if (this.ledgePause <= 0) this.peering = false;
    if (rise < 0.5) this.rearTarget = 0;
    this.rear = approach(this.rear, this.ledgePause > 0 ? this.rearTarget : this.rearTarget * 0.4, 10, dt);
    this.climb = approach(this.climb, this.ledgePause > 0 ? 0.05 : rise > 0.5 ? 0.45 : rise < -0.5 ? 0.55 : 1, 6, dt);
    const ds = this.speed * dt * this.climb;
    this.stride = approach(this.stride, clamp(STRIDE_MIN + this.speed * 0.05, STRIDE_MIN, STRIDE_MAX), 5, dt);
    this.skitter = ds / this.stride > MAX_STEP_HZ * dt;
    this.gaitPhase += Math.min(ds / this.stride, MAX_STEP_HZ * dt);
    const walking = clamp(this.speed / 10, 0, 1);
    const waveAmp = (0.12 + 0.08 * sNorm) * walking * this.sway;
    const wave = Math.sin(this.gaitPhase * TAU) * waveAmp;
    n.x += Math.cos(this.heading + wave) * ds;
    n.y += Math.sin(this.heading + wave) * ds;
    let yawTarget = 0;
    if (drive.look !== null) yawTarget = clamp(angleDiff(this.heading, drive.look), -1.05, 1.05);
    else if (this.speed < 3) yawTarget = noise1(this.time * 0.35, this.idleSeed) * 0.25;
    if (this.peering) yawTarget += Math.sin(this.time * 4) * 0.5;
    this.headYaw = approachAngle(this.headYaw, yawTarget - wave * 0.6, this.speed > 20 ? 14 : 9, dt);
    const ha = this.headAngle;
    let reach = 0;
    for (let k = 1; k <= NECK; k++) {
      const p = this.pts[NECK - k];
      reach += segH(this.z[NECK - k] - this.z[NECK - k + 1]);
      p.x = n.x + Math.cos(ha) * reach;
      p.y = n.y + Math.sin(ha) * reach;
    }
    this.curl = approach(this.curl, this.curlTarget, this.curlTarget > this.curl ? this.curlStyle === "coil" ? 0.3 : 0.9 : 2.2, dt);
    if (this.curlTarget === 0 && this.curl < 0.02) this.curlStyle = "coil";
    const path = this.path;
    for (let i = 0; i <= NECK; i++) {
      path[i].x = this.pts[i].x;
      path[i].y = this.pts[i].y;
    }
    let prevAng = this.heading + Math.PI;
    for (let i = NECK + 1; i < SPINE; i++) {
      const a = path[i - 1], p = path[i];
      let ang = Math.atan2(p.y - a.y, p.x - a.x);
      const maxB = BEND(i);
      let d = angleDiff(prevAng, ang);
      d = clamp(d, -maxB, maxB);
      if (this.curl > 0) d = lerp(d, this.curlStyle === "coil" ? this.curlDir * (i <= HIP ? CURL_TRUNK : CURL_TAIL) : 0, this.curl);
      ang = prevAng + d;
      const len = segH(this.z[i] - this.z[i - 1]);
      p.x = a.x + Math.cos(ang) * len;
      p.y = a.y + Math.sin(ang) * len;
      prevAng = ang;
    }
    this.flexAmp = approach(this.flexAmp, 1.25 * walking * (1 - 0.45 * sNorm) * lerp(0.45, 1, this.trot) * this.sway, 5, dt);
    const s = Math.sin(this.gaitPhase * TAU) * this.flexAmp;
    for (let i = NECK + 1; i < SPINE; i++) {
      const p = path[i];
      const a = path[i - 1], c = path[Math.min(SPINE - 1, i + 1)];
      const fx = a.x - c.x, fy = a.y - c.y, fl = Math.hypot(fx, fy) || 1;
      let off = s * flexShape(i);
      if (i > HIP) off += Math.sin(this.gaitPhase * TAU - (i - HIP) * 0.4) * this.flexAmp * 0.8 * Math.min(1, (i - HIP) / 4);
      if (this.wiggle > 0.01 && i > HIP - 4 && i < HIP + 9) off += Math.sin(this.time * 30) * this.wiggle * 0.7 * (1 - Math.abs(i - HIP - 2) / 7);
      this.pts[i].x = p.x + fy / fl * off;
      this.pts[i].y = p.y - fx / fl * off;
    }
    this.drape(dt);
    this.placeLegs(false, dt);
    if (this.dangle.front > 0 || this.dangle.hind > 0) this.dangleLegs();
    this.reachOut();
    this.lifeSignals(dt);
  }
  /**
   * Lying along a ledge: the arm and leg on the ledge side (the side the tail drapes to)
   * let go and reach straight out over it, limp, to hang down the other side.
   */
  dangleLegs() {
    for (const leg of this.legs) {
      const p = this.pts[leg.def.seg], f = this.forward(leg.def.seg);
      const vx = this.curlDir * f.y, vy = -this.curlDir * f.x;
      if ((leg.hip.x - p.x) * vx + (leg.hip.y - p.y) * vy <= 0) continue;
      const k = leg.def.front ? this.dangle.front : this.dangle.hind;
      if (k <= 0) continue;
      const reach = (leg.def.l1 + leg.def.l2) * 0.6, back = leg.def.front ? 2.2 : -2.2;
      const fx = leg.hip.x + vx * reach + f.x * back, fy = leg.hip.y + vy * reach + f.y * back;
      leg.foot.x = lerp(leg.foot.x, fx, k);
      leg.foot.y = lerp(leg.foot.y, fy, k);
      const bend = leg.def.front ? 0.8 : -0.8;
      leg.knee = { x: lerp(leg.knee.x, (leg.hip.x + fx) / 2 + f.x * bend, k), y: lerp(leg.knee.y, (leg.hip.y + fy) / 2 + f.y * bend, k) };
    }
  }
  reachOut() {
    const r = this.reach;
    if (!r || r.k <= 0) {
      this.reacher = null;
      return;
    }
    const d = (l) => Math.hypot(l.hip.x - r.x, l.hip.y - r.y);
    this.reacher ??= this.legs.filter((l) => l.def.front).reduce((a, l) => d(l) < d(a) ? l : a);
    const leg = this.reacher;
    leg.swinging = false;
    leg.lift = 0;
    const at = this.unproject(r.x, r.y);
    leg.foot.x = lerp(leg.foot.x, at.x, r.k);
    leg.foot.y = lerp(leg.foot.y, at.y, r.k);
    leg.knee = this.solveKnee(leg, leg.hip);
  }
  /** Dangling from the user's grip: squirming, legs paddling, lifted high. */
  updateHeld(dt) {
    const h = this.held, pts = this.pts;
    const g = pts[h.i];
    g.x = approach(g.x, h.x, 30, dt);
    g.y = approach(g.y, h.y + LIFT * this.z[h.i], 30, dt);
    const hang = (from, to, step) => {
      const g0 = pts[from - step], g1 = pts[Math.min(SPINE - 1, Math.max(0, from - 2 * step))];
      let prev = Math.atan2(g0.y - g1.y, g0.x - g1.x);
      for (let i = from; i !== to; i += step) {
        const a = pts[i - step], q = pts[i];
        let ang = Math.atan2(q.y - a.y, q.x - a.x);
        ang = prev + clamp(angleDiff(prev, ang) + Math.sin(this.time * 9 + i * 0.5) * 0.05, -0.16, 0.16);
        q.x = a.x + Math.cos(ang) * SEG;
        q.y = a.y + Math.sin(ang) * SEG;
        prev = ang;
      }
    };
    hang(h.i - 1, -1, -1);
    hang(h.i + 1, SPINE, 1);
    for (let i = 0; i < SPINE; i++) {
      this.path[i].x = pts[i].x;
      this.path[i].y = pts[i].y;
      this.z[i] = approach(this.z[i], HELD_Z, 12, dt);
      this.squeeze[i] = approach(this.squeeze[i], 1, 10, dt);
    }
    this.heading = Math.atan2(pts[0].y - pts[NECK].y, pts[0].x - pts[NECK].x);
    this.headYaw = approachAngle(this.headYaw, Math.sin(this.time * 5) * 0.3, 8, dt);
    for (const leg of this.legs) {
      const hip = this.hipOf(leg);
      leg.hip = hip;
      const rest = this.restOf(leg, hip);
      const f = this.forward(leg.def.seg);
      const paddle = Math.sin(this.time * 13 + leg.def.phase * Math.PI * 2) * 1.6;
      leg.foot = { x: rest.x + f.x * paddle, y: rest.y + f.y * paddle };
      leg.lift = 1;
      leg.swinging = false;
      leg.knee = this.solveKnee(leg, hip);
    }
    this.speed = 0;
  }
  lifeSignals(dt) {
    this.breath += dt * TAU * this.breathRate;
    this.twitch = approach(this.twitch, this.tailTwitch, 6, dt);
    this.updateLids(dt);
    this.mouth = approach(this.mouth, this.mouthTarget, 28, dt);
    if (this.tongue) {
      this.tongue.t += dt / (this.tongue.kind === "flick" ? 0.22 : 0.42);
      if (this.tongue.t >= 1) this.tongue = null;
    }
  }
  /** Heights along the spine: terrain under each point, draped over steps, eased in time. */
  drape(dt) {
    const zt = this.zDrape;
    for (let i = 0; i < SPINE; i++) {
      zt[i] = this.ground(this.pts[i].x, this.pts[i].y);
      if (i < SHOULDER + 3) zt[i] += this.rear * (1 - i / (SHOULDER + 3));
      if (i < SHOULDER + 5) zt[i] += this.pushup * Math.min(1, (SHOULDER + 5 - i) / 6);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < SPINE; i++) zt[i] = Math.max(zt[i], zt[i - 1] - DRAPE_SLOPE);
      for (let i = SPINE - 2; i >= 0; i--) zt[i] = Math.max(zt[i], zt[i + 1] - DRAPE_SLOPE);
    }
    const dh = this.hop - this.hopWas;
    this.hopWas = this.hop;
    for (let i = 0; i < SPINE; i++) {
      this.z[i] = approach(this.z[i], zt[i] + this.hop, 25, dt) + dh;
    }
  }
  updateLids(dt) {
    if (this.blinkT >= 0) {
      this.blinkT += dt / 0.17;
      const b = Math.sin(Math.min(1, this.blinkT) * Math.PI);
      this.lid = Math.max(this.lidTarget, b);
      if (this.blinkT >= 1) this.blinkT = -1;
      return;
    }
    this.lid = approach(this.lid, this.lidTarget, this.lidTarget > this.lid ? 2.5 : 8, dt);
    if (this.lidTarget < 0.9) {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkT = 0;
        this.blinkTimer = Math.random() < 0.18 ? 0.25 : rand(2.5, 7);
      }
    }
  }
  /** Twitch offset applied to tail points at render time (lateral, art px). */
  tailOffset(i) {
    if (i < SPINE - 10 || this.twitch < 0.01) return 0;
    const k = (i - (SPINE - 10)) / 10;
    return Math.sin(this.time * 17 + k * 2.2) * this.twitch * k * k * 2.2;
  }
  hipOf(leg) {
    const { seg, side } = leg.def;
    const s = this.pts[seg];
    const f = this.forward(seg);
    const w = halfWidth(seg) * 0.7;
    return { x: s.x - f.y * side * w, y: s.y + f.x * side * w };
  }
  restOf(leg, hip) {
    const { seg, side, restFwd, restOut, front } = leg.def;
    const f = this.forward(seg);
    const ox = -f.y * side, oy = f.x * side;
    const out = restOut * (1 - 0.45 * this.curl), fwd = restFwd - (front ? 1 : 0.6) * this.curl;
    return { x: hip.x + ox * out + f.x * fwd, y: hip.y + oy * out + f.y * fwd };
  }
  placeLegs(init, dt = 0) {
    const moving = this.speed > 1.5;
    this.trot = this.natural ? clamp((this.speed - WALK_TO_TROT[0]) / (WALK_TO_TROT[1] - WALK_TO_TROT[0]), 0, 1) : 1;
    const swingShare = lerp(SWING_WALK, SWING_TROT, this.trot);
    this.legs.forEach((l, i) => {
      l.phase = lerp(WALK_PHASES[i], l.def.phase, this.trot);
    });
    const vx = Math.cos(this.heading) * this.speed, vy = Math.sin(this.heading) * this.speed;
    let swingingCount = this.legs.filter((l) => l.swinging).length;
    for (const leg of this.legs) {
      const hip = this.hipOf(leg);
      leg.hip = hip;
      const rest = this.restOf(leg, hip);
      if (init) {
        leg.foot = { ...rest };
        leg.toe = this.toeAngle(leg);
        continue;
      }
      const reach = leg.def.l1 + leg.def.l2;
      const off = Math.hypot(leg.foot.x - rest.x, leg.foot.y - rest.y);
      const stretch = Math.hypot(leg.foot.x - hip.x, leg.foot.y - hip.y);
      if (!leg.swinging) {
        if (moving && leg.rolled(this.gaitPhase)) {
          const dur = clamp(this.stride * swingShare / Math.max(this.speed, 1), 0.04, 0.28);
          leg.startSwing(dur);
          swingingCount++;
        } else if (stretch > reach * COMFORT && swingingCount < 2 && !this.skitter || stretch > reach || this.underfoot(leg, hip) && swingingCount < 2 || !moving && off > (this.curl > 0.5 ? 1 : 2) && swingingCount < 2) {
          leg.startSwing(stretch > reach * COMFORT ? 0.08 : 0.13);
          swingingCount++;
        }
        if (!moving) leg.syncCycle(this.gaitPhase);
      }
      if (leg.swinging) {
        const remaining = (1 - leg.t) * leg.dur;
        const lead = moving ? this.stride * (1 - swingShare) / 2 : 0;
        const f = moving ? { x: Math.cos(this.heading), y: Math.sin(this.heading) } : { x: 0, y: 0 };
        const target = {
          x: rest.x + vx * remaining + f.x * lead,
          y: rest.y + vy * remaining + f.y * lead
        };
        const max = reach * COMFORT * 0.92;
        for (const h of [{ x: hip.x + vx * remaining, y: hip.y + vy * remaining }, hip]) {
          const tx = target.x - h.x, ty = target.y - h.y, tl = Math.hypot(tx, ty);
          if (tl > max) {
            target.x = h.x + tx / tl * max;
            target.y = h.y + ty / tl * max;
          }
        }
        const fs = this.forward(leg.def.seg);
        leg.advance(dt, target, { x: -fs.y * leg.def.side, y: fs.x * leg.def.side });
        if (!leg.swinging) {
          leg.toe = this.toeAngle(leg);
          this.footfalls.push({ x: leg.foot.x, y: leg.foot.y, leg });
        }
      }
      const sx = leg.foot.x - hip.x, sy = leg.foot.y - hip.y;
      const sl = Math.hypot(sx, sy), lim = this.skitter ? reach * COMFORT : reach;
      if (sl > lim) {
        leg.foot.x = hip.x + sx / sl * lim;
        leg.foot.y = hip.y + sy / sl * lim;
      }
      leg.knee = this.solveKnee(leg, hip);
      if (leg.def.front && this.pushup > 0) {
        const k = Math.min(1, this.pushup / 2);
        leg.knee = { x: lerp(leg.knee.x, (hip.x + leg.foot.x) / 2, k), y: lerp(leg.knee.y, (hip.y + leg.foot.y) / 2, k) };
      }
    }
  }
  /**
   * Has the body swung over this planted foot (after a sharp turn, or the flex of a
   * sprint), leaving it underneath or folded up against the hip? Then it needs a step.
   */
  /** The way a foot's toes point as it is set down: forefeet forward-out, hind feet out-back. */
  toeAngle(leg) {
    const f = this.forward(leg.def.seg), side = leg.def.side;
    const out = Math.atan2(f.x * side, -f.y * side);
    const along = leg.def.front ? Math.atan2(f.y, f.x) : Math.atan2(-f.y, -f.x);
    return out + angleDiff(out, along) * (leg.def.front ? 0.5 : 0.35);
  }
  underfoot(leg, hip) {
    const f = this.forward(leg.def.seg);
    const dx = leg.foot.x - hip.x, dy = leg.foot.y - hip.y;
    return (dx * -f.y + dy * f.x) * leg.def.side < 0.4 || Math.hypot(dx, dy) < 0.22 * (leg.def.l1 + leg.def.l2);
  }
  /**
   * Where the elbow or knee is, seen from above. A sprawling lizard's upper limb points
   * out toward its foot and the bend at the joint is mostly vertical — the lower limb
   * drops to the ground — so from above the limb is nearly a straight line from hip to
   * foot that sweeps fore and aft as the body passes over it, with a small kink: the arm
   * goes out then forward to the hand, the hind leg out then back to the foot. It never
   * folds out sideways, and it moves continuously with the foot.
   */
  solveKnee(leg, hip) {
    const { seg, side, front, l1 } = leg.def;
    const f = this.forward(seg);
    const ox = -f.y * side, oy = f.x * side;
    const dx = leg.foot.x - hip.x, dy = leg.foot.y - hip.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.05) return { x: hip.x + ox * 0.6, y: hip.y + oy * 0.6 };
    const swing = leg.swinging ? Math.sin(leg.t * Math.PI) : 0;
    const k = 0.5 + 0.25 * swing;
    const fa = front ? -1 : 1;
    let ux = dx / d + (ox * 0.5 + f.x * fa * 0.5) * k, uy = dy / d + (oy * 0.5 + f.y * fa * 0.5) * k;
    const ul = Math.hypot(ux, uy) || 1;
    ux /= ul;
    uy /= ul;
    const len = Math.min(l1, d * 0.72);
    return { x: hip.x + ux * len, y: hip.y + uy * len };
  }
  breathScale(i) {
    const lump = this.gulp < 0 ? 0 : 0.45 * Math.exp(-((i - this.gulp) ** 2) / 3);
    if (i < TORSO_FIRST || i > TORSO_LAST) return 1 + lump;
    return 1 + Math.sin(this.breath) * this.breathDepth + lump;
  }
  /** Translate the whole animal (used when the art scale changes). */
  scale(f) {
    for (const p of this.pts) {
      p.x *= f;
      p.y *= f;
    }
    for (const p of this.path) {
      p.x *= f;
      p.y *= f;
    }
    for (const l of this.legs) {
      l.foot.x *= f;
      l.foot.y *= f;
    }
  }
  /** Move the whole animal without disturbing its pose. */
  translate(dx, dy) {
    for (const p of this.pts) {
      p.x += dx;
      p.y += dy;
    }
    for (const p of this.path) {
      p.x += dx;
      p.y += dy;
    }
    for (const l of this.legs) {
      for (const q of [l.foot, l.hip, l.knee, l.from]) {
        q.x += dx;
        q.y += dy;
      }
    }
  }
};

// src/engine/bugs.ts
var BUG_KINDS = ["fly", "cricket"];
var PACE = { lazy: 0.6, normal: 1, quick: 1.5 };
var paceFactor = (p) => p === "mixed" ? [PACE.lazy, PACE.normal, PACE.quick][Math.floor(Math.random() * 3)] : PACE[p];
var Bug = class {
  constructor(kind, x, y, aim) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.aim = aim;
    this.heading = Math.atan2(aim.y - y, aim.x - x);
    this.state = kind === "fly" ? "flying" : "resting";
    this.z = kind === "fly" ? 8 : 0;
    this.timer = kind === "fly" ? rand(2, 4) : 0.2;
  }
  x;
  y;
  z = 0;
  // height above the page, drives the shadow
  heading;
  speed = 0;
  state;
  timer = 0;
  age = 0;
  life = rand(50, 100);
  alive = true;
  seed = Math.floor(rand(0, 1e5));
  /** Its own clock runs this much faster than real time (see Pace). */
  pace = 1;
  /** Hop endpoints (crickets). */
  hop = { x0: 0, y0: 0, x1: 0, y1: 0, t: 0, dur: 0.3 };
  aim;
  /** On the page (a cricket, or a fly that has landed): it scrolls with the page. */
  get onPage() {
    return this.kind === "cricket" || this.state === "landed";
  }
  /** The page under it moved by (dx, dy) art px: it, and where it is headed, move too. */
  shift(dx, dy) {
    this.x += dx;
    this.y += dy;
    this.aim.x += dx;
    this.aim.y += dy;
    const h = this.hop;
    h.x0 += dx;
    h.y0 += dy;
    h.x1 += dx;
    h.y1 += dy;
  }
  /** Grounded and still: the only time a gecko commits to a strike. */
  get catchable() {
    return this.alive && this.z < 0.5 && (this.state === "landed" || this.state === "resting");
  }
  startle(fromX, fromY) {
    if (!this.alive) return;
    const away = Math.atan2(this.y - fromY, this.x - fromX);
    if (this.kind === "fly") {
      this.state = "flying";
      this.heading = away + rand(-0.4, 0.4);
      this.speed = 95;
      this.timer = rand(2.5, 5);
      this.aim = { x: this.x + Math.cos(this.heading) * 120, y: this.y + Math.sin(this.heading) * 120 };
    } else {
      this.beginHop(away + rand(-0.5, 0.5), rand(22, 34));
    }
  }
  beginHop(dir, dist2) {
    this.state = "hopping";
    this.heading = dir;
    let x1 = this.x + Math.cos(dir) * dist2, y1 = this.y + Math.sin(dir) * dist2;
    const b = this.bounds;
    if (b && !this.leaving) {
      x1 = clamp(x1, b.x + 4, b.x + b.w - 4);
      y1 = clamp(y1, b.y + 4, b.y + b.h - 4);
    }
    this.hop = { x0: this.x, y0: this.y, x1, y1, t: 0, dur: 0.22 + Math.hypot(x1 - this.x, y1 - this.y) * 6e-3 };
  }
  /** Gone for good: off out of the window, and not worth hunting any more. */
  leaving = false;
  /** The window, as of the last update (art px). */
  bounds = null;
  /** Set by the swarm each frame: how close the nearest predator is. */
  threat = Infinity;
  /** Has flown into the window; from then on it stays inside until it leaves for good. */
  inside = false;
  update(dt, world) {
    this.age += dt;
    this.timer -= this.kind === "cricket" && this.threat < 45 && this.state === "resting" ? dt * 0.25 : dt;
    const b = world.bounds;
    this.bounds = b;
    if (this.age > this.life && !this.leaving) {
      this.leaving = true;
      this.state = "leaving";
      const cx = this.x < b.w / 2 ? -30 : b.w + 30;
      this.aim = { x: cx, y: this.y + rand(-60, 60) };
      if (this.kind === "cricket") this.beginHop(Math.atan2(this.aim.y - this.y, this.aim.x - this.x), 26);
    }
    if (this.kind === "fly") this.updateFly(dt, world);
    else this.updateCricket(dt, world);
    if (this.x < -40 || this.y < -40 || this.x > b.w + 40 || this.y > b.h + 40) this.alive = false;
    else if (!this.leaving && this.age > 8 && !world.inBounds(this.x, this.y, -2)) this.alive = false;
  }
  updateFly(dt, world) {
    const b = world.bounds;
    if (this.state === "landed") {
      this.z = Math.max(0, this.z - dt * 30);
      if (this.timer <= 0) {
        this.state = "flying";
        this.timer = rand(2, 5);
        this.aim = world.clampToBounds(this.x + rand(-140, 140), this.y + rand(-90, 90), 10);
      }
      return;
    }
    const toAim = Math.atan2(this.aim.y - this.y, this.aim.x - this.x);
    const wobble = noise1(this.age * 2.3, this.seed) * 2.4;
    this.heading += angleDiff(this.heading, toAim + wobble) * clamp(dt * 3.2, 0, 1);
    const cruise = this.leaving ? 70 : 42 + noise1(this.age * 1.1, this.seed + 3) * 14;
    this.speed += (cruise - this.speed) * clamp(dt * 2, 0, 1);
    this.x += Math.cos(this.heading) * this.speed * dt;
    this.y += Math.sin(this.heading) * this.speed * dt;
    const targetZ = this.timer < 0.6 && !this.leaving ? 0 : 7 + noise1(this.age * 3, this.seed + 9) * 2;
    this.z += (targetZ - this.z) * clamp(dt * 4, 0, 1);
    if (this.state === "flying") {
      if (world.inBounds(this.x, this.y, 4)) this.inside = true;
      if (Math.hypot(this.aim.x - this.x, this.aim.y - this.y) < 12) this.aim = world.clampToBounds(this.x + rand(-120, 120), this.y + rand(-80, 80), 10);
      if (this.inside) {
        if (this.x < b.x + 4 || this.x > b.x + b.w - 4) this.heading = Math.PI - this.heading;
        if (this.y < b.y + 4 || this.y > b.y + b.h - 4) this.heading = -this.heading;
        const q = world.clampToBounds(this.x, this.y, 3);
        this.x = q.x;
        this.y = q.y;
      } else this.heading = Math.atan2(this.aim.y - this.y, this.aim.x - this.x);
      if (this.timer <= 0 && this.z < 0.8 && this.inside) {
        this.state = "landed";
        this.timer = rand(1.5, 5.5);
        this.speed = 0;
      }
    }
  }
  updateCricket(dt, world) {
    if (this.state === "hopping") {
      const h = this.hop;
      h.t = Math.min(1, h.t + dt / h.dur);
      this.x = h.x0 + (h.x1 - h.x0) * h.t;
      this.y = h.y0 + (h.y1 - h.y0) * h.t;
      this.z = Math.sin(h.t * Math.PI) * (4 + Math.hypot(h.x1 - h.x0, h.y1 - h.y0) * 0.12);
      if (h.t >= 1) {
        this.z = 0;
        if (this.state === "hopping") {
          this.state = this.leaving ? "leaving" : "resting";
          this.timer = rand(1.5, 5);
        }
      }
      return;
    }
    if (this.state === "leaving") {
      if (this.timer <= 0) {
        this.beginHop(Math.atan2(this.aim.y - this.y, this.aim.x - this.x), 28);
        this.state = "hopping";
        this.life = 0;
      }
      return;
    }
    if (this.timer <= 0) {
      const toAim = Math.atan2(this.aim.y - this.y, this.aim.x - this.x);
      const dist2 = Math.hypot(this.aim.x - this.x, this.aim.y - this.y);
      if (dist2 < 20) this.aim = world.clampToBounds(this.x + rand(-100, 100), this.y + rand(-70, 70), 10);
      const dir = toAim + rand(-0.9, 0.9);
      const p = world.clampToBounds(this.x + Math.cos(dir) * 20, this.y + Math.sin(dir) * 20, 8);
      this.beginHop(Math.atan2(p.y - this.y, p.x - this.x), rand(10, 22));
    }
  }
  /** Draw in grid cells: `k` converts world units to cells (ctx is scaled to cells). */
  draw(ctx, pal, frame, k = 1) {
    const x = this.x, y = this.y;
    const fx = Math.cos(this.heading), fy = Math.sin(this.heading);
    const s = Math.ceil(k);
    const px = (ax, ay, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.floor(ax * k), Math.floor(ay * k), s, s);
    };
    const so = 1 + this.z * 0.7;
    ctx.globalAlpha = clamp(1 - this.z / 14, 0.35, 1);
    px(this.x + so, this.y + so, pal.shadow);
    if (this.kind === "cricket") px(this.x - fx * 2 + so, this.y - fy * 2 + so, pal.shadow);
    ctx.globalAlpha = 1;
    if (this.kind === "fly") {
      px(x, y, pal.ink);
      px(this.x - fx * 1.2, this.y - fy * 1.2, pal.ink);
      const flying = this.z > 0.5;
      if (!flying || frame % 2 === 0) {
        const spread = flying ? 1.4 : 0.7;
        px(this.x - fx * 1.4 - fy * spread, this.y - fy * 1.4 + fx * spread, pal.wing);
        px(this.x - fx * 1.4 + fy * spread, this.y - fy * 1.4 - fx * spread, pal.wing);
      }
    } else {
      for (let k2 = 0; k2 < 3; k2++) px(this.x - fx * k2, this.y - fy * k2, k2 === 0 ? pal.cricketDark : pal.cricket);
      px(this.x - fx * 2 - fy * 1.2, this.y - fy * 2 + fx * 1.2, pal.cricketDark);
      px(this.x - fx * 2 + fy * 1.2, this.y - fy * 2 - fx * 1.2, pal.cricketDark);
      const w = Math.sin(this.age * 9 + this.seed) * 0.5;
      for (const s2 of [1, -1]) {
        const a = this.heading + s2 * (0.45 + w * s2);
        px(this.x + Math.cos(a) * 2.2, this.y + Math.sin(a) * 2.2, pal.cricketDark);
      }
    }
  }
};
var Swarm = class {
  bugs = [];
  max = 4;
  spawn(kind, world, near) {
    if (this.bugs.filter((b2) => b2.alive).length >= this.max) return null;
    const b = world.bounds;
    const aim = near ? world.clampToBounds(near.x + rand(-60, 60), near.y + rand(-40, 40), 12) : world.clampToBounds(b.x + rand(0.2, 0.8) * b.w, b.y + rand(0.2, 0.8) * b.h);
    let x, y;
    if (kind === "fly") {
      const gaps = [aim.x - b.x, b.x + b.w - aim.x, aim.y - b.y, b.y + b.h - aim.y];
      const side = chance(0.7) ? gaps.indexOf(Math.min(...gaps)) : Math.floor(rand(0, 4));
      x = side === 0 ? b.x - 6 : side === 1 ? b.x + b.w + 6 : b.x + rand(0.1, 0.9) * b.w;
      y = side === 2 ? b.y - 6 : side === 3 ? b.y + b.h + 6 : b.y + rand(0.1, 0.9) * b.h;
    } else {
      let best = null, bd = Infinity;
      for (let i = 0; i < 40 && world.edges.length; i++) {
        const e = world.edges[Math.floor(Math.random() * world.edges.length)], u = Math.random();
        const p = { x: e.x1 + (e.x2 - e.x1) * u, y: e.y1 + (e.y2 - e.y1) * u };
        const d = Math.hypot(p.x - aim.x, p.y - aim.y);
        if (d < bd && world.inBounds(p.x, p.y, 6)) {
          bd = d;
          best = p;
        }
      }
      x = best && bd < 120 ? best.x : aim.x;
      y = best && bd < 120 ? best.y : aim.y;
    }
    const bug = new Bug(kind, x, y, aim);
    this.bugs.push(bug);
    return bug;
  }
  update(dt, world, predator) {
    for (const b of this.bugs) {
      b.threat = predator ? Math.hypot(b.x - predator.x, b.y - predator.y) : Infinity;
      b.update(dt * b.pace, world);
    }
    this.bugs = this.bugs.filter((b) => b.alive);
  }
  draw(ctx, pal, frame, k = 1) {
    for (const b of this.bugs) b.draw(ctx, pal, frame, k);
  }
  nearest(x, y, maxDist) {
    let best = null, bd = maxDist;
    for (const b of this.bugs) {
      if (!b.alive || b.leaving) continue;
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < bd) {
        bd = d;
        best = b;
      }
    }
    return best;
  }
};
var Particles = class {
  ps = [];
  burst(x, y, c, n, speed = 18) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), s = rand(0.3, 1) * speed;
      this.ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: rand(0.8, 2.2), c });
    }
  }
  get active() {
    return this.ps.length > 0;
  }
  update(dt) {
    for (const p of this.ps) {
      p.life += dt;
      const drag = Math.exp(-dt * 7);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.ps = this.ps.filter((p) => p.life < p.max);
  }
  draw(ctx, k = 1) {
    for (const p of this.ps) {
      ctx.globalAlpha = clamp(1 - p.life / p.max, 0, 1) * (chance(0.97) ? 1 : 0.5);
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.floor(p.x * k), Math.floor(p.y * k), Math.ceil(k), Math.ceil(k));
    }
    ctx.globalAlpha = 1;
  }
};

// src/engine/grab.ts
var DRAG_SLOP = 5;
var HOVER_CLASS = "pixel-pet-hover";
var HOLD_CLASS = "pixel-pet-holding";
var Grabber = class {
  constructor(win, h) {
    this.win = win;
    this.h = h;
  }
  press = null;
  off = [];
  attach() {
    const doc = this.win.document;
    const on = (type, fn) => {
      this.win.addEventListener(type, fn, { capture: true, passive: false });
      this.off.push(() => this.win.removeEventListener(type, fn, { capture: true }));
    };
    const claim = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    on("pointerdown", (e) => {
      if (this.press || e.pointerType === "mouse" && e.button !== 0 || !this.h.hit(e.clientX, e.clientY, e.pointerType === "touch")) return;
      this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, carrying: false };
      claim(e);
    });
    on("pointermove", (e) => {
      const p = this.press;
      if (!p) {
        if (e.pointerType === "mouse") doc.body.classList.toggle(HOVER_CLASS, this.h.hit(e.clientX, e.clientY));
        return;
      }
      if (e.pointerId !== p.id) return;
      if (!p.carrying && Math.hypot(e.clientX - p.x, e.clientY - p.y) > DRAG_SLOP) {
        p.carrying = true;
        doc.body.classList.add(HOLD_CLASS);
        this.h.start(e.clientX, e.clientY);
      }
      if (p.carrying) {
        this.h.move(e.clientX, e.clientY);
        claim(e);
      }
    });
    const finish = (e) => {
      const p = this.press;
      if (!p || e.pointerId !== p.id) return;
      this.press = null;
      if (!p.carrying) return;
      doc.body.classList.remove(HOLD_CLASS);
      this.h.end(e.clientX, e.clientY);
      claim(e);
      const swallow = (c) => {
        claim(c);
        this.win.removeEventListener("click", swallow, true);
      };
      this.win.addEventListener("click", swallow, true);
      this.win.setTimeout(() => this.win.removeEventListener("click", swallow, true), 400);
    };
    on("pointerup", finish);
    on("pointercancel", finish);
    on("touchstart", (e) => {
      const t = e.touches[0];
      if (t && this.h.hit(t.clientX, t.clientY, true)) e.preventDefault();
    });
    on("touchmove", (e) => {
      if (this.press?.carrying) e.preventDefault();
    });
  }
  detach() {
    for (const f of this.off) f();
    this.off = [];
    this.press = null;
    this.win.document.body.classList.remove(HOVER_CLASS, HOLD_CLASS);
  }
};

// src/engine/input.ts
var LURE_MS = 7e3;
var TAP_MS = 280;
var TAP_SLOP = 12;
var DOUBLE_MS = 320;
var DOUBLE_SLOP = 30;
var InputTracker = class {
  constructor(win) {
    this.win = win;
  }
  pointer = null;
  vx = 0;
  vy = 0;
  lastMove = -Infinity;
  lastKey = -Infinity;
  lastActivity = performance.now();
  /** Presses since the engine last drained them. */
  presses = [];
  /** True once any touch input has been seen. */
  touch = false;
  /** Characters typed since the gecko last came to look. */
  typedSince = 0;
  lastT = 0;
  fingerDown = false;
  down = { x: 0, y: 0, t: 0 };
  lureUntil = 0;
  /** A tap held back a moment, in case it's the first of a double tap. */
  pendingTap = null;
  off = [];
  attach() {
    const on = (type, fn) => {
      this.win.addEventListener(type, fn, { capture: true, passive: true });
      this.off.push(() => this.win.removeEventListener(type, fn, { capture: true }));
    };
    on("pointermove", (e) => {
      if (e.pointerType === "touch" && !this.fingerDown) return;
      this.track(e.clientX, e.clientY);
    });
    on("pointerdown", (e) => {
      const now = performance.now();
      this.lastActivity = now;
      if (e.pointerType === "touch") {
        this.touch = true;
        this.fingerDown = true;
        this.down = { x: e.clientX, y: e.clientY, t: now };
        this.pointer = { x: e.clientX, y: e.clientY };
        this.vx = this.vy = 0;
        this.lastT = now;
        this.lastMove = now;
        return;
      }
      this.presses.push({ x: e.clientX, y: e.clientY, tap: false });
    });
    const lift = (e, cancelled) => {
      if (e.pointerType !== "touch" || !this.fingerDown) return;
      const now = performance.now();
      this.fingerDown = false;
      const moved = Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y);
      if (!cancelled && now - this.down.t < TAP_MS && moved < TAP_SLOP) {
        const first = this.pendingTap;
        if (first && now - first.t < DOUBLE_MS && Math.hypot(e.clientX - first.x, e.clientY - first.y) < DOUBLE_SLOP) {
          this.win.clearTimeout(first.timer);
          this.pendingTap = null;
          this.presses.push({ x: e.clientX, y: e.clientY, tap: true, double: true });
        } else {
          if (first) {
            this.win.clearTimeout(first.timer);
            this.presses.push({ x: first.x, y: first.y, tap: true });
          }
          const x = e.clientX, y = e.clientY;
          this.pendingTap = { x, y, t: now, timer: this.win.setTimeout(() => {
            this.pendingTap = null;
            this.presses.push({ x, y, tap: true });
          }, DOUBLE_MS) };
        }
        this.pointer = { x: e.clientX, y: e.clientY };
        this.vx = this.vy = 0;
        this.lureUntil = now + LURE_MS;
      } else {
        this.pointer = null;
      }
    };
    on("pointerup", (e) => lift(e, false));
    on("pointercancel", (e) => lift(e, true));
    on("keydown", (e) => {
      const now = performance.now();
      this.lastKey = now;
      this.lastActivity = now;
      if (e.key.length === 1) this.typedSince++;
    });
    on("wheel", () => {
      this.lastActivity = performance.now();
    });
    on("scroll", () => {
      this.lastActivity = performance.now();
    });
    on("blur", () => {
      this.pointer = null;
      this.fingerDown = false;
    });
    const leave = (e) => {
      if (!e.relatedTarget && !this.fingerDown) this.pointer = null;
    };
    this.win.document.addEventListener("mouseout", leave, true);
    this.off.push(() => this.win.document.removeEventListener("mouseout", leave, true));
  }
  track(x, y) {
    const now = performance.now();
    if (this.pointer && this.lastT) {
      const dt = Math.max(1, now - this.lastT) / 1e3;
      const k = Math.min(1, dt * 18);
      this.vx += ((x - this.pointer.x) / dt - this.vx) * k;
      this.vy += ((y - this.pointer.y) / dt - this.vy) * k;
    }
    this.pointer = { x, y };
    this.lastT = now;
    this.lastMove = now;
    this.lastActivity = now;
  }
  detach() {
    for (const f of this.off) f();
    this.off = [];
    if (this.pendingTap) this.win.clearTimeout(this.pendingTap.timer);
    this.pendingTap = null;
  }
  /** The pointer as the gecko perceives it: a lifted finger only lingers as a lure. */
  pointerAt(now) {
    if (this.touch && !this.fingerDown && now > this.lureUntil) this.pointer = null;
    return this.pointer;
  }
  /** Pointer speed in CSS px / s, decayed if the pointer has been still. */
  speed(now) {
    const still = (now - this.lastMove) / 1e3;
    const decay = still > 0.06 ? Math.exp(-(still - 0.06) * 12) : 1;
    return Math.hypot(this.vx, this.vy) * decay;
  }
  velocity(now) {
    const s = this.speed(now);
    const raw = Math.hypot(this.vx, this.vy) || 1;
    return { x: this.vx / raw * s, y: this.vy / raw * s };
  }
  typedWithin(now, ms) {
    return now - this.lastKey < ms;
  }
  /**
   * True once, after a sentence or so has been typed and then a pause: the moment for the
   * gecko to come and look at it.
   */
  claimFreshInk(now) {
    const pause = now - this.lastKey;
    if (this.typedSince < 12 || pause < 1500) return false;
    this.typedSince = 0;
    return pause < 8e3;
  }
  idleFor(now) {
    return now - this.lastActivity;
  }
};

// src/engine/nibble.ts
var REGROW_MS = 3e4;
var EATEN_ALPHA = 0.2;
var HIGHLIGHT = "pixel-pet-nibble";
var ROOTS = ".workspace-leaf .cm-content, .workspace-leaf .markdown-preview-sizer, .workspace-leaf .ProseMirror";
var Nibbler = class {
  constructor(win) {
    this.win = win;
    const css = win.CSS;
    const Ctor = win.Highlight;
    if (css?.highlights && Ctor) {
      this.registry = css.highlights;
      this.highlight = new Ctor();
      this.registry.set(HIGHLIGHT, this.highlight);
    }
  }
  bites = [];
  highlight = null;
  registry = null;
  get supported() {
    return !!this.highlight;
  }
  get count() {
    return this.bites.length;
  }
  /** Pick a visible letter in an open note, away from the caret (CSS px). */
  pickTarget(avoid, avoidR) {
    if (!this.highlight) return null;
    const doc = this.win.document;
    const vw = this.win.innerWidth, vh = this.win.innerHeight;
    const roots = Array.from(doc.querySelectorAll(ROOTS)).filter((r) => {
      const b = r.getBoundingClientRect();
      return b.width > 40 && b.bottom > 0 && b.top < vh;
    });
    if (!roots.length) return null;
    const nodes = [];
    for (const root of roots) {
      const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n && nodes.length < 600; n = walker.nextNode()) {
        const t = n;
        if (t.data.trim().length < 2) continue;
        const el = t.parentElement;
        if (!el || el.closest(".cm-widgetBuffer, .cm-fold-indicator, .collapse-indicator, input, code, .frontmatter-container, .metadata-container, .ProseMirror-widget")) continue;
        nodes.push(t);
      }
    }
    for (let attempt = 0; attempt < 40 && nodes.length; attempt++) {
      const node = nodes[Math.floor(Math.random() * nodes.length)];
      const i = Math.floor(Math.random() * node.data.length);
      const ch = node.data[i];
      if (!/[\p{L}\p{N}]/u.test(ch)) continue;
      if (this.bites.some((b) => b.node === node && b.range.startOffset === i)) continue;
      const range = doc.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 4) continue;
      if (r.top < 30 || r.bottom > vh - 30 || r.left < 0 || r.right > vw) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (avoid && Math.hypot(x - avoid.x, y - avoid.y) < avoidR) continue;
      const hit = doc.elementFromPoint(x, y);
      if (!hit || !node.parentElement || !(hit === node.parentElement || hit.contains(node) || node.parentElement.contains(hit))) continue;
      return { range, ch, x, y };
    }
    return null;
  }
  /** Is the target still the same visible letter? Returns its current centre. */
  locate(t) {
    if (!t.range.startContainer.isConnected || t.range.toString() !== t.ch) return null;
    const r = t.range.getBoundingClientRect();
    if (r.width < 1) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  bite(t) {
    if (!this.highlight || !this.locate(t)) return false;
    const node = t.range.startContainer;
    const cs = this.win.getComputedStyle(node.parentElement);
    this.highlight.add(t.range);
    this.bites.push({
      range: t.range,
      ch: t.ch,
      node,
      since: performance.now(),
      font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
      color: cs.color
    });
    return true;
  }
  /** Eaten letters to draw in their places, faint at first and filling back in. */
  ghosts(now) {
    return this.bites.map((b) => ({
      range: b.range,
      ch: b.ch,
      font: b.font,
      color: b.color,
      alpha: Math.min(1, EATEN_ALPHA + (1 - EATEN_ALPHA) * ((now - b.since) / REGROW_MS))
    }));
  }
  /** Drop stale bites and regrow old ones. Call a few times a second. */
  maintain(now) {
    if (!this.highlight) return;
    this.bites = this.bites.filter((b) => {
      const ok = now - b.since < REGROW_MS && b.node.isConnected && b.range.toString() === b.ch;
      if (!ok) this.highlight.delete(b.range);
      return ok;
    });
  }
  clear() {
    this.highlight?.clear();
    this.bites = [];
  }
  destroy() {
    this.clear();
    this.registry?.delete(HIGHLIGHT);
  }
};

// src/engine/palette.ts
function resolveCssColor(doc, expr) {
  const probe = doc.win.createSpan();
  probe.addClass("pixel-pet-probe");
  probe.style.color = expr;
  doc.body.appendChild(probe);
  const out = getComputedStyle(probe).color;
  probe.remove();
  const m = out.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
var hsl = (h, s, l) => `hsl(${(h % 360 + 360) % 360} ${Math.round(clamp(s, 0, 1) * 100)}% ${Math.round(clamp(l, 0, 1) * 100)}%)`;
var luminance = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
function buildPalette(doc, seedExpr) {
  const seed = resolveCssColor(doc, seedExpr) ?? [232, 184, 74];
  const bg = resolveCssColor(doc, "var(--background-primary, #ffffff)") ?? [255, 255, 255];
  const ink = resolveCssColor(doc, "var(--text-normal, #222222)") ?? [34, 34, 34];
  const dark = luminance(bg) < 0.45;
  const [h, s0, l0] = rgbToHsl(seed);
  const s = clamp(s0, 0.3, 0.78);
  const l = clamp(l0, 0.45, 0.62);
  return {
    base: hsl(h, s, l),
    shade: hsl(h - 4, Math.min(1, s * 1.05), l * 0.68),
    crest: hsl(h + 2, s * 0.97, Math.min(0.8, l + 0.05)),
    crease: hsl(h - 5, Math.min(1, s * 1.05), l * 0.61),
    eye: hsl(h - 25, 0.35, 0.1),
    glint: "hsl(0 0% 96%)",
    tongue: "hsl(350 70% 66%)",
    shadow: dark ? "rgba(0,0,0,0.42)" : "rgba(40,30,10,0.16)",
    ink: `rgb(${ink.join(",")})`,
    wing: dark ? "rgba(220,230,240,0.55)" : "rgba(150,170,190,0.55)",
    cricket: dark ? "hsl(34 42% 58%)" : "hsl(34 38% 38%)",
    cricketDark: dark ? "hsl(30 40% 40%)" : "hsl(30 40% 22%)"
  };
}

// src/engine/route.ts
var CELL = 2;
var MAX_EXPANSIONS = 6e4;
var CLIMB_UP = 2.5;
var CLIMB_DOWN = 1.2;
var ON_TEXT = 0.6;
var TEXT_MIN = 4;
var TEXT_MAX = 5;
var NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function findRoute(t, x0, y0, x1, y1) {
  const b = t.bounds;
  const gx0 = Math.floor(b.x / CELL), gy0 = Math.floor(b.y / CELL);
  const gw = Math.ceil(b.w / CELL), gh = Math.ceil(b.h / CELL);
  if (gw <= 0 || gh <= 0) return null;
  const n = gw * gh;
  const cell = (x, y) => {
    const cx = Math.min(gw - 1, Math.max(0, Math.floor(x / CELL) - gx0));
    const cy = Math.min(gh - 1, Math.max(0, Math.floor(y / CELL) - gy0));
    return cy * gw + cx;
  };
  const centre = (k) => ({ x: (k % gw + gx0 + 0.5) * CELL, y: (Math.floor(k / gw) + gy0 + 0.5) * CELL });
  const height = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const c = centre(k);
    height[k] = t.groundAt(c.x, c.y);
  }
  const start = cell(x0, y0), goal = cell(x1, y1);
  if (start === goal) return [{ x: x1, y: y1 }];
  const g = new Float32Array(n).fill(Infinity);
  const from = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const heap = new MinHeap(n);
  const gc = centre(goal);
  const h = (k) => {
    const c = centre(k);
    return Math.hypot(c.x - gc.x, c.y - gc.y);
  };
  g[start] = 0;
  heap.push(start, h(start));
  let expanded = 0;
  while (heap.size) {
    const k = heap.pop();
    if (k === goal) break;
    if (closed[k]) continue;
    closed[k] = 1;
    if (++expanded > MAX_EXPANSIONS) return null;
    const kx = k % gw, ky = Math.floor(k / gw);
    for (const [dx, dy] of NEIGHBOURS) {
      const nx = kx + dx, ny = ky + dy;
      if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
      const m = ny * gw + nx;
      if (closed[m]) continue;
      const len = (dx && dy ? Math.SQRT2 : 1) * CELL;
      const dz = height[m] - height[k];
      const onText = height[m] >= TEXT_MIN && height[m] <= TEXT_MAX ? ON_TEXT * len : 0;
      const cost = g[k] + len + (dz > 0 ? dz * CLIMB_UP : -dz * CLIMB_DOWN) + onText;
      if (cost < g[m]) {
        g[m] = cost;
        from[m] = k;
        heap.push(m, cost + h(m));
      }
    }
  }
  if (from[goal] < 0) return null;
  const cells = [];
  for (let k = goal; k !== start && k >= 0; k = from[k]) cells.push(k);
  cells.reverse();
  const flat = (a, c, z) => {
    const steps = Math.ceil(Math.hypot(c.x - a.x, c.y - a.y));
    for (let s = 1; s < steps; s++) {
      const u = s / steps;
      if (t.groundAt(a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u) !== z) return false;
    }
    return true;
  };
  const out = [];
  let anchor = { x: x0, y: y0 }, az = t.groundAt(x0, y0), i = 0;
  while (i < cells.length) {
    let j = i;
    while (j + 1 < cells.length && height[cells[j + 1]] === az && flat(anchor, centre(cells[j + 1]), az)) j++;
    const p = j === cells.length - 1 ? { x: x1, y: y1 } : centre(cells[j]);
    out.push(p);
    anchor = p;
    az = height[cells[j]];
    i = j + 1;
  }
  return out;
}
var MinHeap = class {
  keys;
  pri;
  size = 0;
  constructor(cap) {
    this.keys = new Int32Array(cap * 4);
    this.pri = new Float32Array(cap * 4);
  }
  push(k, p) {
    if (this.size >= this.keys.length) return;
    let i = this.size++;
    while (i > 0) {
      const parent = i - 1 >> 1;
      if (this.pri[parent] <= p) break;
      this.keys[i] = this.keys[parent];
      this.pri[i] = this.pri[parent];
      i = parent;
    }
    this.keys[i] = k;
    this.pri[i] = p;
  }
  pop() {
    const top = this.keys[0];
    const k = this.keys[--this.size], p = this.pri[this.size];
    let i = 0;
    for (; ; ) {
      let c = 2 * i + 1;
      if (c >= this.size) break;
      if (c + 1 < this.size && this.pri[c + 1] < this.pri[c]) c++;
      if (this.pri[c] >= p) break;
      this.keys[i] = this.keys[c];
      this.pri[i] = this.pri[c];
      i = c;
    }
    this.keys[i] = k;
    this.pri[i] = p;
    return top;
  }
};

// src/engine/personality.ts
var S = 0.55;
var CURIOUS_RADIUS = 170;
var STALK_RADIUS = 55;
var HIDING = false;
var PRANK_AHEAD = 2.5;
var PRANK_OUT = 5;
var PRANK_RAISE = 7;
var MISCHIEF_MINUTES = [8, 20];
var MIN_SLEEP = 600;
var SNACK_EVERY = [3 * 3600, 7 * 3600];
var dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
var lerpAngle = (a, b, t) => a + angleDiff(a, b) * t;
var TRAIT_BUDGET = 2.5;
function rollTraits() {
  const r = () => 0.3 + Math.random() * 0.4;
  return { speed: r(), aggression: r(), awareness: r(), endurance: r(), metabolism: r() };
}
var TEMPERAMENTS = {
  lazy: { speed: 0.15, endurance: 0.1, aggression: 0.25, metabolism: 0.3 },
  energetic: { speed: 0.9, endurance: 0.9, metabolism: 0.7, aggression: 0.55 },
  bold: { aggression: 0.95, awareness: 0.25, speed: 0.6 }
};
var TEMPER_PULL = 0.75;
function natureOf(raw, temperament = "own") {
  return new TraitEngine(raw, TRAIT_BUDGET, temperament).traits;
}
var Curves = {
  linear: (t) => clamp(t, 0, 1),
  eager: (t) => {
    const c = clamp(t, 0, 1);
    return 1 - (1 - c) * (1 - c);
  },
  lazy: (t) => {
    const c = clamp(t, 0, 1);
    return c * c;
  },
  step3: (t) => {
    const c = clamp(t, 0, 1);
    return c < 0.33 ? 0 : c < 0.66 ? 0.5 : 1;
  }
};
var INFLUENCE_MAP = {
  "speed \u2192 baseSpeed": { curve: "linear", range: [0.5, 2.5] },
  "speed \u2192 fleeMultiplier": { curve: "linear", range: [1.4, 3] },
  "speed \u2192 fleeDuration": { curve: "linear", range: [20, 50] },
  "aggression \u2192 huntChance": { curve: "linear", range: [5e-3, 0.035] },
  "aggression \u2192 stalkSpeed": { curve: "linear", range: [0.15, 0.45] },
  "awareness \u2192 baseSight": { curve: "linear", range: [40, 160] },
  "awareness \u2192 startleDist": { curve: "linear", range: [30, 90] },
  "awareness \u2192 startleSpeed": { curve: "linear", range: [4, 12] },
  "endurance \u2192 baseSleepRate": { curve: "linear", range: [35e-5, 5e-5] },
  "endurance \u2192 sleepThreshold": { curve: "linear", range: [0.6, 1] },
  "endurance \u2192 idleDuration": { curve: "linear", range: [30, 90] },
  "endurance \u2192 baskDuration": { curve: "linear", range: [100, 300] },
  "endurance \u2192 sleepDuration": { curve: "linear", range: [150, 450] },
  // Slower than the prototype: in a workspace, food only comes from your writing.
  "metabolism \u2192 hungerDecay": { curve: "linear", range: [6e-4, 26e-4] },
  "metabolism \u2192 fullnessSlowFactor": { curve: "linear", range: [0.7, 0.3] },
  "metabolism \u2192 fullnessSleepFactor": { curve: "linear", range: [1e-3, 5e-3] },
  "hunger \u2192 sightBonus": { curve: "lazy", range: [0, 340] },
  "hunger \u2192 eagernessBoost": { curve: "step3", range: [0.1, 1] },
  "hunger \u2192 stalkSpeedBoost": { curve: "linear", range: [0, 0.3] },
  "hunger \u2192 speedBoost": { curve: "lazy", range: [0, 1.2] },
  "hunger \u2192 huntChanceBoost": { curve: "eager", range: [0, 0.03] }
};
var TraitEngine = class {
  traits = {};
  drives = { hunger: 0, fullness: 0, sleepiness: 0 };
  byOutput = {};
  constructor(raw, budget, temperament = "own") {
    const entries = Object.entries(raw);
    const sum = entries.reduce((a, [, v]) => a + v, 0);
    const scale = sum > 0 ? budget / sum : 1;
    for (const [k, v] of entries) this.traits[k] = clamp(v * scale, 0, 1);
    if (temperament !== "own") for (const [k, v] of Object.entries(TEMPERAMENTS[temperament])) this.traits[k] = lerp(this.traits[k] ?? 0.5, v, TEMPER_PULL);
    for (const [key, config] of Object.entries(INFLUENCE_MAP)) {
      const [from, to] = key.split(" \u2192 ");
      (this.byOutput[to] ??= []).push({ from, curve: config.curve, range: config.range });
    }
  }
  resolve(output) {
    const entries = this.byOutput[output];
    if (!entries) return 0;
    let total = 0;
    for (const e of entries) total += lerp(e.range[0], e.range[1], Curves[e.curve](this.traits[e.from] ?? this.drives[e.from] ?? 0));
    return total;
  }
  updateDrives(needs) {
    this.drives.hunger = clamp(1 - needs.hunger / 100, 0, 1);
    this.drives.fullness = needs.hunger / 100;
    this.drives.sleepiness = needs.sleepiness;
  }
};
var STATE = {
  IDLE: "idle",
  BASKING: "basking",
  EXPLORE: "explore",
  HUNT: "hunt",
  STARTLE: "startle",
  FLEE: "flee",
  SLEEP: "sleep",
  NIBBLE: "nibble",
  HIDE: "hide",
  HELD: "held",
  WATCH: "watch",
  INSPECT: "inspect",
  LURK: "lurk",
  CURIOUS: "curious",
  FEAST: "feast",
  SCOUT: "scout",
  RETREAT: "retreat",
  PLAY: "play",
  NAP: "nap",
  PRANK: "prank",
  SEARCH: "search"
};
var Needs = class {
  constructor(engine) {
    this.engine = engine;
  }
  hunger = 50;
  sleepiness = 0;
  get hungerFactor() {
    return clamp(1 - this.hunger / 100, 0, 1);
  }
  get fullness() {
    return this.hunger / 100;
  }
  update(state) {
    this.engine.updateDrives(this);
    this.hunger = Math.max(0, this.hunger - this.engine.resolve("hungerDecay"));
    if (state === STATE.SLEEP) this.sleepiness = Math.max(0, this.sleepiness - 3e-3);
    else {
      const bonus = this.fullness > 0.7 ? (this.fullness - 0.7) * this.engine.resolve("fullnessSleepFactor") : 0;
      this.sleepiness = Math.min(1, this.sleepiness + this.engine.resolve("baseSleepRate") + bonus);
    }
  }
  feed(amount) {
    this.hunger = Math.min(100, this.hunger + amount);
  }
  canSleep() {
    const threshold = this.engine.resolve("sleepThreshold");
    return this.sleepiness > threshold && this.hunger > 20 || this.hunger > 90 && this.sleepiness > 0.3;
  }
  wantsSleepSoon() {
    return this.sleepiness > this.engine.resolve("sleepThreshold") - 0.1;
  }
  /** Bugs are rare in a workspace: it spots them from most of the window, hungry ones furthest. */
  get sightRange() {
    return 150 + (this.engine.resolve("baseSight") + this.engine.resolve("sightBonus")) * S * 2;
  }
  get huntEagerness() {
    return this.engine.resolve("eagernessBoost");
  }
  get fullnessSlowdown() {
    return 1 - this.fullness * this.engine.resolve("fullnessSlowFactor");
  }
};
var HeadLookBehavior = class {
  offset = 0;
  target = 0;
  look() {
    this.target = (Math.random() - 0.5) * 1.2;
  }
  lookAt(rel) {
    this.target = clamp(rel, -0.9, 0.9);
  }
  /** Whip round to look, at once. */
  snapTo(rel) {
    this.target = this.offset = clamp(rel, -0.9, 0.9);
  }
  update() {
    this.offset = lerp(this.offset, this.target, 0.08);
    if (Math.abs(this.offset - this.target) < 0.02) this.target = lerp(this.target, 0, 0.05);
  }
};
var scratch = (d) => d;
var unspot = (sd) => {
  sd.spot = null;
};
var StateHandlers = {
  [STATE.IDLE]: {
    enter(g) {
      const urgency = Math.max(g.needs.hungerFactor * 0.7, g.needs.fullness > 0.7 ? (g.needs.fullness - 0.7) * 2 : 0);
      const baseDur = g.traits.resolve("idleDuration");
      g.stateData = scratch({
        duration: (baseDur + Math.random() * baseDur * 2) * (1 - urgency),
        nextLookTime: 20 + Math.random() * 40,
        nextTongueTime: 40 + Math.random() * 80,
        nextBlinkTime: 30 + Math.random() * 60
      });
      if (Math.random() < 0.15) g.schedulePushups(10 + Math.random() * 30);
    },
    update(g) {
      const t = g.stateTimer, d = g.stateData;
      if (g.pushups()) return { targetSpeed: 0 };
      if (t > d.nextLookTime) {
        g.headLook.look();
        d.nextLookTime = t + 30 + Math.random() * 50;
      }
      if (t > d.nextTongueTime) {
        g.flick();
        d.nextTongueTime = t + 50 + Math.random() * 100;
      }
      if (t > d.nextBlinkTime) {
        g.blink();
        d.nextBlinkTime = t + 30 + Math.random() * 60;
      }
      if (t > d.duration) {
        const homeDist = g.distTo(g.homeX, g.homeY);
        if (g.needs.canSleep()) return { targetSpeed: 0.05 * S, transition: homeDist < 60 * S ? STATE.SLEEP : STATE.EXPLORE };
        if (g.letter) return { targetSpeed: 0.05 * S, transition: STATE.NIBBLE };
        if (g.wantsCover()) return { targetSpeed: 0.05 * S, transition: STATE.HIDE };
        if (g.wantsToPlay()) return { targetSpeed: 0.05 * S, transition: STATE.PLAY };
        if (g.wantsNap()) return { targetSpeed: 0.05 * S, transition: STATE.NAP };
        if (g.wantsSnack()) return { targetSpeed: 0.05 * S, transition: STATE.PRANK };
        if (g.wantsMischief()) return { targetSpeed: 0.05 * S, transition: STATE.PRANK };
        const nearHome = homeDist < 80 * S;
        const r = Math.random();
        if (nearHome && g.needs.fullness > 0.6 && r < g.needs.fullness) return { targetSpeed: 0.05 * S, transition: STATE.BASKING };
        if (r < 0.4) return { targetSpeed: 0.05 * S, transition: STATE.EXPLORE };
        if (r < 0.7) return { targetSpeed: 0.05 * S, transition: STATE.BASKING };
        return { targetSpeed: 0.05 * S, transition: STATE.EXPLORE };
      }
      return { targetSpeed: 0.05 * S };
    }
  },
  // Basking where it is; or, with a picture in a note close by, off to lie on it first —
  // a warm rock — and bask there a good while longer, eyes half shut.
  [STATE.BASKING]: {
    enter(g) {
      const nearHome = g.distTo(g.homeX, g.homeY) < 80 * S;
      const baseDur = g.traits.resolve("baskDuration");
      const fullBonus = nearHome && g.needs.hunger > 70 ? g.needs.fullness * baseDur * 1.5 : 0;
      g.stateData = scratch({ duration: baseDur + Math.random() * baseDur * 1.5 + fullBonus, nextLookTime: 60 + Math.random() * 80, nextBlinkTime: 40 + Math.random() * 50 });
      const warm = g.petted ? null : g.warmSpot(360);
      if (warm) {
        g.stateData.warm = warm;
        g.stateData.going = true;
        g.stateData.leg = 0;
        g.planRoute(warm.x, warm.y);
        return;
      }
      if (!g.petted) g.c.log?.("bask", "Basked");
      if (Math.random() < 0.2) g.schedulePushups(40 + Math.random() * Math.max(0, g.stateData.duration - 120));
    },
    update(g) {
      const t = g.stateTimer, d = g.stateData;
      if (d.going) {
        const w = d.warm, head = g.head;
        if (dist(head.x, head.y, w.x, w.y) < 6 || ++d.leg > 700) {
          d.going = false;
          d.onWarm = true;
          d.duration = t + d.duration * 1.8;
          g.c.log?.("bask", "Basked on a picture");
          return { targetSpeed: 0 };
        }
        const wp = g.waypoint(w.x, w.y);
        g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
        return { targetSpeed: g.speed * 0.9 };
      }
      if (g.pushups()) return { targetSpeed: 0 };
      if (g.petted) d.duration = Math.max(d.duration, t + 60);
      if (t > d.nextLookTime && !g.petted) {
        g.headLook.look();
        d.nextLookTime = t + 80 + Math.random() * 100;
      }
      if (t > d.nextBlinkTime) {
        g.blink();
        d.nextBlinkTime = t + 40 + Math.random() * 60;
      }
      if (t > d.duration) {
        if (g.needs.canSleep()) return { targetSpeed: 0, transition: g.distTo(g.homeX, g.homeY) < 60 * S ? STATE.SLEEP : STATE.EXPLORE };
        if (g.letter) return { targetSpeed: 0, transition: STATE.NIBBLE };
        if (g.wantsNap()) return { targetSpeed: 0, transition: STATE.NAP };
        return { targetSpeed: 0, transition: Math.random() < 0.6 ? STATE.EXPLORE : STATE.IDLE };
      }
      return { targetSpeed: 0 };
    }
  },
  [STATE.EXPLORE]: {
    enter(g) {
      g.pickDestination();
      g.stateData = scratch({ investigateTime: 0, investigating: false, wallFollowing: false, wallFollowTimer: 0, wallAngle: 0, lookCount: 0, maxLooks: 0 });
    },
    update(g) {
      const head = g.head;
      const d = dist(head.x, head.y, g.destX, g.destY);
      const sd = g.stateData;
      if (!sd.wallFollowing && !sd.investigating && !g.entering && d > 40 * S && Math.random() < 5e-3) {
        const seam = g.nearestSeam(40 * S);
        if (seam) {
          sd.wallFollowing = true;
          sd.wallFollowTimer = 60 + Math.random() * 120;
          const along = Math.atan2(seam.y2 - seam.y1, seam.x2 - seam.x1);
          sd.wallAngle = Math.abs(angleDiff(g.angle, along)) < Math.PI / 2 ? along : along + Math.PI;
        }
      }
      let targetSpeed;
      if (sd.wallFollowing) {
        g.targetAngle = sd.wallAngle;
        targetSpeed = g.speed * 0.7;
        sd.wallFollowTimer--;
        if (sd.wallFollowTimer % 30 === 0) g.flick();
        if (sd.wallFollowTimer <= 0 || d < 15 * S) sd.wallFollowing = false;
      } else if (!sd.investigating) {
        const wp = g.waypoint(g.destX, g.destY);
        g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
        const burstPhase = g.burstTimer % 80;
        if (burstPhase < 15) targetSpeed = 0.15 * S;
        else if (burstPhase < 55) targetSpeed = g.speed;
        else targetSpeed = 0.3 * S;
        g.targetAngle += Math.sin(g.burstTimer * 0.08) * 0.15;
        if (sd.forLure && g.lure) targetSpeed = g.speed * 1.5;
        if (sd.hurry) targetSpeed = g.speed * 1.6;
        if (d < 15 * S) {
          if (sd.forLure && g.lure) return { targetSpeed, transition: STATE.HUNT };
          if ((g.needs.canSleep() || g.forcedNap) && g.distTo(g.homeX, g.homeY) < 60 * S) return { targetSpeed, transition: STATE.SLEEP };
          sd.investigating = true;
          sd.investigateTime = 0;
          sd.lookCount = 0;
          sd.maxLooks = 2 + Math.floor(Math.random() * 3);
        }
      } else {
        targetSpeed = 0.05 * S;
        sd.investigateTime++;
        if (sd.investigateTime % 25 === 10) {
          g.headLook.look();
          sd.lookCount++;
        }
        if (sd.investigateTime % 40 === 20) {
          const w = g.c.world.nearestText(head.x, head.y, 12);
          if (w) g.headLook.lookAt(angleDiff(g.angle, Math.atan2(w.y - head.y, w.x - head.x)));
          g.flick();
        }
        if (sd.investigateTime % 35 === 5) g.blink();
        if (sd.lookCount >= sd.maxLooks) {
          if (g.letter) return { targetSpeed, transition: STATE.NIBBLE };
          if (g.wantsCover()) return { targetSpeed, transition: STATE.HIDE };
          const nearHome = g.distTo(g.homeX, g.homeY) < 80 * S;
          if (nearHome && g.needs.fullness > 0.7) return { targetSpeed, transition: Math.random() < 0.8 ? STATE.BASKING : STATE.IDLE };
          const r = Math.random();
          if (r < 0.5) return { targetSpeed, transition: STATE.EXPLORE };
          if (r < 0.8) return { targetSpeed, transition: STATE.IDLE };
          return { targetSpeed, transition: STATE.BASKING };
        }
      }
      if (!g.entering) g.steerFromWalls(25 * S, 0.3, !sd.wallFollowing);
      return { targetSpeed };
    }
  },
  [STATE.HUNT]: {
    enter(g) {
      g.stateData = scratch({ phase: "stalk", stalkTime: 0, lungeTimer: 0, lure: !g.targetBug && !!g.lure });
    },
    update(g) {
      const head = g.head;
      const bug = g.targetBug;
      const p = g.pointer;
      const sd = g.stateData;
      const lure = !bug && sd.lure ? g.lure : null;
      const target = bug ?? lure ?? p;
      const huntX = target ? target.x : head.x;
      const huntY = target ? target.y : head.y;
      const huntDist = dist(head.x, head.y, huntX, huntY);
      const huntLost = bug ? !g.preyAlive(bug) : sd.lure ? !g.lure : !p || huntDist > 120 * S;
      if (sd.phase === "stalk") {
        if (huntDist > 60 && !huntLost) {
          const wp = g.waypoint(huntX, huntY);
          g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
          return { targetSpeed: g.speed * 1.2 };
        }
        g.targetAngle = Math.atan2(huntY - head.y, huntX - head.x);
        let targetSpeed = (g.traits.resolve("stalkSpeed") + g.traits.resolve("stalkSpeedBoost")) * S;
        sd.stalkTime++;
        if (sd.stalkTime % 40 > 30) targetSpeed = 0;
        const strikeable = !bug || bug.catchable;
        if (!strikeable && huntDist < 50 * S) targetSpeed = 0;
        if (strikeable && (huntDist < 40 * S || sd.stalkTime > 120)) {
          sd.phase = bug ? "ready" : "lunge";
          sd.lungeTimer = 0;
          sd.readyFor = 18 + Math.random() * 24;
        }
        if (huntLost) return { targetSpeed, transition: STATE.IDLE };
        return { targetSpeed };
      }
      g.targetAngle = Math.atan2(huntY - head.y, huntX - head.x);
      sd.lungeTimer++;
      if (sd.phase === "ready") {
        g.body.wiggle = 1;
        if (huntLost) {
          g.body.wiggle = 0;
          return { targetSpeed: 0, transition: STATE.IDLE };
        }
        if (huntDist > 30) {
          g.body.wiggle = 0;
          sd.phase = "stalk";
          return { targetSpeed: 0 };
        }
        if (sd.lungeTimer > sd.readyFor) {
          g.body.wiggle = 0;
          sd.phase = "lunge";
          sd.lungeTimer = 0;
          sd.from = { x: head.x, y: head.y };
          sd.reach = huntDist + 8 * S;
          g.currentSpeed = g.c.opts.reducedMotion ? g.speed : g.speed * 3.5;
          g.body.mouthTarget = 1;
        }
        return { targetSpeed: 0 };
      }
      g.body.mouthTarget = 1;
      const strike = g.c.opts.reducedMotion ? g.speed : bug ? g.speed * 3.5 : huntDist < 30 * S ? g.speed * 0.8 : g.speed * 2;
      const overshot = !!bug && !!sd.from && dist(sd.from.x, sd.from.y, head.x, head.y) > sd.reach;
      if (huntLost || overshot || sd.lungeTimer > (bug ? 30 : 60)) {
        g.body.mouthTarget = 0;
        g.flick();
        g.headLook.look();
        return { targetSpeed: 0, transition: STATE.IDLE };
      }
      return { targetSpeed: strike };
    }
  },
  // Startled, as a lizard is: a flinch — it jumps, a quick hop straight up off all four
  // feet and down again, head whipping round to the threat, tail lashing, a "!" over its
  // head — then dead still for a beat, eyes on it (a jumpy one holds it less), before it
  // bolts. A mild scare (or reduced motion) skips the jump.
  [STATE.STARTLE]: {
    enter(g) {
      const head = g.head, aware = g.traits.traits.awareness ?? 0.5;
      g.stateData = scratch({ freeze: 8 + (1 - aware) * 14 + Math.random() * 8 });
      g.headLook.snapTo(angleDiff(g.angle, Math.atan2(g.threatY - head.y, g.threatX - head.x)));
      g.currentSpeed = 0;
      g.alarm = 40;
      g.c.log?.("startle", "Was startled");
    },
    update(g) {
      const t = g.stateTimer, sd = g.stateData, b = g.body;
      g.targetAngle = g.angle;
      g.currentSpeed = 0;
      if (!g.mildScare) b.hop = t < 3 ? 2.4 * (t / 3) : t < 8 ? 2.4 * (1 - smoothstep((t - 3) / 5)) : 0;
      g.headLook.lookAt(angleDiff(g.angle, Math.atan2(g.threatY - g.head.y, g.threatX - g.head.x)));
      if (t > 8 + sd.freeze) {
        b.hop = 0;
        if (sd.stay) {
          g.watching = { x: g.threatX, y: g.threatY };
          return { targetSpeed: 0, transition: STATE.WATCH };
        }
        return { targetSpeed: 0, transition: STATE.FLEE };
      }
      return { targetSpeed: 0 };
    }
  },
  // Bolting: off at full tilt from the first stride, away from the threat in sharp
  // zig-zag jinks; then it pulls up, looks back at where the scare came from, tastes the
  // air, and (a bold one, sometimes) bobs a few push-ups at it before it settles.
  [STATE.FLEE]: {
    enter(g) {
      const baseFlee = g.traits.resolve("fleeDuration");
      const head = g.head, away = Math.atan2(head.y - g.threatY, head.x - g.threatX);
      g.stateData = scratch({ duration: (baseFlee + Math.random() * baseFlee) * (g.mildScare ? 0.5 : 1), away, jink: 0, nextJink: 0, phase: "run", look: 0, lookFor: 0 });
      g.targetAngle = away + (Math.random() - 0.5) * 0.6;
      g.angle = lerpAngle(g.angle, g.targetAngle, 0.6);
      if (!g.mildScare && !g.c.opts.reducedMotion) g.currentSpeed = g.speed * g.traits.resolve("fleeMultiplier");
    },
    update(g) {
      const sd = g.stateData, t = g.stateTimer, head = g.head;
      if (HIDING && t === 1 && g.findCover(110, { x: g.threatX, y: g.threatY })) {
        g.hideFast = true;
        return { targetSpeed: g.speed, transition: STATE.HIDE };
      }
      const mild = g.mildScare || g.c.opts.reducedMotion;
      if (sd.phase === "look") {
        g.currentSpeed *= 0.8;
        g.targetAngle = g.angle;
        g.headLook.lookAt(angleDiff(g.angle, Math.atan2(g.threatY - head.y, g.threatX - head.x)));
        if (++sd.look === 20) g.flick();
        if (sd.look > sd.lookFor) {
          const bold = (g.traits.traits.aggression ?? 0.5) > 0.55;
          if (bold && !mild && Math.random() < 0.5) {
            g.enterState(STATE.IDLE);
            g.schedulePushups(6);
            return { targetSpeed: 0 };
          }
          return { targetSpeed: 0, transition: STATE.IDLE };
        }
        return { targetSpeed: 0 };
      }
      const mult = mild ? 1.2 : g.traits.resolve("fleeMultiplier");
      if (!mild && t >= sd.nextJink) {
        sd.jink = (sd.jink > 0 ? -1 : 1) * (0.3 + Math.random() * 0.4);
        sd.nextJink = t + 12 + Math.random() * 10;
      }
      g.targetAngle = sd.away + (mild ? Math.sin(g.burstTimer * 0.3) * 0.15 : sd.jink);
      g.steerFromWalls(20 * S, 0.5);
      sd.away = lerpAngle(sd.away, g.targetAngle, 0.05);
      if (t > sd.duration) {
        sd.phase = "look";
        sd.look = 0;
        sd.lookFor = 45 + Math.random() * 45;
        return { targetSpeed: 0 };
      }
      const left = sd.duration - t;
      return { targetSpeed: g.speed * mult * (left < 15 ? 0.4 + 0.6 * (left / 15) : 1) };
    }
  },
  [STATE.SLEEP]: {
    enter(g) {
      g.body.curlStyle = "coil";
      const baseSleep = g.traits.resolve("sleepDuration");
      g.stateData = scratch({ duration: baseSleep + Math.random() * baseSleep * 1.3, nextPeekTime: 60 + Math.random() * 100, peekUntil: 0, wakeAt: 0, asleepAt: 0 });
      g.sleepPeeking = false;
      g.body.curlDir = Math.random() > 0.5 ? 1 : -1;
    },
    update(g) {
      const t = g.stateTimer, sd = g.stateData;
      if (sd.asleepAt && t - sd.asleepAt > 300 && t > sd.nextPeekTime) {
        g.sleepPeeking = true;
        sd.peekUntil = t + 36 + Math.random() * 24;
        sd.nextPeekTime = t + 80 + Math.random() * 150;
        if (Math.random() < 0.5) g.headLook.look();
      }
      if (g.sleepPeeking && t > sd.peekUntil) g.sleepPeeking = false;
      if (!sd.asleepAt && (g.dozing || t > 240)) {
        sd.asleepAt = t;
        g.c.log?.("sleep", "Fell asleep");
      }
      if (!sd.asleepAt || t - sd.asleepAt < MIN_SLEEP) return { targetSpeed: 0 };
      if (g.userIdle) {
        sd.duration = Math.max(sd.duration, t + 60);
        g.needs.sleepiness = Math.max(g.needs.sleepiness, 0.5);
        sd.wakeAt = 0;
      } else if (g.forcedNap) {
        if (!sd.wakeAt) sd.wakeAt = t + 20 + Math.random() * 30;
        if (t > sd.wakeAt) {
          g.forcedNap = false;
          g.sleepPeeking = false;
          return { targetSpeed: 0, transition: STATE.IDLE };
        }
      }
      if (!g.userIdle && !g.forcedNap && (t > sd.duration || g.needs.sleepiness < 0.1)) {
        g.sleepPeeking = false;
        return { targetSpeed: 0, transition: STATE.IDLE };
      }
      return { targetSpeed: 0 };
    }
  },
  [STATE.NIBBLE]: {
    enter(g) {
      g.stateData = scratch({ phase: "approach", timer: 0, flicks: 0 });
      if (g.letterAt) g.planRoute(g.letterAt.x, g.letterAt.y);
    },
    update(g) {
      const sd = g.stateData, head = g.head;
      sd.timer++;
      if (sd.phase === "grab" || sd.phase === "carry" || sd.phase === "eat") return stealing(g);
      const at = g.letterAt;
      if (!at || g.typing && sd.phase === "approach") {
        g.dropLetter();
        return { targetSpeed: 0.05 * S, transition: STATE.IDLE };
      }
      const tip = g.snout();
      const d = dist(tip.x, tip.y, at.x, at.y);
      const toLetter = Math.atan2(at.y - tip.y, at.x - tip.x);
      if (sd.phase === "approach") {
        const wp = g.waypoint(at.x, at.y);
        g.targetAngle = d < 20 * S ? toLetter : Math.atan2(wp.y - head.y, wp.x - head.x);
        const burstPhase = g.burstTimer % 80;
        let targetSpeed = burstPhase < 15 ? 0.15 * S : burstPhase < 55 ? g.speed * 0.8 : 0.3 * S;
        if (d < 20 * S) targetSpeed = Math.min(targetSpeed, 0.3 * S);
        if (d < 6) targetSpeed = Math.min(targetSpeed, 0.12 * S);
        if (d < 1.8) {
          sd.phase = "taste";
          sd.timer = 0;
          g.currentSpeed = 0;
          return { targetSpeed: 0 };
        }
        if (sd.timer > 1800) {
          g.dropLetter();
          return { targetSpeed, transition: STATE.IDLE };
        }
        return { targetSpeed };
      }
      g.headLook.lookAt(angleDiff(g.angle, toLetter));
      if (sd.timer % 30 === 5 && sd.flicks < 2) {
        g.flick();
        sd.flicks++;
      }
      if (sd.timer > 75) {
        const stuck = Math.random() < g.stuckChance;
        sd.slot = { ...at };
        sd.toLetter = toLetter;
        if (!g.stealLetter(stuck)) return { targetSpeed: 0, transition: STATE.IDLE };
        sd.phase = "grab";
        sd.timer = 0;
        sd.stuck = stuck;
        sd.len = stuck ? 70 + Math.random() * 90 : 12;
      }
      return { targetSpeed: 0 };
    }
  },
  // Something opened over the workspace (a modal, the command palette): freeze and watch it.
  [STATE.WATCH]: {
    enter(g) {
      g.stateData = scratch({ nextBlink: 40 });
      g.currentSpeed = 0;
    },
    update(g) {
      const w = g.watching, head = g.head, t = g.stateTimer;
      if (w) g.headLook.lookAt(angleDiff(g.angle, Math.atan2(w.y - head.y, w.x - head.x)));
      if (t > g.stateData.nextBlink) {
        g.blink();
        g.stateData.nextBlink = t + 60 + Math.random() * 90;
      }
      if (!w || t > 3600) {
        g.watching = null;
        g.flick();
        return { targetSpeed: 0, transition: STATE.IDLE };
      }
      return { targetSpeed: 0 };
    }
  },
  // Stalking the caret as you type, or the pointer when it rests nearby: drawn to it and
  // a little afraid of it. It creeps in, stop-start, head locked on it, tail tip twitching
  // when it freezes, and keeps a little way off; if it comes too close it startles and
  // scurries back, watches a moment, and starts creeping in again.
  [STATE.LURK]: {
    enter(g) {
      g.stateData = scratch({ phase: "stalk", spot: null, anchor: null, timer: 0, phaseTimer: 0, target: g.lurkTarget });
    },
    update(g) {
      const sd = g.stateData, head = g.head, w = g.c.world;
      sd.timer++;
      sd.phaseTimer++;
      const caret = sd.target === "caret";
      const k = caret ? w.caret ?? w.lastCaret : g.pointer;
      const gone = !k || (caret ? !g.c.input.typedWithin(g.c.now, 4e3) : dist(head.x, head.y, k.x, k.y) > CURIOUS_RADIUS);
      if (gone || sd.timer > (caret ? 6e3 : 2400)) {
        if (caret) g.lurkCooldown = 300;
        else g.curiousCooldown = 900;
        return { targetSpeed: 0.05 * S, transition: STATE.IDLE };
      }
      const near = dist(head.x, head.y, k.x, k.y);
      const toCaret = Math.atan2(k.y - head.y, k.x - head.x);
      if (sd.phase === "scurry") {
        const wp2 = g.waypoint(sd.spot.x, sd.spot.y);
        g.targetAngle = Math.atan2(wp2.y - head.y, wp2.x - head.x);
        if (dist(head.x, head.y, sd.spot.x, sd.spot.y) < 5 || sd.phaseTimer > 70) {
          sd.phase = "wary";
          sd.phaseTimer = 0;
          sd.waryFor = 50 + Math.random() * 50;
          g.currentSpeed = 0;
        }
        return { targetSpeed: g.speed * 2.2 };
      }
      if (sd.phase === "wary") {
        g.headLook.lookAt(angleDiff(g.angle, toCaret));
        if (sd.phaseTimer > sd.waryFor) {
          sd.phase = "stalk";
          sd.phaseTimer = 0;
          unspot(sd);
        }
        return { targetSpeed: 0 };
      }
      const gentle = !caret && !g.nearText() && g.cursorSpeed < 2 * S;
      if (near < 20 && gentle) {
        sd.frozen = true;
        return { targetSpeed: 0 };
      }
      if (near < 20 || caret && Math.abs(head.y - k.y) < 7 && Math.abs(head.x - k.x) < 40) {
        g.scurryFrom(k);
        return { targetSpeed: g.speed * 2.2 };
      }
      if (!sd.spot || dist(sd.anchor.x, sd.anchor.y, k.x, k.y) > 10) {
        sd.spot = g.lurkSpot(k, caret);
        sd.anchor = { ...k };
        g.planRoute(sd.spot.x, sd.spot.y);
      }
      g.headLook.lookAt(angleDiff(g.angle, toCaret));
      const d = dist(head.x, head.y, sd.spot.x, sd.spot.y);
      if (g.arrived(sd)) return { targetSpeed: 0 };
      const wp = g.waypoint(sd.spot.x, sd.spot.y);
      g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
      if (d > 50) {
        sd.frozen = false;
        return { targetSpeed: g.speed * 1.3 };
      }
      if (d > 20) {
        sd.frozen = false;
        return { targetSpeed: g.speed };
      }
      sd.frozen = sd.phaseTimer % 60 >= 34;
      return { targetSpeed: sd.frozen ? 0 : 0.8 * S };
    }
  },
  // The pointer is resting some way off: mild interest. It turns to look, and drifts a
  // little closer now and then, unhurried; close enough, it stalks it as it does the caret.
  [STATE.CURIOUS]: {
    enter(g) {
      g.stateData = scratch({ spot: null, anchor: null, timer: 0, leaveAt: 1200 + Math.random() * 1200, keep: STALK_RADIUS + 12, waited: 0 });
    },
    update(g) {
      const sd = g.stateData, head = g.head, p = g.pointer, w = g.c.world;
      sd.timer++;
      if (!p || sd.timer > sd.leaveAt) {
        g.curiousCooldown = 600 + Math.random() * 900;
        return { targetSpeed: 0.05 * S, transition: STATE.IDLE };
      }
      const d = dist(head.x, head.y, p.x, p.y);
      if (d > CURIOUS_RADIUS * 1.2) return { targetSpeed: 0.05 * S, transition: STATE.IDLE };
      if (d < STALK_RADIUS) {
        g.lurkTarget = "pointer";
        return { targetSpeed: 0, transition: STATE.LURK };
      }
      const toP = Math.atan2(p.y - head.y, p.x - head.x);
      g.headLook.lookAt(angleDiff(g.angle, toP));
      if (!sd.spot || dist(sd.anchor.x, sd.anchor.y, p.x, p.y) > 15) {
        const a = Math.atan2(head.y - p.y, head.x - p.x) + (Math.random() - 0.5) * 0.6, r = sd.keep + Math.random() * 6;
        sd.spot = w.clampToBounds(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 8);
        sd.anchor = { ...p };
        g.planRoute(sd.spot.x, sd.spot.y);
      }
      if (g.arrived(sd)) {
        if (++sd.waited > 120 + Math.random() * 60) {
          sd.waited = 0;
          sd.keep -= 12;
          unspot(sd);
        }
        if (sd.timer % 200 === 100) g.flick();
        return { targetSpeed: 0 };
      }
      const wp = g.waypoint(sd.spot.x, sd.spot.y);
      g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
      if (sd.timer % 200 === 150) g.flick();
      return { targetSpeed: sd.timer % 100 < 50 ? g.speed * 0.6 : 0 };
    }
  },
  // You stopped typing: come and sniff along the words you just wrote.
  [STATE.INSPECT]: {
    enter(g) {
      g.stateData = scratch({ phase: "go", timer: 0, sniffs: 0 });
      const k = g.inkAt;
      if (k) g.planRoute(k.x, k.y);
    },
    update(g) {
      const sd = g.stateData, k = g.inkAt, head = g.head;
      sd.timer++;
      if (!k || g.c.input.typedWithin(g.c.now, 300)) return { targetSpeed: 0.05 * S, transition: STATE.IDLE };
      const tip = g.snout();
      const d = dist(tip.x, tip.y, k.x, k.y);
      if (sd.phase === "go") {
        const wp = g.waypoint(k.x, k.y);
        g.targetAngle = d < 12 ? Math.atan2(k.y - tip.y, k.x - tip.x) : Math.atan2(wp.y - head.y, wp.x - head.x);
        const burstPhase = g.burstTimer % 80;
        let targetSpeed = burstPhase < 15 ? 0.15 * S : burstPhase < 55 ? g.speed : 0.3 * S;
        if (d < 12) targetSpeed = Math.min(targetSpeed, 0.15 * S);
        if (d < 3) {
          sd.phase = "sniff";
          sd.timer = 0;
          g.currentSpeed = 0;
        }
        if (sd.timer > 1200) return { targetSpeed, transition: STATE.IDLE };
        return { targetSpeed };
      }
      g.targetAngle = Math.PI;
      if (sd.timer % 22 === 8) {
        g.flick();
        sd.sniffs++;
      }
      g.headLook.lookAt(Math.sin(sd.timer * 0.15) * 0.35);
      if (sd.sniffs >= 4 + Math.floor(Math.random() * 3) || sd.timer > 260) {
        g.inkAt = null;
        return { targetSpeed: 0, transition: STATE.IDLE };
      }
      return { targetSpeed: sd.timer % 22 < 10 ? 0 : 0.12 * S };
    }
  },
  // Caught it. Snap the jaws shut, shake it, chew, gulp it down (a lump passes down the
  // throat), then a lick and a contented blink.
  [STATE.FEAST]: {
    enter(g) {
      g.stateData = scratch({ t: 0 });
      g.currentSpeed = 0;
      g.body.wiggle = 0;
      g.body.mouth = 1;
      g.body.mouthTarget = 0;
      g.headLook.lookAt(Math.random() < 0.5 ? -0.4 : 0.4);
    },
    update(g) {
      const sd = g.stateData, b = g.body, t = ++sd.t, big = g.preyKind === "cricket";
      const SHAKE = 8, CHEW = SHAKE + 26, GULP = CHEW + (big ? 70 : 45), DONE = GULP + 36;
      if (t < SHAKE) return { targetSpeed: 0 };
      if (t < CHEW) {
        g.headLook.lookAt(Math.sin((t - SHAKE) * 1.1) * 0.6);
        return { targetSpeed: 0 };
      }
      if (t < GULP) {
        b.mouthTarget = Math.floor((t - CHEW) / 6) % 2 === 0 ? 0.55 : 0;
        g.headLook.lookAt(Math.sin((t - CHEW) * 0.35) * 0.15);
        if ((t - CHEW) % 16 === 8) {
          const s = g.snout();
          g.c.particles.burst(s.x, s.y, g.c.pal.ink, 1, 5);
        }
        return { targetSpeed: 0 };
      }
      if (t < DONE) {
        b.mouthTarget = 0;
        b.gulp = 2 + (t - GULP) / (DONE - GULP) * 11;
        return { targetSpeed: 0 };
      }
      b.gulp = -1;
      b.flickTongue("lick");
      g.blink();
      return { targetSpeed: 0, transition: g.needs.fullness > 0.6 ? STATE.BASKING : STATE.IDLE };
    }
  },
  // A new note: it goes exploring what's in it — up over the paragraphs, headings and
  // blocks, top to bottom or bottom to top from whichever end is nearer — stopping on each
  // to look about and taste the words, before settling in.
  [STATE.SCOUT]: {
    enter(g) {
      g.stateData = scratch({ stops: g.scoutStops, i: 0, pause: 0, leg: 0 });
      g.flick();
      g.c.log?.("explore", "Explored");
    },
    update(g) {
      const sd = g.stateData, head = g.head;
      if (sd.pause > 0) {
        if (sd.pause % 22 === 0) g.flick();
        if (sd.pause % 30 === 15) g.headLook.look();
        if (--sd.pause <= 0) {
          sd.pause = 0;
          sd.i++;
          sd.leg = 0;
        }
        return { targetSpeed: 0 };
      }
      if (sd.i >= sd.stops.length) return { targetSpeed: 0, transition: STATE.IDLE };
      const c = sd.stops[sd.i];
      if (dist(head.x, head.y, c.x, c.y) < 6 || ++sd.leg > 500) {
        sd.pause = 40 + Math.floor(Math.random() * 40);
        return { targetSpeed: 0 };
      }
      const wp = g.waypoint(c.x, c.y);
      g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
      return { targetSpeed: g.speed * 1.2 };
    }
  },
  // Following your search: while find-in-note has a match on screen, it goes to the one
  // you're on, sniffs it over, and waits by it; when you step to the next it's off after
  // it. (With every match marked, it works its way down the others meanwhile.) Search
  // closed, or left alone a good while, it wanders off.
  [STATE.SEARCH]: {
    enter(g) {
      g.stateData = scratch({ at: null, done: null, chosen: "", pause: 0, leg: 0, seen: 0, wait: 0, t: 0 });
      g.flick();
      g.c.log?.("search", "Sniffed out your search");
    },
    update(g) {
      const sd = g.stateData, head = g.head, ms = g.c.world.matches;
      sd.t++;
      if (!ms.length || sd.t > 7200 || sd.seen > 24) {
        g.searchCooldown = 600;
        return { targetSpeed: 0, transition: STATE.IDLE };
      }
      const same = (a, b) => !!a && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
      const current2 = ms.find((m2) => m2.current);
      if (current2 && sd.at && sd.chosen === "current" && !same(sd.at, current2)) {
        sd.at = null;
        sd.pause = 0;
      }
      if (!sd.at) {
        const d = sd.done;
        const after = (m2) => !d || m2.y > d.y + 1 || Math.abs(m2.y - d.y) <= 1 && m2.x > d.x + 1;
        const others = ms.filter((m2) => !same(d, m2));
        const next = current2 && !same(d, current2) ? current2 : others.find(after) ?? others[0];
        if (!next) {
          if (d) g.headLook.lookAt(angleDiff(g.angle, Math.atan2(d.y + d.h / 2 - head.y, d.x + d.w / 2 - head.x)));
          if (++sd.wait % 70 === 0) g.flick();
          if (sd.wait > 900) {
            g.searchCooldown = 900;
            return { targetSpeed: 0, transition: STATE.IDLE };
          }
          return { targetSpeed: 0 };
        }
        sd.at = next;
        sd.chosen = next === current2 ? "current" : "next";
        sd.leg = 0;
        sd.wait = 0;
      }
      const m = sd.at;
      const tx = m.x + m.w / 2, ty = m.y + m.h + 3;
      if (sd.pause > 0) {
        if (sd.pause % 22 === 0) g.flick();
        g.headLook.lookAt(angleDiff(g.angle, Math.atan2(m.y + m.h / 2 - head.y, tx - head.x)));
        if (--sd.pause <= 0) {
          sd.done = m;
          sd.at = null;
          sd.seen++;
        }
        return { targetSpeed: 0 };
      }
      if (dist(head.x, head.y, tx, ty) < 5 || ++sd.leg > 1500) {
        sd.pause = 50 + Math.floor(Math.random() * 40);
        return { targetSpeed: 0 };
      }
      const wp = g.waypoint(tx, ty), far = dist(head.x, head.y, tx, ty);
      g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
      return { targetSpeed: g.speed * (far > 30 ? 1.8 : 1) };
    }
  },
  // The view changed under it while it was by a side panel: up onto the panel, quick,
  // where it is safe, and wait there watching until things settle.
  [STATE.RETREAT]: {
    enter(g) {
      g.stateData = scratch({ spot: g.retreatTo, out: g.retreatOut, phase: "run", wait: 150 + Math.random() * 200 });
      g.planRoute(g.retreatTo.x, g.retreatTo.y);
      g.flick();
      g.c.log?.("retreat", "Hid on the side panel");
    },
    update(g) {
      const sd = g.stateData, head = g.head;
      if (sd.phase === "run") {
        if (g.arrived(sd) || g.stateTimer > 400) {
          sd.phase = "wait";
          sd.since = g.stateTimer;
          g.targetAngle = Math.atan2(sd.out.y - head.y, sd.out.x - head.x);
          return { targetSpeed: 0 };
        }
        const wp = g.waypoint(sd.spot.x, sd.spot.y);
        g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
        return { targetSpeed: g.c.opts.reducedMotion ? g.speed : g.speed * 2.2 };
      }
      const t = g.stateTimer - sd.since;
      if (t % 70 === 30) g.headLook.look();
      if (t % 90 === 60) g.flick();
      if (t > sd.wait) return { targetSpeed: 0, transition: STATE.IDLE };
      return { targetSpeed: Math.abs(angleDiff(g.angle, g.targetAngle)) > 0.4 ? 0.3 * S : 0 };
    }
  },
  // The graph view: its nodes are balls, and it plays like a dog with one. It trots up,
  // drops into a play bow — hips wiggling, tail going — and pounces: the ball goes flying
  // and it's straight off after it. Sometimes it noses the ball along in front of it for a
  // few steps before flicking it away. A ball that ends up behind it gets a wide loop
  // round, not a spin on the spot. Played out, a few proud push-ups, and off it goes.
  [STATE.PLAY]: {
    enter(g) {
      const balls = g.c.graph?.balls() ?? [];
      let best = null;
      for (const b of balls) if (!best || g.distTo(b.x, b.y) < g.distTo(best.x, best.y)) best = b;
      g.stateData = scratch({ id: best?.id, phase: "approach", t: 0, rounds: 4 + Math.floor(Math.random() * 4) });
    },
    update(g) {
      const sd = g.stateData, pg = g.c.graph, head = g.head, b = g.body;
      if (sd.phase === "proud") {
        if (++sd.t === 1) g.c.log?.("play", "Played with the graph");
        b.pushup = 2.4 * Math.max(0, Math.sin(sd.t / 30 * Math.PI)) * (sd.t < 90 ? 1 : 0);
        if (sd.t > 110) {
          b.pushup = 0;
          g.playCooldown = 2400 + Math.random() * 2400;
          return { targetSpeed: 0, transition: STATE.IDLE };
        }
        return { targetSpeed: 0 };
      }
      const ball = pg?.balls().find((x) => x.id === sd.id);
      if (!pg || !ball) return { targetSpeed: 0, transition: STATE.IDLE };
      const s = g.snout(), gap = dist(s.x, s.y, ball.x, ball.y) - ball.r;
      const toBall = Math.atan2(ball.y - head.y, ball.x - head.x), off = Math.abs(angleDiff(g.angle, toBall));
      sd.t++;
      const runAt = (speed) => {
        if (off > 1.6 && gap < 40) {
          const side = Math.sign(angleDiff(g.angle, toBall)) || 1;
          g.targetAngle = g.angle + side * 0.5;
        } else g.targetAngle = toBall;
        return { targetSpeed: speed };
      };
      const kick = (k, a, next) => {
        sd.from = { x: ball.x, y: ball.y };
        sd.to = g.c.world.clampToBounds(ball.x + Math.cos(a) * k, ball.y + Math.sin(a) * k, 10);
        sd.phase = "kick";
        sd.t = 0;
        sd.next = next;
        g.flick();
      };
      switch (sd.phase) {
        case "approach":
          if (sd.rounds <= 0) {
            sd.phase = "proud";
            sd.t = 0;
            return { targetSpeed: 0 };
          }
          if (gap < 18 && off < 0.5) {
            sd.phase = "bow";
            sd.t = 0;
            sd.bowFor = 18 + Math.random() * 22;
            return { targetSpeed: 0 };
          }
          if (sd.t > 600) sd.rounds = 0;
          return runAt(g.speed * (gap > 40 ? 1.5 : 0.9));
        case "bow":
          g.targetAngle = toBall;
          b.wiggle = 1;
          if (sd.t > sd.bowFor) {
            b.wiggle = 0;
            sd.phase = "pounce";
            sd.t = 0;
            g.currentSpeed = g.c.opts.reducedMotion ? g.speed : g.speed * 3;
          }
          return { targetSpeed: 0 };
        case "pounce":
          if (gap < 2) {
            sd.rounds--;
            if (Math.random() < 0.25) {
              sd.phase = "dribble";
              sd.t = 0;
              sd.dribbleFor = 60 + Math.random() * 60;
              sd.wander = (Math.random() - 0.5) * 0.02;
              return { targetSpeed: g.speed };
            }
            kick(30 + Math.random() * 25, b.headAngle + (Math.random() - 0.5) * 0.7, "chase");
            return { targetSpeed: g.speed * 0.8 };
          }
          if (sd.t > 60) {
            sd.phase = "approach";
            sd.t = 0;
          }
          return runAt(g.c.opts.reducedMotion ? g.speed : g.speed * 3);
        case "kick": {
          const u = 1 - (1 - Math.min(1, sd.t / 14)) ** 2;
          pg.push(sd.id, lerp(sd.from.x, sd.to.x, u), lerp(sd.from.y, sd.to.y, u));
          if (sd.t >= 14) {
            pg.letGo(sd.id);
            sd.phase = sd.next;
            sd.t = 0;
          }
          g.headLook.lookAt(angleDiff(g.angle, toBall));
          return { targetSpeed: g.speed * (0.8 + Math.min(1, sd.t / 14)) };
        }
        case "chase":
          if (gap < 12) {
            if (sd.rounds <= 0) {
              sd.phase = "proud";
              sd.t = 0;
              return { targetSpeed: 0 };
            }
            if (off < 0.5 && Math.random() < 0.25) {
              sd.rounds--;
              sd.phase = "dribble";
              sd.t = 0;
              sd.dribbleFor = 50 + Math.random() * 50;
              sd.wander = (Math.random() - 0.5) * 0.02;
              return { targetSpeed: g.speed };
            }
            sd.phase = "approach";
            sd.t = 0;
          }
          if (sd.t > 400) {
            sd.phase = "approach";
            sd.t = 0;
          }
          return runAt(g.speed * 1.8);
        case "dribble": {
          g.targetAngle = g.angle + sd.wander + Math.sin(sd.t * 0.08) * 0.02;
          const f = b.headAngle;
          pg.push(sd.id, s.x + Math.cos(f) * (ball.r + 1), s.y + Math.sin(f) * (ball.r + 1));
          if (sd.t > sd.dribbleFor || !g.c.world.inBounds(head.x + Math.cos(g.angle) * 20, head.y + Math.sin(g.angle) * 20, 10)) {
            pg.letGo(sd.id);
            kick(20 + Math.random() * 15, f + (Math.random() - 0.5) * 1.2, "chase");
          }
          return { targetSpeed: g.speed * 0.9 };
        }
      }
      return { targetSpeed: 0 };
    }
  },
  // A nap on a code block or callout. It walks in along the top of the block's front
  // edge from just past its end; then, as it settles, the view turns over to nearly
  // side-on — the same body, in 3-D — and it lies down along the top, an arm and a leg
  // slipping over the edge, the tail drooping over the end, eyes closing; Z's. A pointer
  // moving close by wakes it, and it steps out of the pose and walks off.
  // Pressing a button on screen: the pet panel's "Have something to eat" when it's hungry,
  // or, being mischievous, a sidebar toggle. It walks up beside it, rears up and raises a
  // hand high over it (the button lights up as if hovered), holds it there a dramatic
  // moment, trembling, and brings it down: the button goes down, and comes up as it lets
  // go. After a prank it scampers off, pleased with itself; after asking for food, it
  // waits for what turns up.
  [STATE.PRANK]: {
    enter(g) {
      const t = g.prankTarget, b = g.body, head = g.head, W = g.c.world.bounds;
      let hx = t.x - (W.x + W.w / 2), hy = t.y - (W.y + W.h / 2);
      const hl = Math.hypot(hx, hy) || 1;
      hx /= hl;
      hy /= hl;
      const neck = dist(head.x, head.y, b.pts[TORSO_FIRST].x, b.pts[TORSO_FIRST].y), mid = dist(head.x, head.y, b.pts[12].x, b.pts[12].y);
      const stand = (on, side2) => {
        const lx = hy * side2, ly = -hx * side2;
        const sx = on.x - hx * PRANK_AHEAD - lx * PRANK_OUT, sy = on.y - hy * PRANK_AHEAD - ly * PRANK_OUT;
        const end2 = { x: sx + hx * neck, y: sy + hy * neck };
        const room = Math.min(end2.x - W.x, W.x + W.w - end2.x, end2.y - W.y, W.y + W.h - end2.y, sx - W.x, W.x + W.w - sx, sy - W.y, W.y + W.h - sy);
        return { end: end2, score: room + (ly < 0 && room > 6 ? 1e3 : 0) };
      };
      const first = b.unproject(t.x, t.y, t);
      const side = stand(first, 1).score >= stand(first, -1).score ? 1 : -1;
      const rough = stand(first, side).end;
      const best = stand(b.unproject(t.x, t.y, { x: rough.x - hx * mid, y: rough.y - hy * mid }), side);
      const end = best.end, spot = { x: end.x - hx * 26, y: end.y - hy * 26 };
      g.stateData = scratch({ phase: "go", prank: t, btn: { x: t.x, y: t.y }, h: { x: hx, y: hy }, spot, end, t: 0 });
      g.planRoute(spot.x, spot.y);
    },
    update(g) {
      const sd = g.stateData, b = g.body, head = g.head, t = sd.prank;
      sd.t++;
      const ease = (a, d) => smoothstep(clamp((sd.t - a) / d, 0, 1));
      const facing = Math.atan2(sd.h.y, sd.h.x);
      if ((sd.phase === "go" || sd.phase === "line") && !t.ok()) return { targetSpeed: 0, transition: STATE.IDLE };
      switch (sd.phase) {
        case "go": {
          if (g.arrived(sd)) {
            sd.phase = "line";
            sd.t = 0;
          } else if (sd.t > 2400) return { targetSpeed: 0, transition: STATE.IDLE };
          const wp = g.waypoint(sd.spot.x, sd.spot.y);
          g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
          return { targetSpeed: g.speed * 0.8 };
        }
        case "line": {
          const left = -((head.x - sd.end.x) * sd.h.x + (head.y - sd.end.y) * sd.h.y);
          if (left < 0.3 || sd.t > 400) {
            sd.phase = "raise";
            sd.t = 0;
            g.currentSpeed = 0;
            return { targetSpeed: 0 };
          }
          g.targetAngle = Math.atan2(sd.end.y - head.y, sd.end.x - head.x);
          return { targetSpeed: g.speed * 0.4 * clamp(left / 8, 0.12, 1) };
        }
        case "raise": {
          g.targetAngle = facing;
          g.headLook.lookAt(angleDiff(g.angle, Math.atan2(sd.btn.y - head.y, sd.btn.x - head.x)));
          b.pushup = 1.4 * ease(0, 20) * (1 - ease(104, 16));
          let z = PRANK_RAISE * ease(0, 24);
          if (sd.t >= 24 && sd.t < 70) z = PRANK_RAISE + Math.sin((sd.t - 24) * 0.45) * 0.6;
          if (sd.t >= 70) z = PRANK_RAISE * (1 - ease(70, 6));
          b.reach = { x: sd.btn.x, y: sd.btn.y, z, k: ease(0, 20) * (1 - ease(100, 18)) };
          if (sd.t === 12 && t.ok()) {
            t.hover(true);
            g.pressing = t;
          }
          if (sd.t === 76) {
            t.down(true);
            if (t.kind === "food") g.snackCooldown = SNACK_EVERY[0] + Math.random() * (SNACK_EVERY[1] - SNACK_EVERY[0]);
            else g.mischiefCooldown = g.mischiefGap();
            g.c.particles.burst(sd.btn.x, sd.btn.y, g.c.pal.ink, 5, 16);
          }
          if (sd.t === 86) {
            t.down(false);
            const did = t.ok() ? t.press() : void 0;
            if (did) g.c.log?.(t.kind === "food" ? "snack" : "prank", did);
          }
          if (sd.t === 108) {
            t.hover(false);
            g.pressing = null;
          }
          if (sd.t >= 120) {
            b.reach = null;
            b.pushup = 0;
            if (t.kind === "food") return { targetSpeed: 0, transition: STATE.IDLE };
            g.scamperFrom(sd.btn);
            return { targetSpeed: g.speed };
          }
          return { targetSpeed: 0 };
        }
      }
      return { targetSpeed: 0 };
    }
  },
  [STATE.NAP]: {
    enter(g) {
      const r = g.napRock, h = g.head;
      const face = h.x < r.x + r.w / 2 ? 1 : -1, x = face > 0 ? r.x + 20 : r.x + r.w - 20, y = r.y - 1;
      const corner = face > 0 ? r.x : r.x + r.w, far = face > 0 ? r.x + r.w - 14 : r.x + 14;
      g.stateData = scratch({ phase: "go", face, spot: { x: corner - face * 12, y }, end: { x, y }, far, corner, ledge: r.y, tilt: 0, stand: 1, droop: 0, front: 0, hind: 0, lids: 0, sleepFor: 600 + Math.random() * 900, t: 0 });
      g.planRoute(corner - face * 12, y);
    },
    update(g) {
      const sd = g.stateData, head = g.head, b = g.body;
      sd.t++;
      const ease = (a, d) => smoothstep(clamp((sd.t - a) / d, 0, 1));
      switch (sd.phase) {
        case "go": {
          if (g.arrived(sd) || sd.t > 600) {
            sd.phase = "line";
            sd.t = 0;
          }
          const wp = g.waypoint(sd.spot.x, sd.spot.y);
          g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
          return { targetSpeed: g.speed * 0.8 };
        }
        case "line": {
          const along = sd.face > 0 ? 0 : Math.PI;
          const lined = Math.abs(angleDiff(b.heading, along)) < 0.15 && (b.pts[HIP].x - b.pts[2].x) * sd.face < 0;
          if ((head.x - sd.end.x) * sd.face > -1 && !lined && (sd.end.x - sd.far) * sd.face < 0) sd.end.x += sd.face * 4;
          if ((head.x - sd.end.x) * sd.face > -1 && lined || sd.t > 360) {
            sd.phase = "settle";
            sd.t = 0;
            b.curlStyle = "drape";
            b.curlDir = Math.cos(b.heading) > 0 ? -1 : 1;
            return { targetSpeed: 0 };
          }
          g.targetAngle = Math.atan2(sd.end.y - head.y, sd.end.x - head.x);
          return { targetSpeed: g.speed * 0.5 };
        }
        case "settle":
          sd.tilt = ease(0, 30);
          sd.stand = 1 - ease(36, 24);
          sd.front = ease(62, 14);
          sd.hind = ease(78, 14);
          sd.droop = ease(92, 30);
          sd.lids = ease(122, 10) * 0.5 + ease(146, 20) * 0.5;
          if (sd.t === 40) g.flick();
          if (sd.t >= 170) {
            sd.phase = "asleep";
            sd.t = 0;
            g.c.log?.("nap", `Napped on a ${g.napRock?.kind ?? "code block"}`);
          }
          break;
        case "wake": {
          sd.lids = 1 - ease(0, 5);
          if (sd.t === 12) g.flick();
          sd.front = 1 - ease(26, 8);
          sd.hind = 1 - ease(32, 8);
          sd.stand = ease(28, 16);
          sd.droop = 1 - ease(34, 16);
          sd.tilt = 1 - ease(46, 26);
          b.dangle = { front: sd.front, hind: sd.hind };
          if (sd.t >= 72) {
            const w = g.c.world.clampToBounds(head.x + sd.face * 60, head.y, 10);
            g.summon(w);
            return { targetSpeed: g.speed * 0.6 };
          }
          if (sd.t >= 24) {
            g.targetAngle = sd.face > 0 ? 0 : Math.PI;
            if (sd.t === 24) g.currentSpeed = Math.max(g.currentSpeed, g.speed * 0.3);
            return { targetSpeed: g.speed * 0.6 };
          }
          return { targetSpeed: 0 };
        }
      }
      b.dangle = { front: sd.front, hind: sd.hind };
      if (!g.c.world.rockAt(b.pts[12].x, sd.ledge + 2)) return { targetSpeed: 0, transition: STATE.IDLE };
      if (g.userIdle) sd.sleepFor = Math.max(sd.sleepFor, sd.t + 60);
      const p = g.pointer, drowsy = sd.phase === "settle" || sd.t < MIN_SLEEP;
      if (p && g.cursorSpeed > (drowsy ? 2 : 0.3) && g.bodyDistance(p.x, p.y) < 18 || sd.phase === "asleep" && sd.t > sd.sleepFor) {
        if (sd.phase === "asleep") g.needs.sleepiness = Math.max(0, g.needs.sleepiness - 0.5);
        sd.phase = "wake";
        sd.t = 0;
      }
      return { targetSpeed: 0 };
    }
  },
  // Picked up by the user. The body dangles and squirms; the mind just waits to be let go.
  [STATE.HELD]: {
    enter(g) {
      g.stateData = scratch({});
      g.currentSpeed = 0;
    },
    update(g) {
      if (g.stateTimer % 40 === 15) g.flick();
      return { targetSpeed: 0 };
    }
  },
  // Under a side panel: approach its edge, slip under, wait, turn round, peek out and
  // look about, then come out — or think better of it and go back under.
  [STATE.HIDE]: {
    enter(g) {
      g.stateData = scratch({ phase: g.hideFast ? "slip" : "approach", timer: 0, wait: 0, looks: 0 });
      if (g.cover && !g.hideFast) g.planRoute(g.cover.x - g.cover.nx * 8, g.cover.y - g.cover.ny * 8);
    },
    update(g) {
      const sd = g.stateData, e = g.cover, head = g.head;
      if (!e) return { targetSpeed: 0.05 * S, transition: STATE.IDLE };
      sd.timer++;
      const depth = (head.x - e.x) * e.nx + (head.y - e.y) * e.ny;
      const out = Math.atan2(-e.ny, -e.nx);
      if (sd.phase !== "approach" && !g.c.world.coverAt(e.x + e.nx * 3, e.y + e.ny * 3)) {
        g.cover = null;
        g.scare(e.x + e.nx * 20, e.y);
        return { targetSpeed: 0 };
      }
      switch (sd.phase) {
        case "approach": {
          const ox = e.x - e.nx * 8, oy = e.y - e.ny * 8;
          const wp = g.waypoint(ox, oy);
          g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
          const burstPhase = g.burstTimer % 80;
          const targetSpeed = burstPhase < 15 ? 0.15 * S : burstPhase < 55 ? g.speed : 0.3 * S;
          if (dist(head.x, head.y, ox, oy) < 6) {
            sd.phase = "slip";
            g.flick();
          }
          if (sd.timer > 900) {
            g.cover = null;
            return { targetSpeed, transition: STATE.EXPLORE };
          }
          return { targetSpeed };
        }
        case "slip": {
          g.body.under = true;
          g.targetAngle = Math.atan2(e.y + e.ny * e.depth - head.y, e.x + e.nx * e.depth - head.x);
          const targetSpeed = g.hideFast ? g.speed * g.traits.resolve("fleeMultiplier") : g.speed * 0.8;
          if (depth > e.depth - 4) {
            sd.phase = "under";
            sd.timer = 0;
            sd.wait = (120 + Math.random() * 240) * (g.hideFast ? 1.5 : 1) * (1 - g.needs.hungerFactor * 0.5);
            g.hideFast = false;
          }
          return { targetSpeed };
        }
        case "under":
          if (sd.timer > sd.wait) {
            sd.phase = "turn";
            sd.timer = 0;
          }
          return { targetSpeed: 0 };
        case "turn":
          g.targetAngle = out;
          if (Math.abs(angleDiff(g.angle, out)) < 0.25) {
            sd.phase = "peek";
            sd.timer = 0;
          }
          return { targetSpeed: 0.3 * S };
        case "peek":
          g.targetAngle = out;
          if (depth < -3) {
            sd.phase = "look";
            sd.timer = 0;
            sd.looks = 2 + Math.floor(Math.random() * 3);
          }
          return { targetSpeed: depth > 8 ? g.speed * 0.7 : 0.3 * S };
        default: {
          if (sd.timer % 35 === 12) {
            g.headLook.look();
            sd.looks--;
          }
          if (sd.timer % 45 === 25) g.flick();
          if (sd.timer % 50 === 40) g.blink();
          if (sd.looks <= 0) {
            if (Math.random() < 0.2 && !g.needs.canSleep()) {
              sd.phase = "slip";
              sd.timer = 0;
              return { targetSpeed: 0 };
            }
            g.cover = null;
            g.hideCooldown = 2400 + Math.random() * 3e3;
            return { targetSpeed: 0, transition: STATE.EXPLORE };
          }
          return { targetSpeed: 0 };
        }
      }
    }
  }
};
function stealing(g) {
  const sd = g.stateData, head = g.head, b = g.body;
  if (sd.phase === "grab") {
    b.mouthTarget = 1;
    if (sd.stuck) {
      const t2 = sd.timer, burst = Math.floor(t2 / 28) % 2 === 0;
      g.headLook.lookAt(angleDiff(g.angle, sd.toLetter) + Math.sin(t2 * 0.85) * (burst ? 0.5 : 0.12));
      g.c.reactions.tug(burst ? 0.55 + 0.45 * Math.abs(Math.sin(t2 * 0.42)) : 0.3);
    }
    if (sd.timer > sd.len) {
      if (sd.stuck) {
        g.c.particles.burst(sd.slot.x, sd.slot.y, g.c.pal.ink, 3, 10);
        g.flick();
      }
      g.c.reactions.free();
      b.mouthTarget = 0.35;
      sd.spot = g.eatingSpot();
      g.planRoute(sd.spot.x, sd.spot.y);
      sd.phase = "carry";
      sd.timer = 0;
    }
    return { targetSpeed: 0 };
  }
  if (sd.phase === "carry") {
    const wp = g.waypoint(sd.spot.x, sd.spot.y);
    g.targetAngle = Math.atan2(wp.y - head.y, wp.x - head.x);
    const burstPhase = g.burstTimer % 70;
    const targetSpeed = burstPhase < 10 ? 0.2 * S : burstPhase < 50 ? g.speed : 0.35 * S;
    if (dist(head.x, head.y, sd.spot.x, sd.spot.y) < 6 || sd.timer > 600) {
      sd.phase = "eat";
      sd.timer = 0;
    }
    return { targetSpeed };
  }
  const t = sd.timer, EAT = 120;
  b.mouthTarget = Math.floor(t / 7) % 2 === 0 ? 0.6 : 0.1;
  g.headLook.lookAt(Math.sin(t * 0.5) * 0.2);
  g.c.reactions.chew(1 - t / EAT);
  if (t % 22 === 11) {
    const s = g.snout();
    g.c.particles.burst(s.x, s.y, g.c.pal.ink, 2, 8);
  }
  if (t > EAT) {
    g.c.reactions.finish(true);
    g.carrying = false;
    b.mouthTarget = 0;
    g.needs.feed(4);
    g.flick();
    return { targetSpeed: 0, transition: STATE.IDLE };
  }
  return { targetSpeed: 0 };
}
var NIBBLE_FIRST = [60, 120];
var NIBBLE_EVERY = [150, 330];
var Personality = class {
  constructor(c, entering) {
    this.c = c;
    this.traits = new TraitEngine(c.opts.traits ?? rollTraits(), TRAIT_BUDGET, c.opts.temperament);
    this.needs = new Needs(this.traits);
    this.angle = this.targetAngle = c.body.heading;
    this.speed = this.traits.resolve("baseSpeed") * S;
    this.entering = entering;
    this.nextNibble = c.now + rand(...NIBBLE_FIRST) * 1e3;
    this.mischiefCooldown = this.mischiefGap() * 0.4;
    this.chooseHome();
    if (entering) {
      this.enterState(STATE.EXPLORE);
      const b = c.world.bounds;
      this.destX = b.x + rand(40, 70);
      this.destY = c.body.head.y;
      for (let r = c.world.coverAt(this.destX, this.destY); r; r = c.world.coverAt(this.destX, this.destY)) this.destX = r.x + r.w + rand(12, 30);
    } else this.enterState(STATE.IDLE);
  }
  traits;
  needs;
  angle;
  targetAngle;
  speed;
  currentSpeed = 0;
  burstTimer = 0;
  headLook = new HeadLookBehavior();
  state = STATE.IDLE;
  stateTimer = 0;
  // Per-state scratch: each handler uses its own few fields of it.
  stateData = scratch({});
  destX = 0;
  destY = 0;
  homeX = 0;
  homeY = 0;
  targetBug = null;
  sleepPeeking = false;
  cursorSpeed = 0;
  lastCursor = null;
  threatX = 0;
  threatY = 0;
  mildScare = false;
  petted = false;
  forcedNap = false;
  entering;
  typing = false;
  userIdle = false;
  petTimer = 0;
  /** The panel it is heading under or hiding beneath. */
  cover = null;
  hideFast = false;
  /** A push-up display under way or to come: when it starts (state ticks), how many bobs. */
  display = null;
  /** The places in a newly opened note to go and look at (art px), in order. */
  scoutStops = [];
  /** Where on a side panel to run to, and where it ran from. */
  retreatTo = null;
  retreatOut = null;
  /** Ticks until it will start another game with the graph. */
  playCooldown = 0;
  /** A "!" over its head for this many ticks more: it just got a fright. */
  alarm = 0;
  /** Not up to anything for this many ticks yet (a little under the usual gap, to begin with). */
  mischiefCooldown;
  /** Ticks until the next prank, at random within the range the settings ask for. */
  mischiefGap() {
    const [lo, hi] = this.c.opts.mischiefMinutes ?? MISCHIEF_MINUTES;
    return (lo + Math.random() * (hi - lo)) * 3600;
  }
  /** The button it's off to press. */
  prankTarget = null;
  /** The button its hand is over, showing hovered (or pressed), until it's done with it. */
  pressing = null;
  /** Ticks before it asks for food again. */
  snackCooldown = SNACK_EVERY[0] * 0.5;
  /** Hungry, nothing to hunt, and a button for food on screen (into prankTarget)? */
  wantsSnack() {
    if (this.snackCooldown > 0 || this.needs.hungerFactor < 0.45 || this.c.swarm.bugs.length || this.typing) return false;
    const food = this.c.pranks?.targets().find((t) => t.kind === "food");
    if (!food || Math.random() > 0.6) return false;
    this.prankTarget = food;
    return true;
  }
  /** Feeling mischievous, with a prank to play (into prankTarget)? Never while you're typing. */
  wantsMischief() {
    const p = this.c.pranks;
    if (!this.c.opts.mischief || !p || this.c.input.typedWithin(this.c.now, 15e3)) return false;
    const ts = p.targets().filter((t) => t.kind === "mischief"), due = ts.find((t) => t.due);
    if (due) {
      this.prankTarget = due;
      return true;
    }
    if (this.mischiefCooldown > 0 || !ts.length || Math.random() > 0.5) return false;
    this.prankTarget = ts[Math.floor(Math.random() * ts.length)];
    return true;
  }
  /** Off it goes after a prank, at a scamper rather than in a fright. */
  scamperFrom(p) {
    this.threatX = p.x;
    this.threatY = p.y;
    this.mildScare = true;
    this.enterState(STATE.FLEE);
  }
  /** A new nature: rolled traits, or a different temperament, from the settings. */
  setNature(traits, temperament = "own") {
    this.traits = new TraitEngine(traits, TRAIT_BUDGET, temperament);
    this.needs.engine = this.traits;
  }
  /** Napping on a block: the view turned over about its edge, and how far (see GeckoRenderer.tilt). */
  get napTilt() {
    const sd = this.stateData;
    return this.state === STATE.NAP && sd.tilt > 0 ? { pivot: sd.ledge, amount: sd.tilt, end: sd.corner, face: sd.face, stand: sd.stand, droop: sd.droop } : null;
  }
  /** Fast asleep, curled up with its eyes shut: the Z's come out. */
  get dozing() {
    return this.body.curl > 0.6 && this.body.lid > 0.9 && this.state === STATE.SLEEP && !this.sleepPeeking || this.state === STATE.NAP && this.stateData.phase === "asleep" && this.stateData.t > 45;
  }
  /** The block it means to nap on. */
  napRock = null;
  /** Ticks until it will nap on a block again. */
  napCooldown = 0;
  /** Sleepy, or just in the mood, with a code block or callout close by: nap on it? */
  wantsNap() {
    if (this.napCooldown > 0 || this.needs.sleepiness < 0.25 && Math.random() > 0.12) return false;
    return this.findNapRock(260);
  }
  /** The nearest code block or callout on screen it could nap on, within `range` (into napRock). */
  findNapRock(range) {
    const w = this.c.world, h = this.head;
    let best = null;
    for (const r of w.rocks) {
      if (r.w < 36 || r.h < 10 || !w.inBounds(r.x + r.w / 2, r.y + r.h / 2, 8)) continue;
      const d = Math.hypot(clamp(h.x, r.x, r.x + r.w) - h.x, clamp(h.y, r.y, r.y + r.h) - h.y);
      if (d < range && (!best || d < Math.hypot(clamp(h.x, best.x, best.x + best.w) - h.x, clamp(h.y, best.y, best.y + best.h) - h.y))) best = r;
    }
    this.napRock = best;
    return !!best;
  }
  /** Plan a push-up display `inTicks` from now in this state: two to four bobs. */
  schedulePushups(inTicks) {
    this.display = { at: this.stateTimer + inTicks, bobs: 2 + Math.floor(Math.random() * 3) };
  }
  /** A spot on a picture on screen within `range` (art px) to bask on, if there is one. */
  warmSpot(range) {
    const h = this.head;
    let best = null, bd = range;
    for (const r of this.c.world.warm) {
      const x = r.x + r.w * (0.3 + Math.random() * 0.4), y = r.y + r.h * (0.35 + Math.random() * 0.3), d = dist(h.x, h.y, x, y);
      if (d < bd) {
        bd = d;
        best = { x, y };
      }
    }
    return best;
  }
  /** Not off after your search again for a while. */
  searchCooldown = 0;
  /** A big chunk of text deleted at (x, y): it jumps at the crash and looks over; right beside it, it bolts. */
  crash(x, y) {
    const st = this.state;
    if (st === STATE.HELD || st === STATE.STARTLE || st === STATE.FLEE) return;
    if (this.bodyDistance(x, y) < 25) {
      this.scareFrom({ x, y });
      return;
    }
    if (dist(this.head.x, this.head.y, x, y) > 260) return;
    this.threatX = x;
    this.threatY = y;
    this.mildScare = this.c.opts.reducedMotion;
    this.forcedNap = false;
    this.petted = false;
    this.enterState(STATE.STARTLE);
    this.stateData.stay = true;
  }
  /** You ticked off the last open task in a note: a few proud push-ups. */
  cheer() {
    const st = this.state;
    if (st !== STATE.IDLE && st !== STATE.BASKING && st !== STATE.EXPLORE && st !== STATE.LURK && st !== STATE.CURIOUS && st !== STATE.WATCH && st !== STATE.INSPECT) return;
    this.enterState(STATE.IDLE);
    this.stateData.duration = 400;
    this.display = { at: this.stateTimer + 8, bobs: 4 };
    this.c.log?.("cheer", "Cheered you finishing your tasks");
  }
  /** In a graph view with a node close by, and not played lately: fancy a game? */
  wantsToPlay() {
    if (this.playCooldown > 0 || !this.c.graph || Math.random() > 0.7) return false;
    return this.c.graph.balls().some((b) => this.distTo(b.x, b.y) < 220);
  }
  /**
   * Run the push-up display, if one is due: the front legs straighten to lift the chest and
   * head, hold a beat, and drop, a few times in quick succession, head facing ahead.
   * True while it is displaying (and the state should hold still and not time out).
   */
  pushups() {
    const d = this.display, b = this.body;
    if (!d || this.stateTimer < d.at) {
      b.pushup = 0;
      return false;
    }
    const BOB = 32, t = this.stateTimer - d.at;
    if (t === 0) this.c.log?.("pushups", "Did push-ups");
    if (t >= BOB * d.bobs) {
      this.display = null;
      b.pushup = 0;
      this.stateData.duration = Math.max(this.stateData.duration ?? 0, this.stateTimer + 20);
      return false;
    }
    const u = t % BOB / BOB, first = t < BOB ? 1.15 : 1;
    const lift = u < 0.35 ? smoothstep(u / 0.35) : u < 0.55 ? 1 : 1 - smoothstep((u - 0.55) / 0.45);
    b.pushup = 3.4 * first * lift;
    this.headLook.lookAt(0);
    return true;
  }
  /** Has a stolen letter in its mouth. */
  carrying = false;
  /** What it last caught. */
  preyKind = "fly";
  /** Something to chase that isn't a bug: a notice, a dragged item (art px). */
  lure = null;
  lureTicks = 0;
  /** For a notice: is it still on screen? */
  lureThere = null;
  /** What it is watching (a modal's centre). */
  watching = null;
  /** The end of what you just wrote, to come and sniff. */
  inkAt = null;
  /** Ticks before it will come and lurk by your typing again. */
  lurkCooldown = 0;
  /** What it is (about to be) stalking from a distance. */
  lurkTarget = "caret";
  /** Ticks before the pointer can catch its eye again. */
  curiousCooldown = 0;
  /** How often a letter is stuck fast and takes a struggle to pull free. */
  stuckChance = 0.45;
  route = null;
  routeAt = 0;
  routeTo = null;
  /** Ticks until it will hide again of its own accord. */
  hideCooldown = 0;
  mouthTicks = 0;
  letter = null;
  letterAt = null;
  letterSince = 0;
  nextNibble;
  trackIn = 0;
  get body() {
    return this.c.body;
  }
  /** The pointer, unless the gecko is under a panel and the pointer is on top of it. */
  get pointer() {
    const p = this.c.pointer;
    return p && !(this.body.under && this.c.world.coverAt(p.x, p.y)) ? p : null;
  }
  /** Wary geckos like to get under things. */
  wantsCover() {
    if (!HIDING || this.hideCooldown > 0) return false;
    if (Math.random() > 0.02 + 0.06 * (this.traits.traits.awareness ?? 0.5)) return false;
    this.hideFast = false;
    return this.findCover(150);
  }
  findCover(range, threat) {
    this.cover = this.c.world.coverEntry(this.head.x, this.head.y, range, threat);
    return !!this.cover;
  }
  get head() {
    return this.c.body.head;
  }
  distTo(x, y) {
    return dist(this.head.x, this.head.y, x, y);
  }
  flick() {
    this.body.flickTongue("flick");
  }
  blink() {
    this.body.blink();
  }
  enterState(state) {
    if (this.carrying && state !== STATE.NIBBLE) {
      this.c.reactions.finish(false);
      this.carrying = false;
    }
    this.display = null;
    if (this.state === STATE.PLAY && this.stateData.id) this.c.graph?.letGo(this.stateData.id);
    if (this.state === STATE.NAP) {
      this.napCooldown = 3600 + Math.random() * 3600;
      this.body.dangle = { front: 0, hind: 0 };
    }
    if ((state === STATE.IDLE || state === STATE.BASKING) && this.body.under && this.c.world.coverAt(this.head.x, this.head.y) && this.findCover(200)) {
      state = STATE.HIDE;
      this.hideFast = false;
    }
    this.state = state;
    this.stateTimer = 0;
    this.stateData = scratch({});
    StateHandlers[state].enter(this);
    if (state === STATE.HIDE && this.body.under && this.c.world.coverAt(this.head.x, this.head.y) && this.stateData.phase === "approach") {
      this.stateData.phase = "under";
      this.stateData.wait = 60 + Math.random() * 120;
    }
  }
  /** Home is a quiet corner: the inner bottom corner of a panel, or of the window. */
  chooseHome() {
    const b = this.c.world.bounds;
    const pool = this.corners();
    const c = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { x: b.x + 25, y: b.y + b.h - 25 };
    this.homeX = c.x;
    this.homeY = c.y;
  }
  corners() {
    const out = [];
    for (const r of this.c.world.surfaces) {
      if (r.w < 50 || r.h < 50) continue;
      out.push({ x: r.x + 14, y: r.y + r.h - 14 }, { x: r.x + r.w - 14, y: r.y + r.h - 14 });
    }
    const b = this.c.world.bounds;
    out.push({ x: b.x + 16, y: b.y + b.h - 16 }, { x: b.x + b.w - 16, y: b.y + b.h - 16 });
    return out.filter((p) => this.c.world.inBounds(p.x, p.y, 8));
  }
  nearestSeam(within) {
    const h = this.head;
    let best = null, bd = within;
    for (const s of this.c.world.edges) {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
      const u = clamp(((h.x - s.x1) * dx + (h.y - s.y1) * dy) / (s.len * s.len), 0, 1);
      const d = dist(h.x, h.y, s.x1 + dx * u, s.y1 + dy * u);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best;
  }
  /**
   * Turn back from the window edges, the shortest way round — unless it is heading for
   * somewhere up against that edge on purpose (a tab, say).
   */
  steerFromWalls(margin, rate, toDest = false) {
    const h = this.head, b = this.c.world.bounds;
    const m = margin + 4;
    const ok = (near) => !(toDest && near);
    if (h.x < b.x + margin && ok(this.destX < b.x + m)) this.targetAngle = lerpAngle(this.targetAngle, 0, rate);
    else if (h.x > b.x + b.w - margin && ok(this.destX > b.x + b.w - m)) this.targetAngle = lerpAngle(this.targetAngle, Math.PI, rate);
    if (h.y < b.y + margin && ok(this.destY < b.y + m)) this.targetAngle = lerpAngle(this.targetAngle, Math.PI / 2, rate);
    else if (h.y > b.y + b.h - margin && ok(this.destY > b.y + b.h - m)) this.targetAngle = lerpAngle(this.targetAngle, -Math.PI / 2, rate);
  }
  /** Pick somewhere to go and work out how to get there. */
  pickDestination() {
    this.chooseDestination();
    this.planRoute(this.destX, this.destY);
  }
  /** Plan a way over the terrain to (x, y). */
  planRoute(x, y) {
    this.route = findRoute(this.c.world, this.head.x, this.head.y, x, y);
    this.routeAt = 0;
    this.routeTo = { x, y };
  }
  /**
   * Where to steer now on the way to (x, y): the next waypoint of the planned route.
   * Every few seconds, or if it has been pushed off course, it looks again: the note
   * scrolls and panels move.
   */
  waypoint(x, y) {
    const h = this.head, to = this.routeTo;
    if (!this.route || !to || dist(to.x, to.y, x, y) > 4 || this.burstTimer % 180 === 0) this.planRoute(x, y);
    const r = this.route;
    if (!r || !r.length) return { x, y };
    while (this.routeAt < r.length - 1 && dist(h.x, h.y, r[this.routeAt].x, r[this.routeAt].y) < 6) this.routeAt++;
    const wp = r[this.routeAt];
    if (dist(h.x, h.y, wp.x, wp.y) > 40) {
      this.planRoute(x, y);
      return this.route?.[0] ?? { x, y };
    }
    return wp;
  }
  chooseDestination() {
    const w = this.c.world, b = w.bounds;
    const set = (x, y) => {
      const q = w.clampToBounds(x, y, 12);
      this.destX = q.x;
      this.destY = q.y;
    };
    if (this.needs.wantsSleepSoon() || this.forcedNap) {
      set(this.homeX, this.homeY);
      return;
    }
    const f = this.needs.fullness;
    const homeUrge = f > 0.9 ? 0.95 : f > 0.5 ? (f - 0.5) * 0.6 : 0;
    if (homeUrge > 0 && Math.random() < homeUrge) {
      set(this.homeX + (Math.random() - 0.5) * 22, this.homeY + (Math.random() - 0.5) * 22);
      return;
    }
    const h = this.head;
    const near = (x, y) => 1 / (1 + dist(h.x, h.y, x, y) / 70);
    const weighted = (items, weight) => {
      let k = Math.random() * items.reduce((a, t) => a + weight(t), 0);
      for (const t of items) {
        k -= weight(t);
        if (k <= 0) return t;
      }
      return items[0];
    };
    if (w.perches.length && Math.random() < 0.12) {
      const p = weighted(w.perches, (r) => near(r.x + r.w / 2, r.y + r.h / 2));
      if (p && dist(h.x, h.y, p.x + p.w / 2, p.y + p.h / 2) < 190) {
        const q = w.clampToBounds(p.x + p.w * (0.25 + Math.random() * 0.5), p.y + p.h / 2, 4);
        this.destX = q.x;
        this.destY = q.y;
        return;
      }
    }
    for (let attempt = 0; attempt < 12; attempt++) {
      const r = Math.random();
      let x, y;
      if (r < 0.35 && w.edges.length) {
        const e = weighted(w.edges, (s) => s.len * near((s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2));
        const u = Math.random();
        x = e.x1 + (e.x2 - e.x1) * u;
        y = e.y1 + (e.y2 - e.y1) * u;
      } else if (r < 0.5) {
        const c = weighted(this.corners(), (p) => near(p.x, p.y) ** 2) ?? { x: b.x + b.w / 2, y: b.y + b.h / 2 };
        x = c.x;
        y = c.y;
      } else {
        const a = Math.random() * Math.PI * 2, d = 25 + Math.random() * 75;
        x = h.x + Math.cos(a) * d;
        y = h.y + Math.sin(a) * d;
      }
      if (dist(h.x, h.y, x, y) > 190 || dist(h.x, h.y, x, y) < 12) continue;
      ({ x, y } = w.clampToBounds(x, y, 12));
      if (w.onText(x, y, 3) && Math.random() < 0.75) continue;
      if (w.groundAt(x, y) >= 6 && Math.random() < 0.65) continue;
      if (this.typing && w.caret && dist(x, y, w.caret.x, w.caret.y) < 45) continue;
      set(x, y);
      return;
    }
    set(this.homeX, this.homeY);
  }
  /** Something alarming at (x, y): a poke, a panel snapping open, typing right next to it. */
  scare(x, y, mild = false) {
    if (this.state === STATE.FLEE || this.state === STATE.STARTLE || this.state === STATE.HELD) return;
    this.threatX = x;
    this.threatY = y;
    this.mildScare = mild || this.c.opts.reducedMotion;
    this.forcedNap = false;
    this.petted = false;
    this.petTimer = 0;
    this.enterState(mild ? STATE.FLEE : STATE.STARTLE);
  }
  /** Lifted off the ground by the user. */
  pickUp() {
    this.c.log?.("held", "Was picked up");
    this.dropLetter();
    this.cover = null;
    this.forcedNap = false;
    this.petted = false;
    this.petTimer = 0;
    this.enterState(STATE.HELD);
  }
  /** Set down again: a moment frozen where it landed, then off it scurries. */
  putDown() {
    const b = this.body;
    this.angle = this.targetAngle = b.heading;
    this.threatX = b.pts[12].x;
    this.threatY = b.pts[12].y;
    this.mildScare = this.c.opts.reducedMotion;
    this.enterState(STATE.STARTLE);
  }
  /** Is it calm enough to take an interest in something new? */
  get calm() {
    const s = this.state;
    return s === STATE.IDLE || s === STATE.EXPLORE || s === STATE.BASKING || s === STATE.LURK || s === STATE.CURIOUS;
  }
  /**
   * Is it at `sd.spot`, near enough? Close by, a spot that is off to the side or behind
   * would take a circle to reach — it can't turn on the spot — so it settles where it is.
   */
  arrived(sd) {
    const h = this.head, d = dist(h.x, h.y, sd.spot.x, sd.spot.y);
    const settle = () => {
      sd.spot = { x: h.x, y: h.y };
      sd.spin = 0;
      return true;
    };
    if (d < 6) return true;
    if (d < 18 && Math.abs(angleDiff(this.angle, Math.atan2(sd.spot.y - h.y, sd.spot.x - h.x))) > 1.2) return settle();
    sd.spin = (sd.spin ?? 0) + Math.abs(angleDiff(sd.lastAngle ?? this.angle, this.angle));
    sd.lastAngle = this.angle;
    if (sd.spinAt === void 0 || this.stateTimer - sd.spinAt > 45) {
      const circling = sd.spin > 2.1 && d > (sd.spinFrom ?? Infinity) - 3;
      sd.spin = 0;
      sd.spinAt = this.stateTimer;
      sd.spinFrom = d;
      if (circling) return settle();
    }
    return false;
  }
  /** Is any of its head or trunk on, or right by, the text of the note? */
  nearText() {
    const w = this.c.world, b = this.body;
    return [0, 6, 12, 18].some((i) => w.onText(b.pts[i].x, b.pts[i].y, 6));
  }
  /** Startle and dash from `from` (art px) to somewhere clear of the words, then watch warily. */
  scurryFrom(from) {
    const sd = this.stateData, h = this.head, w = this.c.world;
    const away = Math.atan2(h.y - from.y, h.x - from.x);
    let best = null, bestScore = -Infinity;
    for (const r of [24, 34, 46, 60, 76, 96, 120]) {
      for (let i = 0; i < 12; i++) {
        const a = away + (i - 5.5) / 6 * Math.PI;
        const q = w.clampToBounds(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 8);
        if (w.onText(q.x, q.y, 8) || dist(q.x, q.y, from.x, from.y) < 26) continue;
        const score = Math.cos(angleDiff(away, a)) * 20 - r;
        if (score > bestScore) {
          bestScore = score;
          best = q;
        }
      }
      if (best) break;
    }
    sd.phase = "scurry";
    sd.phaseTimer = 0;
    sd.spot = best ?? w.clampToBounds(h.x + Math.cos(away) * 40, h.y + Math.sin(away) * 40, 8);
    this.planRoute(sd.spot.x, sd.spot.y);
    this.flick();
  }
  /** Where to stalk the caret from: a little way off, on its own side, off the words if it can. */
  lurkSpot(k, caret = true) {
    const w = this.c.world, h = this.head;
    const side = Math.atan2(h.y - k.y, h.x - k.x);
    let fallback = null;
    for (let i = 0; i < 16; i++) {
      const a = side + (Math.random() - 0.5) * 1.8, d = 26 + Math.random() * 8;
      const q = w.clampToBounds(k.x + Math.cos(a) * d, k.y + Math.sin(a) * d, 8);
      fallback ??= q;
      if ((!caret || Math.abs(q.y - k.y) >= 11) && !w.onText(q.x, q.y, 2)) return q;
    }
    return fallback;
  }
  /** A modal opened over the workspace (its centre, art px), or closed (null). */
  modalChanged(at) {
    this.watching = at;
    if (at && (this.calm || this.state === STATE.NIBBLE || this.state === STATE.INSPECT || this.state === STATE.HUNT)) this.enterState(STATE.WATCH);
  }
  /** A notice popped up just here (art px): hurry over, and pounce if it's still there. */
  noticed(at, stillThere) {
    if (!this.calm || this.distTo(at.x, at.y) > 260) return;
    this.lure = at;
    this.lureTicks = 1200;
    this.lureThere = stillThere;
    this.summon(at);
    this.stateData.forLure = true;
  }
  /** Something is being dragged around here (art px), or was dropped (null): prey. */
  dragged(at) {
    this.lure = at;
    this.lureTicks = at ? 60 : 0;
    this.lureThere = null;
    if (at && this.calm && this.distTo(at.x, at.y) < 120) {
      this.targetBug = null;
      this.enterState(STATE.HUNT);
    }
  }
  /** Scrolled out of view off the edge of the page: hurry back in to here (art px). */
  comeBackTo(at) {
    if (this.state === STATE.HELD || this.state === STATE.SLEEP) return;
    this.summon(at);
    this.stateData.hurry = true;
  }
  /**
   * A different note or tab is open: everything around it has changed. By a side panel it
   * scurries up onto it for safety; in a graph view it may start a game; on the note it
   * scouts round the edges; otherwise it has a look round where it is.
   */
  newSurroundings(view, asked = false) {
    this.route = null;
    if (!asked && !this.calm && this.state !== STATE.SCOUT && this.state !== STATE.PLAY) return;
    const w = this.c.world, h = this.head;
    for (const s of asked ? [] : w.sidebars) {
      const dx = Math.max(s.x - h.x, 0, h.x - (s.x + s.w)), dy = Math.max(s.y - h.y, 0, h.y - (s.y + s.h));
      if (dx === 0 && dy === 0) break;
      if (Math.hypot(dx, dy) > 45) continue;
      const left = s.x + s.w / 2 < h.x;
      this.retreatTo = { x: left ? s.x + s.w - Math.min(28, s.w / 2) : s.x + Math.min(28, s.w / 2), y: clamp(h.y, s.y + 20, s.y + s.h - 20) };
      this.retreatOut = { x: h.x, y: h.y };
      this.enterState(STATE.RETREAT);
      return;
    }
    if (!asked && this.playCooldown <= 0 && this.c.graph?.balls().some((b) => this.distTo(b.x, b.y) < 260)) {
      this.enterState(STATE.PLAY);
      return;
    }
    if (view && h.x > view.x && h.x < view.x + view.w && h.y > view.y && h.y < view.y + view.h) {
      const things = [...w.text, ...w.rocks].filter((t) => t.x >= view.x - 1 && t.x + t.w <= view.x + view.w + 1 && t.y >= view.y && t.y + t.h <= view.y + view.h && w.inBounds(t.x + t.w / 2, t.y + t.h / 2, 10));
      if (things.length) {
        things.sort((a, b) => a.y - b.y);
        const n = Math.min(5, things.length), picks = [];
        for (let k = 0; k < n; k++) picks.push(things[Math.round(k * (things.length - 1) / Math.max(1, n - 1))]);
        if (Math.abs(h.y - picks[picks.length - 1].y) < Math.abs(h.y - picks[0].y)) picks.reverse();
        this.scoutStops = picks.map((t) => ({ x: t.x + t.w * (0.15 + Math.random() * 0.7), y: t.y + t.h / 2 }));
        this.enterState(STATE.SCOUT);
        return;
      }
    }
    this.enterState(STATE.IDLE);
    this.stateData.nextLookTime = 5;
    this.stateData.nextTongueTime = 25;
  }
  /** The page it is standing on scrolled by (dx, dy) art px: everything it had in mind moved too. */
  shifted(dx, dy) {
    this.destX += dx;
    this.destY += dy;
    if (this.state === STATE.NAP && this.stateData.spot) {
      for (const q of [this.stateData.spot, this.stateData.end]) {
        q.x += dx;
        q.y += dy;
      }
      this.stateData.corner += dx;
      this.stateData.ledge += dy;
      if (this.stateData.x !== void 0) this.stateData.x += dx;
    }
    if (this.route) for (const p of this.route) {
      p.x += dx;
      p.y += dy;
    }
    if (this.routeTo) {
      this.routeTo.x += dx;
      this.routeTo.y += dy;
    }
    if (this.inkAt) {
      this.inkAt.x += dx;
      this.inkAt.y += dy;
    }
  }
  summon(target) {
    this.enterState(STATE.EXPLORE);
    this.destX = target.x;
    this.destY = target.y;
  }
  /** Shortest distance from (x, y) to the head and trunk as drawn (lifted by height). */
  bodyDistance(x, y) {
    const b = this.body;
    let best = Infinity;
    for (let i = 0; i < TAIL_FIRST; i += 2) {
      const p = b.project(b.pts[i].x, b.pts[i].y, b.z[i]);
      best = Math.min(best, dist(p.x, p.y, x, y) - b.width(i) * (1 + NEARER * Math.max(0, b.z[i])));
    }
    return best;
  }
  preyAlive(b) {
    return b.alive && !b.leaving;
  }
  dropLetter() {
    this.letter = null;
    this.letterAt = null;
  }
  /** Snatch the target letter out of its word: hidden there, and now in its mouth (or stuck). */
  stealLetter(stuck = false) {
    const t = this.letter;
    this.dropLetter();
    if (!t || !this.c.nibbler.bite(t)) return false;
    this.c.log?.("letter", `Stole the letter \u201C${t.ch}\u201D`);
    this.c.reactions.carry(t.range, t.ch, stuck);
    this.carrying = true;
    this.body.flickTongue();
    return true;
  }
  /** Where the snout tip is, in art px (as drawn). */
  snout() {
    const b = this.body, a = b.headAngle;
    return b.project(b.pts[0].x + Math.cos(a) * 1.5, b.pts[0].y + Math.sin(a) * 1.5, b.z[0]);
  }
  /** Somewhere quiet nearby to eat: off the words, out in the open. */
  eatingSpot() {
    const w = this.c.world, h = this.head;
    for (let i = 0; i < 16; i++) {
      const a = this.angle + Math.PI + (Math.random() - 0.5) * 2.4, d = 20 + Math.random() * 25;
      const q = w.clampToBounds(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d, 10);
      if (w.groundAt(q.x, q.y) === 0 && !w.onText(q.x, q.y, 3)) return q;
    }
    return { x: h.x, y: h.y };
  }
  get stateName() {
    return this.state + (this.petted ? "+petted" : "");
  }
  get asleep() {
    return this.state === STATE.SLEEP || this.state === STATE.NAP;
  }
  /** Moving fast enough that a capped frame rate would make it look like it jumps. */
  get quick() {
    const s = this.state;
    return s === STATE.HUNT && this.stateData.phase === "lunge" || s === STATE.STARTLE || s === STATE.FLEE || s === STATE.PLAY || s === STATE.HELD;
  }
  /** What it's up to, in a few words, for the pet panel. */
  get activity() {
    const s = this.state, sd = this.stateData;
    if (this.petted) return "Being petted";
    switch (s) {
      case STATE.IDLE:
        return "Looking around";
      case STATE.BASKING:
        return "Basking";
      case STATE.EXPLORE:
        return "Exploring";
      case STATE.HUNT:
        return `Hunting a ${this.preyKind}`;
      case STATE.FEAST:
        return "Eating";
      case STATE.STARTLE:
      case STATE.FLEE:
        return "Startled";
      case STATE.SLEEP:
        return "Asleep";
      case STATE.NAP:
        return sd.phase === "asleep" ? "Napping" : sd.phase === "wake" ? "Waking up" : "Lying down for a nap";
      case STATE.NIBBLE:
        return "Going after a letter";
      case STATE.HELD:
        return "Being held";
      case STATE.WATCH:
        return "Watching";
      case STATE.INSPECT:
        return "Reading what you wrote";
      case STATE.LURK:
        return sd.target === "caret" ? "Watching you type" : "Watching your pointer";
      case STATE.CURIOUS:
        return "Curious";
      case STATE.SCOUT:
        return "Exploring the note";
      case STATE.RETREAT:
        return "Hiding on the side panel";
      case STATE.PLAY:
        return "Playing";
      case STATE.PRANK:
        return sd.prank?.kind === "food" ? "Asking for food" : "Up to something";
      case STATE.SEARCH:
        return "Following your search";
      default:
        return s;
    }
  }
  /** Do what the pet panel asks. Returns a few words to show if it can't, or null. */
  command(cmd) {
    if (this.state === STATE.HELD) return "Put it down first";
    const asleep = this.state === STATE.SLEEP || this.state === STATE.NAP;
    switch (cmd) {
      case "sleep": {
        if (asleep) return "Already asleep";
        this.napCooldown = 0;
        if (this.findNapRock(Infinity)) {
          this.enterState(STATE.NAP);
          return null;
        }
        this.needs.sleepiness = 1;
        this.needs.hunger = Math.max(this.needs.hunger, 30);
        this.summon({ x: this.homeX, y: this.homeY });
        return "No code block or callout to nap on: heading home to sleep";
      }
      case "wake":
        if (!asleep) return "It's awake";
        if (this.state === STATE.NAP && this.stateData.phase === "asleep") {
          this.stateData.phase = "wake";
          this.stateData.t = 0;
        } else if (this.state === STATE.NAP) this.enterState(STATE.IDLE);
        else {
          this.forcedNap = false;
          this.needs.sleepiness = 0;
          this.enterState(STATE.IDLE);
          this.blink();
        }
        return null;
      case "explore":
        this.enterState(STATE.EXPLORE);
        return null;
      case "eat":
        this.needs.hunger = Math.min(this.needs.hunger, 40);
        if (asleep) this.command("wake");
        return null;
      case "play":
        if (!this.c.graph?.balls().length) return "Open the graph view for it to play in";
        this.playCooldown = 0;
        this.enterState(STATE.PLAY);
        return null;
      case "pushups":
        this.enterState(STATE.IDLE);
        this.stateData.duration = 600;
        this.schedulePushups(4);
        return null;
      case "bask":
        this.enterState(STATE.BASKING);
        return null;
      case "nibble":
        if (!this.c.opts.nibble) return "Letter stealing is off in settings";
        this.nextNibble = 0;
        if (asleep || this.state !== STATE.IDLE && this.state !== STATE.EXPLORE && this.state !== STATE.BASKING) this.enterState(STATE.IDLE);
        return null;
      case "prank": {
        const ts = (this.c.pranks?.targets() ?? []).filter((t) => t.kind === "mischief");
        if (!ts.length) return "Nothing to get up to here";
        this.prankTarget = ts.find((t) => t.due) ?? ts[Math.floor(Math.random() * ts.length)];
        this.enterState(STATE.PRANK);
        return null;
      }
    }
    return null;
  }
  // ── Perception ────────────────────────────────────────────────
  checkInterrupts(cursorDist) {
    const st = this.state, p = this.pointer;
    if (p && st !== STATE.STARTLE && st !== STATE.FLEE && st !== STATE.HUNT) {
      if (this.cursorSpeed > this.traits.resolve("startleSpeed") * S && cursorDist < this.traits.resolve("startleDist") * S) {
        this.scareFrom(p);
        return;
      }
    }
    const scurrying = st === STATE.LURK && this.stateData.phase === "scurry";
    if (p && !scurrying && this.calm && cursorDist < 30 && this.bodyDistance(p.x, p.y) < 14 && this.nearText()) {
      this.lurkTarget = "pointer";
      this.enterState(STATE.LURK);
      this.scurryFrom(p);
      return;
    }
    if (p && !this.petted && !this.typing && (st === STATE.IDLE || st === STATE.BASKING || st === STATE.EXPLORE)) {
      if (cursorDist < CURIOUS_RADIUS && this.cursorSpeed < 4 * S && this.curiousCooldown <= 0 && Math.random() < 0.01) {
        this.enterState(STATE.CURIOUS);
        return;
      }
    }
    if (this.needs.hunger >= 90 && st !== STATE.SLEEP && st !== STATE.FLEE && st !== STATE.STARTLE && st !== STATE.HUNT) {
      if (this.distTo(this.homeX, this.homeY) < 80 * S && this.needs.sleepiness > 0.2) {
        this.enterState(STATE.SLEEP);
        return;
      }
    }
    if (st === STATE.SLEEP && this.targetBug && !this.userIdle && this.distTo(this.targetBug.x, this.targetBug.y) < 40 * S) {
      this.forcedNap = false;
      this.enterState(STATE.HUNT);
      return;
    }
    if (st === STATE.SLEEP && p && this.cursorSpeed > this.traits.resolve("startleSpeed") * 0.7 * S && cursorDist < this.traits.resolve("startleDist") * 1.3 * S) {
      this.scareFrom(p);
      return;
    }
    if (this.userIdle && st !== STATE.SLEEP && st !== STATE.NAP && st !== STATE.HUNT && st !== STATE.FLEE && st !== STATE.STARTLE) {
      this.forcedNap = true;
      if (this.distTo(this.homeX, this.homeY) < 60 * S || st === STATE.BASKING) this.enterState(STATE.SLEEP);
      else if (st !== STATE.EXPLORE) this.enterState(STATE.EXPLORE);
    }
  }
  scareFrom(p) {
    this.threatX = p.x;
    this.threatY = p.y;
    this.mildScare = this.c.opts.reducedMotion;
    this.forcedNap = false;
    this.petted = false;
    this.petTimer = 0;
    this.enterState(STATE.STARTLE);
  }
  detectBugs() {
    const head = this.head;
    const keep = this.state === STATE.HUNT ? this.targetBug : null;
    this.targetBug = null;
    let nearest = this.needs.sightRange;
    for (const bug of this.c.swarm.bugs) {
      if (!this.preyAlive(bug)) continue;
      const bd = dist(head.x, head.y, bug.x, bug.y);
      if (bd < nearest) {
        nearest = bd;
        this.targetBug = bug;
      }
      if (bd < 10 * S && bug.catchable && this.state !== STATE.FEAST) {
        bug.alive = false;
        this.needs.feed(bug.kind === "cricket" ? 40 : 15);
        this.c.log?.("catch", `Caught a ${bug.kind}`);
        this.c.particles.burst(bug.x, bug.y, this.c.pal.wing, bug.kind === "cricket" ? 5 : 4, 14);
        this.preyKind = bug.kind;
        this.enterState(STATE.FEAST);
      }
      const facing = Math.abs(angleDiff(this.angle, Math.atan2(bug.y - head.y, bug.x - head.x))) < 0.8;
      const stalking = this.state === STATE.HUNT;
      if (facing && bd < (stalking ? 20 : 80) * S && Math.random() < (stalking ? 0.08 : 0.02)) bug.startle(head.x, head.y);
    }
    if (keep && this.preyAlive(keep) && !this.targetBug) this.targetBug = keep;
    if (this.targetBug && this.state !== STATE.STARTLE && this.state !== STATE.FLEE && this.state !== STATE.HUNT && this.state !== STATE.SLEEP && this.state !== STATE.NIBBLE && this.state !== STATE.FEAST) {
      if (Math.random() < this.needs.huntEagerness * 0.1) this.enterState(STATE.HUNT);
    }
  }
  updatePetting() {
    const p = this.pointer, st = this.state;
    const calm = (st === STATE.IDLE || st === STATE.BASKING || st === STATE.EXPLORE || st === STATE.SLEEP || st === STATE.LURK || st === STATE.CURIOUS) && !(st === STATE.LURK && this.stateData.target === "caret") && !this.nearText();
    const d = p ? this.bodyDistance(p.x, p.y) : Infinity, v = this.cursorSpeed;
    const resting = d < 1.5 && v < 1.5 * S;
    const stroking = d < 3.5 && v > 0.1 && v < Math.min(2.5 * S, this.traits.resolve("startleSpeed") * S * 0.6);
    const over = !!p && calm && (resting || stroking);
    this.petTimer = over ? Math.min(40, this.petTimer + 1) : Math.max(0, this.petTimer - (p && d < 6 ? 1 : 2));
    const was = this.petted;
    this.petted = this.petTimer > 20;
    if (this.petted && !was) this.c.log?.("petted", "Was petted");
    if (this.petted && !was && st !== STATE.SLEEP && st !== STATE.BASKING) this.enterState(STATE.BASKING);
    if (!this.petted && was && this.state === STATE.BASKING && Math.random() < 0.6) this.body.flickTongue("lick");
  }
  /** Pokes, panels sweeping past, typing alongside. */
  disturbances() {
    const c = this.c, px = c.world.px;
    for (const p of c.input.presses.splice(0)) {
      const x = p.x / px, y = p.y / px;
      if (this.body.under && c.world.coverAt(x, y)) continue;
      for (const bug of c.swarm.bugs) if (dist(bug.x, bug.y, x, y) < 6) bug.startle(x, y);
      if (this.bodyDistance(x, y) < 3) {
        this.scare(x, y);
        return;
      }
    }
    if (c.world.shifts.length) {
      const h = this.head;
      for (const s of c.world.shifts) {
        if (h.x > s.x - 10 && h.x < s.x + s.w + 10 && h.y > s.y - 10 && h.y < s.y + s.h + 10) {
          this.scare(h.x - s.x < s.x + s.w - h.x ? s.x : s.x + s.w, h.y, c.opts.reducedMotion);
          break;
        }
      }
      c.world.shifts.length = 0;
    }
    const k = c.world.caret;
    if (this.typing && k && this.state !== STATE.FLEE && this.state !== STATE.STARTLE && this.state !== STATE.LURK && this.bodyDistance(k.x, k.y) < 12) this.scare(k.x, k.y, true);
  }
  /** Every few minutes, offer it a letter to nibble — only when you're not typing. */
  scheduleNibble() {
    const c = this.c, now = c.now;
    if (this.letter) {
      this.trackIn--;
      if (this.trackIn <= 0) {
        this.trackIn = 24;
        const at = c.nibbler.locate(this.letter);
        if (!at || now - this.letterSince > 6e4 || c.input.typedWithin(now, 1500)) this.dropLetter();
        else this.letterAt = { x: at.x / c.world.px, y: at.y / c.world.px };
      }
      return;
    }
    if (!c.opts.nibble || now < this.nextNibble || c.input.typedWithin(now, 12e3) || c.nibbler.count >= 3) return;
    const st = this.state;
    if (st !== STATE.IDLE && st !== STATE.EXPLORE && st !== STATE.BASKING) return;
    this.nextNibble = now + rand(...NIBBLE_EVERY) * 1e3;
    const caret = c.world.caret ? { x: c.world.caret.x * c.world.px, y: c.world.caret.y * c.world.px } : null;
    const t = c.nibbler.pickTarget(caret, 160);
    if (!t) return;
    this.letter = t;
    this.letterSince = now;
    this.letterAt = { x: t.x / c.world.px, y: t.y / c.world.px };
  }
  // ── Tick ──────────────────────────────────────────────────────
  /** One 60 Hz tick. Returns how the body should move. */
  update() {
    const c = this.c, b = this.body;
    this.stateTimer++;
    this.burstTimer++;
    if (this.hideCooldown > 0) this.hideCooldown--;
    if (this.playCooldown > 0) this.playCooldown--;
    if (this.mischiefCooldown > 0) this.mischiefCooldown--;
    if (this.alarm > 0) this.alarm--;
    if (this.snackCooldown > 0) this.snackCooldown--;
    if (this.searchCooldown > 0) this.searchCooldown--;
    const free = this.state === STATE.IDLE || this.state === STATE.BASKING || this.state === STATE.EXPLORE || this.state === STATE.CURIOUS || this.state === STATE.SCOUT;
    if (this.searchCooldown <= 0 && this.c.world.matches.length && this.calm && free) this.enterState(STATE.SEARCH);
    if (this.napCooldown > 0) this.napCooldown--;
    this.typing = c.input.typedWithin(c.now, 3500);
    if (this.lure && (--this.lureTicks <= 0 || this.lureThere && !this.lureThere())) {
      this.lure = null;
      this.lureThere = null;
    }
    if (this.lurkCooldown > 0) this.lurkCooldown--;
    if (this.curiousCooldown > 0) this.curiousCooldown--;
    const caret = c.world.caret;
    const onCaret = this.state === STATE.LURK && this.stateData.target === "caret";
    if (!onCaret && this.lurkCooldown <= 0 && this.calm && caret && this.typing && Math.random() < 0.04) {
      const d = this.distTo(caret.x, caret.y);
      if (d > 30) {
        this.lurkTarget = "caret";
        this.enterState(STATE.LURK);
      }
    }
    if (this.calm && c.world.lastCaret && c.input.claimFreshInk(c.now)) {
      const k = c.world.lastCaret;
      this.inkAt = { x: k.x, y: k.y };
      this.enterState(STATE.INSPECT);
    }
    this.userIdle = c.input.idleFor(c.now) > c.opts.sleepAfterMs;
    if (this.entering && c.world.inBounds(this.head.x, this.head.y, 6)) this.entering = false;
    if (!c.world.inBounds(this.homeX, this.homeY, 8)) this.chooseHome();
    this.needs.update(this.state);
    this.speed = (this.traits.resolve("baseSpeed") + this.traits.resolve("speedBoost")) * S;
    const p = this.pointer;
    this.cursorSpeed = p && this.lastCursor ? dist(p.x, p.y, this.lastCursor.x, this.lastCursor.y) : 0;
    this.lastCursor = p ? { ...p } : null;
    const cursorDist = p ? this.distTo(p.x, p.y) : Infinity;
    if (this.state !== STATE.HELD) {
      this.disturbances();
      this.scheduleNibble();
      this.detectBugs();
      this.checkInterrupts(cursorDist);
      this.updatePetting();
    }
    const result = StateHandlers[this.state].update(this);
    if (result.transition) this.enterState(result.transition);
    this.headLook.update();
    let targetSpeed = result.targetSpeed;
    if (this.state !== STATE.FLEE && this.state !== STATE.STARTLE) targetSpeed *= this.needs.fullnessSlowdown;
    if (this.petted) targetSpeed = 0;
    const turnRate = this.state === STATE.HUNT ? this.stateData.phase === "lunge" ? 0.3 : 0.08 : this.state === STATE.SLEEP ? 0.02 : this.state === STATE.FLEE && !this.mildScare && !this.c.opts.reducedMotion ? 0.2 : 0.06;
    this.angle += angleDiff(this.angle, this.targetAngle) * turnRate;
    this.currentSpeed = lerp(this.currentSpeed, targetSpeed, 0.05);
    const sleeping = this.state === STATE.SLEEP;
    const napping = this.state === STATE.NAP && (this.stateData.phase === "settle" || this.stateData.phase === "asleep");
    b.curlTarget = sleeping || napping ? 1 : 0;
    b.lidTarget = sleeping ? this.sleepPeeking ? 0.25 : 1 : this.state === STATE.NAP && this.stateData.lids ? this.stateData.lids : this.petted ? 0.55 : this.state === STATE.BASKING && this.stateData.onWarm ? 0.5 : 0;
    b.breathRate = sleeping || napping || this.state === STATE.BASKING || this.petted ? 0.29 : 0.57;
    b.breathDepth = sleeping ? 0.085 : 0.05;
    b.tailTwitch = this.state === STATE.HUNT && this.stateData.phase === "ready" ? 1 : this.state === STATE.PLAY ? 0.8 : this.state === STATE.PRANK && this.stateData.phase === "raise" ? 0.6 : this.state === STATE.HELD ? 0.8 : this.state === STATE.LURK && (this.stateData.frozen || this.stateData.phase === "wary") ? 0.5 : this.state === STATE.NIBBLE && this.stateData.phase === "grab" && this.stateData.stuck ? 0.6 : this.state === STATE.HUNT ? 0.7 : this.state === STATE.STARTLE ? this.stateTimer < 10 ? 1 : 0 : 0;
    if (this.mouthTicks > 0) {
      this.mouthTicks--;
      b.mouthTarget = this.mouthTicks > 4 ? 1 : 0.4;
    } else if (this.state !== STATE.NIBBLE && this.state !== STATE.HUNT && this.state !== STATE.FEAST) b.mouthTarget = 0;
    if (this.state !== STATE.HUNT && this.state !== STATE.PLAY) b.wiggle = 0;
    if (this.state !== STATE.FEAST) b.gulp = -1;
    if (this.state !== STATE.IDLE && this.state !== STATE.BASKING) {
      this.display = null;
      if (this.state !== STATE.NAP && this.state !== STATE.PLAY && this.state !== STATE.PRANK) b.pushup = 0;
    }
    if (this.state !== STATE.STARTLE) b.hop = 0;
    if (this.state !== STATE.PRANK) {
      b.reach = null;
      if (this.pressing) {
        this.pressing.down(false);
        this.pressing.hover(false);
        this.pressing = null;
      }
    }
    const slow = clamp(1 - this.currentSpeed / (this.speed || 1), 0, 1);
    return {
      heading: this.angle,
      // The prototype's speeds suit its longer legs; this body covers ground in shorter strides.
      speed: this.currentSpeed * 60 * 0.65,
      accel: 2400,
      turnRate: 24,
      look: this.angle + this.headLook.offset * slow
    };
  }
};

// src/engine/reactions.ts
var HIGHLIGHT2 = "pixel-pet-jostle";
var EATEN = "pixel-pet-nibble";
var LETTER_ROOTS = ".cm-content, .markdown-preview-view";
var JIGGLE = [".side-dock-ribbon-action", ".view-action", ".clickable-icon", ".mobile-navbar-action"].join(", ");
var LETTER_LIFE = 0.35;
var MAX_LETTERS = 48;
var Reactions = class {
  constructor(win) {
    this.win = win;
    const doc = win.document;
    this.canvas = doc.win.createEl("canvas");
    this.canvas.className = "pixel-pet-letters";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ctx = this.canvas.getContext("2d");
    this.top = doc.win.createEl("canvas");
    this.top.className = "pixel-pet-carried";
    this.top.setAttribute("aria-hidden", "true");
    this.topCtx = this.top.getContext("2d");
    const reg = win.CSS?.highlights;
    const H = win.Highlight;
    if (reg && H) {
      this.highlight = new H();
      reg.set(HIGHLIGHT2, this.highlight);
    }
  }
  canvas;
  ctx;
  /** Above the gecko: the letter in its mouth. */
  top;
  topCtx;
  letters = [];
  highlight = null;
  jiggled = /* @__PURE__ */ new WeakMap();
  dirty = false;
  hadGhosts = false;
  /** A stolen letter in the gecko's mouth: where it is (CSS px), how much is left of it. */
  carried = null;
  /** The letters layer goes in before the gecko's canvas, the carried-letter layer after it. */
  attach() {
    this.win.document.body.appendChild(this.canvas);
    this.resize();
  }
  attachTop() {
    this.win.document.body.appendChild(this.top);
    this.resize();
  }
  destroy() {
    this.letters = [];
    this.highlight?.clear();
    this.win.CSS?.highlights?.delete(HIGHLIGHT2);
    this.canvas.remove();
    this.top.remove();
  }
  resize() {
    const dpr = this.win.devicePixelRatio || 1;
    for (const c of [this.canvas, this.top]) {
      c.width = Math.ceil(this.win.innerWidth * dpr);
      c.height = Math.ceil(this.win.innerHeight * dpr);
      c.style.width = `${this.win.innerWidth}px`;
      c.style.height = `${this.win.innerHeight}px`;
    }
    this.dirty = true;
  }
  /**
   * A foot came down at (x, y), travelling along (dx, dy). Press the letter under it,
   * or jiggle the piece of interface under it. Returns true if anything reacted.
   */
  step(x, y, dx, dy, strength = 1) {
    return this.pressLetter(x, y, dx, dy, strength) || this.jiggle(x, y, dx, dy, strength);
  }
  /** Dropped from a height around (x, y): letters scatter out from under it. */
  splash(points, cx, cy) {
    for (const p of points) {
      const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1;
      this.pressLetter(p.x, p.y, dx / l, dy / l, 2.2) || this.jiggle(p.x, p.y, dx / l, dy / l, 1.6);
    }
  }
  get active() {
    return this.letters.length > 0 || !!this.carried;
  }
  /**
   * Take a letter in the mouth (its real one is hidden by the nibbler). A stuck letter
   * stays in its slot, straining toward the jaws, until it is `free`d.
   */
  carry(range, ch, stuck = false) {
    const el = range.startContainer.parentElement;
    if (!el) return;
    const cs = this.win.getComputedStyle(el);
    const r = range.getBoundingClientRect();
    this.carried = {
      ch,
      font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
      color: cs.color,
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      angle: 0,
      left: 1,
      drop: 0,
      sx: r.left + r.width / 2,
      sy: r.top + r.height / 2,
      pull: 0,
      tension: 0,
      stuck,
      range
    };
    this.dirty = true;
  }
  /** How hard a stuck letter is being pulled, 0..1. */
  tug(tension) {
    if (this.carried) {
      this.carried.tension = tension;
      this.dirty = true;
    }
  }
  /** A stuck letter pops free and flies into the jaws. */
  free() {
    if (this.carried) {
      this.carried.stuck = false;
      this.carried.tension = 0;
      this.dirty = true;
    }
  }
  /** Keep the carried letter at the snout (CSS px), pointing the way the head does. */
  hold(x, y, angle) {
    const c = this.carried;
    if (!c || c.drop > 0) return;
    c.x = x;
    c.y = y;
    c.angle = angle;
    this.dirty = true;
  }
  /** How much of the carried letter is left, 1 → 0 as it is eaten. */
  chew(left) {
    if (this.carried) {
      this.carried.left = Math.max(0, left);
      this.dirty = true;
    }
  }
  /** Swallowed, or let fall: it falls a little and fades. */
  finish(eaten) {
    if (!this.carried) return;
    if (eaten) this.carried = null;
    else this.carried.drop = 1e-3;
    this.dirty = true;
  }
  update(dt) {
    const c = this.carried;
    if (c && c.drop > 0) {
      c.drop += dt;
      if (c.drop > 0.35) this.carried = null;
      this.dirty = true;
    }
    if (c && !c.stuck && c.pull < 1) {
      c.pull = Math.min(1, c.pull + dt * 9);
      this.dirty = true;
    }
    if (!this.letters.length) return;
    for (const l of this.letters) l.t += dt;
    const done = this.letters.filter((l) => l.t >= LETTER_LIFE || l.range.collapsed);
    for (const l of done) this.highlight?.delete(l.range);
    if (done.length) this.letters = this.letters.filter((l) => !done.includes(l));
    this.dirty = true;
  }
  /** Draw everything; `ghosts` are eaten letters to show faintly in their places. */
  draw(ghosts = []) {
    if (!this.dirty && !ghosts.length && !this.hadGhosts) return;
    this.hadGhosts = ghosts.length > 0;
    this.dirty = this.letters.length > 0 || !!this.carried;
    const g = this.ctx, dpr = this.win.devicePixelRatio || 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    for (const gh of ghosts) {
      const r = gh.range.getBoundingClientRect();
      if (r.width < 1) continue;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.font = gh.font;
      g.globalAlpha = gh.alpha;
      g.fillStyle = gh.color;
      g.fillText(gh.ch, r.left, r.top + (g.measureText(gh.ch).fontBoundingBoxAscent || r.height * 0.8));
    }
    g.globalAlpha = 1;
    for (const l of this.letters) {
      const box = l.range.getBoundingClientRect();
      if (box.width < 1) continue;
      const press = Math.min(1.3, l.strength) * Math.exp(-11 * l.t) * Math.sin(Math.min(1, l.t / 0.06) * Math.PI / 2);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.translate(box.left, box.top + l.ascent + press * 1.1);
      g.scale(1 + press * 0.04, 1 - press * 0.07);
      g.font = l.font;
      g.fillStyle = l.color;
      g.fillText(l.ch, 0, 0);
    }
    const t = this.topCtx;
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.clearRect(0, 0, this.top.width, this.top.height);
    const c = this.carried;
    if (c && (c.stuck || c.pull < 1)) {
      const r = c.range.getBoundingClientRect();
      if (r.width > 0) {
        c.sx = r.left + r.width / 2;
        c.sy = r.top + r.height / 2;
      }
    }
    if (c) {
      const g2 = t;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.globalAlpha = c.drop > 0 ? Math.max(0, 1 - c.drop / 0.35) : 1;
      g2.font = c.font;
      g2.textAlign = "center";
      g2.textBaseline = "middle";
      g2.fillStyle = c.color;
      if (c.stuck) {
        const dx = c.x - c.sx, dy = c.y - c.sy, a = Math.atan2(dy, dx);
        const out = 0.06 + 0.1 * c.tension;
        g2.translate(c.sx + dx * out, c.sy + dy * out);
        g2.rotate(a);
        g2.scale(1 + 0.35 * c.tension, 1 - 0.12 * c.tension);
        g2.rotate(-a);
      } else {
        const p = c.pull * c.pull * (3 - 2 * c.pull);
        g2.translate(c.sx + (c.x - c.sx) * p, c.sy + (c.y - c.sy) * p + c.drop * 14);
        g2.rotate((c.angle + Math.PI / 2) * p);
        const s = (1 - 0.2 * p) * (0.35 + 0.65 * c.left);
        g2.scale(s, s);
      }
      g2.fillText(c.ch, 0, 0);
      g2.globalAlpha = 1;
    }
  }
  pressLetter(x, y, dx, dy, strength) {
    if (!this.highlight || this.letters.length >= MAX_LETTERS) return false;
    const doc = this.win.document, at = caretAt(doc, x, y);
    if (!at || at.node.nodeType !== Node.TEXT_NODE) return false;
    const node = at.node;
    const parent = node.parentElement;
    if (!parent || !parent.closest(LETTER_ROOTS)) return false;
    const text = node.data;
    let hit = null, offset = -1;
    for (const o of [at.offset, at.offset - 1]) {
      if (o < 0 || o >= text.length || !text[o].trim()) continue;
      const r = doc.createRange();
      r.setStart(node, o);
      r.setEnd(node, o + 1);
      const b = r.getBoundingClientRect();
      if (x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2) {
        hit = r;
        offset = o;
        break;
      }
    }
    if (!hit) return false;
    if (this.eaten(node, offset)) return true;
    const live = this.letters.find((l) => l.node === node && l.offset === offset);
    if (live) {
      live.t = Math.min(live.t, 0.08);
      live.strength = Math.max(live.strength, strength);
      return true;
    }
    const cs = this.win.getComputedStyle(parent);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    this.ctx.font = font;
    const m = this.ctx.measureText(text[offset]);
    const box = hit.getBoundingClientRect();
    this.letters.push({
      range: hit,
      node,
      offset,
      ch: text[offset],
      font,
      color: cs.color,
      ascent: m.fontBoundingBoxAscent || box.height * 0.8,
      t: 0,
      strength
    });
    this.highlight.add(hit);
    this.dirty = true;
    return true;
  }
  eaten(node, offset) {
    const reg = this.win.CSS?.highlights;
    const hl = reg?.get(EATEN);
    if (!hl) return false;
    for (const r of hl) if (r.startContainer === node && r.startOffset === offset) return true;
    return false;
  }
  jiggle(x, y, dx, dy, strength) {
    const el = this.win.document.elementFromPoint(x, y)?.closest(JIGGLE);
    if (!el || typeof el.animate !== "function") return false;
    const now = performance.now();
    if ((this.jiggled.get(el) ?? 0) > now) return true;
    this.jiggled.set(el, now + 450);
    const py = Math.min(1.3, strength) * 1.2;
    el.animate([
      { transform: "translateY(0)" },
      { transform: `translateY(${py}px) scale(0.97)`, offset: 0.25 },
      { transform: `translateY(${-py * 0.2}px)`, offset: 0.6 },
      { transform: "translateY(0)" }
    ], { duration: 320, easing: "ease-out", composite: "add" });
    return true;
  }
};
function caretAt(doc, x, y) {
  if (doc.caretPositionFromPoint) {
    const p = doc.caretPositionFromPoint(x, y);
    return p ? { node: p.offsetNode, offset: p.offset } : null;
  }
  const older = doc;
  const r = older.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

// src/engine/render.ts
var shadowOffset = (h) => 1 + Math.round(Math.min(6, Math.max(0, h * 0.6)));
function castShadow(b, z, x, y) {
  const o = shadowOffset(z - b.ground(x + 0.5, y + 0.5));
  return shadowOffset(z - b.ground(x + o + 0.5, y + o + 0.5));
}
function ellipse(cx, cy, rx, ry, fn) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = y + 0.5 - cy;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = x + 0.5 - cx, d2 = (dx / rx) ** 2 + (dy / ry) ** 2;
      if (d2 <= 1) fn(x, y, dx, dy, d2);
    }
  }
}
function disc(cx, cy, r, fn) {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    const dy = y + 0.5 - cy;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x + 0.5 - cx, d2 = dx * dx + dy * dy;
      if (d2 <= r2) fn(x, y, dx, dy, d2);
    }
  }
}
var SHADE_EDGE = 0.04;
var MIN_LIGHT = 0.15;
var SHADE_HOLD = 0.05;
var EDGE_HOLD = 0.08;
var STAND = 1.6;
var DROOP = 3;
function droop(s) {
  let dx = 0, dy = 0;
  const step = 0.25;
  for (let t = 0; t < s; t += step) {
    const d = Math.min(step, s - t), a = Math.PI / 2 * (1 - Math.exp(-(t + d / 2) / DROOP));
    dx += Math.cos(a) * d;
    dy += Math.sin(a) * d;
  }
  return { dx, dy };
}
var TAIL_TAPER = 0.6;
var DOME = 3;
var TILT = 66 * Math.PI / 180;
var FLAT_BODY = 0.9;
var FLAT_HEAD = 0.65;
var flatness = (i) => i <= 4 ? FLAT_HEAD : i <= 7 ? (FLAT_HEAD + FLAT_BODY) / 2 : FLAT_BODY;
var NECK_HALF = 1.05;
var LIGHT = { x: -0.6, y: -0.8 };
var GeckoRenderer = class {
  depth = new Float32Array(0);
  legsDrawn = [];
  /** Last frame's body pixels, and which of them were lit (canvas px, y * 65536 + x). */
  wasOn = /* @__PURE__ */ new Set();
  wasLit = /* @__PURE__ */ new Map();
  wasShadow = /* @__PURE__ */ new Set();
  /** Is the canvas-px box from (x0, y0) to (x1, y1) clear of everything drawn of the body and legs last frame? */
  clearOf(x0, y0, x1, y1) {
    const { bx, by, bw, bh, depth } = this;
    for (let y = Math.max(0, Math.floor(y0 - by)); y < Math.min(bh, Math.ceil(y1 - by)); y++) {
      for (let x = Math.max(0, Math.floor(x0 - bx)); x < Math.min(bw, Math.ceil(x1 - bx)); x++) if (depth[y * bw + x] > 0) return false;
    }
    for (const p of this.legsDrawn) if (p.x + p.w > x0 && p.x < x1 && p.y + p.w > y0 && p.y < y1) return false;
    return true;
  }
  seg = new Int16Array(0);
  lat = new Float32Array(0);
  shadow = new Uint8Array(0);
  bw = 0;
  bh = 0;
  bx = 0;
  by = 0;
  /**
   * How much the animal's left side faces the light, -1..1, eased so the wiggle of the gait
   * doesn't flicker it: slowly through the small swings of its heading as it walks (which,
   * heading nearly along the light, would otherwise slide the edge of the shade back and
   * forth across its back with every step), quickly when it really turns.
   */
  light = 1;
  /** Which flank is shaded when the light is nearly end-on (see paintBody). */
  shadeSide = 1;
  bend = new Float32Array(SPINE);
  /**
   * Draw each leg from whole-pixel joints that only move once the real joint has clearly
   * moved, with clean one-pixel lines between them. Otherwise a one-pixel line between
   * joints moving by fractions of a pixel re-rasterises every frame and its pixels
   * shimmer, which makes the legs look like they wriggle even when the motion is smooth.
   */
  stableLegs = true;
  /**
   * Keep a pixel right on the outline, or right on the edge of the shade, as it was last
   * frame until the body has clearly moved past it: otherwise the sway of the gait and
   * the rise and fall of its breath flip edge pixels back and forth, which shimmers.
   */
  holdEdges = true;
  /** Keep a planted foot's toes where they were set down, instead of turning with the body. */
  lockToes = true;
  /** How the eyes are drawn: one pixel, a 2×2 block, a block with a glint, or bulging past the head. */
  eyeStyle = "dot";
  snapped = /* @__PURE__ */ new Map();
  snappedShadow = /* @__PURE__ */ new Map();
  /** A pointed snout, no stray pixels on the head's outline, and eyes held steady. */
  steadyHead = true;
  /**
   * Tipping the view over towards side-on, for a nap on a block: the line on the ground the
   * view turns about (the block's top edge, art px y), and how far over (0 from above → 1
   * side-on, with a little depth left). Everything is drawn as the body really is in 3-D —
   * spheres along the spine, resting on the ground, legs reaching down to it — so turning
   * the view moves smoothly from one to the other. Past the edge, it hangs down the front.
   */
  tilt = null;
  /** Where the head was drawn last (canvas px), for the Z's. */
  headAt = { x: 0, y: 0 };
  up = new Float32Array(0);
  tiltA = 0;
  tiltCos = 1;
  /**
   * Brushes for the fine features, canvas px: limbs and eyes at an art pixel (rounded),
   * claws and the lines of the face a touch finer (rounded down), so that at in-between
   * resolutions the limbs keep their weight and taper to delicate feet.
   */
  brush = 1;
  fine = 1;
  tiltSin = 0;
  /** Carve the neck narrower than the head and shoulders, whichever way it faces. */
  pinchNeck = true;
  /** The eye pixels last drawn (left, right), held like the leg joints so they don't flicker. */
  eyes = [null, null];
  draw(ctx, b, pal, res = 1) {
    const toLight = -Math.sin(b.heading) * LIGHT.x + Math.cos(b.heading) * LIGHT.y;
    const swing = Math.abs(toLight - this.light);
    this.light += (toLight - this.light) * (0.012 + 0.25 * smoothstep(clamp((swing - 0.15) / 0.35, 0, 1)));
    const tilt = this.tilt && this.tilt.amount > 0 ? this.tilt : null;
    this.tiltA = tilt ? tilt.amount : 0;
    const phi = this.tiltA * TILT, cos = Math.cos(phi), sin = Math.sin(phi);
    this.tiltCos = cos;
    this.tiltSin = sin;
    this.brush = Math.max(1, Math.round(res));
    this.fine = Math.max(1, Math.floor(res));
    const a0 = b.pts[2], a1 = b.pts[HIP], axisX = b.pts[12].x;
    const axis = tilt ? clamp((a1.y - a0.y) / (a1.x - a0.x || 1), -0.5, 0.5) : 0;
    const project = (x, y, z, h0 = 0, hang = false) => {
      const p = b.project(x, y, z), px = p.x * res;
      if (!tilt) return { x: px, y: p.y * res };
      const h = h0 > 0 ? h0 + (tilt.stand ?? 0) * STAND : 0;
      const line = (b.pts[12].y + axis * (p.x - axisX)) * res, edge = tilt.pivot * res;
      const anchor = lerp(line, edge, this.tiltA), py = p.y * res;
      if (!hang) return { x: px, y: anchor + (Math.min(py, edge) - line) * cos - h * res * sin };
      let sy;
      if (py > edge) {
        const over = py - edge;
        sy = anchor + (edge - line) * cos + over - h * res * sin * Math.max(0, 1 - over / (3 * res));
      } else sy = anchor + (py - line) * cos - h * res * sin;
      if (tilt.end !== void 0 && tilt.face) {
        const end = tilt.end * res, out = (end - px) * tilt.face;
        if (out > 0) {
          const { dx, dy } = droop(out / res);
          const a = this.tiltA * (tilt.droop ?? 1);
          return { x: lerp(px, end - tilt.face * dx * res, a), y: sy + dy * res * a };
        }
      }
      return { x: px, y: sy };
    };
    const shadowRows = cos;
    const flat = (x, y) => ({ x: x * res, y: y * res });
    this.frame(b, project, res);
    this.rasteriseBody(b, project, res);
    if (this.pinchNeck) this.carveNeck(b, project, res);
    if (this.steadyHead && this.tiltA <= 0.6) this.taperSnout(b, project, res);
    if (this.tiltA > 0.6) this.narrowDome(b, project, res);
    const legs = this.legPixels(b, pal, project, this.snapped, res);
    this.legsDrawn = legs;
    const { bw, bh, bx, by } = this;
    const sw = bw, sh = bh;
    if (this.shadow.length < sw * sh) this.shadow = new Uint8Array(sw * sh);
    const shadow = this.shadow;
    shadow.fill(0, 0, sw * sh);
    const mark = (x, y) => {
      const sx = x - bx, sy = y - by;
      if (sx >= 0 && sy >= 0 && sx < sw && sy < sh) shadow[sy * sw + sx] = 1;
    };
    for (let i = 0; i < SPINE; i++) {
      if (this.tiltA > 0.6 && i > HIP) continue;
      const p = this.spinePoint(b, i);
      const o = this.tiltA > 0.6 ? 0 : castShadow(b, b.z[i], p.x, p.y);
      const g = b.ground(p.x + o + 0.5, p.y + o + 0.5);
      const q = project(p.x + o, p.y + o, g, 0, i > HIP);
      const rr = b.width(i) * b.breathScale(i) * b.squeeze[i] * (1 + NEARER * g) * res;
      if (shadowRows < 0.999) {
        const sr = this.tiltA > 0.6 ? 0 : Math.round(rr * shadowRows);
        for (let dy = -sr; dy <= sr; dy++) for (let dx = -Math.round(rr); dx <= Math.round(rr); dx++) mark(Math.floor(q.x + dx), Math.floor(q.y + dy));
      } else {
        const h = this.holdEdges ? EDGE_HOLD : 0, inner = (rr * (1 - h)) ** 2;
        disc(q.x, q.y, rr * (1 + h), (x, y, _dx, _dy, d2) => {
          if (d2 <= inner || this.wasShadow.has(y * 65536 + x)) mark(x, y);
        });
      }
    }
    if (this.tiltA <= 0.6) for (const p of this.legPixels(b, pal, flat, this.snappedShadow, res)) {
      const ax = (p.x + 0.5) / res, ay = (p.y + 0.5) / res;
      const o = this.tiltA > 0.6 ? 0 : castShadow(b, p.z, ax, ay);
      const q = project(ax + o, ay + o, b.ground(ax + o, ay + o));
      for (let by2 = 0; by2 < this.brush; by2++) for (let bx2 = 0; bx2 < this.brush; bx2++) mark(Math.floor(q.x) + bx2, Math.floor(q.y) + by2);
    }
    ctx.fillStyle = pal.shadow;
    const shaded = /* @__PURE__ */ new Set();
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      if (!shadow[y * sw + x]) continue;
      shaded.add((by + y) * 65536 + bx + x);
      if (!(this.depth[y * bw + x] > 0)) ctx.fillRect(bx + x, by + y, 1, 1);
    }
    this.wasShadow = shaded;
    const sideOn = this.tiltA > 0.6;
    for (const p of legs) if (!sideOn || !p.near) {
      if (sideOn) continue;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.w, p.w);
    }
    this.paintBody(ctx, b, pal);
    if (sideOn) {
      for (const p of legs) if (p.near) {
        ctx.fillStyle = pal.crease;
        ctx.fillRect(p.x, p.y, p.w, p.w);
      }
    }
    this.paintHead(ctx, b, pal, project, res);
  }
  /** A spine point with the tail twitch applied (before any projection). */
  spinePoint(b, i) {
    const p = b.pts[i], f = b.forward(i), tw = b.tailOffset(i);
    return { x: p.x - f.y * tw, y: p.y + f.x * tw };
  }
  /** Size the work area to cover the drawn body, its feet and its shadow. */
  frame(b, project, res) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const take = (x, y) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };
    for (let i = 0; i < SPINE; i++) {
      const p = b.pts[i];
      take(p.x * res, p.y * res);
      const q = project(p.x, p.y, b.z[i], b.width(i) * flatness(i), i > HIP);
      take(q.x, q.y);
    }
    const pad = Math.ceil((this.tiltA > 0 ? 18 : 10) * res);
    this.bx = Math.floor(minX) - pad;
    this.by = Math.floor(minY) - pad;
    this.bw = Math.ceil(maxX) + 2 * pad - this.bx;
    this.bh = Math.ceil(maxY) + 2 * pad - this.by;
    const size = this.bw * this.bh;
    if (this.depth.length < size) {
      this.depth = new Float32Array(size);
      this.seg = new Int16Array(size);
      this.lat = new Float32Array(size);
      this.up = new Float32Array(size);
    }
    this.depth.fill(0, 0, size);
  }
  rasteriseBody(b, project, res) {
    for (let i = SPINE - 1; i >= 0; i--) {
      const sp = this.spinePoint(b, i);
      const f = b.forward(i);
      const z = b.z[i];
      const ra = b.width(i) * b.breathScale(i) * b.squeeze[i], fl = flatness(i);
      const mid = i <= 4 ? b.width(2) * b.breathScale(2) * FLAT_HEAD : ra * fl;
      const { x: cx, y: cy } = project(sp.x, sp.y, z, mid, i > HIP);
      const taper = i > HIP ? 1 - TAIL_TAPER * this.tiltA * ((i - HIP) / (SPINE - 1 - HIP)) : 1;
      const r = Math.max(ra * taper * (1 + NEARER * Math.max(0, z)), i > HIP && this.tiltA > 0 ? 0.6 : 0) * res;
      const ry = r * Math.sqrt(this.tiltCos ** 2 + (fl * this.tiltSin) ** 2);
      const hold = this.holdEdges ? EDGE_HOLD : 0;
      ellipse(cx, cy, r * (1 + hold), ry * (1 + hold), (x, y, dx, dy, d2h) => {
        const lx = x - this.bx, ly = y - this.by;
        if (lx < 0 || ly < 0 || lx >= this.bw || ly >= this.bh) return;
        const d2 = d2h * (1 + hold) ** 2;
        if (d2 > (1 - hold) ** 2 && !this.wasOn.has(y * 65536 + x)) return;
        const depth = Math.max(1e-3, 1 - Math.sqrt(d2));
        const k = ly * this.bw + lx;
        if (depth > this.depth[k]) {
          this.depth[k] = depth;
          this.seg[k] = i;
          this.lat[k] = (f.x * dy - f.y * dx) / (r + 1e-3);
          this.up[k] = -dy / (ry + 1e-3);
        }
      });
    }
  }
  /**
   * A neck. The back of the head and the front of the shoulders are discs wide enough to
   * meet across it, so at most angles the head ran straight into the body. Whatever drew
   * them, pixels in the neck that lie further from the spine than a neck's half-width go.
   */
  carveNeck(b, project, res) {
    const { bw, bh, bx, by, depth } = this;
    const FIRST = 3, LAST = 9;
    const q = [];
    for (let i = FIRST; i <= LAST; i++) q.push(project(b.pts[i].x, b.pts[i].y, b.z[i], b.width(i) * flatness(i)));
    const half = (s) => s < 4.4 || s > 7.6 ? Infinity : s < 5 ? lerp(2, NECK_HALF, (s - 4.4) / 0.6) : s > 7 ? lerp(NECK_HALF, 1.9, (s - 7) / 0.6) : NECK_HALF;
    const c = q[6 - FIRST], reach = 5 * res;
    for (let y = Math.max(0, Math.floor(c.y - reach) - by); y <= Math.min(bh - 1, Math.ceil(c.y + reach) - by); y++) {
      for (let x = Math.max(0, Math.floor(c.x - reach) - bx); x <= Math.min(bw - 1, Math.ceil(c.x + reach) - bx); x++) {
        const k = y * bw + x;
        if (depth[k] <= 0) continue;
        const px = bx + x + 0.5, py = by + y + 0.5;
        let best = Infinity, s = 0;
        for (let j = 0; j < q.length - 1; j++) {
          const ax = q[j].x, ay = q[j].y, ex = q[j + 1].x - ax, ey = q[j + 1].y - ay;
          const len2 = ex * ex + ey * ey || 1;
          const u = Math.max(0, Math.min(1, ((px - ax) * ex + (py - ay) * ey) / len2));
          const d2 = (px - ax - ex * u) ** 2 + (py - ay - ey * u) ** 2;
          if (d2 < best) {
            best = d2;
            s = FIRST + j + u;
          }
        }
        if (Math.sqrt(best) / res > half(s)) depth[k] = 0;
      }
    }
  }
  /**
   * Side-on, the top of the head is a small dome: its top row is trimmed to a few pixels
   * over the crown, so the head rounds off rather than running flat to the snout.
   */
  narrowDome(b, project, res) {
    const { bw, bh, bx, depth, seg } = this;
    const crown = project(b.pts[2].x, b.pts[2].y, b.z[2], b.width(2) * FLAT_HEAD).x - bx;
    const keep = DOME * res;
    for (let y = 0; y < bh; y++) {
      let any = false;
      for (let x = 0; x < bw; x++) {
        const k = y * bw + x;
        if (depth[k] <= 0 || seg[k] > 4 || y > 0 && depth[k - bw] > 0) continue;
        any = true;
        if (Math.abs(x + 0.5 - crown) > keep / 2) depth[k] = 0;
      }
      if (any) break;
    }
    const s = Math.sign(Math.cos(b.headAngle)) || 1;
    let front = -1;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = y * bw + x;
      if (depth[k] > 0 && seg[k] <= 1 && (front < 0 || x * s > front * s)) front = x;
    }
    if (front < 0 || front + s < 0 || front + s >= bw) return;
    let rows = 0;
    for (let y = bh - 1; y >= 0 && rows < 2; y--) {
      const k = y * bw + front;
      if (depth[k] <= 0 || seg[k] > 1) continue;
      const n = k + s;
      this.depth[n] = depth[k] * 0.5;
      this.seg[n] = 0;
      this.lat[n] = this.lat[k];
      this.up[n] = this.up[k];
      rows++;
    }
  }
  /**
   * A pointed snout. The discs of the head end in a flat front a few pixels wide, which at
   * this size reads as a square muzzle; trimming the corners off the front two rows keeps
   * the tip to a pixel or two with a slope back to the jaw.
   */
  taperSnout(b, project, res) {
    const { bw, bh, bx, by, depth, seg } = this;
    const fx = Math.cos(b.headAngle), fy = Math.sin(b.headAngle);
    const c = project(b.pts[0].x, b.pts[0].y, b.z[0], b.width(2) * FLAT_HEAD);
    const head = [];
    let tmax = -Infinity;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = y * bw + x;
      if (depth[k] <= 0 || seg[k] > 2) continue;
      head.push(k);
      tmax = Math.max(tmax, (bx + x + 0.5 - c.x) * fx + (by + y + 0.5 - c.y) * fy);
    }
    for (const k of head) {
      const dx = bx + k % bw + 0.5 - c.x, dy = by + Math.floor(k / bw) + 0.5 - c.y;
      const back = (tmax - (dx * fx + dy * fy)) / res, side = Math.abs(dx * fy - dy * fx) / res;
      if (back < 0.9 && side > 0.7 || back < 1.9 && side > 1.4) depth[k] = 0;
    }
    const on = (x, y) => x >= 0 && y >= 0 && x < bw && y < bh && depth[y * bw + x] > 0;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = y * bw + x;
      if (depth[k] <= 0 || seg[k] > 5) continue;
      if ((on(x - 1, y) ? 1 : 0) + (on(x + 1, y) ? 1 : 0) + (on(x, y - 1) ? 1 : 0) + (on(x, y + 1) ? 1 : 0) <= 1) depth[k] = 0;
    }
  }
  paintBody(ctx, b, pal) {
    const { bw, bh, bx, by, depth, lat, seg } = this;
    const on = /* @__PURE__ */ new Set(), lits = /* @__PURE__ */ new Map();
    const bend = this.bend;
    for (let i = 0; i < SPINE; i++) {
      const a = b.z[Math.max(0, i - 2)], c = b.z[Math.min(SPINE - 1, i + 2)];
      bend[i] = b.z[i] - (a + c) / 2;
    }
    if (Math.abs(this.light) > 0.12) this.shadeSide = Math.sign(this.light);
    const light = this.shadeSide * Math.max(Math.abs(this.light), MIN_LIGHT);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = y * bw + x;
      if (depth[k] <= 0) continue;
      const side = lat[k] * light, l = this.tiltA > 0 ? lerp(side, this.up[k] + 0.25, this.tiltA) : side;
      const v = l + SHADE_EDGE, key = (by + y) * 65536 + (bx + x);
      const lit = !this.holdEdges ? v > 0 : v > SHADE_HOLD ? true : v < -SHADE_HOLD ? false : this.wasLit.get(key) ?? v > 0, d = bend[seg[k]];
      on.add(key);
      lits.set(key, lit);
      const rim = this.tiltA > 0.6 && lit && (y === 0 || depth[k - bw] <= 0);
      ctx.fillStyle = lit ? d > 0.5 || rim ? pal.crest : pal.base : d < -0.5 ? pal.crease : pal.shade;
      ctx.fillRect(bx + x, by + y, 1, 1);
    }
    this.wasOn = on;
    this.wasLit = lits;
  }
  paintHead(ctx, b, pal, project, res) {
    const a = b.headAngle;
    const fx = Math.cos(a), fy = Math.sin(a);
    const lx = fy, ly = -fx;
    const at = (k, side) => {
      const p = b.pts[k];
      const q = project(p.x + lx * side, p.y + ly * side, b.z[k], b.width(k) * FLAT_HEAD * 1.5);
      return { x: Math.floor(q.x), y: Math.floor(q.y) };
    };
    const px = (p, c, w = this.fine) => {
      ctx.fillStyle = c;
      ctx.fillRect(p.x, p.y, w, w);
    };
    const s0 = (1 + NEARER * Math.max(0, b.z[0])) * res;
    const hc = project(b.pts[2].x, b.pts[2].y, b.z[2], b.width(2) * FLAT_HEAD);
    this.headAt = { x: hc.x, y: hc.y };
    const onHead = (p) => {
      const ix = p.x - this.bx, iy = p.y - this.by;
      return ix >= 0 && iy >= 0 && ix < this.bw && iy < this.bh && this.depth[iy * this.bw + ix] > 0;
    };
    const eyeAt = (k, side) => {
      let off = b.width(k) - 0.5, e = at(k, side * off);
      while (!onHead(e) && off > 0.3) {
        off -= 0.35;
        e = at(k, side * off);
      }
      return e;
    };
    const held = (slot, k, side) => {
      const p = b.pts[k], off = b.width(k) - 0.5;
      const want = project(p.x + lx * side * off, p.y + ly * side * off, b.z[k], b.width(k) * FLAT_HEAD * 1.5);
      const prev = this.eyes[slot];
      if (this.steadyHead && prev && Math.abs(want.x - (prev.x + 0.5)) < 0.9 && Math.abs(want.y - (prev.y + 0.5)) < 0.9 && onHead(prev)) return prev;
      return eyeAt(k, side);
    };
    const left = held(0, 3, 1);
    let right = held(1, 3, -1);
    for (const k of [4, 2]) if (right.x === left.x && right.y === left.y) right = eyeAt(k, -1);
    this.eyes = [left, right];
    const closed = b.lid > 0.55, col = closed ? pal.shade : pal.eye;
    const near = left.y >= right.y ? left : right;
    const sideOn = this.tiltA > 0.6;
    if (sideOn) {
      for (const k of [0.6, 1.4, 2.2]) {
        const j = project(b.pts[0].x - fx * k, b.pts[0].y - fy * k, b.z[0], b.width(2) * FLAT_HEAD * 0.75);
        const q = { x: Math.floor(j.x), y: Math.floor(j.y) };
        if (onHead(q)) px(q, pal.crease);
      }
    }
    for (const [e, side] of [[left, 1], [right, -1]]) {
      if (sideOn && e !== near) continue;
      if (sideOn) {
        const s = Math.sign(fx) || 1, w = this.brush;
        let ex = Math.floor(this.headAt.x - s * 0.5 * res), ey = Math.floor(this.headAt.y) - w;
        for (let k = 0; k < 3 && !(onHead({ x: ex, y: ey }) && onHead({ x: ex - s * w, y: ey }) && onHead({ x: ex, y: ey - w })); k++) ey += 1;
        px({ x: ex, y: ey }, pal.eye, w);
        if (b.lid > 0.9) px({ x: ex - s * w, y: ey }, pal.eye, w);
        continue;
      }
      if (this.eyeStyle === "dot") {
        px(e, col, this.brush);
        continue;
      }
      if (this.eyeStyle === "bulge") {
        px(e, col);
        const out = at(3, side * (b.width(3) + 0.6));
        if (!onHead(out)) px(out, col);
        continue;
      }
      let best = e, bestOn = -1;
      for (const [ox, oy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
        let on = 0;
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (onHead({ x: e.x + ox + dx, y: e.y + oy + dy })) on++;
        if (on > bestOn) {
          bestOn = on;
          best = { x: e.x + ox, y: e.y + oy };
        }
      }
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px({ x: best.x + dx, y: best.y + dy }, col);
      if (this.eyeStyle === "glint" && !closed) px(best, pal.glint);
    }
    const tip = project(b.pts[0].x + fx * 0.9, b.pts[0].y + fy * 0.9, b.z[0], b.width(2) * FLAT_HEAD);
    if (b.mouth > 0.35) {
      px({ x: Math.floor(tip.x), y: Math.floor(tip.y) }, pal.tongue);
      px({ x: Math.floor(tip.x + lx * 1.1 * s0), y: Math.floor(tip.y + ly * 1.1 * s0) }, pal.shade);
      px({ x: Math.floor(tip.x - lx * 1.1 * s0), y: Math.floor(tip.y - ly * 1.1 * s0) }, pal.shade);
    }
    const t = b.tongue;
    if (t) {
      const ext = Math.sin(t.t * Math.PI);
      if (t.kind === "flick") {
        const len = (1 + ext * 2.4) * s0;
        for (let s = 0.6; s <= len; s += 0.6) px({ x: Math.floor(tip.x + fx * s), y: Math.floor(tip.y + fy * s) }, pal.tongue);
      } else {
        const eye = project(b.pts[3].x + lx * t.side * b.width(3), b.pts[3].y + ly * t.side * b.width(3), b.z[3], b.width(3) * FLAT_HEAD);
        const u = ext;
        const mx = tip.x + (eye.x - tip.x) * u + fx * 1.2 * s0 * Math.sin(u * Math.PI);
        const my = tip.y + (eye.y - tip.y) * u + fy * 1.2 * s0 * Math.sin(u * Math.PI);
        px({ x: Math.floor(tip.x + fx * 0.8 * s0), y: Math.floor(tip.y + fy * 0.8 * s0) }, pal.tongue);
        px({ x: Math.floor(mx), y: Math.floor(my) }, pal.tongue);
        px({ x: Math.floor((mx + tip.x) / 2 + fx * s0), y: Math.floor((my + tip.y) / 2 + fy * s0) }, pal.tongue);
      }
    }
  }
  legPixels(b, pal, project, snaps, res) {
    const out = [];
    for (const leg of b.legs) this.legToPixels(b, leg, pal, out, project, snaps, res);
    return out;
  }
  legToPixels(b, leg, pal, out, project, snaps, res) {
    const lift = leg.lift;
    const f = b.forward(leg.def.seg);
    const side = leg.def.side;
    const ox = -f.y * side, oy = f.x * side;
    const c = side * this.light + SHADE_EDGE > 0 ? pal.base : pal.shade;
    const seen = /* @__PURE__ */ new Set();
    const zh = b.z[leg.def.seg], zf = b.footZ(leg), zk = (zh + zf) / 2;
    const wh = b.width(leg.def.seg);
    let hip = project(leg.hip.x, leg.hip.y, zh, wh * FLAT_BODY * 0.6), knee = project(leg.knee.x, leg.knee.y, zk, wh * FLAT_BODY * 1.2, true), foot = project(leg.foot.x, leg.foot.y, zf, 0, true);
    const near = oy > 0;
    if (this.stableLegs) {
      const prev = snaps.get(leg);
      const sticky = leg !== b.reacher;
      const hold = (v, k) => sticky && prev && Math.abs(v - (prev[k] + 0.5)) < 0.9 ? prev[k] : Math.floor(v);
      const s = [hold(hip.x, 0), hold(hip.y, 1), hold(knee.x, 2), hold(knee.y, 3), hold(foot.x, 4), hold(foot.y, 5)];
      snaps.set(leg, s);
      hip = { x: s[0] + 0.5, y: s[1] + 0.5 };
      knee = { x: s[2] + 0.5, y: s[3] + 0.5 };
      foot = { x: s[4] + 0.5, y: s[5] + 0.5 };
    }
    const put = (x, y, l, z, w) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const key = iy * 100003 + ix;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ x: ix, y: iy, c, lift: l, z, near, w });
    };
    const line = (ax, ay, cx, cy, l0, l1, z0, z1, w = this.brush) => {
      if (this.stableLegs) {
        let x = Math.floor(ax), y = Math.floor(ay);
        const x1 = Math.floor(cx), y1 = Math.floor(cy);
        const dx = Math.abs(x1 - x), dy = -Math.abs(y1 - y), sx = x < x1 ? 1 : -1, sy = y < y1 ? 1 : -1;
        const n2 = Math.max(dx, -dy) || 1;
        let err = dx + dy, i = 0;
        for (; ; ) {
          const u = i++ / n2;
          put(x, y, l0 + (l1 - l0) * u, z0 + (z1 - z0) * u, w);
          if (x === x1 && y === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) {
            err += dy;
            x += sx;
          }
          if (e2 <= dx) {
            err += dx;
            y += sy;
          }
        }
        return;
      }
      const n = Math.max(1, Math.ceil(Math.hypot(cx - ax, cy - ay) * 2));
      for (let s = 0; s <= n; s++) {
        const u = s / n;
        put(ax + (cx - ax) * u, ay + (cy - ay) * u, l0 + (l1 - l0) * u, z0 + (z1 - z0) * u, w);
      }
    };
    line(hip.x, hip.y, knee.x, knee.y, 0, lift * 0.5, zh, zk);
    line(knee.x, knee.y, foot.x, foot.y, lift * 0.5, lift, zk, zf);
    if (this.tiltA > 0.6 && near && foot.y - hip.y > res) {
      put(foot.x - this.fine, foot.y + this.fine, 0, zf, this.fine);
      put(foot.x + this.fine, foot.y + this.fine, 0, zf, this.fine);
      return;
    }
    if (lift > 0.25) return;
    const fwdBias = leg.def.front ? Math.atan2(f.y, f.x) : Math.atan2(-f.y, -f.x);
    const dir = this.lockToes ? leg.toe : blendAngle(Math.atan2(oy, ox), fwdBias, leg.def.front ? 0.5 : 0.35);
    for (const spread of [-0.75, 0.75]) {
      line(foot.x, foot.y, foot.x + Math.cos(dir + spread) * 1.2 * res, foot.y + Math.sin(dir + spread) * 1.2 * res, 0, 0, zf, zf, this.fine);
    }
  }
};
function blendAngle(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

// src/engine/zzz.ts
var Z_EVERY = 1.6;
var Z_LIFE = 2.8;
var HEART = [[".#.#.", "#####", ".###.", "..#.."], [".#.#.", "#####", "#####", ".###.", "..#.."]];
var BEAT = 1.1;
var BANG = ["##", "##", "##", "##", "..", "##"];
var GLYPHS = [
  ["####", "..#.", ".#..", "####"],
  ["#####", "...#.", "..#..", ".#...", "#####"],
  ["######", "....#.", "...#..", "..#...", ".#....", "######"]
];
var CELL2 = 2 / 3;
var Zzz = class {
  constructor(win) {
    this.win = win;
    this.canvas = win.createEl("canvas");
    this.canvas.className = "pixel-pet-zzz";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ctx = this.canvas.getContext("2d");
  }
  zs = [];
  lastZ = 0;
  /** The heart: where it is (CSS px), and how far it has faded in, 0..1. */
  heart = { x: 0, y: 0, shown: 0 };
  /** The "!": where, since when (s), and how far it has faded in. */
  bang = { x: 0, y: 0, since: 0, shown: 0 };
  last = 0;
  canvas;
  ctx;
  drawn = false;
  attach() {
    this.win.document.body.appendChild(this.canvas);
    this.resize();
  }
  destroy() {
    this.canvas.remove();
  }
  resize() {
    const dpr = this.win.devicePixelRatio || 1, w = this.win.innerWidth, h = this.win.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }
  /**
   * Draw (and, while asleep, keep sending up) Z's from `asleep` — or, while it's being
   * petted, the heart over `petted` — the head, CSS px; or let them fade out. `px` is the
   * size of one of the gecko's pixels, CSS px.
   */
  draw(pal, asleep, petted, now, px, startled = null) {
    const t = now / 1e3;
    if (asleep && t - this.lastZ > Z_EVERY) {
      this.lastZ = t;
      this.zs.push({ born: t, x: asleep.x - 3, y: asleep.y, side: asleep.side ?? 1 });
    }
    const h = this.heart, dt = Math.min(0.1, Math.max(0, t - this.last));
    this.last = t;
    if (petted) {
      h.x = petted.x;
      h.y = petted.y;
    }
    h.shown = Math.max(0, Math.min(1, h.shown + (petted ? dt / 0.3 : -dt / 0.5)));
    const k = this.bang;
    if (startled) {
      if (!k.shown) k.since = t;
      k.x = startled.x;
      k.y = startled.y;
      k.shown = 1;
    } else k.shown = Math.max(0, k.shown - dt / 0.25);
    this.zs = this.zs.filter((z) => t - z.born < Z_LIFE);
    const g = this.ctx;
    if (!this.zs.length && !h.shown && !k.shown) {
      if (this.drawn) {
        g.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawn = false;
      }
      return;
    }
    const dpr = this.win.devicePixelRatio || 1, cell = Math.max(1, Math.round(px * CELL2 * dpr));
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.fillStyle = pal.ink;
    for (const z of this.zs) {
      const a = (t - z.born) / Z_LIFE, glyph = GLYPHS[Math.min(GLYPHS.length - 1, Math.floor(a * GLYPHS.length))];
      const zx = Math.round((z.x + (a * 14 + Math.sin(a * 5) * 3) * z.side) * dpr / cell), zy = Math.round((z.y - a * 26 - glyph.length) * dpr / cell);
      g.globalAlpha = (a < 0.15 ? a / 0.15 : 1 - (a - 0.15) / 0.85) * 0.75;
      glyph.forEach((row, gy) => {
        for (let gx = 0; gx < row.length; gx++) if (row[gx] === "#") g.fillRect((zx + gx) * cell, (zy + gy) * cell, cell, cell);
      });
    }
    if (h.shown > 0) {
      const beat = t % BEAT / BEAT < 0.22, glyph = HEART[beat ? 1 : 0];
      const hx = Math.round(h.x * dpr / cell - glyph[0].length / 2), hy = Math.round(h.y * dpr / cell) - glyph.length;
      g.globalAlpha = h.shown * (beat ? 0.5 : 0.4);
      glyph.forEach((row, gy) => {
        for (let gx = 0; gx < row.length; gx++) if (row[gx] === "#") g.fillRect((hx + gx) * cell, (hy + gy) * cell, cell, cell);
      });
    }
    if (k.shown > 0) {
      const jump = t - k.since < 0.08 ? 2 : t - k.since < 0.16 ? 1 : 0;
      const bx = Math.round(k.x * dpr / cell) - 1, by = Math.round(k.y * dpr / cell) - BANG.length - jump;
      g.globalAlpha = k.shown * 0.75;
      BANG.forEach((row, gy) => {
        for (let gx = 0; gx < row.length; gx++) if (row[gx] === "#") g.fillRect((bx + gx) * cell, (by + gy) * cell, cell, cell);
      });
    }
    g.globalAlpha = 1;
    this.drawn = true;
  }
};

// src/engine/surroundings.ts
var PRINT_LIFE = 5e3;
var PRINT_ALPHA = 0.28;
var INK_PER_STEP = 0.22;
var TEXT_ROOTS = ".cm-content, .markdown-preview-view";
var Footprints = class {
  constructor(win) {
    this.win = win;
  }
  prints = [];
  ink = /* @__PURE__ */ new Map();
  /** The colour of the note text at a CSS point, or null if there is none there. */
  textColourAt(x, y) {
    const el = this.win.document.elementFromPoint(x, y);
    if (!el || !el.closest(TEXT_ROOTS)) return null;
    const m = this.win.getComputedStyle(el).color.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
  }
  /** The foot stepped in the text: it is inked. */
  dip(leg, rgb) {
    this.ink.set(leg, { rgb, left: 1 });
  }
  /** The foot came down off the text at (x, y) art px: leave a print if it is inked. */
  step(leg, x, y, angle, now) {
    const ink = this.ink.get(leg);
    if (!ink || ink.left <= 0.05) return;
    this.prints.push({ x, y, angle, rgb: ink.rgb, alpha: PRINT_ALPHA * ink.left, born: now });
    ink.left -= INK_PER_STEP;
  }
  /** The page scrolled under these prints (art px). */
  shift(dx, dy, inside) {
    this.prints = this.prints.filter((p) => {
      if (!inside(p.x, p.y)) return true;
      p.x += dx;
      p.y += dy;
      return inside(p.x, p.y);
    });
  }
  get active() {
    return this.prints.length > 0;
  }
  draw(g, res, now) {
    this.prints = this.prints.filter((p) => now - p.born < PRINT_LIFE);
    const s = Math.ceil(res);
    for (const p of this.prints) {
      const a = p.alpha * (1 - (now - p.born) / PRINT_LIFE);
      g.fillStyle = `rgba(${p.rgb[0]}, ${p.rgb[1]}, ${p.rgb[2]}, ${a.toFixed(3)})`;
      for (const [d, da] of [[0, 0], [1.2, -0.75], [1.2, 0.75]]) {
        g.fillRect(Math.floor((p.x + Math.cos(p.angle + da) * d) * res), Math.floor((p.y + Math.sin(p.angle + da) * d) * res), s, s);
      }
    }
  }
};
var TOUCH = "pixel-pet-touch";
var TOUCH_DEPTH = 6;
var HoverSim = class {
  constructor(win) {
    this.win = win;
    this.sheet = win.createEl("style");
    this.sheet.id = "pixel-pet-hover-sim";
  }
  sheet;
  touched = /* @__PURE__ */ new Set();
  attach() {
    this.win.document.head.appendChild(this.sheet);
    this.rebuild();
  }
  destroy() {
    this.clear();
    this.sheet.remove();
  }
  /** Copy every :hover rule in the loaded styles so that the marker class triggers it too. */
  rebuild() {
    const out = [];
    const W = this.win;
    const walk = (rules, wrap) => {
      for (const r of Array.from(rules)) {
        if (r instanceof W.CSSStyleRule) {
          const sr = r;
          if (sr.selectorText.includes(":hover") && !sr.selectorText.includes("pixel-pet")) {
            out.push(wrap(`${sr.selectorText.replace(/:hover/g, `.${TOUCH}`)} { ${sr.style.cssText} }`));
          }
        } else if (r instanceof W.CSSMediaRule) {
          const mr = r;
          walk(mr.cssRules, (s) => wrap(`@media ${mr.conditionText} { ${s} }`));
        } else if (r instanceof W.CSSSupportsRule) {
          const su = r;
          walk(su.cssRules, (s) => wrap(`@supports ${su.conditionText} { ${s} }`));
        } else if ("cssRules" in r && r.cssRules) {
          walk(r.cssRules, wrap);
        }
      }
    };
    for (const sheet of Array.from(this.win.document.styleSheets)) {
      if (sheet.ownerNode === this.sheet) continue;
      try {
        walk(sheet.cssRules, (s) => s);
      } catch {
      }
    }
    this.sheet.textContent = out.join("\n");
  }
  /** The elements under these CSS points (and a few of their ancestors) are hovered; others not. */
  touch(points) {
    const doc = this.win.document, now = /* @__PURE__ */ new Set();
    for (const p of points) {
      let el = doc.elementFromPoint(p.x, p.y);
      for (let d = 0; el && el !== doc.body && d < TOUCH_DEPTH; d++, el = el.parentElement) now.add(el);
    }
    for (const el of this.touched) if (!now.has(el)) el.classList.remove(TOUCH);
    for (const el of now) if (!this.touched.has(el)) el.classList.add(TOUCH);
    this.touched = now;
  }
  clear() {
    this.touch([]);
  }
};
var BIG_DELETE = 40;
var BIG_PASTE = 80;
var Happenings = class {
  constructor(win, h) {
    this.win = win;
    this.h = h;
  }
  off = [];
  scrollPos = /* @__PURE__ */ new WeakMap();
  /** Scrollers seen, checked every frame too (see poll). */
  scrollers = /* @__PURE__ */ new Set();
  modalOpen = false;
  /** Has `el` scrolled since last seen? Report it. */
  check(el) {
    const prev = this.scrollPos.get(el), now = [el.scrollLeft, el.scrollTop];
    this.scrollPos.set(el, now);
    if (prev && (prev[0] !== now[0] || prev[1] !== now[1])) this.h.scroll(el.getBoundingClientRect(), now[0] - prev[0], now[1] - prev[1]);
  }
  /**
   * Every frame: the scrollers seen, checked for movement. Scroll events can come late or
   * in bursts — a fling on a phone, say — and the gecko should ride the page frame by frame.
   */
  poll() {
    for (const el of this.scrollers) {
      if (!el.isConnected) {
        this.scrollers.delete(el);
        continue;
      }
      this.check(el);
    }
  }
  attach() {
    const doc = this.win.document;
    const checkModal = () => {
      const m = doc.querySelector(".modal-container .modal, .modal-container .prompt");
      if (!!m !== this.modalOpen) {
        this.modalOpen = !!m;
        this.h.modal(m ? m.getBoundingClientRect() : null);
      }
    };
    let noticeObs = null, watched = null;
    const watchNotices = () => {
      const box = doc.querySelector(".notice-container");
      if (!box || box === watched) return;
      noticeObs?.disconnect();
      watched = box;
      noticeObs = new MutationObserver((muts) => {
        for (const m of muts) m.addedNodes.forEach((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) this.win.setTimeout(() => this.h.notice(n.getBoundingClientRect(), n), 50);
        });
      });
      noticeObs.observe(box, { childList: true });
      for (const n of Array.from(box.children)) this.win.setTimeout(() => this.h.notice(n.getBoundingClientRect(), n), 50);
    };
    const bodyObs = new MutationObserver(() => {
      checkModal();
      watchNotices();
    });
    bodyObs.observe(doc.body, { childList: true });
    watchNotices();
    this.off.push(() => {
      bodyObs.disconnect();
      noticeObs?.disconnect();
    });
    const on = (type, fn) => {
      this.win.addEventListener(type, fn, { capture: true, passive: true });
      this.off.push(() => this.win.removeEventListener(type, fn, { capture: true }));
    };
    on("dragstart", (e) => this.h.drag({ x: e.clientX, y: e.clientY }));
    on("drag", (e) => {
      if (e.clientX || e.clientY) this.h.drag({ x: e.clientX, y: e.clientY });
    });
    on("dragend", () => this.h.drag(null));
    on("drop", () => this.h.drag(null));
    on("scroll", (e) => {
      const el = e.target;
      if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
      this.scrollers.add(el);
      this.check(el);
    });
    const prime = (e) => {
      for (let el = e.target; el; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) {
          if (!this.scrollPos.has(el)) this.scrollPos.set(el, [el.scrollLeft, el.scrollTop]);
          this.scrollers.add(el);
        }
      }
    };
    on("wheel", prime);
    on("pointerdown", prime);
    on("touchstart", prime);
    const bigSelection = () => {
      const sel = doc.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount || sel.toString().length < BIG_DELETE) return null;
      const r = sel.getRangeAt(0).getBoundingClientRect();
      return r.width || r.height ? { x: r.left + r.width / 2, y: r.top + Math.min(r.height, 40) / 2 } : null;
    };
    on("keydown", (e) => {
      if (e.key !== "Backspace" && e.key !== "Delete") return;
      const at = bigSelection();
      if (at) this.h.crash(at.x, at.y);
    });
    on("cut", () => {
      const at = bigSelection();
      if (at) this.h.crash(at.x, at.y);
    });
    on("paste", (e) => {
      if ((e.clipboardData?.getData("text/plain").length ?? 0) >= BIG_PASTE) this.h.pasted();
    });
  }
  detach() {
    for (const f of this.off) f();
    this.off = [];
  }
};

// src/engine/world.ts
var SURFACE_SELECTORS = [
  ".workspace-ribbon",
  ".workspace-split.mod-left-split",
  ".workspace-split.mod-right-split",
  ".workspace-leaf",
  ".workspace-tab-header-container",
  ".status-bar",
  ".titlebar",
  // Mobile: slide-out drawers, the bottom navigation bar and the editing toolbar.
  ".workspace-drawer",
  ".mobile-navbar",
  ".mobile-toolbar",
  ".view-header"
];
var COLUMN_SELECTORS = [".cm-sizer", ".markdown-preview-sizer", ".ProseMirror"];
var COVER_SELECTORS = [
  [".workspace-ribbon", 8],
  [".workspace-split.mod-left-split", 40],
  [".workspace-split.mod-right-split", 40],
  [".workspace-drawer", 40]
];
var HEIGHT_SELECTORS = [
  [".view-header", 4],
  [".status-bar", 5],
  [".workspace-split.mod-left-split", 6],
  [".workspace-split.mod-right-split", 6],
  [".workspace-drawer", 6],
  [".workspace-tab-header-container", 7],
  [".mobile-navbar", 7],
  [".mobile-toolbar", 7],
  [".workspace-ribbon", 8],
  [".titlebar", 8],
  [".workspace-tab-header", 10]
];
var TEXT_Z = 4;
var HEADING_Z = 5;
var TEXT_ROOTS2 = ".cm-content, .markdown-preview-view";
var MAX_TEXT_NODES = 1500;
var MAX_TEXT_RECTS = 800;
var World = class {
  constructor(win) {
    this.win = win;
  }
  px = 3;
  bounds = { x: 0, y: 0, w: 100, h: 100 };
  surfaces = [];
  columns = [];
  /** Panels the gecko can hide under. */
  covers = [];
  /** Code blocks and callouts in the note: flat stones it can nap on. */
  rocks = [];
  /** Pictures in notes on screen: warm spots to bask on (art px). */
  warm = [];
  /** Find-in-note matches on screen, in reading order, and which one is current (art px). */
  matches = [];
  /** The open side panels: safe high ground to run to. */
  sidebars = [];
  /** Blocks of text on screen (paragraphs, headings, list runs). */
  text = [];
  /** High spots worth climbing up to and sitting on: tabs and headings. */
  perches = [];
  /** Height of the terrain at each art pixel of the window. */
  heights = new Uint8Array(0);
  hw = 0;
  hh = 0;
  edges = [];
  caret = null;
  /** Where the caret was last seen, even after the editor lost focus. */
  lastCaret = null;
  /** Regions where the layout changed since the last scan (art px). */
  shifts = [];
  prevSignature = /* @__PURE__ */ new Map();
  toArt(r) {
    const p = this.px;
    const x = "left" in r ? r.left : r.x, y = "top" in r ? r.top : r.y;
    const w = "width" in r ? r.width : r.w, h = "height" in r ? r.height : r.h;
    return { x: x / p, y: y / p, w: w / p, h: h / p };
  }
  /** Safe-area insets (notch, home indicator), CSS px. */
  insets() {
    const doc = this.win.document;
    const probe = doc.win.createDiv();
    probe.addClass("pixel-pet-insets-probe");
    doc.body.appendChild(probe);
    const s = getComputedStyle(probe);
    const out = { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
    probe.remove();
    return out;
  }
  scan() {
    const doc = this.win.document;
    const p = this.px;
    const vv = this.win.visualViewport;
    const vh = vv ? Math.min(this.win.innerHeight, vv.height + vv.offsetTop) : this.win.innerHeight;
    const ins = this.insets();
    this.bounds = { x: ins.l / p, y: ins.t / p, w: (this.win.innerWidth - ins.l - ins.r) / p, h: (vh - ins.t - ins.b) / p };
    const surfaces = [];
    const sig = /* @__PURE__ */ new Map();
    SURFACE_SELECTORS.forEach((sel, si) => {
      doc.querySelectorAll(sel).forEach((el, ei) => {
        const r = el.getBoundingClientRect();
        if (r.width < 6 || r.height < 6) return;
        const a = this.toArt(r);
        surfaces.push(a);
        sig.set(`${si}:${ei}`, a);
      });
    });
    this.surfaces = surfaces;
    const columns = [];
    for (const sel of COLUMN_SELECTORS) {
      doc.querySelectorAll(sel).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 20) return;
        const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, this.win.innerHeight);
        if (bottom - top < 20) return;
        columns.push(this.toArt({ x: r.left, y: top, w: r.width, h: bottom - top }));
      });
    }
    this.columns = columns;
    const vw = this.win.innerWidth, wh = this.win.innerHeight;
    const covers = [];
    for (const [sel, minW] of COVER_SELECTORS) {
      doc.querySelectorAll(sel).forEach((el) => {
        const r = el.getBoundingClientRect();
        const visible = (Math.min(r.right, vw) - Math.max(r.left, 0)) * (Math.min(r.bottom, wh) - Math.max(r.top, 0));
        if (r.width / p < minW || r.height / p < 60 || visible < r.width * r.height * 0.8) return;
        covers.push(this.toArt(r));
      });
    }
    this.covers = covers;
    this.sidebars = covers.filter((r) => r.w >= 30 && r.h >= 60);
    this.rocks = this.scanRocks();
    this.warm = this.scanWarm();
    this.scanMatches();
    const mesas = this.scanText();
    this.buildHeights(mesas);
    this.detectShifts(sig);
    this.buildEdges();
    this.scanCaret();
  }
  /** Cheap per-frame caret refresh (only while typing). */
  scanCaret() {
    const doc = this.win.document;
    const cur = doc.querySelector(".cm-focused .cm-cursor-primary, .cm-focused .cm-cursor");
    let r = null;
    if (cur) r = cur.getBoundingClientRect();
    else {
      const sel = doc.getSelection();
      const active = doc.activeElement;
      if (sel && sel.rangeCount && active && (active.isContentEditable || active.tagName === "TEXTAREA")) {
        const rr = sel.getRangeAt(0).getBoundingClientRect();
        if (rr.height > 0) r = rr;
      }
    }
    this.caret = r && r.height > 0 ? { x: (r.left + 1) / this.px, y: (r.top + r.height / 2) / this.px } : null;
    if (this.caret) this.lastCaret = { ...this.caret };
  }
  detectShifts(sig) {
    const shifts = [];
    const prev = this.prevSignature;
    if (prev.size) {
      const tol = 30 / this.px;
      for (const [k, r] of sig) {
        const o = prev.get(k);
        if (!o) {
          shifts.push(r);
          continue;
        }
        const sweep = (a, b, horizontal) => {
          if (Math.abs(a - b) <= tol) return;
          const lo = Math.min(a, b), span = Math.abs(a - b);
          shifts.push(horizontal ? { x: lo, y: Math.min(o.y, r.y), w: span, h: Math.max(o.h, r.h) } : { x: Math.min(o.x, r.x), y: lo, w: Math.max(o.w, r.w), h: span });
        };
        sweep(o.x, r.x, true);
        sweep(o.x + o.w, r.x + r.w, true);
        sweep(o.y, r.y, false);
        sweep(o.y + o.h, r.y + r.h, false);
      }
      for (const [k, o] of prev) if (!sig.has(k)) shifts.push(o);
    }
    const big = shifts.filter((s) => s.w * s.h < this.bounds.w * this.bounds.h * 0.6);
    this.shifts.push(...big);
    this.prevSignature = sig;
  }
  /** Merge the line boxes of visible text into paragraph-sized blocks. Returns the blocks with their heights, in art px. */
  scanText() {
    const doc = this.win.document, vh = this.win.innerHeight;
    const roots = Array.from(doc.querySelectorAll(TEXT_ROOTS2)).filter((r) => !r.parentElement?.closest(TEXT_ROOTS2));
    const range = doc.createRange();
    const lines = [];
    let nodes = 0;
    for (const root of roots) {
      const rr = root.getBoundingClientRect();
      if (rr.bottom < 0 || rr.top > vh || rr.width < 20) continue;
      const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n && nodes < MAX_TEXT_NODES && lines.length < MAX_TEXT_RECTS; n = walker.nextNode()) {
        nodes++;
        if (!n.nodeValue?.trim()) continue;
        range.selectNodeContents(n);
        for (const r of Array.from(range.getClientRects())) {
          if (r.width < 2 || r.bottom < 0 || r.top > vh) continue;
          lines.push({ x: r.left, y: r.top, w: r.width, h: r.height });
        }
      }
    }
    lines.sort((a, b) => a.y - b.y);
    const blocks = [];
    for (const r of lines) {
      const b = blocks.find((b2) => r.y <= b2.y + b2.h + 6 && r.y + r.h >= b2.y - 6 && r.x <= b2.x + b2.w + 12 && r.x + r.w >= b2.x - 12);
      if (!b) {
        blocks.push({ ...r });
        continue;
      }
      const x2 = Math.max(b.x + b.w, r.x + r.w), y2 = Math.max(b.y + b.h, r.y + r.h);
      b.x = Math.min(b.x, r.x);
      b.y = Math.min(b.y, r.y);
      b.w = x2 - b.x;
      b.h = y2 - b.y;
    }
    this.text = blocks.map((b) => this.toArt(b)).filter((b) => !this.coverAt(b.x + b.w / 2, b.y + b.h / 2));
    const sorted = lines.map((l) => l.h).sort((a, b) => a - b);
    const typical = sorted[Math.floor(sorted.length / 2)] ?? 0;
    return blocks.map((b) => {
      const tall = lines.some((l) => l.h > typical * 1.3 && l.y >= b.y - 1 && l.y + l.h <= b.y + b.h + 1 && l.x < b.x + b.w && l.x + l.w > b.x);
      return { ...this.toArt(b), z: tall ? HEADING_Z : TEXT_Z };
    });
  }
  /** Rasterise the terrain: interface parts by selector, then the paragraph mesas. */
  buildHeights(mesas) {
    const doc = this.win.document;
    const w = Math.ceil(this.win.innerWidth / this.px), h = Math.ceil(this.win.innerHeight / this.px);
    if (w * h !== this.heights.length) this.heights = new Uint8Array(w * h);
    else this.heights.fill(0);
    this.hw = w;
    this.hh = h;
    const fill = (r, z) => {
      const x0 = Math.max(0, Math.round(r.x)), x1 = Math.min(w, Math.round(r.x + r.w));
      const y0 = Math.max(0, Math.round(r.y)), y1 = Math.min(h, Math.round(r.y + r.h));
      for (let y = y0; y < y1; y++) for (let x = x0, k = y * w + x0; x < x1; x++, k++) if (this.heights[k] < z) this.heights[k] = z;
    };
    const perches = [];
    for (const [sel, z] of HEIGHT_SELECTORS) {
      doc.querySelectorAll(sel).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 2 || r.height <= 2) return;
        const a = this.toArt(r);
        fill(a, z);
        if (sel === ".workspace-tab-header" && a.w > 12) perches.push(a);
      });
    }
    for (const m of mesas) {
      fill(m, m.z);
      if (m.z === HEADING_Z && m.w > 12) perches.push(m);
    }
    this.perches = perches;
  }
  /** Terrain height at (x, y). */
  groundAt(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    return ix < 0 || iy < 0 || ix >= this.hw || iy >= this.hh ? 0 : this.heights[iy * this.hw + ix];
  }
  buildEdges() {
    const edges = [];
    const add = (x12, y12, x2, y2, inX, inY) => {
      const len = Math.hypot(x2 - x12, y2 - y12);
      if (len < 12) return;
      edges.push({ x1: x12, y1: y12, x2, y2, len, inX, inY });
    };
    const inset = 3.5;
    for (const r of this.surfaces) {
      add(r.x + inset, r.y + inset, r.x + r.w - inset, r.y + inset, 0, 1);
      add(r.x + inset, r.y + r.h - inset, r.x + r.w - inset, r.y + r.h - inset, 0, -1);
      add(r.x + inset, r.y + inset, r.x + inset, r.y + r.h - inset, 1, 0);
      add(r.x + r.w - inset, r.y + inset, r.x + r.w - inset, r.y + r.h - inset, -1, 0);
    }
    const gap = 7;
    for (const c of this.columns) {
      add(c.x - gap, c.y + 4, c.x - gap, c.y + c.h - 4, -1, 0);
      add(c.x + c.w + gap, c.y + 4, c.x + c.w + gap, c.y + c.h - 4, 1, 0);
    }
    for (const t of this.text) {
      if (t.w < 30) continue;
      add(t.x, t.y - 2.5, t.x + t.w, t.y - 2.5, 0, 1);
      add(t.x, t.y + t.h + 2.5, t.x + t.w, t.y + t.h + 2.5, 0, -1);
    }
    const b = this.bounds;
    const x0 = b.x + 5, y0 = b.y + 5, x1 = b.x + b.w - 5, y1 = b.y + b.h - 5;
    add(x0, y0, x1, y0, 0, 1);
    add(x0, y1, x1, y1, 0, -1);
    add(x0, y0, x0, y1, 1, 0);
    add(x1, y0, x1, y1, -1, 0);
    this.edges = edges.filter((e) => this.inBounds((e.x1 + e.x2) / 2, (e.y1 + e.y2) / 2, 2));
  }
  inBounds(x, y, pad = 0) {
    const b = this.bounds;
    return x >= b.x + pad && y >= b.y + pad && x <= b.x + b.w - pad && y <= b.y + b.h - pad;
  }
  clampToBounds(x, y, pad = 6) {
    const b = this.bounds;
    return { x: clamp(x, b.x + pad, b.x + b.w - pad), y: clamp(y, b.y + pad, b.y + b.h - pad) };
  }
  /** The panel covering (x, y), if any. */
  coverAt(x, y) {
    for (const r of this.covers) if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return r;
    return null;
  }
  /** The code block or callout over (x, y), if any. */
  rockAt(x, y) {
    for (const r of this.rocks) if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return r;
    return null;
  }
  /**
   * Code blocks and callouts on screen, in reading view and live preview (where a code
   * block is a run of line elements, merged here into one stone).
   */
  scanWarm() {
    const vw = this.win.innerWidth, vh = this.win.innerHeight, out = [];
    this.win.document.querySelectorAll(".workspace-leaf .markdown-rendered img, .workspace-leaf .cm-content img, .workspace-leaf .ProseMirror img").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 40 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
      const a = this.toArt(r);
      if (!this.coverAt(a.x + a.w / 2, a.y + a.h / 2)) out.push(a);
    });
    return out;
  }
  /** The search matches only: cheap enough to keep up with while you step through them. */
  scanMatches() {
    const vh = this.win.innerHeight, out = [];
    this.win.document.querySelectorAll(".workspace-leaf .obsidian-search-match-highlight, .workspace-leaf .cm-searchMatch").forEach((el) => {
      if (out.length >= 40) return;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.bottom < 0 || r.top > vh) return;
      out.push({ ...this.toArt(r), current: el.matches(".obsidian-search-match-highlight, .cm-searchMatch-selected") });
    });
    this.matches = out.sort((a, b) => a.y - b.y || a.x - b.x);
  }
  scanRocks() {
    const doc = this.win.document, vh = this.win.innerHeight;
    const rects = [];
    doc.querySelectorAll(".workspace-leaf .markdown-rendered pre, .workspace-leaf .callout, .workspace-leaf .HyperMD-codeblock").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.bottom > 0 && r.top < vh) rects.push({ r, kind: el.matches(".callout") ? "callout" : "code block" });
    });
    const out = [];
    for (const { r, kind } of rects.sort((a, b) => a.r.top - b.r.top)) {
      const prev = out[out.length - 1];
      if (prev && Math.abs(prev.x - r.left) < 2 && r.top <= prev.y + prev.h + 2) {
        prev.h = Math.max(prev.h, r.bottom - prev.y);
        prev.w = Math.max(prev.w, r.width);
        continue;
      }
      out.push({ x: r.left, y: r.top, w: r.width, h: r.height, kind });
    }
    return out.map((r) => ({ ...this.toArt(r), kind: r.kind })).filter((r) => r.w >= 16 && r.h >= 6 && !this.coverAt(r.x + r.w / 2, r.y + r.h / 2));
  }
  onText(x, y, pad = 0) {
    for (const r of this.text) if (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) return true;
    return false;
  }
  /** Nearest point of any text block within `within`, or null. */
  nearestText(x, y, within) {
    let best = null, bd = within;
    for (const r of this.text) {
      const px = clamp(x, r.x, r.x + r.w), py = clamp(y, r.y, r.y + r.h);
      const d = Math.hypot(px - x, py - y);
      if (d < bd) {
        bd = d;
        best = { x: px, y: py };
      }
    }
    return best;
  }
  /**
   * The closest way under a panel from (x, y): a point on an edge of the panel that
   * faces the workspace (not the window border), within `range`. With a threat, only
   * entries leading away from it count.
   */
  coverEntry(x, y, range, threat) {
    const b = this.bounds;
    let best = null, bd = range;
    for (const r of this.covers) {
      const sides = [
        { ex: r.x, nx: 1, ny: 0, open: r.x > b.x + 4, size: r.w },
        { ex: r.x + r.w, nx: -1, ny: 0, open: r.x + r.w < b.x + b.w - 4, size: r.w }
      ];
      for (const s of sides) {
        if (!s.open || s.size < 30) continue;
        const ey = clamp(y, r.y + 20, r.y + r.h - 20);
        if (this.coverAt(s.ex - s.nx * 6, ey)) continue;
        const d = Math.hypot(s.ex - x, ey - y);
        if (d > bd) continue;
        if (threat && (s.ex - x) * (x - threat.x) + (ey - y) * (y - threat.y) < 0) continue;
        bd = d;
        best = { x: s.ex, y: ey, nx: s.nx, ny: s.ny, depth: Math.min(s.size - 6, 40) };
      }
    }
    return best;
  }
};

// src/engine/engine.ts
var TICK = 1 / 60;
var HOVER = false;
var PetEngine = class {
  constructor(win, opts) {
    this.win = win;
    this.opts = opts;
    const doc = win.document;
    this.canvas = doc.win.createEl("canvas");
    this.canvas.className = "pixel-pet-overlay";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ctx2d = this.canvas.getContext("2d");
    this.world = new World(win);
    this.input = new InputTracker(win);
    this.grabber = new Grabber(win, {
      hit: (x, y, finger) => this.hits(x, y, finger),
      start: (x, y) => {
        this.body.grab(x / this.opts.px, y / this.opts.px);
        this.brain.pickUp();
        this.buzz(12);
      },
      move: (x, y) => this.body.holdAt(x / this.opts.px, y / this.opts.px),
      end: () => {
        this.splash();
        this.body.release();
        this.brain.putDown();
      }
    });
    this.reactions = new Reactions(win);
    this.prints = new Footprints(win);
    this.hover = new HoverSim(win);
    this.happenings = new Happenings(win, {
      modal: (box) => this.brain?.modalChanged(box ? { x: (box.left + box.width / 2) / this.opts.px, y: (box.top + box.height / 2) / this.opts.px } : null),
      notice: (box, el) => this.brain?.noticed({ x: (box.left + box.width / 2) / this.opts.px, y: (box.bottom + 18) / this.opts.px }, () => el.isConnected),
      drag: (at) => this.brain?.dragged(at ? { x: at.x / this.opts.px, y: at.y / this.opts.px } : null),
      scroll: (box, dx, dy) => this.scrolled(box, dx, dy),
      crash: (x, y) => this.brain?.crash(x / this.opts.px, y / this.opts.px),
      // A fly sometimes comes in with a big paste.
      pasted: () => {
        if (this.allows("fly") && Math.random() < 0.5) this.win.setTimeout(() => this.spawnBug("fly"), 400);
      }
    });
    this.zzz = new Zzz(win);
    this.nibbler = new Nibbler(win);
    this.buildPalettes();
  }
  canvas;
  ctx2d;
  world;
  input;
  grabber;
  reactions;
  prints;
  hover;
  happenings;
  hoverIn = 0;
  swarm = new Swarm();
  particles = new Particles();
  nibbler;
  renderer = new GeckoRenderer();
  zzz;
  body;
  brain;
  pal;
  c;
  raf = 0;
  last = 0;
  acc = 0;
  frame = 0;
  frameAcc = 0;
  scanIn = 0;
  caretIn = 0;
  maintainIn = 0;
  onResize = () => {
    this.resize();
    this.reactions.resize();
    this.zzz.resize();
    this.world.scan();
  };
  onVisibility = () => {
    this.last = performance.now();
  };
  /** Start, optionally placing the gecko at a CSS position instead of walking in. */
  start(at) {
    const doc = this.win.document;
    this.reactions.attach();
    doc.body.appendChild(this.canvas);
    this.reactions.attachTop();
    this.zzz.attach();
    this.world.px = this.opts.px;
    this.resize();
    this.world.scan();
    this.input.attach();
    this.grabber.attach();
    if (HOVER) this.hover.attach();
    this.happenings.attach();
    this.win.addEventListener("resize", this.onResize);
    this.win.visualViewport?.addEventListener("resize", this.onResize);
    doc.addEventListener("visibilitychange", this.onVisibility);
    const b = this.world.bounds;
    if (at) this.body = new Body(at.x / this.opts.px, at.y / this.opts.px, at.heading);
    else this.body = new Body(b.x - 14, b.y + clamp(rand(0.35, 0.7) * b.h, 20, b.h - 20), 0);
    const body = this.body, world = this.world;
    body.ground = (x, y) => body.under && world.coverAt(x, y) ? 0 : world.groundAt(x, y);
    this.c = {
      body: this.body,
      world: this.world,
      input: this.input,
      swarm: this.swarm,
      nibbler: this.nibbler,
      reactions: this.reactions,
      particles: this.particles,
      pal: this.pal,
      opts: this.opts,
      now: performance.now(),
      pointer: null,
      pointerSpeed: 0,
      graph: this.playground(),
      pranks: this.prankable(),
      log: (kind, text) => this.opts.onDiary?.(kind, text)
    };
    this.brain = new Personality(this.c, !at);
    this.last = performance.now();
    this.raf = this.win.requestAnimationFrame(this.tick);
  }
  destroy() {
    this.win.cancelAnimationFrame(this.raf);
    this.input.detach();
    this.grabber.detach();
    this.hover.destroy();
    this.happenings.detach();
    this.win.removeEventListener("resize", this.onResize);
    this.win.visualViewport?.removeEventListener("resize", this.onResize);
    this.win.document.removeEventListener("visibilitychange", this.onVisibility);
    this.nibbler.destroy();
    this.reactions.destroy();
    this.zzz.destroy();
    this.canvas.remove();
  }
  /** Where the gecko is, in CSS px, so a rebuilt engine can carry on from there. */
  pose() {
    const n = this.body.neck;
    return { x: n.x * this.opts.px, y: n.y * this.opts.px, heading: this.body.heading };
  }
  get state() {
    return this.brain?.stateName ?? "off";
  }
  get px() {
    return this.opts.px;
  }
  setOptions(o) {
    Object.assign(this.opts, o);
    if (o.color !== void 0) this.refreshPalette();
    if (o.nibble === false) {
      this.nibbler.clear();
      this.brain?.dropLetter();
    }
    if (o.critters) {
      for (const bug of this.swarm.bugs) if (!this.allows(bug.kind)) bug.alive = false;
    }
    if (o.mischiefMinutes && this.brain) this.brain.mischiefCooldown = Math.min(this.brain.mischiefCooldown, o.mischiefMinutes[1] * 3600);
    if ((o.traits || o.temperament) && this.opts.traits) this.brain?.setNature(this.opts.traits, this.opts.temperament);
  }
  allows(kind) {
    return this.opts.critters?.[kind]?.enabled ?? kind === "fly";
  }
  /** The theme or styles changed: new colours, and new hover styles to copy. */
  refreshPalette() {
    this.buildPalettes();
    if (this.c) this.c.pal = this.pal;
    if (HOVER) this.hover.rebuild();
  }
  /** A different note or tab was opened (both events can fire for one change). */
  noteChanged(asked = false) {
    const now = performance.now();
    if (!asked && now - this.lastNoteChange < 300) return;
    this.lastNoteChange = now;
    this.world.scan();
    const doc = this.win.document;
    const el = asked ? this.shownNote() : doc.querySelector(".workspace-leaf.mod-active .view-content");
    const r = el?.getBoundingClientRect(), px = this.opts.px;
    this.brain?.newSurroundings(r && r.width > 0 ? { x: r.left / px, y: r.top / px, w: r.width / px, h: r.height / px } : null, asked);
  }
  lastNoteChange = 0;
  matchesIn = 0;
  /** The prank targets, in art px. */
  prankable() {
    const p = this.opts.pranks, px = this.opts.px;
    if (!p) return null;
    return { targets: () => p.targets().map((t) => ({ ...t, x: t.x / px, y: t.y / px })) };
  }
  /** The graph's nodes as balls, in art px. */
  playground() {
    const g = this.opts.graph, px = this.opts.px;
    if (!g) return null;
    return {
      balls: () => g.balls().map((b) => ({ id: b.id, x: b.x / px, y: b.y / px, r: b.r / px })),
      push: (id, x, y) => g.push(id, x * px, y * px),
      letGo: (id) => g.letGo(id)
    };
  }
  /**
   * Something scrolled. If the gecko is on it — the note, the file list — it rides along
   * with the page, as do its footprints and any bugs on the page. Carried past the edge
   * it goes out of view, clipped like the page's own content (never more than a body
   * length past it), and once the scrolling stops it hurries back in.
   */
  scrolled(box, dx, dy) {
    this.scrollDirty = true;
    this.scrollAt = performance.now();
    const b = this.body, px = this.opts.px;
    const inside = (x, y) => x * px > box.left && x * px < box.right && y * px > box.top && y * px < box.bottom;
    const ax = -dx / px, ay = -dy / px;
    for (const bug of this.swarm.bugs) {
      if (!bug.onPage || !inside(bug.x, bug.y)) continue;
      bug.shift(ax, ay);
      if (!inside(bug.x, bug.y)) bug.alive = false;
    }
    if (!b || b.isHeld || b.under) return;
    const same = (r) => !!r && Math.abs(r.left - box.left) < 2 && Math.abs(r.top - box.top) < 2 && Math.abs(r.width - box.width) < 2;
    if (!inside(b.neck.x, b.neck.y) && !same(this.offPage)) return;
    b.translate(ax, ay);
    this.brain.shifted(ax, ay);
    this.prints.shift(ax, ay, inside);
    this.scanIn = Math.min(this.scanIn, 0.08);
    this.lastScroll = performance.now();
    const n = b.neck;
    if (!inside(n.x, n.y)) {
      const out = 40;
      const cx = Math.min(Math.max(n.x, box.left / px - out), box.right / px + out), cy = Math.min(Math.max(n.y, box.top / px - out), box.bottom / px + out);
      if (cx !== n.x || cy !== n.y) b.translate(cx - n.x, cy - n.y);
    }
    if (!this.onPage(box)) {
      this.offPage = box;
      this.returning = false;
    }
  }
  /** All of it — body, snout and feet — well inside `box` (CSS px). */
  onPage(box) {
    const b = this.body, px = this.opts.px, m = 3 * px;
    const ok = (p) => p.x * px > box.left + m && p.x * px < box.right - m && p.y * px > box.top + m && p.y * px < box.bottom - m;
    return b.pts.every(ok) && b.legs.every((l) => ok(l.foot)) && ok(this.brain.snout());
  }
  /** Off the edge of a scrolled page: the page's box (CSS px) it is clipped to, until it is back. */
  offPage = null;
  returning = false;
  returnedAt = 0;
  lastScroll = 0;
  /** The page scrolled since the last frame was drawn. */
  scrollDirty = false;
  /** When anything last scrolled (ms). */
  scrollAt = -Infinity;
  /** After a scroll carried it out of view: once the scrolling stops, come back in. */
  comeBack() {
    const box = this.offPage, b = this.body, px = this.opts.px;
    if (!box) return;
    if (b.isHeld) {
      this.offPage = null;
      return;
    }
    if (this.onPage(box)) {
      this.offPage = null;
      this.returning = false;
      return;
    }
    const now = performance.now();
    if (this.returning && now - this.returnedAt > 2500) this.returning = false;
    if (!this.returning && now - this.lastScroll > 250) {
      this.returning = true;
      this.returnedAt = now;
      const n = b.neck, inset = 44;
      this.brain.comeBackTo({
        x: Math.min(Math.max(n.x, box.left / px + inset), box.right / px - inset),
        y: Math.min(Math.max(n.y, box.top / px + inset), box.bottom / px - inset)
      });
    }
  }
  buildPalettes() {
    this.pal = buildPalette(this.win.document, this.opts.color);
  }
  /** Text was written or a task completed: attract a bug, preferably near the caret. */
  spawnBug(kind, near = this.world.caret ?? void 0) {
    if (!this.allows(kind)) return;
    const bug = this.swarm.spawn(kind, this.world, near);
    if (bug) bug.pace = paceFactor(this.opts.critters?.[kind]?.pace ?? "normal");
  }
  /** You ticked off the last open task in a note. */
  cheer() {
    this.brain?.cheer();
  }
  /** What the pet is up to, in a few words. */
  get activity() {
    return this.brain?.activity ?? "Away";
  }
  /** Its state, for picking an icon to go with the activity. */
  get stateKey() {
    return this.brain?.state ?? "away";
  }
  get asleep() {
    return this.brain?.asleep ?? false;
  }
  /** Why the pet panel's `cmd` won't do anything right now, or null if it will. */
  unavailable(cmd) {
    switch (cmd) {
      case "play":
        return this.c.graph?.balls().length ? null : "Open the graph view for it to play in";
      case "nibble":
        return this.opts.nibble ? null : "Letter stealing is off in settings";
      case "eat":
        return BUG_KINDS.some((k) => this.allows(k)) ? null : "All the bugs are switched off in settings";
      case "prank":
        return this.c.pranks?.targets().some((t) => t.kind === "mischief") ? null : "Nothing to get up to here";
    }
    return null;
  }
  /** A note showing in the main area, for it to explore. */
  shownNote() {
    return [...this.win.document.querySelectorAll('.mod-root .workspace-leaf-content:is([data-type="markdown"], [data-type="butter-editor"]) .view-content')].find((e) => e.offsetParent !== null) ?? null;
  }
  /**
   * A command from the pet panel: sleep, wake, explore, scout, eat, play, pushups, bask,
   * nibble, prank, come. Returns a few words to show if it can't, or null.
   */
  command(cmd) {
    if (!this.brain) return null;
    if (cmd === "come") {
      this.summon();
      return null;
    }
    if (cmd === "scout") {
      this.noteChanged(true);
      return null;
    }
    if (cmd === "explore" && this.shownNote()) {
      this.noteChanged(true);
      return null;
    }
    const kinds = BUG_KINDS.filter((k) => this.allows(k));
    if (cmd === "eat" && !kinds.length) return "All the bugs are switched off in settings";
    const said = this.brain.command(cmd);
    if (cmd === "eat") {
      const h = this.body.head;
      this.spawnBug(kinds[Math.floor(Math.random() * kinds.length)], { x: h.x, y: h.y });
    }
    return said;
  }
  /** Come over to the pointer (or the middle of the window). */
  summon() {
    const p = this.input.pointer;
    const b = this.world.bounds;
    this.brain.summon(p ? { x: p.x / this.opts.px, y: p.y / this.opts.px } : { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  }
  /**
   * Footfalls make the workspace react: letters dip under its feet, small icons press
   * down. Not while it is under a panel, nor right where you are typing.
   */
  react() {
    const b = this.body, px = this.opts.px;
    if (b.under || this.opts.reducedMotion) {
      b.footfalls.length = 0;
      return;
    }
    const k = this.world.caret, typing = this.input.typedWithin(performance.now(), 2e3);
    for (const f of b.footfalls) {
      if (typing && k && Math.hypot(f.x - k.x, f.y - k.y) < 25) continue;
      const climbing = this.world.groundAt(f.x, f.y) > b.z[f.leg.def.seg] + 1.5;
      const strength = climbing ? 1.5 : b.speed > 50 ? 1.3 : 1;
      const z = this.world.groundAt(f.x, f.y);
      const q = b.project(f.x, f.y, z);
      this.reactions.step(q.x * px, q.y * px, Math.cos(b.heading), Math.sin(b.heading), strength);
      const ink = z === 4 || z === 5 ? this.prints.textColourAt(q.x * px, q.y * px) : null;
      if (ink) this.prints.dip(f.leg, ink);
      else if (z < 4) this.prints.step(f.leg, q.x, q.y, f.leg.toe, performance.now());
    }
    b.footfalls.length = 0;
  }
  /** Dropped from a height: everything under it bounces. */
  splash() {
    const b = this.body, px = this.opts.px;
    if (this.opts.reducedMotion) return;
    const pts = [...[4, 8, 11, 14, 17, 20].map((i) => b.pts[i]), ...b.legs.map((l) => l.foot)];
    this.reactions.splash(pts.map((p) => ({ x: p.x * px, y: p.y * px })), b.pts[12].x * px, b.pts[12].y * px);
  }
  /** Is the CSS point (x, y) on the pet — and not on a panel it is hiding under? */
  /**
   * Where its emotes (Z's, the heart, the "!") go, CSS px: the middle of their bottom edge.
   * Just above the head, but never over any of it: of a few spots across and above the
   * head, the nearest that's clear of everything drawn of the body (with a gap). It keeps
   * a spot while it stays clear and isn't much further than the best, and eases from one
   * to the next, so the emote doesn't jump about; but never so slowly it overlaps.
   */
  emoteSpot(head, res) {
    const px = this.opts.px, k = res / px, hx = head.x * px, hy = head.y * px, W = 14, H = 14, GAP = 4;
    const clear = (x, y) => this.renderer.clearOf((x - W / 2 - GAP) * k, (y - H - GAP) * k, (x + W / 2 + GAP) * k, (y + GAP) * k);
    let best = null;
    for (const dx of [0, -10, 10, -18, 18]) {
      for (let dy = -4; dy >= -40; dy -= 2) {
        if (!clear(hx + dx, hy + dy)) continue;
        const d = Math.hypot(dx, dy * 1.2);
        if (!best || d < best.d) best = { dx, dy, d };
        break;
      }
    }
    const keep = this.emoteAt, keepD = Math.hypot(keep.dx, keep.dy * 1.2);
    if (best && !(clear(hx + keep.dx, hy + keep.dy) && keepD < best.d + 6)) this.emoteAt = best;
    const to = { x: hx + this.emoteAt.dx, y: hy + this.emoteAt.dy }, at = this.emoteFrom;
    let next = at && Math.hypot(to.x - at.x, to.y - at.y) < 40 ? { x: at.x + (to.x - at.x) * 0.3, y: at.y + (to.y - at.y) * 0.3 } : to;
    if (!clear(next.x, next.y)) next = to;
    this.emoteFrom = next;
    return { ...next, side: this.emoteAt.dx < 0 ? -1 : 1 };
  }
  emoteAt = { dx: 0, dy: -14 };
  emoteFrom = null;
  /** Is (x, y), CSS px, on the pet? */
  hits(x, y, finger = false) {
    if (!this.brain) return false;
    const ax = x / this.opts.px, ay = y / this.opts.px;
    if (this.body.under && this.world.coverAt(ax, ay)) return false;
    return this.brain.bodyDistance(ax, ay) < 1.5 + (finger ? 10 / this.opts.px : 0);
  }
  /** A tiny vibration, on phones that can (touch only). */
  buzz(ms) {
    if (this.input.touch) this.win.navigator.vibrate?.(ms);
  }
  /** Advance the simulation without waiting for animation frames (testing, previews). */
  simulate(seconds) {
    for (let i = 0; i < Math.round(seconds / TICK); i++) this.step();
    this.render();
  }
  /** Canvas pixels per art px: the gecko is drawn this much finer than it is simulated. */
  res = 1;
  resize() {
    const px = this.opts.px, dpr = this.win.devicePixelRatio || 1;
    const cpx = Math.max(1, Math.floor(px / (this.opts.detail ?? 1) * dpr + 1e-6)) / dpr;
    this.res = px / cpx;
    const w = Math.ceil(this.win.innerWidth / cpx), h = Math.ceil(this.win.innerHeight / cpx);
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${w * cpx}px`;
    this.canvas.style.height = `${h * cpx}px`;
    this.ctx2d.imageSmoothingEnabled = false;
  }
  tick = (t) => {
    this.raf = this.win.requestAnimationFrame(this.tick);
    if (this.win.document.hidden) {
      this.last = t;
      return;
    }
    const dt = Math.min(0.1, Math.max(0, (t - this.last) / 1e3));
    this.last = t;
    this.happenings.poll();
    const scrolling = t - this.scrollAt < 250;
    const quiet = !scrolling && this.brain.state === STATE.SLEEP && !this.swarm.bugs.length && !this.particles.active && !this.prints.active;
    const minFrame = quiet ? 1 / 12 : this.opts.maxFps && !this.brain.quick && !scrolling ? 1 / this.opts.maxFps : 0;
    this.frameAcc += dt;
    if (this.frameAcc < minFrame - 2e-3) return;
    this.acc += Math.min(0.25, this.frameAcc);
    this.frameAcc = 0;
    let n = 0;
    while (this.acc >= TICK && n < 15) {
      this.step();
      this.acc -= TICK;
      n++;
    }
    if (n === 15) this.acc = 0;
    if (n || this.scrollDirty) this.render();
  };
  step() {
    const now = performance.now();
    const c = this.c;
    c.now = now;
    this.happenings.poll();
    const presses = this.input.presses;
    for (let i = presses.length - 1; i >= 0; i--) {
      const p2 = presses[i];
      if (!p2.double) continue;
      presses.splice(i, 1);
      if (this.hits(p2.x, p2.y, true)) this.opts.onMenu?.(p2.x, p2.y);
    }
    const petted = this.brain.petted;
    this.scanIn -= TICK;
    if (this.scanIn <= 0) {
      this.world.scan();
      this.scanIn = 0.5;
    } else if (--this.matchesIn <= 0) {
      this.matchesIn = 6;
      if (this.world.matches.length || this.win.document.querySelector(".document-search-container")) this.world.scanMatches();
    }
    this.caretIn -= TICK;
    if (this.caretIn <= 0 && this.input.typedWithin(now, 3e3)) {
      this.world.scanCaret();
      this.caretIn = 0.1;
    }
    this.maintainIn -= TICK;
    if (this.maintainIn <= 0) {
      this.nibbler.maintain(now);
      this.maintainIn = 0.5;
    }
    const p = this.input.pointerAt(now);
    c.pointer = p ? { x: p.x / this.opts.px, y: p.y / this.opts.px } : null;
    c.pointerSpeed = this.input.speed(now) / this.opts.px;
    c.pal = this.pal;
    const drive = this.brain.update();
    if (this.brain.petted && !petted) this.buzz(6);
    this.body.update(TICK, drive);
    if (this.body.under && this.brain.state !== STATE.HIDE && !this.body.pts.some((p2) => this.world.coverAt(p2.x, p2.y))) this.body.under = false;
    this.comeBack();
    if (!this.brain.entering && !this.offPage) {
      const n = this.body.neck;
      const k = this.world.clampToBounds(n.x, n.y, 3);
      n.x = k.x;
      n.y = k.y;
    }
    this.swarm.update(TICK, this.world, this.body.head);
    this.particles.update(TICK);
    this.react();
    this.reactions.update(TICK);
    if (HOVER && --this.hoverIn <= 0) {
      this.hoverIn = 4;
      const b = this.body, px = this.opts.px;
      if (b.under || b.isHeld || this.opts.reducedMotion) this.hover.clear();
      else {
        const pts = [b.pts[2], b.pts[10], b.pts[17]].map((p2, i) => b.project(p2.x, p2.y, b.z[[2, 10, 17][i]]));
        for (const l of b.legs) pts.push(b.project(l.foot.x, l.foot.y, b.footZ(l)));
        this.hover.touch(pts.map((p2) => ({ x: p2.x * px, y: p2.y * px })));
      }
    }
  }
  render() {
    const g = this.ctx2d;
    this.frame++;
    this.scrollDirty = false;
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const pal = this.pal;
    const res = this.res;
    this.prints.draw(g, res, performance.now());
    for (const b of this.swarm.bugs) if (b.z < 1) b.draw(g, pal, this.frame, res);
    const covers = this.body.under ? this.world.covers : [];
    const page = this.offPage;
    if (page) {
      g.save();
      g.beginPath();
      g.rect(Math.round(page.left / this.opts.px * res), Math.round(page.top / this.opts.px * res), Math.round(page.width / this.opts.px * res), Math.round(page.height / this.opts.px * res));
      g.clip();
    }
    if (covers.length) {
      g.save();
      g.beginPath();
      g.rect(0, 0, this.canvas.width, this.canvas.height);
      for (const c of covers) g.rect(Math.round(c.x * res), Math.round(c.y * res), Math.round(c.w * res), Math.round(c.h * res));
      g.clip("evenodd");
    }
    this.renderer.tilt = this.brain.napTilt;
    this.renderer.draw(g, this.body, pal, res);
    const zFrom = { x: this.renderer.headAt.x / res, y: this.renderer.headAt.y / res };
    const spot = this.emoteSpot(zFrom, res);
    this.zzz.draw(pal, this.brain.dozing ? spot : null, this.brain.petted ? spot : null, performance.now(), this.opts.px, this.brain.alarm > 0 ? spot : null);
    if (this.brain.carrying) {
      const s = this.brain.snout(), px = this.opts.px;
      this.reactions.hold((s.x + 0.5) * px, (s.y + 0.5) * px, this.body.headAngle);
    }
    this.reactions.draw(this.nibbler.ghosts(performance.now()));
    if (covers.length) g.restore();
    if (page) g.restore();
    for (const b of this.swarm.bugs) if (b.z >= 1) b.draw(g, pal, this.frame, res);
    this.particles.draw(g, res);
    if (this.opts.debug) {
      g.save();
      g.scale(res, res);
      const br = this.brain;
      g.fillStyle = "rgba(255,0,80,0.8)";
      g.fillRect(Math.floor(br.destX), Math.floor(br.destY), 2, 2);
      g.fillStyle = "rgba(0,140,255,0.8)";
      g.fillRect(Math.floor(br.homeX) - 1, Math.floor(br.homeY) - 1, 3, 3);
      g.fillStyle = "rgba(0,160,90,0.25)";
      for (const e of this.world.edges) {
        const n = Math.ceil(e.len / 4);
        for (let i = 0; i <= n; i++) g.fillRect(Math.floor(e.x1 + (e.x2 - e.x1) * i / n), Math.floor(e.y1 + (e.y2 - e.y1) * i / n), 1, 1);
      }
      g.restore();
    }
  }
};

// src/actions.ts
var import_obsidian = require("obsidian");
var ACTIONS = [
  { cmd: "come", label: "Come here", icon: "hand", pixel: "hand" },
  { cmd: "explore", label: "Explore", icon: "compass", pixel: "look" },
  { cmd: "sleep", label: "Sleep", icon: "moon", pixel: "moon", asleep: { cmd: "wake", label: "Wake up", icon: "alarm-clock", pixel: "sun" } },
  { cmd: "eat", label: "Something to eat", icon: "bug", pixel: "bug" },
  { cmd: "nibble", label: "Steal a letter", icon: "type", pixel: "letter" },
  { cmd: "play", label: "Play ball", icon: "git-fork", pixel: "ball" },
  { cmd: "pushups", label: "Push-ups", icon: "dumbbell", pixel: "up" },
  { cmd: "bask", label: "Bask", icon: "sun-medium", pixel: "sun" },
  { cmd: "prank", label: "Cause mischief", icon: "flame", pixel: "flame" }
];
var current = (a, engine) => a.asleep && engine?.asleep ? a.asleep : a;
var BREAK_AFTER = /* @__PURE__ */ new Set(["sleep", "nibble", "bask"]);
function showPetMenu(at, engine, extra) {
  const menu = new import_obsidian.Menu();
  for (const a of ACTIONS) {
    const f = current(a, engine), why = engine.unavailable(f.cmd);
    menu.addItem((item) => item.setTitle(f.label).setIcon(f.icon).setDisabled(!!why).onClick(() => {
      const said = engine.command(f.cmd);
      if (said) new import_obsidian.Notice(said);
    }));
    if (BREAK_AFTER.has(a.cmd)) menu.addSeparator();
  }
  menu.addSeparator();
  menu.addItem((item) => item.setTitle("Open pet panel").setIcon("paw-print").onClick(extra.diary));
  menu.addItem((item) => item.setTitle("Settings").setIcon("settings").onClick(extra.settings));
  menu.showAtPosition(at);
}

// src/diary.ts
var SAME_WITHIN = 3 * 6e4;
var AT_MOST_EVERY = { bask: 10 * 6e4, startle: 2 * 6e4, pushups: 10 * 6e4, held: 6e4 };
var KEEP = 60;
var Diary = class {
  entries = [];
  listeners = /* @__PURE__ */ new Set();
  last = /* @__PURE__ */ new Map();
  add(kind, text, note) {
    const now = Date.now(), every = AT_MOST_EVERY[kind];
    if (every && now - (this.last.get(kind) ?? -Infinity) < every) return;
    this.last.set(kind, now);
    const top = this.entries[0];
    if (top && top.kind === kind && top.text === text && top.note === note && now - top.at < SAME_WITHIN) {
      top.times++;
      top.at = now;
    } else this.entries.unshift({ kind, text, note, at: now, times: 1 });
    this.entries.length = Math.min(this.entries.length, KEEP);
    for (const fn of this.listeners) fn();
  }
  /** Call `fn` whenever there's something new. Returns the way to stop. */
  watch(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
};
function ago(at, now = Date.now()) {
  const s = (now - at) / 1e3;
  if (s < 45) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  return `${Math.round(s / 3600)} h ago`;
}

// src/graph.ts
var GraphBalls = class {
  constructor(app) {
    this.app = app;
  }
  /** Each visible graph view's renderer, with its box on screen and CSS px per renderer px. */
  views() {
    const out = [];
    for (const type of ["graph", "localgraph"]) {
      for (const leaf of this.app.workspace.getLeavesOfType(type)) {
        const r = leaf.view.renderer;
        if (!r?.nodes || !r.interactiveEl || !r.worker || !r.width) continue;
        const box = r.interactiveEl.getBoundingClientRect();
        if (box.width < 50 || box.height < 50 || !r.interactiveEl.isConnected || r.interactiveEl.offsetParent === null) continue;
        out.push({ r, box, k: box.width / r.width });
      }
    }
    return out;
  }
  balls() {
    const out = [];
    try {
      for (const { r, box, k } of this.views()) {
        for (const n of r.nodes) {
          const x = box.left + (n.x * r.scale + r.panX) * k, y = box.top + (n.y * r.scale + r.panY) * k;
          if (x < box.left || x > box.right || y < box.top || y > box.bottom) continue;
          out.push({ id: n.id, x, y, r: Math.max(3, (n.getSize?.() ?? 5) * r.scale * k) });
        }
      }
    } catch {
    }
    return out;
  }
  push(id, x, y) {
    this.send(id, (r, box, k) => ({ alpha: 0.3, alphaTarget: 0.3, run: true, forceNode: { id, x: ((x - box.left) / k - r.panX) / r.scale, y: ((y - box.top) / k - r.panY) / r.scale } }));
  }
  letGo(id) {
    this.send(id, () => ({ alphaTarget: 0, forceNode: { id, x: null, y: null } }));
  }
  send(id, message) {
    try {
      for (const { r, box, k } of this.views()) if (r.nodes.some((n) => n.id === id)) r.worker.postMessage(message(r, box, k));
    } catch {
    }
  }
};

// src/panel.ts
var import_obsidian2 = require("obsidian");

// src/pixels.ts
var ICONS = {
  bug: [
    "..#...#..",
    "...#.#...",
    "..#####..",
    "#.#####.#",
    ".###.###.",
    ".###.###.",
    "#.##.##.#",
    "..##.##..",
    ".#.....#."
  ],
  cricket: [
    "#.......",
    ".#......",
    "..#.###.",
    "...#####",
    ".#######",
    "#..#.#..",
    "..#...#.",
    "........"
  ],
  letter: [
    "..##....",
    ".#..#...",
    "#....#..",
    "#....#..",
    "######..",
    "#....#..",
    "#....#..",
    "........"
  ],
  moon: [
    "...###..",
    "..##....",
    ".##.....",
    ".##.....",
    ".##.....",
    ".##.....",
    "..##....",
    "...###.."
  ],
  sun: [
    "...##...",
    ".#....#.",
    "..####..",
    "#.####.#",
    "#.####.#",
    "..####..",
    ".#....#.",
    "...##..."
  ],
  ball: [
    "..####..",
    ".#....#.",
    "#.##...#",
    "#.##...#",
    "#......#",
    "#......#",
    ".#....#.",
    "..####.."
  ],
  flame: [
    "...#....",
    "...##...",
    "..###.#.",
    ".#####..",
    ".##.###.",
    "##...##.",
    ".#...#..",
    "..###..."
  ],
  heart: [
    "........",
    ".##.##..",
    "#######.",
    "#######.",
    ".#####..",
    "..###...",
    "...#....",
    "........"
  ],
  paw: [
    "..#..#..",
    ".##..##.",
    "........",
    ".#.##.#.",
    "...##...",
    "..####..",
    "..####..",
    "...##..."
  ],
  look: [
    ".####...",
    "#....#..",
    "#....#..",
    "#....#..",
    "#....#..",
    ".####...",
    ".....##.",
    "......##"
  ],
  bang: [
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "........",
    "...##...",
    "...##..."
  ],
  up: [
    "...##...",
    "..####..",
    ".######.",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "........"
  ],
  hand: [
    "...#....",
    ".#.#.#..",
    ".#.#.#..",
    ".#####.#",
    ".######.",
    ".#####..",
    "..###...",
    "..###..."
  ]
};
function pixelIcon(parent, name, size = 16) {
  parent.empty();
  const rows = ICONS[name] ?? ICONS.paw;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const n = Math.max(rows.length, ...rows.map((r) => r.length));
  svg.setAttribute("viewBox", `0 0 ${n} ${n}`);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("pixel-pet-pixel-icon");
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== "#") continue;
      const r = document.createElementNS(ns, "rect");
      r.setAttribute("x", String(x));
      r.setAttribute("y", String(y));
      r.setAttribute("width", "1");
      r.setAttribute("height", "1");
      svg.appendChild(r);
    }
  });
  parent.appendChild(svg);
}

// src/panel.ts
var PANEL_VIEW = "pixel-pet-panel";
var STATE_ICONS = {
  idle: "paw",
  basking: "sun",
  explore: "look",
  scout: "look",
  hunt: "bug",
  feast: "bug",
  startle: "bang",
  flee: "bang",
  sleep: "moon",
  nap: "moon",
  nibble: "letter",
  held: "hand",
  watch: "paw",
  inspect: "letter",
  lurk: "paw",
  curious: "paw",
  retreat: "look",
  play: "ball",
  prank: "flame",
  search: "look",
  hide: "paw",
  away: "paw"
};
var DIARY_ICONS = {
  catch: "bug",
  letter: "letter",
  nap: "moon",
  sleep: "moon",
  play: "ball",
  prank: "flame",
  snack: "bug",
  explore: "look",
  retreat: "look",
  petted: "heart",
  held: "hand",
  startle: "bang",
  pushups: "up",
  bask: "sun",
  search: "look",
  cheer: "up"
};
var PetPanel = class extends import_obsidian2.ItemView {
  constructor(leaf, engine, diary, openSettings) {
    super(leaf);
    this.engine = engine;
    this.diary = diary;
    this.openSettings = openSettings;
  }
  statusIcon;
  statusText;
  list;
  hintEl;
  buttons = [];
  hintTimer = 0;
  lastIcon = "";
  drawn = "";
  getViewType() {
    return PANEL_VIEW;
  }
  getDisplayText() {
    return "Pet";
  }
  getIcon() {
    return "paw-print";
  }
  async onOpen() {
    const root = this.contentEl;
    root.empty();
    root.addClass("pixel-pet-panel");
    const status = root.createDiv({ cls: "pixel-pet-box pixel-pet-status", attr: { "aria-live": "polite" } });
    this.statusIcon = status.createSpan({ cls: "pixel-pet-status-icon" });
    this.statusText = status.createSpan({ cls: "pixel-pet-status-text" });
    const diary = root.createDiv({ cls: "pixel-pet-box pixel-pet-diary" });
    this.list = diary.createDiv({ cls: "pixel-pet-diary-list" });
    const grid = root.createDiv({ cls: "pixel-pet-panel-grid" });
    for (const action of ACTIONS) {
      const el = grid.createEl("button", { cls: "pixel-pet-panel-action", attr: { "data-cmd": action.cmd, type: "button" } });
      const b = { action, el, icon: el.createSpan({ cls: "pixel-pet-panel-icon" }), label: el.createSpan({ cls: "pixel-pet-panel-label" }), shown: "" };
      el.addEventListener("click", () => this.run(b));
      this.buttons.push(b);
    }
    this.hintEl = root.createDiv({ cls: "pixel-pet-panel-hint" });
    const footer = root.createDiv({ cls: "pixel-pet-panel-footer" });
    const settings = footer.createEl("button", { cls: "clickable-icon pixel-pet-panel-settings", attr: { "aria-label": "Open settings", type: "button" } });
    (0, import_obsidian2.setIcon)(settings.createSpan({ cls: "pixel-pet-panel-settings-icon" }), "settings");
    settings.createSpan({ text: "Settings" });
    settings.addEventListener("click", () => this.openSettings());
    this.register(this.diary.watch(() => this.drawDiary()));
    this.registerInterval(window.setInterval(() => this.refresh(), 300));
    this.registerInterval(window.setInterval(() => this.drawDiary(true), 3e4));
    this.refresh();
    this.drawDiary();
  }
  run(b) {
    const engine = this.engine();
    if (!engine) {
      this.hint("The pet is hidden. Show it from the ribbon or the command palette.");
      return;
    }
    const { cmd } = current(b.action, engine);
    const why = engine.unavailable(cmd);
    if (why) {
      this.hint(why);
      return;
    }
    this.hint(engine.command(cmd) ?? "");
    this.refresh();
  }
  /** A few words under the buttons, for a few seconds. */
  hint(text) {
    this.hintEl.setText(text);
    this.hintEl.toggleClass("is-shown", !!text);
    window.clearTimeout(this.hintTimer);
    if (text) this.hintTimer = window.setTimeout(() => this.hint(""), 4e3);
  }
  refresh() {
    const engine = this.engine();
    this.statusText.setText(engine ? engine.activity : "Hidden");
    const icon = STATE_ICONS[engine?.stateKey ?? "away"] ?? "paw";
    if (icon !== this.lastIcon) {
      pixelIcon(this.statusIcon, icon);
      this.lastIcon = icon;
    }
    for (const b of this.buttons) {
      const f = current(b.action, engine);
      if (b.shown !== f.cmd) {
        b.label.setText(f.label);
        pixelIcon(b.icon, f.pixel);
        b.shown = f.cmd;
      }
      const why = engine ? engine.unavailable(f.cmd) : "The pet is hidden";
      b.el.toggleClass("is-unavailable", !!why);
      b.el.setAttr("aria-disabled", why ? "true" : "false");
      b.el.setAttr("aria-label", why ? `${f.label}: ${why}` : f.label);
    }
  }
  /** The diary, newest first. (`times` only: just bring the "4 min ago"s up to date.) */
  drawDiary(times = false) {
    const entries = this.diary.entries, key = entries.map((e) => `${e.at}:${e.times}`).join(",");
    if (times && key === this.drawn) {
      this.list.querySelectorAll(".pixel-pet-diary-when").forEach((el, i) => el.setText(ago(entries[i].at)));
      return;
    }
    this.drawn = key;
    this.list.empty();
    if (!entries.length) {
      this.list.createDiv({ cls: "pixel-pet-diary-empty", text: "Nothing yet. Give it a minute." });
      return;
    }
    for (const e of entries) this.entry(e);
  }
  entry(e) {
    const row = this.list.createDiv({ cls: "pixel-pet-diary-entry" });
    pixelIcon(row.createSpan({ cls: "pixel-pet-diary-icon" }), DIARY_ICONS[e.kind], 12);
    const what = row.createSpan({ cls: "pixel-pet-diary-what", text: e.text });
    if (e.note) {
      what.appendText(e.kind === "explore" ? " " : " in ");
      what.createEl("em", { text: e.note });
    }
    if (e.times > 1) what.createSpan({ cls: "pixel-pet-diary-times", text: ` \xD7${e.times}` });
    row.createSpan({ cls: "pixel-pet-diary-when", text: ago(e.at) });
  }
  async onClose() {
    window.clearTimeout(this.hintTimer);
  }
};

// src/pranks.ts
var OWED_AFTER = [4e4, 12e4];
var WorkspacePranks = class {
  constructor(app, canEat) {
    this.app = app;
    this.canEat = canEat;
  }
  owed = null;
  targets() {
    const doc = document;
    if (doc.querySelector(".modal-container")) return [];
    const owed = this.owed;
    if (owed) {
      if (this.collapsed(owed.side) === owed.collapsed) this.owed = null;
      else if (Date.now() > owed.due) {
        const t = this.sidebar(owed.side);
        return t ? [{ ...t, due: true }] : [];
      }
    }
    const out = [];
    const eat = doc.querySelector('.pixel-pet-panel-action[data-cmd="eat"]');
    if (eat && this.canEat()) {
      const r = eat.getBoundingClientRect();
      const t = this.target("panel-eat", "food", eat, r.left + Math.min(36, r.width / 2), r.top + r.height / 2, () => {
        eat.click();
        return "Asked for food";
      });
      if (t) out.push(t);
    }
    for (const side of ["left", "right"]) {
      if (owed?.side === side) continue;
      const t = this.sidebar(side);
      if (t) out.push(t);
    }
    return out;
  }
  collapsed(side) {
    const ws = this.app.workspace;
    return (side === "left" ? ws.leftSplit : ws.rightSplit).collapsed;
  }
  sidebar(side) {
    const el = document.querySelector(`.sidebar-toggle-button.mod-${side} .clickable-icon`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return this.target(`sidebar-${side}`, "mischief", el, r.left + r.width / 2, r.top + r.height / 2, () => {
      const was = this.collapsed(side);
      el.click();
      if (this.owed?.side === side) {
        this.owed = null;
        return `${was ? "Reopened" : "Closed"} the ${side} sidebar again`;
      }
      this.owed = { side, collapsed: was, due: Date.now() + OWED_AFTER[0] + Math.random() * (OWED_AFTER[1] - OWED_AFTER[0]) };
      return `${was ? "Opened" : "Closed"} the ${side} sidebar`;
    });
  }
  /** A target at (x, y) on `el`, if it's on screen and nothing is covering it there. */
  target(id, kind, el, x, y, press) {
    const there = () => {
      if (!el.isConnected) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return false;
      const hit = document.elementFromPoint(x, y);
      return !!hit && (hit === el || el.contains(hit));
    };
    if (!there()) return null;
    return {
      id,
      kind,
      x,
      y,
      ok: there,
      press,
      hover: (on) => el.toggleClass("pixel-pet-touched", on),
      down: (on) => el.toggleClass("pixel-pet-pressed", on)
    };
  }
};

// src/settings.ts
var import_obsidian3 = require("obsidian");
var DEFAULT_SETTINGS = {
  enabled: true,
  size: 0,
  colorMode: "accent",
  customColor: "#e8b84a",
  temperament: "own",
  mischief: false,
  mischiefOften: "sometimes",
  nibbleLetters: true,
  sleepAfterMinutes: 3,
  reducedMotion: "system",
  critters: {
    fly: { enabled: true, words: 40, tasks: false, minutes: 0, pace: "normal" },
    cricket: { enabled: false, words: 0, tasks: true, minutes: 0, pace: "normal" }
  }
};
var MISCHIEF_MINUTES2 = {
  rarely: [20, 40],
  sometimes: [8, 20],
  often: [3, 8],
  very: [1, 3]
};
function settingsFrom(data) {
  const d = { ...data ?? {} };
  const saved = d.critters;
  const critters = structuredClone(DEFAULT_SETTINGS.critters);
  if (saved) for (const k of BUG_KINDS) Object.assign(critters[k], saved[k]);
  else {
    if (d.bugsFromWriting === false) critters.fly.words = 0;
    else if (typeof d.wordsPerBug === "number") critters.fly.words = d.wordsPerBug;
    if (typeof d.crickets === "boolean") critters.cricket.enabled = d.crickets;
  }
  for (const k of ["bugsFromWriting", "wordsPerBug", "bugsFromTasks", "crickets"]) delete d[k];
  return { ...DEFAULT_SETTINGS, ...d, critters };
}
var NAMES = {
  fly: { one: "fly", many: "Flies" },
  cricket: { one: "cricket", many: "Crickets" }
};
var PAGES = [
  { id: "general", name: "General", desc: "Showing it, its size and color.", icon: "settings-2" },
  { id: "personality", name: "Personality", desc: "Its nature, its habits, and whether it gets up to mischief.", icon: "smile" },
  { id: "critters", name: "Critters", desc: "The bugs it hunts, and what brings them out.", icon: "bug" },
  { id: "support", name: "Help & feedback", desc: "Report a problem or suggest an idea.", icon: "messages-square" }
];
var REPO = "https://github.com/spreadwell/pixel-pet";
var MORE = "https://community.obsidian.md/users/giblicious";
var PixelPetSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  /** Re-draws whatever page is showing, after a change that adds or removes rows. */
  redraw = () => {
  };
  icons = null;
  getSettingDefinitions() {
    this.watchIcons();
    const setRedraw = (f) => {
      this.redraw = f;
    };
    const render = (el, id) => this.renderSection(el, id);
    return [{
      type: "group",
      items: PAGES.map((p) => ({
        type: "page",
        name: p.name,
        desc: p.desc,
        page: () => {
          const page = new class extends import_obsidian3.SettingPage {
            display() {
              setRedraw(() => this.display());
              this.containerEl.empty();
              render(this.containerEl, p.id);
            }
          }();
          page.title = p.name;
          return page;
        }
      }))
    }, {
      type: "group",
      items: [{ name: "More plugins", searchable: false, render: (setting) => moreBanner(setting) }]
    }];
  }
  /** Obsidian's page links have no icon: add each one's in front of its name, once drawn. */
  watchIcons() {
    if (this.icons) return;
    const decorate = () => {
      for (const row of Array.from(this.containerEl.querySelectorAll(".setting-item.mod-navigable"))) {
        const name = row.querySelector(".setting-item-name");
        const page = PAGES.find((p) => p.name === name?.textContent?.trim());
        if (!name || !page || name.querySelector(".pixel-pet-page-icon")) continue;
        const icon = createSpan({ cls: "pixel-pet-page-icon" });
        (0, import_obsidian3.setIcon)(icon, page.icon);
        name.prepend(icon);
      }
    };
    this.icons = new MutationObserver(decorate);
    this.icons.observe(this.containerEl, { childList: true, subtree: true });
    this.plugin.register(() => this.icons?.disconnect());
    decorate();
  }
  renderSection(el, section) {
    if (section === "general") this.renderGeneral(el);
    else if (section === "personality") this.renderPersonality(el);
    else if (section === "critters") this.renderCritters(el);
    else this.renderSupport(el);
  }
  async save() {
    await this.plugin.saveSettings();
  }
  renderGeneral(el) {
    const s = this.plugin.settings;
    const pet = group(el, "Pet");
    new import_obsidian3.Setting(pet).setName("Show the pet").setDesc("You can also toggle it from the ribbon or the command palette.").addToggle((t) => t.setValue(s.enabled).onChange(async (v) => {
      s.enabled = v;
      await this.save();
    }));
    new import_obsidian3.Setting(pet).setName("Pet panel").setDesc("A side panel for telling it what to do, and seeing what it\u2019s up to.").addButton((b) => b.setButtonText("Open").onClick(() => {
      void this.plugin.openPanel();
    }));
    const look = group(el, "Appearance");
    new import_obsidian3.Setting(look).setName("Size").setDesc("Auto is a little smaller on phones.").addDropdown((d) => d.addOptions({ "0": "Auto", "2": "Small", "3": "Medium", "4": "Large" }).setValue(String(s.size)).onChange(async (v) => {
      s.size = Number(v);
      await this.save();
    }));
    const color = new import_obsidian3.Setting(look).setName("Color").setDesc("Follows your accent color unless you pick one.");
    if (s.colorMode === "custom") color.addColorPicker((c) => c.setValue(s.customColor).onChange(async (v) => {
      s.customColor = v;
      await this.save();
    }));
    color.addDropdown((d) => d.addOptions({ accent: "Accent color", custom: "Custom" }).setValue(s.colorMode).onChange(async (v) => {
      s.colorMode = v;
      await this.save();
      this.redraw();
    }));
    const access = group(el, "Accessibility");
    new import_obsidian3.Setting(access).setName("Reduced motion").setDesc("Calmer movement, with no darting or lunging.").addDropdown((d) => d.addOptions({ system: "Follow system", on: "On", off: "Off" }).setValue(s.reducedMotion).onChange(async (v) => {
      s.reducedMotion = v;
      await this.save();
    }));
  }
  renderPersonality(el) {
    const s = this.plugin.settings;
    const nature = group(el, "Nature");
    new import_obsidian3.Setting(nature).setName("Temperament").setDesc("Keep the nature it was born with, or nudge it another way. Some of its own nature always shows through.").addDropdown((d) => d.addOptions({ own: "Its own", lazy: "Lazy", energetic: "Energetic", bold: "Bold" }).setValue(s.temperament).onChange(async (v) => {
      s.temperament = v;
      await this.save();
      this.redraw();
    }));
    new import_obsidian3.Setting(nature).setName("As it is now").setDesc(s.traits ? describe(natureOf(s.traits, s.temperament)) : "").addButton((b) => b.setButtonText("New personality").onClick(() => {
      new ConfirmModal(this.app, "New personality", "Give your pet a whole new personality? Its old one can\u2019t be brought back.", "New personality", () => {
        void this.plugin.newPersonality().then(() => this.redraw());
      }).open();
    }));
    const habits = group(el, "Habits");
    new import_obsidian3.Setting(habits).setName("Steal letters").setDesc("Now and then it carries off a letter to eat. Only the display changes, never your note, and the letter grows back.").addToggle((t) => t.setValue(s.nibbleLetters).onChange(async (v) => {
      s.nibbleLetters = v;
      await this.save();
    }));
    new import_obsidian3.Setting(habits).setName("Falls asleep after").setDesc("When you\u2019ve been away for a while.").addDropdown((d) => d.addOptions(choices({}, [1, 3, 5, 10, 15], s.sleepAfterMinutes, (n) => n === 1 ? "1 minute" : `${n} minutes`)).setValue(String(s.sleepAfterMinutes)).onChange(async (v) => {
      s.sleepAfterMinutes = Number(v);
      await this.save();
    }));
    new import_obsidian3.Setting(habits).setName("Mischievous").setDesc("Once in a while it presses a button it shouldn\u2019t, like a sidebar toggle. Harmless, never while you\u2019re typing, and it puts sidebars back after a while.").addToggle((t) => t.setValue(s.mischief).onChange(async (v) => {
      s.mischief = v;
      await this.save();
      this.redraw();
    }));
    if (s.mischief) {
      new import_obsidian3.Setting(habits).setName("How often").setDesc("Roughly how long between pranks.").addDropdown((d) => d.addOptions({ rarely: "Rarely (20\u201340 minutes)", sometimes: "Now and then (8\u201320 minutes)", often: "Often (3\u20138 minutes)", very: "Very often (1\u20133 minutes)" }).setValue(s.mischiefOften).onChange(async (v) => {
        s.mischiefOften = v;
        await this.save();
      }));
    }
  }
  renderCritters(el) {
    for (const kind of BUG_KINDS) {
      const c = this.plugin.settings.critters[kind], name = NAMES[kind];
      const items = group(el, name.many);
      new import_obsidian3.Setting(items).setName(`${name.many} turn up`).addToggle((t) => t.setValue(c.enabled).onChange(async (v) => {
        c.enabled = v;
        await this.save();
        this.redraw();
      }));
      if (!c.enabled) continue;
      new import_obsidian3.Setting(items).setName("From your writing").setDesc(`A ${name.one} comes, near where you\u2019re typing.`).addDropdown((d) => d.addOptions(choices({ "0": "Off" }, [20, 40, 80, 120], c.words || 40, (n) => `Every ${n} words`)).setValue(String(c.words)).onChange(async (v) => {
        c.words = Number(v);
        await this.save();
      }));
      new import_obsidian3.Setting(items).setName("From finished tasks").setDesc(`A ${name.one} for every task you tick off.`).addToggle((t) => t.setValue(c.tasks).onChange(async (v) => {
        c.tasks = v;
        await this.save();
      }));
      new import_obsidian3.Setting(items).setName("On their own").setDesc("Now and then, whatever you\u2019re doing.").addDropdown((d) => d.addOptions(choices({ "0": "Never" }, [2, 5, 10, 20], c.minutes || 5, (n) => `About every ${n} minutes`)).setValue(String(c.minutes)).onChange(async (v) => {
        c.minutes = Number(v);
        await this.save();
      }));
      new import_obsidian3.Setting(items).setName("Pace").setDesc("Lazy ones dawdle and linger; quick ones dart about and leave sooner.").addDropdown((d) => d.addOptions({ lazy: "Lazy", normal: "Normal", quick: "Quick", mixed: "A mix" }).setValue(c.pace).onChange(async (v) => {
        c.pace = v;
        await this.save();
      }));
    }
  }
  renderSupport(el) {
    const help = group(el, "Help & feedback");
    const link = (name, desc, url) => new import_obsidian3.Setting(help).setName(name).setDesc(desc).addExtraButton((b) => b.setIcon("external-link").setTooltip("Open").onClick(() => window.open(url)));
    link("Report a problem", "On GitHub. Say what it did, and what you expected.", `${REPO}/issues/new`);
    link("Suggest an idea", "New animals, new tricks: all welcome.", `${REPO}/issues/new`);
    link("Read about it", "Everything it does, on GitHub.", `${REPO}#readme`);
    new import_obsidian3.Setting(help).setName("Version").setDesc(this.plugin.manifest.version);
  }
};
function moreBanner(setting) {
  setting.settingEl.addClass("pixel-pet-more");
  setting.nameEl.empty();
  const icon = setting.nameEl.createSpan({ cls: "pixel-pet-page-icon" });
  (0, import_obsidian3.setIcon)(icon, "puzzle");
  setting.nameEl.createSpan({ text: "More plugins by Spreadwell" });
  setting.setDesc("Other plugins from the same maker.");
  setting.addButton((b) => b.setButtonText("Take a look").onClick(() => window.open(MORE)));
}
var ConfirmModal = class extends import_obsidian3.Modal {
  constructor(app, title, question, action, yes) {
    super(app);
    this.question = question;
    this.action = action;
    this.yes = yes;
    this.setTitle(title);
  }
  onOpen() {
    this.contentEl.createEl("p", { text: this.question });
    new import_obsidian3.Setting(this.contentEl).addButton((b) => b.setButtonText("Cancel").onClick(() => this.close())).addButton((b) => b.setButtonText(this.action).setDestructive().setCta().onClick(() => {
      this.close();
      this.yes();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
function group(parent, heading) {
  const el = parent.createDiv({ cls: "setting-group pixel-pet-setting-group" });
  if (heading) new import_obsidian3.Setting(el).setName(heading).setHeading();
  return el.createDiv({ cls: "setting-items" });
}
function choices(first, values, current2, label) {
  const all = values.includes(current2) ? values : [...values, current2].sort((a, b) => a - b);
  const out = { ...first };
  for (const n of all) out[String(n)] = label(n);
  return out;
}
function describe(t) {
  const pick = (v, [low, mid, high]) => v < 0.4 ? low : v > 0.6 ? high : mid;
  return [
    pick(t.speed, ["Unhurried", "Steady on its feet", "Quick"]),
    pick(t.aggression, ["a gentle hunter", "a keen hunter", "a fierce hunter"]),
    pick(t.awareness, ["hard to startle", "alert", "jumpy"]),
    pick(t.endurance, ["often sleepy", "rests now and then", "tireless"]),
    pick(t.metabolism, ["a small appetite", "a healthy appetite", "always hungry"])
  ].join(", ") + ".";
}

// src/main.ts
var WORD = /[\p{L}\p{N}]+/gu;
var DONE_TASK = /^\s*(?:[-*+]|\d+[.)])\s+\[[xX]\]/gm;
var OPEN_TASK = /^\s*(?:[-*+]|\d+[.)])\s+\[ \]/gm;
var PixelPetPlugin = class extends import_obsidian4.Plugin {
  settings = { ...DEFAULT_SETTINGS };
  engine = null;
  counts = /* @__PURE__ */ new Map();
  /** Words written toward each kind of bug's next one. */
  wordBank = { fly: 0, cricket: 0 };
  /** When each kind of bug next turns up of its own accord (ms). */
  nextAlone = {};
  pending = /* @__PURE__ */ new Map();
  graph = new GraphBalls(this.app);
  /** What it has been up to, for the pet panel. */
  diary = new Diary();
  /** The note opened last (the active one, when the panel has the focus, isn't). */
  lastNote;
  pranks = new WorkspacePranks(this.app, () => BUG_KINDS.some((k) => this.settings.critters[k].enabled));
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new PixelPetSettingTab(this.app, this));
    this.addRibbonIcon("paw-print", "Toggle pet", () => this.toggle());
    this.addCommand({ id: "toggle", name: "Show or hide the pet", callback: () => this.toggle() });
    this.addCommand({ id: "summon", name: "Call the pet over", callback: () => this.engine?.summon() });
    this.addCommand({ id: "release-bug", name: "Release a bug", callback: () => {
      const kinds = BUG_KINDS.filter((k) => this.settings.critters[k].enabled);
      if (kinds.length) this.engine?.spawnBug(kinds[Math.floor(Math.random() * kinds.length)]);
    } });
    this.registerView(PANEL_VIEW, (leaf) => new PetPanel(leaf, () => this.engine, this.diary, () => this.openSettings()));
    this.registerDomEvent(window, "contextmenu", (e) => {
      if (!this.engine?.hits(e.clientX, e.clientY)) return;
      e.preventDefault();
      e.stopPropagation();
      showPetMenu({ x: e.clientX, y: e.clientY }, this.engine, this.menuExtras);
    }, { capture: true });
    this.addCommand({ id: "open-panel", name: "Open pet panel", callback: () => this.openPanel() });
    this.registerEvent(this.app.workspace.on("css-change", () => this.engine?.refreshPalette()));
    this.registerEvent(this.app.workspace.on("file-open", (file) => {
      if (file) this.lastNote = file.basename;
      this.engine?.noteChanged();
    }));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.engine?.noteChanged()));
    this.registerEvent(this.app.workspace.on("editor-change", (editor, info) => this.onEdit(editor, info)));
    this.registerEvent(this.app.vault.on("modify", (file) => {
      if (file instanceof import_obsidian4.TFile && file.extension === "md") this.onSaved(file);
    }));
    this.register(() => {
      for (const t of this.pending.values()) window.clearTimeout(t);
    });
    this.registerInterval(window.setInterval(() => this.bugsOnTheirOwn(), 5e3));
    this.app.workspace.onLayoutReady(() => {
      if (this.settings.enabled) this.start();
    });
  }
  onunload() {
    this.stop();
  }
  async loadSettings() {
    this.settings = settingsFrom(await this.loadData());
    if (!this.settings.traits) {
      this.settings.traits = rollTraits();
      await this.saveData(this.settings);
    }
  }
  menuExtras = { diary: () => void this.openPanel(), settings: () => this.openSettings() };
  /** Pixel Pet's settings. */
  openSettings() {
    const setting = this.app.setting;
    setting?.open();
    setting?.openTabById(this.manifest.id);
  }
  /** Into the diary, with the note it happened in where that matters. */
  noteDiary(kind, text) {
    const inNote = kind === "explore" || kind === "nap" || kind === "letter";
    this.diary.add(kind, text, inNote ? this.app.workspace.getActiveFile()?.basename ?? this.lastNote : void 0);
  }
  /** A whole new personality, rolled afresh. */
  async newPersonality() {
    this.settings.traits = rollTraits();
    await this.saveSettings();
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.applySettings();
  }
  engineOptions() {
    const s = this.settings;
    const reduced = s.reducedMotion === "on" || s.reducedMotion === "system" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return {
      // Auto size: a little smaller on phones, where screens are small but dense.
      px: s.size || (import_obsidian4.Platform.isPhone ? 2 : 3),
      maxFps: import_obsidian4.Platform.isMobile ? 30 : 0,
      color: s.colorMode === "accent" ? "var(--interactive-accent)" : s.customColor,
      traits: s.traits,
      temperament: s.temperament,
      mischief: s.mischief,
      mischiefMinutes: MISCHIEF_MINUTES2[s.mischiefOften] ?? MISCHIEF_MINUTES2.sometimes,
      nibble: s.nibbleLetters,
      critters: s.critters,
      sleepAfterMs: s.sleepAfterMinutes * 6e4,
      reducedMotion: reduced,
      graph: this.graph,
      pranks: this.pranks,
      onDiary: (kind, text) => this.noteDiary(kind, text),
      onMenu: (x, y) => {
        if (this.engine) showPetMenu({ x, y }, this.engine, this.menuExtras);
      }
    };
  }
  start(at) {
    if (this.engine) return;
    this.engine = new PetEngine(window, this.engineOptions());
    this.engine.start(at);
  }
  stop() {
    this.engine?.destroy();
    this.engine = null;
  }
  /** Open the pet panel in the right sidebar (or show it, if it's already open). */
  async openPanel() {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(PANEL_VIEW)[0];
    if (!leaf) {
      leaf = ws.getRightLeaf(false) ?? ws.getLeaf(true);
      await leaf.setViewState({ type: PANEL_VIEW, active: true });
    }
    await ws.revealLeaf(leaf);
  }
  async toggle() {
    this.settings.enabled = !this.settings.enabled;
    await this.saveSettings();
  }
  /** Push settings into the running pet, rebuilding it if the scale changed. */
  applySettings() {
    if (!this.settings.enabled) {
      this.stop();
      return;
    }
    if (!this.engine) {
      this.start();
      return;
    }
    const opts = this.engineOptions();
    if (opts.px !== this.engine.px) {
      const pose = this.engine.pose();
      this.stop();
      this.start(pose);
      return;
    }
    this.engine.setOptions(opts);
  }
  /** A note was saved: count its words and tasks (once things have settled). */
  onSaved(file) {
    if (!this.engine) return;
    const key = file.path;
    const prev = this.pending.get(key);
    if (prev) window.clearTimeout(prev);
    this.pending.set(key, window.setTimeout(() => {
      this.pending.delete(key);
      void this.app.vault.cachedRead(file).then((text) => this.feed(key, text));
    }, 1200));
  }
  onEdit(editor, info) {
    if (!this.engine) return;
    const key = info.file?.path ?? "";
    const prev = this.pending.get(key);
    if (prev) window.clearTimeout(prev);
    this.pending.set(key, window.setTimeout(() => {
      this.pending.delete(key);
      this.feed(key, editor.getValue());
    }, 1200));
  }
  /** Writing and finished tasks bring out bugs, each kind as its settings say. */
  feed(key, text) {
    const words = text.match(WORD)?.length ?? 0;
    const tasks = text.match(DONE_TASK)?.length ?? 0, open = text.match(OPEN_TASK)?.length ?? 0;
    const before = this.counts.get(key);
    this.counts.set(key, { words, tasks, open });
    if (!before || !this.engine) return;
    if (before.open > 0 && open === 0 && tasks > before.tasks) this.engine.cheer();
    for (const kind of BUG_KINDS) {
      const c = this.settings.critters[kind];
      if (!c.enabled) continue;
      if (c.words > 0 && words > before.words) {
        this.wordBank[kind] += words - before.words;
        let spawned = 0;
        while (this.wordBank[kind] >= c.words && spawned < 2) {
          this.wordBank[kind] -= c.words;
          this.engine.spawnBug(kind);
          spawned++;
        }
        this.wordBank[kind] = Math.min(this.wordBank[kind], c.words);
      }
      if (c.tasks && tasks > before.tasks) {
        for (let i = 0; i < Math.min(2, tasks - before.tasks); i++) this.engine.spawnBug(kind);
      }
    }
  }
  /** Bugs that turn up now and then of their own accord, at a loose rhythm. */
  bugsOnTheirOwn() {
    const now = Date.now();
    for (const kind of BUG_KINDS) {
      const c = this.settings.critters[kind];
      if (!c.enabled || c.minutes <= 0 || !this.engine) {
        delete this.nextAlone[kind];
        continue;
      }
      const next = this.nextAlone[kind];
      if (next && next.minutes === c.minutes && now < next.at) continue;
      if (next && next.minutes === c.minutes) this.engine.spawnBug(kind);
      this.nextAlone[kind] = { at: now + c.minutes * 6e4 * (0.6 + Math.random() * 0.8), minutes: c.minutes };
    }
  }
};

/* nosourcemap */