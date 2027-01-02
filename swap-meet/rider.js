// The rider: poses the body from body.js on the current bike, and works out the fit numbers.
// Body proportions are population averages, so the numbers are a starting point and not a bike fit.
import * as THREE from 'three';
import { Part, V, lerp, at, sweep, BARS } from './bike.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), deg = r => r * 57.2958, sub = (a, b) => a.clone().sub(b);
let D = null; // the mesh, loaded the first time someone asks for a rider
export const ready = () => !!D;
export async function load() {
  if (D) return; const d = (await import('./body.js')).default, raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  D = { n: d.n, bones: d.bones, joints: d.joints, starts: d.starts, mirror: new Uint16Array(raw(d.mirror)), index: new Uint16Array(raw(d.index)), pos: new Uint16Array(raw(d.pos)), wi: new Uint8Array(raw(d.wi)), ww: new Uint8Array(raw(d.ww)) };
}
// One flat shape in the page's ink, like a figure cut from paper. The hull behind it draws a thin line in the page color, so an arm still shows against the body.
const INK = new THREE.MeshBasicMaterial({ toneMapped: false }), CUT = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.BackSide });
CUT.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 5.5;').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 far = projectionMatrix * (mvPosition - vec4(0., 0., 45., 0.)); gl_Position.z = far.z / far.w * gl_Position.w;'); }; // set back 45 mm, so only real overlaps get a line
export const color = (ink, page) => { INK.color.set(ink); CUT.color.set(page); };

/* ---------- where the body goes ---------- */
const ARM = .278, PALM = .047, SOFT = 20; // arm to the wrist and wrist to palm, as shares of height; a relaxed elbow bend, and arm to back
export const shoulders = r => r.h * lerp(.224, .236, r.sex); // across the shoulder joints
function grip(L, bars, s) { // palm centre, which way the fingers point, which way the thumb points
  const B = BARS[bars], p = B.pts; if (B.drop) return { c: V(L.bar.x + p[5][0] + 20, L.bar.y + p[5][1] + 41, s * (p[5][2] + 7)), a: V(.96, .2, -s * .1).normalize(), t: V(0, .5, -s).normalize(), drop: true };
  const q = p.at(-1), o = p.at(-2), f = .5, c = V(L.bar.x + lerp(o[0], q[0], f), L.bar.y + lerp(o[1], q[1], f) + 27, s * lerp(o[2], q[2], f)), g = V(q[0] - o[0], q[1] - o[1], s * (q[2] - o[2])).normalize(), a = new THREE.Vector3().crossVectors(g, V(0, 1)).multiplyScalar(-s).normalize(); if (a.x < 0 && Math.abs(a.x) > .2) a.negate();
  a.y -= .16; a.normalize(); return { c, a, t: g.clone().negate(), drop: false };
}
// foot level-ish on the pedal: the ankle sits behind and above the axle
const ankleAt = (ped, r) => ped.clone().add(V(-r.h * .062, r.h * .061 + 12));
function bendAt(a, b, d) { return 180 - deg(Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1))); }
export function pose(L, bars, r) {
  const leg = r.ins * 1.06 / 2, T = (r.h - r.ins) * .549, hip = V(L.sad.x - 30, L.sad.y + r.h * .046), g = grip(L, bars, 1), w = g.c.clone().addScaledVector(g.a, -PALM * r.h);
  // Settle into the most comfortable shape that reaches the bar: near the lean they like, elbows soft, arms about square to the back.
  const u = ARM * .525 * r.h, f = ARM * .475 * r.h, dz = Math.abs(w.z - shoulders(r) / 2), at2 = b => hip.clone().add(V(Math.cos(b / 57.2958) * T, Math.sin(b / 57.2958) * T)); const SQUARE = BARS[bars].drop ? 84 : 72; let best = null;
  for (let b = 18; b <= 88; b += .25) { const s = at2(b), d = Math.hypot(w.x - s.x, w.y - s.y, dz); if (d > u + f - 1) continue; const e = bendAt(u, f, d), ax = w.x - s.x, ay = w.y - s.y, hx = hip.x - s.x, hy = hip.y - s.y, open = deg(Math.acos((ax * hx + ay * hy) / Math.hypot(ax, ay) / T)), c = ((e - SOFT) / 14) ** 2 + ((open - SQUARE) / 9) ** 2 + ((b - r.lean) / 9) ** 2; if (!best || c < best.c) best = { c, b, e, open, s, d }; }
  const far = !best; if (far) { const b = clamp(deg(Math.atan2(w.y - hip.y, w.x - hip.x)), 18, 88); best = { c: 99, b, e: 0, open: 180, s: at2(b) }; }
  const low = ankleAt(V(L.st.x * -L.crank, L.st.y * -L.crank), r), leg2 = Math.hypot(hip.x - low.x, hip.y - low.y);
  return { hip, sh: best.s, T, leg, u, f, back: Math.round(best.b), raw: best.b, cost: best.c, stretch: far ? 9 : (best.open - SQUARE) / 9 - (best.e - SOFT) / 14, open: Math.round(best.open), far, elbow: Math.round(best.e), knee: Math.round(bendAt(leg, leg, leg2)), tip: leg2 > leg * 2 - 2, wide: g.c.z * 2 };
}

