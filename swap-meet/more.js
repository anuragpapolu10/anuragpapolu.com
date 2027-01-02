// Modern frames with carbon forks, plus Jack, Tailfin's arch and the small stuff strapped to them.
import * as THREE from 'three';
import { Part, V, lerp, at, rotZ, sweep, rod, zrod, plate, softBox, strap, bagMat, panel, tagFor, canvasTex, std, decal, decalMat, M, TIRES } from './bike.js';

/* ---------- frames ---------- */
export function modernFrame(L, paint, tex, stickers) {
  const P = new Part(), F = L.F, BB = V(0, 0), { rear } = L, ti = L.key === 'lynskey', st = L.key === 'stinner', K = (x, y, z) => V(x * rear.x / -425, y + (rear.y - 75) * x / -425, z); // stays drawn for a 425 mm back end, stretched to fit this one
  P.put(sweep([BB, L.stTop], F.stR, 30), paint).put(sweep([L.ttR, L.ttF], F.tt, 30), paint).put(sweep([BB, L.dtF], F.dt, 30), paint);
  P.put(rod(L.htBot, L.htTop, F.ht[1], F.ht[0], 40), paint); // tapered on the steel one
  for (const [p, r, d] of [[L.htTop, F.ht[0], -3], [L.htBot, F.ht[1], 3]]) P.put(rod(p.clone().addScaledVector(L.hd, -2), p.clone().addScaledVector(L.hd, 2), r + .9, r + .9, 36), paint).put(rod(p, p.clone().addScaledVector(L.hd, d * 1.9), r + .4, r - .6, 36), M.black);
  P.put(zrod(0, 0, -36, 36, F.bb), paint); for (const s of [-1, 1]) P.put(zrod(0, 0, s * 36, s * 43, F.bb + .6), M.black);
  for (const s of [-1, 1]) {
    P.put(sweep([V(-8, 1, s * 20), K(-46, 7, s * 36), K(-95, 14, s * 46), K(-190, 29, s * 50), K(-300, 48, s * 58), V(rear.x + 16, rear.y - 3, s * 67)], t => t < .35 ? 10.5 : lerp(10.5, 7.2, (t - .35) / .65), 60, 16), paint);
    const a = L.ttR.clone().addScaledVector(L.st, 2), d = rear.clone().sub(a), q = (t, z) => a.clone().addScaledVector(d, t).add(V(0, 0, z * s)), k = ti ? 9 : 0;
    P.put(sweep([q(0, 10), q(.07, 20), q(.2, 33), q(.4, 43), q(.7, 56 + k * .3), q(.97, 67)], t => lerp(7.8, 7, t), 60, 14), paint);
    const sh = new THREE.Shape(); sh.moveTo(34, -10); sh.lineTo(38, 4); sh.lineTo(4, 30); sh.lineTo(-9, 27); sh.absarc(0, 0, 14.5, 2.2, 5.1, false); sh.lineTo(34, -10);
    P.put(plate(sh, 7, 0, 1.2), paint, at(rear.clone().add(V(0, 0, s * 69)))).put(zrod(rear.x, rear.y, s * 66, s * 76, 8), M.black);
  }
  const br = rear.clone().add(L.ttR.clone().sub(rear).setLength(L.R + 62)); P.put(zrod(br.x, br.y, -34, 34, 6), paint);
  const c = L.stTop.clone().addScaledVector(L.st, -7); P.put(rod(L.stTop.clone().addScaledVector(L.st, -14), L.stTop.clone().addScaledVector(L.st, 2), F.stR + 3.4), M.kit).put(zrod(c.x - 19, c.y - 4, -9, 9, 5), M.kit);
  const dt = L.dtF.clone().normalize(), dn = V(-dt.y, dt.x), sn = V(L.st.y, -L.st.x), bolt = (o, u, n, r) => P.put(rod(o.clone().multiplyScalar(u).addScaledVector(n, r - 2), o.clone().multiplyScalar(u).addScaledVector(n, r + 3), 4), M.kit);
  for (const f of [214, 278]) bolt(dt, f, dn, F.dt); for (const f of [120, 184]) bolt(L.st, f, sn, F.stR);
  if (F.rim) { lugs(P, L, paint); rimRear(P, L); } else {
  P.put(softBox(56, 24, 24, 8, 0), M.black, at(V(rear.x + 76, rear.y + 12, -46), rotZ(-.13))).put(softBox(60, 9, 20, 6, 0), paint, at(V(rear.x + 72, rear.y - 3, -58), rotZ(-.13)));
  if (ti) P.put(sweep([V(-34, -F.bb + 4, -22), K(-62, -9, -49), K(-150, 9, -63), K(-235, 34, -71), K(-290, 64, -66), V(rear.x + 104, rear.y + 10, -56)], 2.5, 50, 8), M.hose); // inside the tubes until the bottom bracket
  else { const u = (f, z) => dt.clone().multiplyScalar(f).addScaledVector(dn, -F.dt - 2).add(V(0, 0, z)), n = L.dtF.length();
    P.put(sweep([u(n - 104, -5), u(160, -5), V(10, -F.bb - 3, -20), K(-62, -9, -49), K(-150, 9, -63), K(-235, 34, -71), K(-290, 64, -66), V(rear.x + 104, rear.y + 10, -56)], 2.4, 70, 8), M.hose).put(sweep([u(n - 104, -11), u(160, -11), V(14, -F.bb - 3, -10), V(-40, -14, 8)], 2.4, 50, 8), M.hose); for (const f of [200, 330]) P.put(softBox(13, 8, 20, 6, 0), M.black, at(u(f, -8), rotZ(Math.atan2(dt.y, dt.x)))); } }
  P.done();
  const add = (g, t) => { const m = new THREE.Mesh(g, decalMat(t)); m.receiveShadow = true; m.renderOrder = 2; P.add(m); }, dl = L.dtF.length();
  for (const s of [1, -1]) {
    if (!ti && !st) { const vo = L.key === 'neutrino'; add(decal(BB, L.dtF, vo ? .6 : .68, F.dt, vo ? 250 : 176, vo ? 29 : 46, 0, s), tex.down); add(decal(L.ttR, L.ttF, vo ? .78 : .76, F.tt, vo ? 92 : 104, vo ? 13 : 15, 0, s), tex.top); continue; }
    add(decal(BB, L.dtF, ti ? .58 : .6, F.dt, ti ? 350 : Math.min(330, dl * .54), ti ? 46 : 35, 0, s), tex.down);
    ti ? add(decal(L.ttR, L.ttF, .74, F.tt, 150, 22, 0, s), tex.top) : add(decal(L.ttR, L.ttF, .165, F.tt, 74, 11, 0, s), tex.top);
  }
  if (st) for (const s of [1, -1]) add(decal(L.htBot, L.htTop, .56, 21.4, 48, 13, 0, s, .7), ladder ||= canvasTex(192, 52, (g, w, h) => { g.fillStyle = '#1a1b1e'; for (let i = 0; i < 8; i++) { g.save(); g.translate(14 + i * 23, h / 2); g.transform(1, 0, -.25, 1, 0, 0); g.fillRect(-4, -19, 7, 38); g.restore(); } }));
  if (ti) { const o = L.htTop.clone().lerp(L.htBot, .5), m = new THREE.Mesh(new THREE.CylinderGeometry(22.6, 22.6, 46, 16, 1, true, Math.PI / 2 - .62, 1.24), badge ||= std(0xc4202a, .4)); m.position.copy(o); m.quaternion.setFromUnitVectors(V(0, 1), L.hd.clone().negate()); P.add(m); } // plain red badge
  if (stickers) { add(decal(BB, L.dtF, .2, F.dt, 54, 32, 0, 1, .7), tex.st1); add(decal(L.ttR, L.ttF, .45, F.tt, 74, 28, 0, 1, .7), tex.st2); add(decal(BB, L.stTop, .6, F.stR, 40, 32, 0, 1, .7), tex.st3); add(decal(BB, L.dtF, .2, F.dt, 40, 34, 0, -1, .7), tex.st3); }
  return P;
}
let badge, ladder;
function lugs(P, L, paint) { // brazed sleeves with a point on each side, one size up from the tube inside them
  const F = L.F, sleeve = (o, e, r, n) => { const d = e.clone().sub(o).normalize(), up = V(-d.y, d.x); P.put(rod(o, o.clone().addScaledVector(d, n), r + 1.7, r + 1.5, 32), paint); for (const s of [-1, 1]) { const g = new THREE.Shape(); g.moveTo(0, -r * .8); g.quadraticCurveTo(13, -r * .5, 26, 0); g.quadraticCurveTo(13, r * .5, 0, r * .8); g.closePath(); P.put(plate(g, 2.2, s * (r + .2), .5), paint, at(o.clone().addScaledVector(d, n - 1), rotZ(Math.atan2(d.y, d.x)))); } for (const k of [-1, 1]) P.put(new THREE.SphereGeometry(1, 16, 10), paint, at(o.clone().addScaledVector(d, n).addScaledVector(up, k * (r + .2)), rotZ(Math.atan2(d.y, d.x)), V(15, 1.9, 6))); };
  sleeve(L.ttF, L.ttR, F.tt, 36); sleeve(L.dtF, V(0, 0), F.dt, 40); sleeve(L.ttR, L.ttF, F.tt, 34); sleeve(V(0, 0), L.dtF, F.dt, 42); sleeve(V(0, 0), L.stTop, F.stR, 42);
  for (const [o, a, b] of [[L.ttF, -24, 20], [L.dtF, -22, 30]]) P.put(rod(o.clone().addScaledVector(L.hd, a), o.clone().addScaledVector(L.hd, b), F.ht[0] + 1.7, F.ht[0] + 1.7, 36), paint);
  P.put(rod(L.ttR.clone().addScaledVector(L.st, -30), L.stTop.clone().addScaledVector(L.st, -16), F.stR + 1.7, F.stR + 1.7, 32), paint);
}
function rimRear(P, L) { // rear brake cable clipped under the top tube, shift cable under the down tube and along the stay
  const F = L.F, d = L.ttR.clone().sub(L.ttF).normalize(), n = V(d.y, -d.x), a = f => L.ttF.clone().addScaledVector(d, f).addScaledVector(n, -F.tt - 3).add(V(0, 0, -8)), len = L.ttF.distanceTo(L.ttR), q = brakeAt(L, false), dt = L.dtF.clone().normalize(), dn = V(-dt.y, dt.x), u = f => dt.clone().multiplyScalar(f).addScaledVector(dn, -F.dt - 2).add(V(0, 0, -5)), N = L.dtF.length();
  P.put(sweep([a(60), a(len * .5), a(len - 50), a(len - 6).add(V(-16, 6, -14)), q.p(q.R + 96, 14, -34), q.p(q.R + 84, 20, -30)], 2.4, 70, 8), M.hose); for (const f of [70, len * .5, len - 60]) P.put(rod(a(f), a(f + 9), 4), M.silver);
  P.put(sweep([u(N - 104), u(N * .5), u(110), V(14, -24, -5), V(-26, -20, 20), V(-95, 1, 46), V(-190, 17, 54), V(L.rear.x + 120, L.rear.y - 14, 62)], 2.4, 90, 8), M.hose);
}
// where a rim brake sits: p(distance from the axle, how far off the leg, sideways)
export function brakeAt(L, front) { const c = front ? L.front : L.rear, u = (front ? L.crown : L.ttR).clone().sub(c).normalize(), n = front ? V(u.y, -u.x) : V(-u.y, u.x); return { R: L.R, p: (d, o, z) => c.clone().addScaledVector(u, d).addScaledVector(n, o).add(V(0, 0, z)), q: rotZ(Math.atan2(n.y, n.x)) }; }
export function rimBrake(L, front, kind) { // Paul Motolite arms, or a wide cantilever with a straddle cable
  const P = new Part(), { R, p, q } = brakeAt(L, front), y = R - 2, lo = R - 30, top = R + 84;
  for (const s of [-1, 1]) {
    const z = s * 50; P.put(rod(p(lo, 4, z), p(lo, 27, z), 7.5, 7.5, 18), M.kit).put(rod(p(lo, 26, z), p(lo, 29, z), 5, 5, 12), M.dark); // the post, and the bolt through it
    if (kind === 'vbrake') P.put(sweep([p(lo - 3, 19, z), p(y + 6, 20, z * 1.02), p(R + 44, 20, z * .96), p(top, 20, z * .84)], t => lerp(7, 4.6, t), 40, 14), M.kit);
    else P.put(sweep([p(lo - 2, 19, z), p(y + 8, 20, z * 1.05), p(R + 30, 20, z * 1.5), p(R + 42, 20, z * 1.78)], t => lerp(7.4, 4.4, t), 40, 14), M.kit).put(rod(p(R + 42, 20, z * 1.78), p(R + 92, 20, 0), 1.1, 1.1, 8), M.steel);
    P.put(rod(p(y, 20, z * 1.02), p(y, 9, s * 30), 3.4, 3.4, 10), M.silver).put(softBox(62, 11, 12, 4, 0), M.black, at(p(y, 2, s * 20), q)).put(softBox(54, 9, 5, 2, 0), M.silver, at(p(y, 2, s * 27), q));
  }
  if (kind === 'vbrake') P.put(sweep([p(top, 20, -42), p(top + 2, 21, -58), p(top + 16, 22, -62), p(top + 30, 22, -48)], 3, 30, 10), M.silver).put(rod(p(top, 20, -42), p(top, 20, 42), 1.1, 1.1, 8), M.steel).put(sweep([p(top, 20, 6), p(top, 20, 18), p(top, 20, 30)], 3.4, 12, 10), M.black);
  else P.put(softBox(9, 14, 8, 3, 0), M.silver, at(p(R + 94, 20, 0), q)).put(rod(p(R + 98, 20, 0), p(R + 124, front ? 30 : 16, 0), 1.1, 1.1, 8), M.steel);
  return P.done();
}
// Cables with just enough slack: one curve each, no corrections along the way. They leave one side of the stem,
// cross in front, and come home on the other side. The shifter runs parallel to the rear brake.
export function runCables(P, L, s, from, shift) {
  const o = L.bar, F = L.F, H = L.htTop.distanceTo(L.htBot), dd = L.dtF.clone().normalize(), dn = V(-dd.y, dd.x), bom = L.key === 'bombora', st = !bom && L.key !== 'lynskey', port1 = L.key === 'stinner', off = (p, a, x, b, y, z) => p.clone().addScaledVector(a, x).addScaledVector(b, y).add(V(0, 0, z));
  const arc = (a, b, c) => { const q = new THREE.CubicBezierCurve3(from, a, b, c); P.put(sweep(q, 2.4, 110, 12), M.hose); return q; };
  const port = (p, dir) => P.put(new THREE.SphereGeometry(5, 14, 10), M.black, at(p, new THREE.Quaternion().setFromUnitVectors(V(1, 0), dir), V(1.8, 1, .75)));
  if (F.rim && s < 0) { const b = brakeAt(L, true), e = b.p(b.R + 112, 22, -40); arc(o.clone().add(V(70, 10, -10)), e.clone().add(V(36, 96, -6)), e); return; } // over the top and straight down into the noodle
  if (s > 0) for (const k of shift ? [0, 1] : [0]) { const g = k * 7; if (F.rim && !k) { const d = L.ttR.clone().sub(L.ttF).normalize(), e = L.ttF.clone().addScaledVector(d, 60).add(V(0, -F.tt - 3, -8)); arc(o.clone().add(V(86, 0, -40)), e.clone().addScaledVector(d, -130).add(V(20, 0, -46)), e); continue; }
    if (bom) { const e = off(L.dtF, dd, -104, dn, -13.5 + 5 * k, -12 - 4.5 * k); arc(o.clone().add(V(92 - g, -4 - g, -40 + g * .3)), off(e, dd, 150 + H * .25 - g, L.rk, 16, -66 + g * .6), e); }
    else if (st) { const e = off(L.dtF, dd, -104, dn, -F.dt - 2, -5 - k * 6), q = arc(o.clone().add(V(92 - g, -4 - g, -60 + g * .3)), off(e, dd, 150 + H * .25 - g, L.rk, 16, -115 + g * .6), e);
      if (k) { const c = q.getPoint(.66), t = q.getTangent(.66); P.put(rod(c.clone().addScaledVector(t, -11), c.clone().addScaledVector(t, 11), 4.1), M.black); } } // inline adjuster
    else { const e = off(L.dtF, dd, -52 - k * 17, dn, 3 - k * 5, -F.dt + .5); arc(o.clone().add(V(96 - g, 4 - g, -50 + g * .3)), off(e, dd, 120 + H * .25 - g, L.rk, 12, -62 + g * .6), e); port(e, dd); } }
  else if (!port1 && L.key !== 'lynskey') { const fk = L.fl / 392, rk = d => bom ? 0 : F.rake * Math.max(0, d - 20) / (L.fl - 20); // outside the frame all the way: clipped to the back of the fork leg, down to the caliper
    const f = (d, r, z) => off(L.crown, L.hd, d * fk, L.rk, r + rk(d * fk), z), e = f(118, -13, -62);
    arc(o.clone().add(V(14, -46, -34)), off(e, L.hd, -150 - H * .35, L.rk, 42, -14), e);
    P.put(sweep([e, f(200, -13, -62.5), f(285, -6, -63), L.front.clone().add(V(-52, 94, -50))], 2.4, 60, 10), M.hose);
    for (const d of [122, 200, 278]) P.put(rod(f(d, d > 260 ? -7 : -13, -62), f(d + 7, d > 260 ? -7 : -13, -62), 4), M.black); }
  // tucks in under the stem, then falls down the front left of the head tube
  else if (st) { const e = off(L.crown, L.hd, 50, L.rk, 4, -55); arc(o.clone().add(V(16, -54, -22)), off(e, L.hd, -80 - H * .35, L.rk, 26, 22), e); port(e, L.hd); }
  else { const e = off(L.crown, L.hd, 46, L.rk, 13, -42); arc(o.clone().add(V(96, 26, 165)), off(e, L.hd, -112 - H * .35, L.rk, 40, 118), e); port(e, L.hd); } // the long one, across the badge
}
const roundel = canvasTex(256, 256, (g, w) => { // our own squiggle inside a circle, standing in for the maker's emblem
  g.translate(w / 2, w / 2); g.strokeStyle = '#1b1b1e'; g.lineCap = 'round'; g.lineWidth = 8; const r = i => ((i * 7919) % 97) / 97;
  for (let i = 0; i < 46; i++) { const a = i * 2.4, R = 14 * Math.sqrt(i + .6); g.beginPath(); g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.quadraticCurveTo(Math.cos(a + .2) * (R + 12), Math.sin(a + .2) * (R + 4), Math.cos(a + .1 + r(i) * .5) * (R + 21), Math.sin(a + .1 + r(i) * .5) * (R + 21)); g.stroke(); }
});
export function steelFork(L, paint) { // round steel legs: a unicrown on the Straggler, a short straight one on the mini velo
  const P = new Part(), F = L.F, fl = L.fl, rk = d => F.rake * Math.max(0, d - 20) / (fl - 20), f = (d, r, z) => L.crown.clone().addScaledVector(L.hd, d).addScaledVector(L.rk, r + rk(d)).add(V(0, 0, z));
  P.put(rod(f(-13, 0, 0), f(4, 0, 0), F.ht[1] - .5, F.ht[1] - .5, 32), M.black).put(rod(f(2, 0, 0), f(24, 0, 0), 17.5, 15.5, 28), paint);
  for (const s of [-1, 1]) {
    P.put(sweep([f(10, 0, s * 4), f(18, 0, s * 25), f(40, 0, s * 44), f(fl * .26, 0, s * 49), f(fl * .55, 0, s * 51), f(fl * .8, 0, s * 53), f(fl - 12, 0, s * 55)], t => t < .35 ? 13.5 : lerp(13.5, 9, (t - .35) / .65), 80, 20), paint);
    const A = L.front; P.put(rod(f(fl - 26, 0, s * 54.5), A.clone().add(V(0, 0, s * 55)), 9, 11), paint).put(zrod(A.x, A.y, s * 48, s * 64, 13.5), paint).put(zrod(A.x, A.y, s * 50, s * 67, 7), M.black);
    for (const d of [.4, .52, .64]) { const p = f(fl * d, 0, 0); P.put(zrod(p.x, p.y, s * 60, s * 67, 3.8), M.silver); }
  }
  if (!F.rim) P.put(softBox(25, 54, 24, 8, 0), M.black, at(L.front.clone().add(V(-48, 64, -44)), rotZ(.36))); return P.done();
}
export function modernFork(L, paint) { // straight carbon blades
  const P = new Part(), F = L.F, f = (d, r, z) => L.crown.clone().addScaledVector(L.hd, d).addScaledVector(L.rk, r).add(V(0, 0, z)), rk = d => F.rake * Math.max(0, d - 20) / (L.fl - 20);
  P.put(rod(f(-5, 0, 0), f(16, 0, 0), F.ht[1] - .6, F.ht[1] - 1.5, 36), paint);
  for (const s of [-1, 1]) {
    P.put(sweep([f(8, 0, s * 3), f(20, 1, s * 22), f(42, rk(42), s * 37), f(85, rk(85), s * 43), f(200, rk(200), s * 49), f(300, rk(300), s * 54), f(L.fl, F.rake, s * 57)], t => t < .2 ? lerp(19, 17, t / .2) : lerp(17, 11, (t - .2) / .8), 90, 24), paint);
    const A = L.front; P.put(new THREE.SphereGeometry(13, 24, 16), paint, at(A.clone().add(V(0, 0, s * 57)), undefined, V(1, 1, .8))).put(zrod(A.x, A.y, s * 50, s * 69, 6.5), M.black);
    for (const d of [L.fl - 32]) P.put(zrod(f(d, rk(d), 0).x, f(d, rk(d), 0).y, s * 62, s * 69.5, 4), M.black);
  }
  P.put(softBox(25, 58, 24, 8, 0), M.black, at(L.front.clone().add(V(-46, 62, -44)), rotZ(.34)));
  P.put(sweep([f(L.fl - 128, rk(L.fl - 128) - 9, -54), f(L.fl - 112, rk(L.fl - 112) - 20, -52), L.front.clone().add(V(-50, 92, -46))], 2.5, 20, 8), M.hose).done();
  if (L.key === 'lynskey') for (const s of [1, -1]) { const m = new THREE.Mesh(decal(f(200, rk(200), s * 49), f(330, rk(330), s * 55.5), .55, 12.6, 62, 15, 0, s, .9), enve ||= decalMat(canvasTex(310, 75, (g, w, h) => { g.fillStyle = '#8d9096'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 66px "Familjen Grotesk",sans-serif'; g.fillText('ENVE', w / 2, h / 2 + 3); }))); m.renderOrder = 2; P.add(m); }
  if (L.key === 'stinner') for (const s of [1, -1]) { const m = new THREE.Mesh(decal(f(85, rk(85), s * 43), f(200, rk(200), s * 49), .02, 17.4, 32, 32, 0, s, 1.6), emblem ||= decalMat(roundel)); m.renderOrder = 2; P.add(m); }
  return P;
}
let emblem, enve;

/* ---------- Jack: one bent rod that hangs off the bars ---------- */
export function jackDeck(L, tire) { // tips up at the front so it clears the tire
  const gap = L.bar.y - (L.front.y + L.R + TIRES[tire].w), dep = Math.min(178, Math.max(112, gap - 36)), a = .2, f = V(Math.cos(a), Math.sin(a)), n = V(-Math.sin(a), Math.cos(a)), o = V(L.bar.x + 14, L.bar.y - dep); return { o, f, n, a, gap, dep };
}
export function jack(L, tire, black) {
  const P = new Part(), m = black ? M.black : M.silver, { o, f, n, a, dep } = jackDeck(L, tire), B = L.bar, p = (x, z, y = 0) => o.clone().addScaledVector(f, x).addScaledVector(n, y).add(V(0, 0, z)), r = 4;
  for (const s of [-1, 1]) {
    P.put(sweep([V(B.x - 17, B.y - 8, s * 30), V(B.x - 13, B.y + 13, s * 30), V(B.x + 3, B.y + 20, s * 30), V(B.x + 18, B.y + 8, s * 30), V(B.x + 18, B.y - 26, s * 31), V(B.x + 10, B.y - dep * .62, s * 62), p(-6, s * 96, 12), p(2, s * 106), p(30, s * 109), p(200, s * 109), p(238, s * 104), p(250, s * 84)], r, 150, 12), m);
    P.put(sweep([V(B.x + 18, B.y - 30, s * 31), p(70, s * 72, dep * .42), p(112, s * 104, 8)], r, 40, 12), m);
    for (const x of [20, 120, 214]) P.put(sweep([p(x - 15, s * 109), p(x - 13, s * 118, -14), p(x, s * 120, -19), p(x + 13, s * 118, -14), p(x + 15, s * 109)], 3, 24, 10), m); // hooks for bungees
    P.put(new THREE.TorusGeometry(18, 3.6, 8, 24), M.black, at(V(B.x, B.y, s * 30))); // rubber sleeve
  }
  P.put(rod(p(250, -84), p(250, 84), r), m).put(rod(p(2, -104), p(2, 104), r), m);
  P.put(softBox(226, 5, 208, 14, .8, 3), M.web, at(p(124, 0, 3), rotZ(a))); for (const x of [34, 214]) P.put(softBox(20, 7, 224, 9, 0), M.black, at(p(x, 0, 3), rotZ(a)));
  const st = L.stem.clone().addScaledVector(L.hd, 26), y = B.y - 30; // strap round the steerer
  for (const s of [-1, 1]) P.put(rod(V(B.x + 18, y, s * 31), st.clone().add(V(-16, 0, s * 14)), 3.2), M.web).put(rod(V(B.x + 18, y - 9, s * 31), st.clone().add(V(-16, -9, s * 14)), 3.2), M.web);
  P.put(softBox(12, 26, 66, 8, 0), M.black, at(V(B.x + 20, y, 0))).put(softBox(9, 8, 24, 6, 0), M.yellow, at(V(B.x + 24, y - 19, 18)));
  return P.done();
}

/* ---------- Tailfin: a bag on an arch from the rear axle to the seatpost ---------- */
export function archPack(L, tire, key, color) {
  const P = new Part(), big = key === 'tfcargo', m = bagMat(color), m2 = panel(color), R = L.rear, y0 = R.y + L.R + TIRES[tire].w + 34, h = Math.max(120, Math.min(big ? 235 : 168, L.sad.y - 62 - y0 + (big ? 0 : -10)));
  const px = y => L.st.x / L.st.y * y, xf = px(y0 + 60) - 44, len = big ? 400 : 380, sh = new THREE.Shape(), X = d => xf - d;
  sh.moveTo(X(0), y0 + 6); if (big) { sh.lineTo(X(-4), y0 + h * .62); sh.quadraticCurveTo(X(2), y0 + h * .8, X(30), y0 + h * .84); sh.lineTo(X(len * .55), y0 + h); sh.quadraticCurveTo(X(len - 30), y0 + h * 1.02, X(len - 14), y0 + h * .86); sh.lineTo(X(len), y0 + 16); } else { sh.lineTo(X(-2), y0 + h * .5); sh.quadraticCurveTo(X(6), y0 + h * .72, X(50), y0 + h * .78); sh.lineTo(X(len * .72), y0 + h * .98); sh.quadraticCurveTo(X(len - 8), y0 + h, X(len), y0 + h * .78); sh.lineTo(X(len - 34), y0 + 14); } sh.quadraticCurveTo(X(len - (big ? 2 : 40)), y0, X(len - (big ? 20 : 60)), y0); sh.lineTo(X(10), y0); sh.quadraticCurveTo(X(0), y0, X(0), y0 + 6);
  const g = new THREE.ExtrudeGeometry(sh, { depth: big ? 104 : 92, bevelEnabled: true, bevelSize: 0, bevelThickness: 24, bevelSegments: 8, curveSegments: 14 }).translate(0, 0, big ? -52 : -46), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 26, uv.getY(i) / 26);
  P.put(g, m).put(softBox(len * .96, 30, big ? 156 : 138, 8, 0), m2, at(V(X(len / 2), y0 + 14))); // stiff lower half
  const tx = X(len * .52), ty = y0 + h * (big ? .97 : .9); P.put(new THREE.CapsuleGeometry(17, big ? 96 : 84, 6, 18).rotateX(1.5708), m2, at(V(tx, ty + 12))); for (const s of [-1, 1]) P.put(sweep([V(tx - 90, ty - 20, s * 34), V(tx - 20, ty + 30, s * 34), V(tx + 20, ty + 30, s * 34), V(tx + 110, ty - 26, s * 34)], 4, 30, 8), M.black); // rolled top, two straps
  for (const s of [-1, 1]) { P.put(new THREE.BoxGeometry(46, 30, 2), tagFor(key), at(V(X(len * .74), y0 + 52, s * (big ? 76.6 : 70.6)))); P.put(new THREE.BoxGeometry(5, 9, 2), M.paper, at(V(X(len - 26), y0 + 52, s * 74))); }
  const ax = R.x - 6; P.put(sweep([V(R.x, R.y, 80), V(R.x - 2, R.y + 90, 82), V(ax, y0 - 90, 78), V(ax - 2, y0 - 22, 52), V(ax - 2, y0 - 9, 0), V(ax - 2, y0 - 22, -52), V(ax, y0 - 90, -78), V(R.x - 2, R.y + 90, -82), V(R.x, R.y, -80)], 8.5, 120, 16), M.carbon, new THREE.Matrix4());
  for (const s of [-1, 1]) P.put(zrod(R.x, R.y, s * 68, s * 90, 9), M.black); P.put(softBox(40, 12, 60, 6, 0), M.black, at(V(ax - 2, y0 - 2)));
  const sy = Math.max(L.stTop.y + 24, y0 + 22), sp = V(px(sy), sy); P.put(rod(V(X(4), y0 + 14), sp, 7), M.black).put(rod(sp.clone().addScaledVector(L.st, -14), sp.clone().addScaledVector(L.st, 14), 17.4), M.black); return P.done();
}

/* ---------- small stuff ---------- */
const digi = () => canvasTex(256, 256, (g, w) => { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = '#b9ae98'; g.fillRect(0, 0, w, w); for (let i = 0; i < 150; i++) { g.fillStyle = ['#9a927f', '#7f7c70', '#cfc7b4', '#a79b84', '#6f7068'][i % 5]; let x = Math.floor(r() * 32), y = Math.floor(r() * 32); for (let k = 0; k < 13; k++) { const a = 1 + Math.floor(r() * 3); g.fillRect(x % 32 * 8, y % 32 * 8, a * 8, 8); x += Math.floor(r() * 3) - 1 + 32; y += Math.floor(r() * 3) - 1 + 32; } } });
let camo; export function pad(L, half) { // velcro-on sleeve so the top tube can lean on things
  camo ||= std(0xffffff, .95, 0, { map: digi() }); const P = new Part(), a = L.ttR.clone().lerp(L.ttF, half ? .1 : .1), b = L.ttR.clone().lerp(L.ttF, half ? .5 : .93), u = b.clone().sub(a), R = L.F.tt + 6.5;
  P.put(sweep([a, b], t => R - (t < .02 || t > .98 ? 2.5 : 0), 60, 28, 62), camo); return P.done();
}
const flat = (w, h, tex, c, q, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), tex); m.position.copy(c).add(V(0, y).applyQuaternion(q)); m.quaternion.copy(q); m.renderOrder = 2; return m; };
export function speaker(L) { // Tribit StormBox Micro 3, 112 x 103 x 45 mm, on its own rubber strap
  const P = new Part(), a = .14, q = rotZ(a), c = L.stem.clone().lerp(L.bar, .22).add(V(-6, 50)), T = (x, y, z = 0) => V(x, y, z).applyQuaternion(q).add(c);
  P.put(softBox(109, 27, 100, 7, 0), M.rubber, at(T(0, -9), q)).put(softBox(112, 27, 103, 6, 0), M.grille, at(T(0, 8), q)).put(softBox(112.6, 2.4, 103.6, 7, 0), M.dark, at(T(0, -3), q)); // rubber below, woven grille above
  for (const z of [-29, 0, 29]) P.put(softBox(23, 5, 23, 4, 0), M.rubber, at(T(-20, 21.5, z), q)); // three raised buttons
  for (const z of [-24, 24]) P.put(sweep([T(-44, -20, z), T(-20, -33, z * .8), T(20, -33, z * .8), T(44, -20, z)], 4, 24, 8), M.black); P.put(new THREE.TorusGeometry(18.5, 3.6, 8, 28).rotateY(1.5708), M.black, at(L.stem.clone().lerp(L.bar, .4), q)).done();
  spk ||= new THREE.MeshStandardMaterial({ transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, map: canvasTex(400, 400, (g, w) => { g.strokeStyle = g.fillStyle = '#e9eaec'; g.lineWidth = 10; g.lineCap = 'round'; const y = 272, l = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); }; l(66, y, 102, y); l(298, y, 334, y); l(316, y - 18, 316, y + 18); g.beginPath(); g.arc(w / 2, y, 18, 0, 7); g.stroke(); g.font = '700 46px "Familjen Grotesk",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TRIBIT', w / 2, 92); }) });
  P.add(flat(100, 100, spk, c, q, 24.6)); return P;
}
let spk;
export function mount(L, phone, off = 0, screen) { // Peak Design out-front mount: square plate on a curved arm
  const P = new Part(), o = L.bar, a = .2, q = rotZ(a), c = V(o.x + 66, o.y + 36, off), T = (x, y, z = 0) => V(x, y, z).applyQuaternion(q).add(c), z0 = off || 30;
  P.put(rod(V(o.x, o.y, z0 - 6.5), V(o.x, o.y, z0 + 6.5), 20, 20, 32), M.black).put(sweep([V(o.x + 12, o.y + 12, z0), V(o.x + 34, o.y + 20, z0), T(-18, -13, (z0 - off) * .45), T(0, -12)], 6, 40, 14), M.black).put(rod(T(0, -14), T(0, -4), 13, 15), M.dark);
  P.put(softBox(59, 10, 59, 7, 0), M.black, at(c, q)).put(softBox(19, 4, 19, 8, 0), M.dark, at(T(0, 5.4), q)).put(softBox(13, 2, 13, 8, 0), M.rubber, at(T(0, 7.4), q));
  if (phone) P.put(softBox(152, 10, 75, 11, 0), M.rubber, at(T(14, 12), q)).put(softBox(148, 2, 71, 14, 0), M.smoke, at(T(14, 17), q));
  P.done(); if (phone) { const m = flat(66, 142, screen, T(14, 0), q, 18.4); P.add(m); } return P;
}
export function tail(L) { const P = new Part(), b = L.st.clone().multiplyScalar(L.s.st + 42).add(V(-25, 0)); return P.put(softBox(20, 62, 26, 5, 0), M.black, at(b, rotZ(.28))).put(softBox(8, 46, 20, 5, 0), M.red, at(b.clone().add(V(-9, -2)), rotZ(.28))).put(rod(b.clone().addScaledVector(L.st, -10).add(V(24, 4)), b.clone().addScaledVector(L.st, 14).add(V(24, 4)), 17), M.black).done(); }
