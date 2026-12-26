// Floppy physics for Floppy Fighters. Everything here is plain numbers so it can be tested without drawing anything.
// A fighter is seven soft balls tied together. Awake, springs hold them up. Knocked out, the springs let go.
export const G = 22, H = 1 / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
export const part = (x, y, z, r, m) => ({ x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, r, w: 1 / m });
/** A box that can move, spin (yaw) and lean (roll). Things standing on it get carried. */
export class Solid {
  constructor(x, y, z, w, h, d, o = {}) { Object.assign(this, { x, y, z, hx: w / 2, hy: h / 2, hz: d / 2, yaw: 0, roll: 0, belt: null, bounce: 0, off: false, hurt: true, home: [x, y, z] }, o); this.R = new Float64Array(9); this.Q = new Float64Array(9); this.sync(); this.keep() }
  sync() { const a = Math.cos(this.yaw), b = Math.sin(this.yaw), c = Math.cos(this.roll), d = Math.sin(this.roll), R = this.R; R[0] = a * c; R[1] = -a * d; R[2] = b; R[3] = d; R[4] = c; R[5] = 0; R[6] = -b * c; R[7] = b * d; R[8] = a; this.br = hyp(this.hx, this.hy, this.hz) }
  keep() { this.Q.set(this.R); this.ox = this.x; this.oy = this.y; this.oz = this.z }
  local(x, y, z) { const R = this.R, a = x - this.x, b = y - this.y, c = z - this.z; return [R[0] * a + R[3] * b + R[6] * c, R[1] * a + R[4] * b + R[7] * c, R[2] * a + R[5] * b + R[8] * c] }
  world(l) { const R = this.R; return [this.x + R[0] * l[0] + R[1] * l[1] + R[2] * l[2], this.y + R[3] * l[0] + R[4] * l[1] + R[5] * l[2], this.z + R[6] * l[0] + R[7] * l[1] + R[8] * l[2]] }
  /** How far the surface at this point moved during the last step */
  drift(l) { const R = this.R, Q = this.Q, d = (i, a, b) => a - b + (R[i] - Q[i]) * l[0] + (R[i + 1] - Q[i + 1]) * l[1] + (R[i + 2] - Q[i + 2]) * l[2]; const o = [d(0, this.x, this.ox), d(3, this.y, this.oy), d(6, this.z, this.oz)]; if (this.belt) { o[0] += this.belt[0] * H; o[2] += this.belt[1] * H } return o }
  /** Straight down from a point: height of the surface, and which way it faces */
  under(x, y, z) {
    if (this.off || hyp(x - this.x, z - this.z) > this.br + .1) return null; const o = this.local(x, y, z), R = this.R, dir = [-R[3], -R[4], -R[5]], h = [this.hx, this.hy, this.hz]; let a = -1e9, b = 1e9, ax = 1, sg = 1;
    for (let i = 0; i < 3; i++) { if (Math.abs(dir[i]) < 1e-9) { if (Math.abs(o[i]) > h[i]) return null; continue } let t0 = (-h[i] - o[i]) / dir[i], t1 = (h[i] - o[i]) / dir[i], s = -1; if (t0 > t1) { [t0, t1] = [t1, t0]; s = 1 } if (t0 > a) { a = t0; ax = i; sg = s } b = Math.min(b, t1); if (a > b) return null }
    if (b < 0) return null; if (a < 0) return null; return { t: a, y: y - a, n: [R[ax] * sg, R[3 + ax] * sg, R[6 + ax] * sg], l: [o[0] + dir[0] * a, o[1] + dir[1] * a, o[2] + dir[2] * a], s: this };
  }
  near(x, y, z) { const l = this.local(x, y, z), c = [clamp(l[0], -this.hx, this.hx), clamp(l[1], -this.hy, this.hy), clamp(l[2], -this.hz, this.hz)]; return { l: c, d: hyp(l[0] - c[0], l[1] - c[1], l[2] - c[2]) } }
}
export class Fighter {
  constructor(p, k, x, y, z, yaw = 0) {
    this.p = p; this.k = { sp: 1, ju: 1, pw: 1, ki: 1, gr: 1, hp: 1, slip: 1, ...k }; this.yaw = yaw;
    this.hips = part(x, y + .78, z, .33, 3); this.chest = part(x, y + 1.26, z, .36, 3); this.head = part(x, y + 1.74, z, .35, 1.4); const s = [Math.cos(yaw), -Math.sin(yaw)];
    this.hand = [-1, 1].map(i => part(x + s[0] * i * .5, y + .95, z + s[1] * i * .5, .15, .5)); this.foot = [-1, 1].map(i => part(x + s[0] * i * .18, y + .15, z + s[1] * i * .18, .15, .6));
    this.all = [this.hips, this.chest, this.head, ...this.hand, ...this.foot]; this.core = [this.hips, this.chest, this.head];
    Object.assign(this, { st: 100, rest: 0, ko: 0, kos: 0, limp: 0, stun: 0, safe: 1, by: null, hold: null, hang: null, ph: Math.random() * 6, pun: 0, side: 0, pcd: 0, kick: 0, kcd: 0, air: 0, gnd: null, out: false, thr: 0, last: null, grab: false, hcd: 0, grip: 0, wob: Math.random() * 9, hitN: 0, fwd: [Math.sin(yaw), 0, Math.cos(yaw)] });
  }
  get loose() { return this.ko > 0 || this.limp > 0 || !!this.by }
  push(x, y, z) { for (const q of this.all) { q.vx += x; q.vy += y; q.vz += z } }
  at(x, y, z) { const dx = x - this.hips.x, dy = y + .78 - this.hips.y, dz = z - this.hips.z; for (const q of this.all) { q.x += dx; q.y += dy; q.z += dz; q.px = q.x; q.py = q.y; q.pz = q.z } }
}
const tie = (a, b, L, k = 1, mode = 0) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, d = hyp(x, y, z) || 1e-6; if (mode > 0 && d <= L || mode < 0 && d >= L) return; const f = (d - L) / d * k / (a.w + b.w); a.x += x * f * a.w; a.y += y * f * a.w; a.z += z * f * a.w; b.x -= x * f * b.w; b.y -= y * f * b.w; b.z -= z * f * b.w };
const drive = (q, x, y, z, k, c, gx = 0, gy = 0, gz = 0) => { q.vx += ((x - q.x) * k - (q.vx - gx) * c) * H; q.vy += ((y - q.y) * k - (q.vy - gy) * c) * H; q.vz += ((z - q.z) * k - (q.vz - gz) * c) * H };
export class World {
  constructor(ev = {}) { this.S = []; this.F = []; this.props = []; this.t = 0; this.acc = 0; this.kill = -4; this.ev = ev; this.go = true }
  solid(...a) { const s = new Solid(...a); this.S.push(s); return s }
  frame(dt) { this.acc = Math.min(.25, this.acc + dt); for (const f of this.F) if (!f.out) this.taps(f); while (this.acc >= H) { this.acc -= H; this.step() } }
  taps(f) {
    const i = f.p.in, a = i.a, k = i.k, j = i.j; i.a = i.k = i.j = 0; f.grab = i.g === 1 && this.go; if (!this.go) return; const any = (a ? 1 : 0) + (k ? 1 : 0) + (j ? 1 : 0);
    if (f.ko > 0) { f.ko -= any * .16; return } if (f.by) { if (any) { f.by.grip -= any * .2 * f.k.slip; this.ev.wriggle?.(f) } return } if (f.limp > 0) return;
    if (j) { if (f.hang) { this.drop(f); f.push(0, 0, 0); for (const q of f.core) q.vy = 8.4 * f.k.ju; f.air = .3; f.hcd = .3; this.ev.jump?.(f) } else if (f.gnd && !f.air) { for (const q of f.all) q.vy = (f.hold ? 5.4 : 7.7) * f.k.ju + Math.max(0, f.gnd.vy || 0); f.air = .28; f.gnd = null; this.ev.jump?.(f) } }
    if (a && !f.pcd && !f.hold && !f.hang) { f.pun = .26; f.pcd = .38; f.side ^= 1; f.got = null; this.ev.swing?.(f) }
    if (k && !f.kcd && !f.hold && !f.hang) { f.kick = .36; f.kcd = .95; f.got = null; f.fly = !f.gnd; if (f.fly) { const s = 5.2; f.push(f.fwd[0] * s, 1.2, f.fwd[2] * s) } this.ev.swing?.(f, 1) }
  }
  foe(f, reach, cone = .3) { let b = null, bd = reach; for (const o of this.F) { if (o === f || o.out || o === f.hold) continue; const x = o.chest.x - f.chest.x, z = o.chest.z - f.chest.z, y = o.chest.y - f.chest.y, d = hyp(x, y, z), h = hyp(x, z) || 1; if (d < bd && (x * f.fwd[0] + z * f.fwd[2]) / h > cone) { bd = d; b = o } } return b }
  hurt(o, by, dmg, x, y, z, pow) {
    if (o.safe > 0 || o.out) return false; const was = o.st; o.st -= dmg / o.k.hp; o.rest = 2; o.stun = .38; if (by) { o.last = { f: by, t: 6 }; by.hitN += dmg }
    for (const q of o.core) { q.vx += x * pow; q.vy += y * pow; q.vz += z * pow } o.head.vx += x * pow * .5; o.head.vz += z * pow * .5; if (o.hold && Math.random() < .5) this.release(o, 0); if (o.hang && o.st < 55) this.drop(o);
    if (o.st <= 0 && was > 0 && !(o.ko > 0)) this.knock(o, by); this.ev.hit?.(o, by, dmg); return true
  }
  knock(o, by) { o.st = 0; o.kos++; o.ko = 2.6 + Math.min(3, o.kos * .55); this.drop(o); if (o.hold) this.release(o, 0); this.ev.ko?.(o, by) }
  drop(f) { f.hang = null; f.hcd = Math.max(f.hcd, .25) }
  /** Let go. pow 0 just drops them, 1 throws. */
  release(f, pow) {
    const o = f.hold; if (!o) return; f.hold = null; f.hcd = .45; const up = f.lift > .75, s = pow ? (up ? 7.8 : 4.6) * (.9 + f.k.pw * .1) : 0, x = f.fwd[0] * s, z = f.fwd[2] * s, y = pow ? up ? 3.8 : 2.2 : 0;
    if (o.k) { o.by = null; o.safe = Math.max(o.safe, 0); const cling = pow && o.grab && !(o.ko > 0) ? .45 : 1; for (const q of o.all) { q.vx = q.vx * .3 + x * cling; q.vy = q.vy * .3 + y * cling; q.vz = q.vz * .3 + z * cling } if (cling < 1) f.push(x * .5, 1, z * .5); if (pow) { o.thr = .9; o.thb = f; o.limp = Math.max(o.limp, .55); o.last = { f, t: 6 }; this.ev.throw?.(f, o) } else o.limp = Math.max(o.limp, .15); o.skip = f; o.skt = .35 }
    else { o.held = null; o.vx = x * 1.25; o.vy = y; o.vz = z * 1.25; o.live = pow ? 1.6 : 0; o.f = f; o.skt = .3; if (pow) this.ev.throw?.(f, o) }
  }
  step() {
    this.t += H; for (const s of this.S) s.keep(); this.move?.(this.t, H); for (const s of this.S) if (s.dirty !== false) s.sync();
    for (const f of this.F) if (!f.out) this.drives(f); for (const b of this.props) { if (b.held) continue; b.vy -= G * H; if (b.live > 0) b.live -= H; if (b.skt > 0) b.skt -= H }
    const P = []; for (const f of this.F) if (!f.out) P.push(...f.all); P.push(...this.props);
    for (const q of P) { const v = hyp(q.vx, q.vy, q.vz); if (v > 23) { const k = 23 / v; q.vx *= k; q.vy *= k; q.vz *= k } q.px = q.x; q.py = q.y; q.pz = q.z; q.x += q.vx * H; q.y += q.vy * H; q.z += q.vz * H }
    for (let it = 0; it < 3; it++) {
      for (const f of this.F) {
        if (f.out) continue; const { hips: a, chest: b, head: c } = f; tie(a, b, .48); tie(b, c, .46); tie(a, c, f.loose ? .72 : .84, .8, -1); for (const h of f.hand) tie(b, h, .92, 1, 1); for (const t of f.foot) tie(a, t, .8, 1, 1); tie(f.foot[0], f.foot[1], .2, .5, -1);
        if (f.hang) for (let i = 0; i < 2; i++) { const w = f.hang.s.world(f.hang.l[i]), h = f.hand[i]; h.x = w[0]; h.y = w[1]; h.z = w[2]; const dx = b.x - h.x, dy = b.y - h.y, dz = b.z - h.z, d = hyp(dx, dy, dz); if (d > .9) { const k = .9 / d; b.x = h.x + dx * k; b.y = h.y + dy * k; b.z = h.z + dz * k } }
      }
      this.bump(); for (const f of this.F) if (!f.out) for (const q of f.all) this.box(q, f, it); for (const b of this.props) if (!b.held) this.box(b, null, it);
    }
    for (const q of P) { q.vx = (q.x - q.px) / H; q.vy = (q.y - q.py) / H; q.vz = (q.z - q.pz) / H; if (q.bo) { q.vy = Math.max(q.vy, q.bo); q.bo = 0 } }
    for (const f of this.F) { if (f.out) continue; this.strike(f); if (f.hips.y < this.kill) this.fall(f); else if (!Number.isFinite(f.hips.x + f.head.y + f.hand[0].x)) { f.all.forEach(q => { q.x = q.y = q.z = q.vx = q.vy = q.vz = 0 }); f.at(0, 4, 0) } }
    for (let i = this.props.length; i--;) { const b = this.props[i]; b.roll = (b.roll || 0) + hyp(b.vx, b.vz) * H; if (b.y < this.kill - 1 || b.life && (b.life -= H) <= 0) { if (b.held) { b.held.hold = null } this.props.splice(i, 1); this.ev.gone?.(b) } }
  }
  fall(f) { if (f.hold) this.release(f, 0); if (f.by) { f.by.hold = null; f.by = null } f.hang = null; f.out = true; this.ev.out?.(f, f.last && f.last.t > 0 && !f.last.f.out | 0 ? f.last.f : f.last?.t > 0 ? f.last.f : null) }
  box(q, f, it) {
    for (const s of this.S) {
      if (s.off) continue; const ax = q.x - s.x, ay = q.y - s.y, az = q.z - s.z, rr = s.br + q.r; if (ax * ax + ay * ay + az * az > rr * rr) continue; if (f?.hang?.s === s && (q === f.hand[0] || q === f.hand[1])) continue;
      const l = s.local(q.x, q.y, q.z), c = [clamp(l[0], -s.hx, s.hx), clamp(l[1], -s.hy, s.hy), clamp(l[2], -s.hz, s.hz)]; let dx = l[0] - c[0], dy = l[1] - c[1], dz = l[2] - c[2], d = hyp(dx, dy, dz), pen;
      if (d > q.r) continue; if (d > 1e-7) { pen = q.r - d; dx /= d; dy /= d; dz /= d } else { const ex = s.hx - Math.abs(l[0]), ey = s.hy - Math.abs(l[1]), ez = s.hz - Math.abs(l[2]); dx = dy = dz = 0; if (ey <= ex && ey <= ez) { dy = l[1] < 0 ? -1 : 1; pen = ey + q.r } else if (ex <= ez) { dx = l[0] < 0 ? -1 : 1; pen = ex + q.r } else { dz = l[2] < 0 ? -1 : 1; pen = ez + q.r } }
      const R = s.R, nx = R[0] * dx + R[1] * dy + R[2] * dz, ny = R[3] * dx + R[4] * dy + R[5] * dz, nz = R[6] * dx + R[7] * dy + R[8] * dz; q.x += nx * pen; q.y += ny * pen; q.z += nz * pen;
      const m = s.drift(c), rx = q.x - q.px - m[0], ry = q.y - q.py - m[1], rz = q.z - q.pz - m[2], n = rx * nx + ry * ny + rz * nz, mu = f ? f.loose ? .16 : .05 : .02; q.x -= (rx - n * nx) * mu; q.y -= (ry - n * ny) * mu; q.z -= (rz - n * nz) * mu;
      if (s.bounce && ny > .6 && !f?.hang) { q.bo = s.bounce; s.boing = this.t; if (f) { for (const o of f.core) o.bo = s.bounce; if (!it && f.boT !== s && !f.gnd) this.ev.boing?.(f) } }
      if (f && !it && s.hurt) { const sp = (m[0] * nx + m[1] * ny + m[2] * nz) / H; if (sp > 3.4 && f.safe <= 0 && !(f.bash > this.t)) { f.bash = this.t + .7; f.limp = Math.max(f.limp, .7); this.drop(f); this.hurt(f, null, Math.min(45, 10 + sp * 3), nx, .35, nz, Math.min(9, sp * .8)); this.ev.bash?.(f, s) } }
    }
  }
  bump() {
    const L = this.F; for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.out) continue;
      for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.out || a.by === b || b.by === a || a.skt > 0 && a.skip === b || b.skt > 0 && b.skip === a || Math.abs(a.chest.x - b.chest.x) + Math.abs(a.chest.z - b.chest.z) > 3) continue;
        for (const p of a.core) for (const q of b.core) { const x = q.x - p.x, y = q.y - p.y, z = q.z - p.z, d = hyp(x, y, z) || 1e-6, r = p.r + q.r; if (d >= r) continue; const k = (r - d) / d * .5 / (p.w + q.w); p.x -= x * k * p.w; p.y -= y * k * p.w; p.z -= z * k * p.w; q.x += x * k * q.w; q.y += y * k * q.w; q.z += z * k * q.w; for (const [t, o] of [[a, b], [b, a]]) if (t.thr > 0 && t.thb !== o && o.safe <= 0 && !(o.bash > this.t)) { const v = hyp(t.chest.vx, t.chest.vz); if (v > 4) { o.bash = this.t + .8; o.limp = Math.max(o.limp, .6); this.hurt(o, t.thb, 26, t.chest.vx / v, .35, t.chest.vz / v, 5); this.ev.bowl?.(o, t) } } } }
      for (const b of this.props) if (b.held !== a && !(b.skt > 0 && b.f === a)) for (const p of a.core) { const x = b.x - p.x, y = b.y - p.y, z = b.z - p.z, d = hyp(x, y, z) || 1e-6, r = p.r + b.r; if (d >= r) continue; const v = hyp(b.vx - p.vx, b.vy - p.vy, b.vz - p.vz), k = (r - d) / d; if (!b.held) { b.x += x * k * .75; b.y += y * k * .75; b.z += z * k * .75 } p.x -= x * k * .25; p.z -= z * k * .25; if (b.live > 0 && v > 5 && a.safe <= 0) { b.live = 0; a.limp = Math.max(a.limp, .5); this.hurt(a, b.f, 34, -x / d, .3, -z / d, 6.5); this.ev.bonk?.(a, b) } } }
  }
  strike(f) {
    if (f.got || f.loose) return; const arm = f.pun > .06 && f.pun < .2, leg = f.kick > .1 && f.kick < .27; if (!arm && !leg) return; const q = leg ? f.foot[1] : f.hand[f.side];
    for (const o of this.F) { if (o === f || o.out || o.safe > 0) continue; for (const t of [o.head, o.chest, o.hips]) { const x = t.x - q.x, y = t.y - q.y, z = t.z - q.z; if (hyp(x, y, z) > q.r + t.r + .14) continue; f.got = o; const hd = t === o.head, dx = o.chest.x - f.chest.x, dz = o.chest.z - f.chest.z, d = hyp(dx, dz) || 1; if (leg) { this.hurt(o, f, (f.fly ? 18 : 13) * f.k.ki * (hd ? 1.25 : 1), dx / d, .3, dz / d, (f.fly ? 6 : 3.9) * f.k.ki); if (f.fly) { f.limp = .55; o.limp = Math.max(o.limp, .45) } } else this.hurt(o, f, (hd ? 10 : 7.5) * f.k.pw, dx / d, .16, dz / d, 1.5 * f.k.pw); return } }
    for (const b of this.props) if (!b.held && hyp(b.x - q.x, b.y - q.y, b.z - q.z) < b.r + q.r + .15) { f.got = b; b.vx += f.fwd[0] * (leg ? 11 : 6); b.vz += f.fwd[2] * (leg ? 11 : 6); b.vy += leg ? 3.5 : 1.5; b.live = 1.3; b.f = f; b.skt = .3; this.ev.boot?.(b); return }
  }
  drives(f) {
    const i = f.p.in, { hips: a, chest: b, head: c } = f; for (const k of ['pun', 'pcd', 'kick', 'kcd', 'air', 'safe', 'stun', 'hcd', 'thr', 'skt', 'rest', 'limp']) if (f[k] > 0) f[k] = Math.max(0, f[k] - H); if (f.last) f.last.t -= H; f.wob += H;
    if (f.ko > 0) { f.ko -= H; if (f.ko <= 0) { f.ko = 0; f.st = 55; f.safe = Math.max(f.safe, .6); if (f.by) f.by.grip = Math.min(f.by.grip, .8); this.ev.wake?.(f) } } else if (!f.rest) f.st = Math.min(100, f.st + 9 * H);
    for (const q of f.all) q.vy -= G * H; if (this.wind && !f.hang) for (const q of f.all) { q.vx += this.wind[0] * H; q.vz += this.wind[1] * H } f.gnd = null; const go = this.go && f.p.on !== false; let sx = go ? i.sx || 0 : 0, sz = go ? i.sy || 0 : 0; const sl = hyp(sx, sz); if (sl > 1) { sx /= sl; sz /= sl }
    // What is under us
    let g = null; for (const s of this.S) { const u = s.under(a.x, a.y + .1, a.z); if (u && (!g || u.y > g.y)) g = u } f.shadow = g ? g.y : null; f.shn = g?.n;
    if (f.by) { this.carried(f); return } if (f.loose) { for (const h of f.hand) { h.vx *= .998; h.vz *= .998 } return }
    if (sl > .2 && !f.pun && !f.kick) { const t = Math.atan2(sx, sz); let d = Math.atan2(Math.sin(t - f.yaw), Math.cos(t - f.yaw)); f.yaw += clamp(d, -11 * H, 11 * H) } const F = [Math.sin(f.yaw), Math.cos(f.yaw)], R = [F[1], -F[0]]; f.fwd[0] = F[0]; f.fwd[2] = F[1];
    if (f.hang) { this.hanging(f, sx, sz, F); return }
    const L = .78, d = g ? a.y - g.y : 9, m = g ? g.s.drift(g.l) : [0, 0, 0], gx = m[0] / H, gy = m[1] / H, gz = m[2] / H, on = g && !f.air && d < L + .16 && g.n[1] > .5 && !(g.s.bounce); if (on) { f.gnd = g; g.vy = gy; f.low = g.y }
    const sp = 4 * f.k.sp * (f.hold ? f.hold.k ? .52 : .85 : 1), slip = on && g.n[1] < .985 ? (1 - g.n[1]) * 5.5 : 0;
    { const wx = sx * sp + (on ? gx : 0) + (slip ? g.n[0] * slip * 9 : 0), wz = sz * sp + (on ? gz : 0) + (slip ? g.n[2] * slip * 9 : 0), ice = on && g.s.ice, max = (ice ? 8 : f.stun ? 7 : on ? 44 : 13) * H, vx = (a.vx + b.vx) / 2, vz = (a.vz + b.vz) / 2, k = ice ? .02 : on ? .09 : .03; let ex = (wx - vx) * k, ez = (wz - vz) * k; if (!on && sl < .2) ex = ez = 0; const e = hyp(ex, ez); if (e > max) { ex *= max / e; ez *= max / e } for (const q of f.all) { q.vx += ex; q.vz += ez } }
    if (on) { for (const q of [a, b, c]) q.vy += G * H; a.vy += (300 * (L - d) - 26 * (a.vy - gy)) * H }
    // Hold ourselves up, badly
    const hv = hyp(a.vx - gx, a.vz - gz), w = .035 + Math.min(.06, hv * .012) + (100 - f.st) * .0011, lx = Math.sin(f.wob * 3.1) * w + F[0] * Math.min(.13, hv * .03), lz = Math.cos(f.wob * 2.3) * w + F[1] * Math.min(.13, hv * .03), kk = f.stun ? .25 : on ? 1 : .55;
    drive(b, a.x + lx, a.y + .47, a.z + lz, 210 * kk, 17 * kk, a.vx, a.vy, a.vz); drive(c, b.x + lx * .7, b.y + .46, b.z + lz * .7, 170 * kk, 13 * kk, b.vx, b.vy, b.vz);
    // Feet
    f.ph += hv * H * 3.3; const st = Math.min(1, hv / 3.4); for (let n = 0; n < 2; n++) { const q = f.foot[n], e = n ? 1 : -1, ph = f.ph + n * Math.PI; let fx = a.x + R[0] * e * .19 + F[0] * Math.sin(ph) * .36 * st, fz = a.z + R[1] * e * .19 + F[1] * Math.sin(ph) * .36 * st, fy = on ? g.y + .14 + Math.max(0, Math.cos(ph)) * .24 * st : a.y - .56, k = 420, cc = 30; if (f.kick && n) { const t = f.kick; if (t < .28) { const o = this.foe(f, 1.7), r = f.fly ? .95 : .86; fx = a.x + F[0] * r; fz = a.z + F[1] * r; fy = o ? clamp(o.chest.y, a.y - .1, a.y + .75) : a.y + .4; k = 1500; cc = 46 } else { fx = a.x - F[0] * .25; fz = a.z - F[1] * .25; fy = a.y - .35 } } q.vy += G * H; drive(q, fx, fy, fz, k, cc, a.vx, on && !f.kick ? gy : a.vy, a.vz) }
    // Hands
    const want = f.grab && !f.hold && !f.hcd; for (let n = 0; n < 2; n++) {
      const q = f.hand[n], e = n ? 1 : -1; let hx = b.x + R[0] * e * .5 + F[0] * (.12 + Math.sin(f.ph + (n ? 0 : Math.PI)) * .3 * st), hz = b.z + R[1] * e * .5 + F[1] * (.12 + Math.sin(f.ph + (n ? 0 : Math.PI)) * .3 * st), hy = b.y - .34 + (on ? 0 : .45), k = 190, cc = 15;
      if (f.pun && n === f.side) { if (f.pun < .21) { const o = this.foe(f, 1.75); const tx = o ? o.head.x : b.x + F[0], ty = o ? o.head.y : b.y + .22, tz = o ? o.head.z : b.z + F[1], dx = tx - b.x, dy = ty - b.y, dz = tz - b.z, dd = hyp(dx, dy, dz) || 1; hx = b.x + dx / dd; hy = b.y + dy / dd; hz = b.z + dz / dd; k = 1900; cc = 42 } else { hx = b.x - F[0] * .3 + R[0] * e * .4; hz = b.z - F[1] * .3 + R[1] * e * .4; hy = b.y + .1 } }
      else if (want) { hx = b.x + F[0] * .82 + R[0] * e * .2; hz = b.z + F[1] * .82 + R[1] * e * .2; hy = b.y + (on ? .02 : .34); k = 420; cc = 26 } else if (f.hold) { const t = f.hold.k ? f.hold.chest : f.hold; hx = t.x + R[0] * e * .28; hy = t.y - .1; hz = t.z + R[1] * e * .28; k = 700; cc = 34 }
      q.vy += G * H; drive(q, hx, hy, hz, k, cc, b.vx, b.vy, b.vz)
    }
    if (f.save > 0) f.save -= H; if (!on && !want && !f.hold && !f.hcd && !(f.save > 0) && a.vy < -1.5 && !(g && a.y - g.y < 2.2) && a.y < (f.low ?? 0) + .25 && this.go) { this.reach(f, false, 1); if (f.hang) { f.hang.auto = 1.5; f.save = 7; this.ev.saved?.(f) } } else if (want) this.reach(f, on); else if (f.hold) this.carry(f, F);
  }
  reach(f, on, far = .34) {
    const save = far > .5, hx = (f.hand[0].x + f.hand[1].x) / 2, hy = (f.hand[0].y + f.hand[1].y) / 2, hz = (f.hand[0].z + f.hand[1].z) / 2; let b = null, bd = .74;
    if (!save) for (const o of this.F) if (o !== f && !o.out && !o.by && !(o.safe > .3)) for (const q of o.core) { const d = hyp(q.x - hx, q.y - hy, q.z - hz); if (d < bd) { bd = d; b = o } } if (!save) for (const o of this.props) if (!o.held && !o.noGrab) { const d = hyp(o.x - hx, o.y - hy, o.z - hz) - .1; if (d < bd) { bd = d; b = o } }
    if (b) { if (b.hold) this.release(b, 0); this.drop(b.k ? b : {}); f.hold = b; f.lift = 0; if (b.k) { b.by = f; b.last = { f, t: 6 }; f.grip = 1.7 * f.k.gr } else { b.held = f; f.grip = 9 } this.ev.grab?.(f, b); return }
    if (on) return; for (const s of this.S) { if (s.off || s.noGrab) continue; const n = [0, 1].map(i => s.near(f.hand[i].x, f.hand[i].y, f.hand[i].z)); if (Math.min(n[0].d, n[1].d) < far) { const c = n[0].d < n[1].d ? 0 : 1, far = n[1 - c].d > .6 ? n[c] : n[1 - c]; f.hang = { s, l: c ? [far.l, n[1].l] : [n[0].l, far.l], t: 0 }; this.ev.hang?.(f); return } }
  }
  carry(f, F) {
    const o = f.hold, weak = !o.k || o.ko > 0 || o.st < 28; f.lift = clamp((f.lift || 0) + (weak ? 2.4 : -2) * H, 0, 1); if (o.k && !(o.ko > 0)) f.grip -= H; if (o.k && o.ko > 0) f.grip = Math.max(f.grip, .7);
    if (!f.grab) return this.release(f, 1); if (f.grip <= 0) { this.ev.free?.(o, f); const x = o.hips.x - f.hips.x, z = o.hips.z - f.hips.z, d = hyp(x, z) || 1; this.release(f, 0); o.push?.(x / d * 2.5, 1.5, z / d * 2.5); f.stun = .4; return }
    if (!o.k) { const u = f.lift; o.x += (f.chest.x + F[0] * (.75 - u * .7) - o.x) * .2; o.y += (f.chest.y + .1 + u * 1.15 - o.y) * .2; o.z += (f.chest.z + F[1] * (.75 - u * .7) - o.z) * .2; o.vx = o.vy = o.vz = 0 }
  }
  carried(f) { const h = f.by, u = h.lift || 0, F = [Math.sin(h.yaw), Math.cos(h.yaw)], R = [F[1], -F[0]], b = h.chest, up = b.y + (.05 + u * 1.12), fw = .78 - u * .74, sp = u * .26, S = (q, e, dy) => { q.vy += G * H; drive(q, b.x + F[0] * fw + R[0] * e * sp, up + dy, b.z + F[1] * fw + R[1] * e * sp, 260, 24, b.vx, b.vy, b.vz) }; S(f.chest, 1, 0); S(f.hips, -1, u > .5 ? .02 : -.42 * (1 - u)); if (u < .5) { f.head.vy += G * H * 1.6 } f.yaw = h.yaw + Math.PI }
  hanging(f, sx, sz, F) {
    const h = f.hang, s = h.s, { hips: a, chest: b } = f, w = s.world(h.l[0]), w2 = s.world(h.l[1]), hx = (w[0] + w2[0]) / 2, hy = (w[1] + w2[1]) / 2, hz = (w[2] + w2[2]) / 2; h.t += H; if (h.auto > 0) h.auto -= H; if (!f.grab && !(h.auto > 0) || h.t > 7 || s.off) { this.drop(f); return }
    const dx = hx - b.x, dz = hz - b.z, d = hyp(dx, dz) || 1, to = (sx * dx + sz * dz) / d, top = s.under(hx + dx / d * .1, hy + 1.5, hz + dz / d * .1); f.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - f.yaw), Math.cos(Math.atan2(dx, dz) - f.yaw)) * .03;
    if (to > .35 && top && s.hy < 3 && !s.noClimb || hy - b.y < .2 && to > .2) { for (const q of f.core) { q.vy += (G + 17) * H; q.vx += sx * 9 * H; q.vz += sz * 9 * H } if (a.y > hy + .35) { this.drop(f); f.push(sx * 1.6, 1, sz * 1.6) } } else { for (const q of f.all) { q.vx += sx * 9 * H; q.vz += sz * 9 * H; q.vx *= .9985; q.vz *= .9985 } }
    drive(f.head, b.x, b.y + .46, b.z, 120, 10, b.vx, b.vy, b.vz); f.head.vy += G * H; for (const [n, q] of f.foot.entries()) { q.vx += Math.sin(f.wob * 9 + n * 3) * 14 * H; q.vz += Math.cos(f.wob * 8 + n * 3) * 14 * H }
  }
}
/** Computer fighter: walks at people, hits them, carries them to the edge */
export function think(f, W, dt) {
  const i = f.p.in; f.ai ||= { t: 0, g: 0, m: 0 }; const A = f.ai; if (f.ko > 0 || f.by) { if (Math.random() < dt * 3) i.a = 1; i.g = 0; return } if ((A.m -= dt) < 0) { A.m = .6 + Math.random(); A.r = (Math.random() - .5) * 1.4; A.v = [...W.F].filter(o => o !== f && !o.out).sort((a, b) => hyp(a.hips.x - f.hips.x, a.hips.z - f.hips.z) - hyp(b.hips.x - f.hips.x, b.hips.z - f.hips.z))[0] }
  const o = A.v; if (f.hang) { i.g = 1; i.sx = f.fwd[0]; i.sy = f.fwd[2]; if (Math.random() < dt * 2) i.j = 1; return } if (f.hold) { i.g = 1; A.g += dt; const c = W.mid || [0, 0], x = f.hips.x - c[0], z = f.hips.z - c[1], d = hyp(x, z) || 1; i.sx = x / d; i.sy = z / d; const e = !W.S.some(s => s.under(f.hips.x + i.sx * 1.3, f.hips.y + .5, f.hips.z + i.sy * 1.3)); if (e && f.lift > .6 || A.g > 2.6) { i.g = 0; A.g = 0 } if (e) i.sx = i.sy = 0; return } A.g = 0;
  if (!f.gnd && f.hips.vy < -5) { i.g = 1; return } if (!o || o.out) { i.sx = i.sy = 0; i.g = 0; return } let x = o.hips.x - f.hips.x, z = o.hips.z - f.hips.z; const d = hyp(x, z) || 1; x /= d; z /= d; const cs = Math.cos(d > 2 ? A.r : 0), sn = Math.sin(d > 2 ? A.r : 0);[x, z] = [x * cs - z * sn, x * sn + z * cs]; const safe = W.S.some(s => s.under(f.hips.x + x * .9, f.hips.y + .5, f.hips.z + z * .9)); i.sx = safe ? x * .9 : -f.hips.x * .1; i.sy = safe ? z * .9 : -f.hips.z * .1; if (!safe && f.gnd && Math.random() < dt * .8) { i.j = 1; i.sx = x; i.sy = z } i.g = d < 1.3 && (o.ko > 0 || o.st < 28) ? 1 : 0; if (d < 1.35 && !i.g) { if (Math.random() < dt * 1.7) i.a = 1; else if (Math.random() < dt * .35) i.k = 1 }
}