const memo = {};
export function saddleFor(r, crank, want = 30) { // the height that leaves about 30 degrees of bend at the bottom of the stroke, on a 73 degree seat tube
  const id = [r.h, r.ins, crank].join(); if (memo[id]) return memo[id]; let a = 450, b = 1100; const st = V(-.2924, .9563); for (let i = 0; i < 20; i++) { const m = (a + b) / 2, hip = V(st.x * m - 30, st.y * m + r.h * .046), low = ankleAt(st.clone().multiplyScalar(-crank), r); bendAt(r.ins * .53, r.ins * .53, Math.hypot(hip.x - low.x, hip.y - low.y)) > want ? a = m : b = m; } return memo[id] = Math.round(a);
}

/* ---------- the figure ---------- */
function mix(r) { const m = r.sex, b = clamp(r.build, -1, 1), x = b < 0 ? [-b, 1 + b, 0] : [0, 1 - b, b]; return [...x.map(v => v * (1 - m)), ...x.map(v => v * m)]; }
const basis = (u, w) => { const a = u.clone().normalize(), b = w.clone().addScaledVector(a, -w.dot(a)).normalize(); return new THREE.Matrix3().set(a.x, b.x, a.y * b.z - a.z * b.y, a.y, b.y, a.z * b.x - a.x * b.z, a.z, b.z, a.x * b.y - a.y * b.x); };
const turn = (u0, w0, u1, w1, sl, sg) => basis(u1, w1).multiply(new THREE.Matrix3().set(sl, 0, 0, 0, sg, 0, 0, 0, sg)).multiply(basis(u0, w0).transpose());
function knee(p, q, a, b, out) { // two-bone reach: bends towards `out`
  const d = sub(q, p), D0 = d.length(), R = Math.min(D0, a + b - 1), k = (a * a - b * b + R * R) / (2 * R), h = Math.sqrt(Math.max(0, a * a - k * k)); d.normalize(); const o = out.clone().addScaledVector(d, -out.dot(d)).normalize(); return { m: p.clone().addScaledVector(d, k).addScaledVector(o, h), e: p.clone().addScaledVector(d, R) };
}
export function rider(L, bars, r) {
  const w6 = mix(r), J = {}, k = r.h / 1000, p = pose(L, bars, r); for (const n in D.joints[0]) J[n] = D.joints.reduce((a, j, i) => a.add(V(...j[n]).multiplyScalar(w6[i])), V(0, 0));
  const Q = {}, set = (b, o0, o1, m) => Q[b] = [m, o0.clone(), o1.clone()], mir = v => V(v.x, v.y, -v.z), mid = n => V(J[n].x, J[n].y);
  // torso: each section leans a little more than the one below, then the whole stack is swung so the shoulders land where the fit says
  const h0 = mid('hip'), lean = 90 - p.back, sT = p.T / (J.sh.y - J.hip.y), rz = (a, sx, sy) => { const c = Math.cos(a / 57.2958), s = Math.sin(a / 57.2958); return new THREE.Matrix3().set(c * sx, s * sy, 0, -s * sx, c * sy, 0, 0, 0, sx); };
  const stack = (off, sc) => { const A = [.62, .86, 1.08, 1.2].map(q => lean * q + off), M = A.map(a => rz(a, k, sc)), P = [p.hip.clone()]; P.push(P[0].clone().add(sub(mid('s1'), h0).applyMatrix3(M[0]))); P.push(P[1].clone().add(sub(mid('s2'), mid('s1')).applyMatrix3(M[1]))); P.push(P[2].clone().add(sub(mid('s3'), mid('s2')).applyMatrix3(M[2]))); const at3 = v => P[3].clone().add(sub(v, mid('s3')).applyMatrix3(M[3])); return { A, M, P, at3, sh: at3(mid('sh')) }; };
  let off = 0, sc = sT, t; for (let i = 0; i < 6; i++) { t = stack(off, sc); const d = sub(t.sh, p.hip); off += deg(Math.atan2(d.y, d.x)) - p.back; sc *= p.T / d.length(); }
  set('pelvis', h0, t.P[0], t.M[0]); set('low', mid('s1'), t.P[1], t.M[1]); set('mid', mid('s2'), t.P[2], t.M[2]); set('chest', mid('s3'), t.P[3], t.M[3]);
  const nk = t.at3(mid('nk')), nA = t.A[3] * .62, hA = Math.min(14, lean * .2) - 2; set('neck', mid('nk'), nk, rz(nA, k, k)); const hd = nk.clone().add(sub(mid('hd'), mid('nk')).applyMatrix3(Q.neck[0])); set('head', mid('hd'), hd, rz(hA, k, k));
  const z = V(0, 0, 1), P = new Part(), feet = [];
  for (const [s, X] of [[1, 'R'], [-1, 'L']]) {
    const j = n => s > 0 ? J[n] : mir(J[n]), len = (a, b) => j(a).distanceTo(j(b));
    // legs, cranks level
    const H = p.hip.clone().add(V(0, 0, j('hip').z * k)), ped = V(s * L.crank, -s * 28 + 16, s * 134), an = ankleAt(ped, r), K = knee(H, an, p.leg, p.leg, V(1, .2, s * .06));
    set('thigh' + X, j('hip'), H, turn(sub(j('knee'), j('hip')), z, sub(K.m, H), z, p.leg / len('hip', 'knee'), k)); set('shin' + X, j('knee'), K.m, turn(sub(j('ankle'), j('knee')), z, sub(K.e, K.m), z, p.leg / len('knee', 'ankle'), k));
    const fd = V(.93, -.3, 0); set('foot' + X, j('ankle'), K.e, turn(sub(j('toe'), j('ankle')), z, fd, z, k, k)); feet.push([K.e, ped, s]);
    // arms
    const g = grip(L, bars, s), wr = g.c.clone().addScaledVector(g.a, -PALM * r.h), S = t.at3(j('sh')); S.x += 10 * k; set('clav' + X, j('clav'), t.at3(j('clav')), t.M[3]);
    const a1 = len('sh', 'elbow') * k, a2 = len('elbow', 'wrist') * k, E = knee(S, wr, a1, a2, V(-.25, -.8, s * .62)), u0 = sub(j('elbow'), j('sh')), f0 = sub(j('wrist'), j('elbow')), u1 = sub(E.m, S), f1 = sub(E.e, E.m), n0 = new THREE.Vector3().crossVectors(u0, f0).normalize(), n1 = new THREE.Vector3().crossVectors(u1, f1).normalize();
    set('uarm' + X, j('sh'), S, turn(u0, n0, u1, n1, k, k));
    const a0 = sub(j('knuck'), j('wrist')), t0 = sub(j('th'), j('wrist')), hm = turn(a0, t0, g.a, g.t, k, k), fm = turn(f0, n0, f1, n1, k, k), fh = turn(f0, t0, f1, g.t, k, k), half = new THREE.Matrix3(), i0 = V(0, 0, 1).addScaledVector(f0.clone().normalize(), -f0.clone().normalize().z).normalize(), i1 = i0.clone().applyMatrix3(fm).normalize().add(i0.clone().applyMatrix3(fh).normalize());
    half.copy(turn(f0, i0, f1, i1, k, k)); set('farm' + X, j('elbow'), E.m, half); set('hand' + X, j('wrist'), E.e, hm);
    const n = new THREE.Vector3().crossVectors(g.a, g.t).multiplyScalar(-s).normalize(), curl = q => g.a.clone().multiplyScalar(Math.cos(q)).addScaledVector(n, Math.sin(q)), kn = E.e.clone().add(sub(j('knuck'), j('wrist')).applyMatrix3(hm)), c1 = g.drop ? .95 : 1.15, c2 = g.drop ? 1.75 : 2.7;
    set('fin1' + X, j('knuck'), kn, turn(sub(j('f2'), j('knuck')), t0, curl(c1), g.t, k, k)); const k2 = kn.clone().add(sub(j('f2'), j('knuck')).applyMatrix3(Q['fin1' + X][0])); set('fin2' + X, j('f2'), k2, turn(sub(j('ftip'), j('f2')), t0, curl(c2), g.t, k, k));
    const tm = turn(a0, t0, g.a.clone().addScaledVector(n, .35), g.t.clone().addScaledVector(n, .75), k, k); set('thumb' + X, j('th'), E.e.clone().add(sub(j('th'), j('wrist')).applyMatrix3(hm)), tm);
  }
  // blend the six bodies, then bend the result
  const N = D.n, M = D.mirror, all = N + M.length, rest = new Float32Array(all * 3), out = new Float32Array(all * 3), use = w6.map((w, i) => [w, i]).filter(q => q[0] > .001);
  for (let i = 0; i < N * 3; i++) { let v = 0; for (const [w, q] of use) v += w * D.pos[q * N * 3 + i]; rest[i] = v * 1700 / 65535 - 600; }
  for (let i = 0; i < M.length; i++) { const a = (N + i) * 3, b = M[i] * 3; rest[a] = rest[b]; rest[a + 1] = rest[b + 1]; rest[a + 2] = -rest[b + 2]; }
  const X = D.bones.map(b => { const [m, a, b1] = Q[b], e = m.elements, o = a.clone().applyMatrix3(m); return [e[0], e[3], e[6], b1.x - o.x, e[1], e[4], e[7], b1.y - o.y, e[2], e[5], e[8], b1.z - o.z]; }), flip = D.bones.map((b, i) => /R$/.test(b) ? i + 1 : /L$/.test(b) ? i - 1 : i);
  for (let i = 0; i < all; i++) { const src = i < N ? i : M[i - N], x = rest[i * 3], y = rest[i * 3 + 1], zz = rest[i * 3 + 2]; let a = 0, b = 0, c = 0; for (let q = 0; q < 4; q++) { const w = D.ww[src * 4 + q] / 255; if (!w) continue; let bi = D.wi[src * 4 + q]; if (i >= N) bi = flip[bi]; const m = X[bi]; a += w * (m[0] * x + m[1] * y + m[2] * zz + m[3]); b += w * (m[4] * x + m[5] * y + m[6] * zz + m[7]); c += w * (m[8] * x + m[9] * y + m[10] * zz + m[11]); } out[i * 3] = a; out[i * 3 + 1] = b; out[i * 3 + 2] = c; }
  const pos = new THREE.BufferAttribute(out, 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', pos); geo.setIndex(new THREE.BufferAttribute(D.index, 1)); geo.computeVertexNormals();
  for (const [an, ped, s] of feet) shoe(P, an, ped, k); lid(P, hd, hA, k, J);
  const o = P.done(), body = new THREE.Mesh(geo, INK); body.castShadow = true; o.add(body); for (const m of [...o.children]) { m.receiveShadow = false; o.add(new THREE.Mesh(m.geometry, CUT)); } return o;
}
// a tube with its own width, height and centre at every station, for shoes
function loft(rows, seg = 28) { const pos = [], idx = []; for (const [x, y, w, up, dn] of rows) for (let i = 0; i < seg; i++) { const a = i / seg * 6.28318, c = Math.cos(a), s = Math.sin(a), e = s < 0 ? .45 : .85; pos.push(x, y + (s < 0 ? dn : up) * Math.sign(s) * Math.abs(s) ** e, w * Math.sign(c) * Math.abs(c) ** .85); } const n = rows.length; for (let r = 0; r < n - 1; r++) for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); } for (const [r, f] of [[0, 1], [n - 1, 0]]) { const c = pos.length / 3; pos.push(rows[r][0], rows[r][1], 0); for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg; f ? idx.push(c, a, b) : idx.push(c, b, a); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function shoe(P, an, ped, k) {
  const b = k * 1000 / 1750, m = at(V(ped.x, ped.y, an.z), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -.06), V(b, b, b));
  P.put(loft([[-172, 20, 12, 22, 20], [-168, 26, 26, 38, 30], [-150, 34, 33, 46, 38], [-118, 38, 35, 58, 42], [-92, 40, 35, 56, 44], [-62, 36, 36, 46, 40], [-20, 28, 42, 36, 32], [25, 24, 47, 27, 28], [62, 22, 45, 20, 26], [88, 20, 34, 15, 23], [100, 18, 18, 9, 16], [103, 17, 6, 4, 8]]), INK, m);
}
function lid(P, hd, lean, k, J) { // a helmet. Measured on the head, in thousandths of body height
  const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -lean / 57.2958), c = V(28 - J.hd.x, 950 - J.hd.y).multiplyScalar(k).applyQuaternion(q).add(hd), g = new THREE.SphereGeometry(1, 48, 24, 0, 6.28318, 0, 1.72), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); a.setXYZ(i, x * (x > 0 ? 66 : 72), y * 62 + (x < -.3 ? (x + .3) * 16 * (1 - y) : 0), z * 52); } g.computeVertexNormals(); P.put(g, INK, at(c, q, V(k, k, k)));
}
