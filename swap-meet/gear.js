// Racks, bags, fenders, lights and the rider. Same units and origin as bike.js.
import * as THREE from 'three';
import { Part, V, lerp, at, rotZ, sweep, rod, zrod, softBox, strap, bagMat, panel, tag, tagFor, canvasTex, std, M, TIRES, BARS, SADDLES } from './bike.js';
import { jack, jackDeck, archPack } from './more.js';
export { pad, speaker, tail, mount, rimBrake } from './more.js';

let RR = 292; export const setWheel = R => RR = R; // rim radius of the current frame
const wheelTop = (c, tire) => c.y + RR + TIRES[tire].w;
const quatY = a => new THREE.Quaternion().setFromAxisAngle(V(0, 1), a);

/* ---------- racks ---------- */
function rackLegs(P, L, y, x, z) { for (const s of [-1, 1]) P.put(sweep([V(x, y, s * z), V(x - 4, y - 36, s * 66), V(L.front.x - 14, L.front.y + 44, s * 68), V(L.front.x - 9, L.front.y + 10, s * 62)], 4.6, 40, 12), M.silver); }
export function frontRack(L, tire, kind) {
  if (kind === 'jack' || kind === 'jackb') return jack(L, tire, kind === 'jackb');
  const P = new Part(), F = L.front, y = wheelTop(F, tire) + 20, big = kind === 'porteur', x0 = F.x + (big ? -140 : -113), x1 = F.x + (big ? 220 : 162), w = big ? 145 : 101, r = big ? 4.75 : 4;
  const c = [V(x0, y, -w), V(x1, y, -w), V(x1, y, w), V(x0, y, w)]; c.forEach((p, i) => P.put(rod(p, c[(i + 1) % 4], r, r, 12), M.silver).put(new THREE.SphereGeometry(r, 10, 8), M.silver, at(p)));
  for (let i = 1; i < (big ? 5 : 3); i++) { const z = lerp(-w, w, i / (big ? 5 : 3)); P.put(rod(V(x0, y, z), V(x1, y, z), r * .85, r * .85, 10), M.silver); }
  for (const f of [.33, .66]) P.put(zrod(lerp(x0, x1, f), y - 4, -w, w, r * .85), M.silver);
  if (big) { const h = 34; for (const s of [-1, 1]) { P.put(rod(V(x0 + 6, y + h, s * w), V(x1, y + h, s * w), r, r, 10), M.silver); for (const x of [x0 + 6, x1]) P.put(rod(V(x, y, s * w), V(x, y + h, s * w), r, r, 10), M.silver); } P.put(zrod(x1, y + h, -w, w, r), M.silver); }
  else P.put(sweep([V(x0 + 4, y, -44), V(x0 - 4, y + 62, -30), V(x0 - 4, y + 78, 0), V(x0 - 4, y + 62, 30), V(x0 + 4, y, 44)], 4, 40, 10), M.silver); // backstop hoop for a bag
  rackLegs(P, L, y - 4, F.x + 12, Math.min(w, 60)); P.put(rod(V(x0, y - 4, 0), L.crown.clone().add(V(22, -4, 0)), 4.6), M.silver); return P.done();
}
export function rearRack(L, tire, kind) {
  if (kind === 'tfrack' || kind === 'tfcarb') { // Tailfin: one arch over the wheel, a skinny deck, one stay to the seatpost
    const P = new Part(), R = L.rear, y = wheelTop(R, tire) + 30, cb = kind === 'tfcarb', ax = R.x - 6, A = cb ? M.carbon : M.black, yd = y + 22, sy = Math.max(L.stTop.y + 22, yd - 70), sp = V(L.st.x / L.st.y * sy, sy), xr = ax - 96, xf = Math.min(ax + 236, sp.x - 58), g = x => lerp(yd + 8, lerp(yd, sy, .6), (x - xr) / (xf - xr));
    P.put(sweep([V(R.x, R.y + 30, 76), V(R.x - 1, R.y + 120, 76), V(ax, y - 92, 72), V(ax, y - 44, cb ? 66 : 63), V(ax, y - 8, 38), V(ax, y, 0), V(ax, y - 8, -38), V(ax, y - 44, cb ? -66 : -63), V(ax, y - 92, -72), V(R.x - 1, R.y + 120, -76), V(R.x, R.y + 30, -76)], cb ? 9.5 : 8.2, 140, 18), A).put(softBox(26, 24, 62, 6, 0), M.black, at(V(ax, y + 9)));
    for (const s of [-1, 1]) { P.put(rod(V(R.x, R.y + 36, s * 76), V(R.x - 1, R.y + 128, s * 76), 10.4), M.rubber).put(softBox(20, 52, 9, 5, 0), M.dark, at(V(R.x, R.y + 10, s * 80))).put(zrod(R.x, R.y, s * 72, s * 88, 8.5), M.black).put(zrod(R.x + 3, R.y + 20, s * 82, s * 89, 4), M.silver);
      P.put(sweep([V(xr, g(xr), s * 32), V(xr + 18, g(xr + 18), s * 46), V(lerp(xr, xf, .62), g(lerp(xr, xf, .62)), s * 46), V(xf - 8, g(xf - 8), s * 20), V(xf, g(xf), s * 10)], 5, 70, 14), M.black);
      if (!cb) { P.put(rod(V(ax - 30, y - 56, s * 69), V(ax + 30, y - 56, s * 69), 8), M.black); for (const d of [150, 214, 278]) if (R.y + d < y - 80) P.put(zrod(R.x - 2, R.y + d, s * 80, s * 86, 4), M.dark); } } // pannier mounts and cage bolts
    P.put(zrod(xr, g(xr), -33, 33, 5), M.black).put(zrod(lerp(xr, xf, .6), g(lerp(xr, xf, .6)), -46, 46, 4.4), M.black).put(zrod(xf, g(xf), -11, 11, 6), M.black).put(rod(V(xf, g(xf)), sp, 6.5), M.black).put(rod(sp.clone().addScaledVector(L.st, -15), sp.clone().addScaledVector(L.st, 15), 17.6), M.rubber).put(softBox(18, 26, 24, 5, 0), M.dark, at(sp.clone().add(V(-20, 2)))); return P.done();
  }
  if (kind === 'sim') { // SimWorks On The Road: slim chrome loops, legs meeting above the axle
    const P = new Part(), R = L.rear, y = wheelTop(R, tire) + 22, xa = R.x - 172, xb = R.x + 92, r = 5, S = M.silver, t = (pts, q = r, n = 90) => P.put(sweep(pts.map(p => V(...p)), q, n, 14), S);
    for (const s of [-1, 1]) { t([[xa + 2, y - 52, s * 48], [xa - 4, y - 16, s * 47], [xa + 16, y, s * 45], [R.x - 60, y, s * 44], [xb - 34, y, s * 42], [xb - 6, y + 10, s * 40], [xb + 8, y + 42, s * 34]]); // top loop, kicked up in front
      t([[xa + 2, y - 52, s * 48], [xa + 30, y - 34, s * 60], [R.x - 60, y - 30, s * 62], [xb - 30, y - 30, s * 62], [xb - 8, y - 18, s * 54], [xb - 14, y, s * 42]], 4.6); // lower rail for panniers
      const J = [R.x - 8, R.y + 122, s * 76]; t([[xa + 14, y - 33, s * 58], [R.x - 96, (y + J[1]) / 2 + 8, s * 68], J], 5); t([[xb - 30, y - 30, s * 62], [R.x + 26, (y + J[1]) / 2 + 6, s * 69], J], 5);
      for (const k of [-9, 9]) t([[J[0] + k * .5, J[1] + 6, J[2]], [J[0] + k, J[1] - 30, s * 78], [J[0] + k, R.y + 48, s * 79], [R.x - 4 + k * .2, R.y + 24, s * 79]], 3.4, 40); P.put(new THREE.TorusGeometry(6, 3, 8, 18), S, at(V(R.x - 4, R.y + 18, s * 79)));
      const ss = L.ttR.clone().lerp(R, .2).add(V(0, 0, s * 40)); P.put(rod(V(xb - 60, y - 6, s * 24), V(xb + 20, y - 4, s * 26), 4), S).put(sweep([V(xb - 10, y - 5, s * 26), V(xb + 26, y - 8, s * 31), ss], 4, 24, 12), S).put(zrod(xb + 4, y - 4, s * 18, s * 34, 7), M.steel); }
    t([[xb + 8, y + 42, -34], [xb + 11, y + 54, -18], [xb + 12, y + 57, 0], [xb + 11, y + 54, 18], [xb + 8, y + 42, 34]]); P.put(zrod(xa + 2, y - 52, -48, 48, r), S); for (const x of [xa + 42, R.x - 40, xb - 40]) P.put(zrod(x, y, -44, 44, 4), S); for (const z of [-15, 15]) P.put(rod(V(xa + 42, y, z), V(xb - 40, y, z), 4), S); return P.done();
  }
  const P = new Part(), R = L.rear, y = wheelTop(R, tire) + 26, x0 = R.x - 210, x1 = R.x + 120, w = 56;
  const c = [V(x0, y, -w), V(x1, y, -w + 14), V(x1, y, w - 14), V(x0, y, w)]; c.forEach((p, i) => P.put(rod(p, c[(i + 1) % 4], 5, 5, 12), M.silver).put(new THREE.SphereGeometry(5, 10, 8), M.silver, at(p)));
  for (const f of [.25, .5, .75]) P.put(zrod(lerp(x0, x1, f), y, -w, w, 4), M.silver); P.put(rod(V(x0, y, 0), V(x1, y, 0), 4, 4, 10), M.silver);
  for (const s of [-1, 1]) { for (const x of [-150, -30, 70]) P.put(sweep([V(R.x + x, y, s * w), V(R.x + x * .75, y - 90, s * 84), V(R.x + x * .1, R.y + 40, s * 84), V(R.x - 4, R.y + 22, s * 78)], 4.6, 40, 12), M.silver); P.put(sweep([V(x1, y, s * 30), V(x1 + 40, y + 6, s * 42), L.ttR.clone().lerp(R, .24).add(V(0, 0, s * 48))], 4, 24, 10), M.silver); }
  return P.done();
}

/* ---------- bags ---------- */
function randoBag(L, tire, kind, color) { // boxy front bag with a flap and a map window
  const P = new Part(), y = wheelTop(L.front, tire) + 26, c = V(L.front.x + (kind === 'porteur' ? 36 : 22), y + 98), m = bagMat(color);
  P.put(softBox(190, 190, 262, 7, 2, 3), m, at(c)).put(softBox(204, 40, 274, 7, 1.5, 6), m, at(c.clone().add(V(0, 92))));
  P.put(softBox(30, 118, 190, 5, 1.5, 2), m, at(c.clone().add(V(100, -26)))); for (const s of [-1, 1]) P.put(softBox(130, 112, 26, 5, 1.5, 4), m, at(c.clone().add(V(0, -24, s * 138))));
  for (const z of [-60, 60]) { P.put(new THREE.BoxGeometry(4, 92, 16), M.leather, at(c.clone().add(V(118, 40, z)))).put(new THREE.BoxGeometry(6, 20, 24), M.brass, at(c.clone().add(V(119, 6, z)))); }
  P.put(new THREE.BoxGeometry(130, 2, 170), M.paper, at(c.clone().add(V(-6, 114)))); return P.done();
}
const PN = { pann: [290, 320, 128], nano: [267, 395, 102], ral: [290, 290, 130], tfmini: [205, 360, 116], tfpann: [300, 400, 130], tf22: [320, 430, 160] };
export function panniers(L, tire, key, color) {
  const P = new Part(), y = wheelTop(L.rear, tire) + 26, m = bagMat(color), [w, h, d] = PN[key], tf = /^tf/.test(key), m2 = tf ? panel(color) : m, TG = tagFor(key);
  for (const s of [-1, 1]) { const c = V(L.rear.x - 66, y + 2 - h / 2, s * (86 + d / 2)), pt = (g, mat, x, yy, z = 0) => P.put(g, mat, at(c.clone().add(V(x, yy, z)))); pt(softBox(w, h, d, 5, 4, 2 + s), m, 0, 0); if (key === 'ral') P.put(sweep([c.clone().add(V(-44, h * .48, 0)), c.clone().add(V(-30, h * .6, 0)), c.clone().add(V(30, h * .6, 0)), c.clone().add(V(44, h * .48, 0))], 6, 30, 10), M.web).put(sweep([c.clone().add(V(-w * .46, h * .28, s * 18)), c.clone().add(V(-w * .36, h * .47, s * 18)), c.clone().add(V(w * .36, h * .47, s * 18)), c.clone().add(V(w * .46, h * .28, s * 18))], 3, 50, 8), M.black); else { pt(softBox(w * .93, 50, d * .58, 4, 2, 1), m2, 0, h * .54); pt(new THREE.CapsuleGeometry(d * .19, w * .8, 6, 18).rotateZ(1.5708), m2, 0, h * .64); } // rolled top
    if (key !== 'ral') for (const x of [-1, 1]) pt(new THREE.BoxGeometry(5, h * .47, 20), M.web, x * w * .476, h * .37); if (key !== 'ral') { pt(new THREE.BoxGeometry(18, h * 1.03, 4), M.web, 0, h * .125, s * (d / 2 + 2)); pt(new THREE.BoxGeometry(34, 26, 8), M.dark, 0, h * .19, s * (d / 2 + 3)); }
    if (tf) pt(softBox(w * 1.01, h * .4, d * 1.02, 6, 1, 3), m2, 0, -h * .3); if (key === 'ral') { pt(softBox(w * .86, h * .5, 46, 5, 4, 7), M.mesh, 0, -h * .2, s * (d / 2 + 8)); pt(softBox(w * .84, h * .3, 34, 6, 1.5, 4), m, 0, h * .24, s * (d / 2 + 4)); pt(new THREE.BoxGeometry(w * .78, 3, 3), M.black, 0, h * .34, s * (d / 2 + 21)); pt(new THREE.BoxGeometry(w * .88, 22, 4), M.web, 0, h * .03, s * (d / 2 + 30)); pt(new THREE.BoxGeometry(74, 21, 3), M.paper, -w * .2, h * .03, s * (d / 2 + 33)); pt(new THREE.BoxGeometry(44, 32, 3), TG, -w * .28, h * .26, s * (d / 2 + 21)); } else if (key === 'pann') pt(new THREE.CylinderGeometry(22, 22, 3, 24).rotateX(1.5708), M.paper, 80, -70, s * 66); else pt(new THREE.BoxGeometry(50, 33, 3), TG, w * .26, tf ? -h * .28 : -h * .05, s * (d / 2 + 2)); }
  return P.done();
}
/* Bags that hang off the bars or the saddle loops. `dir` is the way the flap faces: 1 forward, -1 back. */
const TAGO = {}, sphere = r => new THREE.SphereGeometry(r, 12, 8);
const sizes = { zeit: [165, 216, 318], cata: [152, 178, 279], bandito: [140, 140, 216], kestrel: [76, 140, 254], capstone: [140, 165, 250], egress: [76, 200, 228], outer: [135, 158, 232] };
function hang(P, key, c, q, m, dir) {
  const [d, h, w] = sizes[key], tag = tagFor(key), T = (x, y, z = 0) => V(x * dir, y, z).applyQuaternion(q).add(c), put = (g, mat, x, y, z) => P.put(g, mat, at(T(x, y, z), q)), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  if (key === 'zeit' || key === 'cata') { // flap-over packs with two long straps
    put(softBox(d, h, w, 4.5, 3, 2), m, 0, 0); put(softBox(d * 1.03, 30, w * 1.01, 5, 1, 4), m, 0, h * .43); put(softBox(d * .5, h * .64, w * 1.02, 6, 2, 5), m, d * .32, h * .19); put(softBox(d * .5, 9, w * 1.03, 6, 0), M.web, d * .325, -h * .13);
    for (const s of [-1, 1]) { const z = s * w * .25; put(box(4, h * .98, 20), M.web, d * .572, 0, z); put(box(4, h * .52, 7), M.paper, d * .578, h * .2, z + s * 15); put(softBox(11, 24, 32, 6, 0), M.dark, d * .585, -h * .16, z); put(box(3, 58, 15), M.web, d * .5, -h * .58, z); put(box(d * .98, 5, 20), M.web, d * .03, h * .43 + 14, z); }
    put(box(3, 27, 41), tag, d * .575, h * .3); put(box(3, 13, 34), M.web, d * .575, h * .02);
    if (key === 'zeit') for (const s of [-1, 1]) { put(softBox(d * .7, h * .58, 48, 4, 2.5, 3 + s), m, 0, -h * .16, s * (w / 2 + 8)); put(softBox(d * .7, 10, 50, 5, 0), M.web, 0, h * .12, s * (w / 2 + 8)); }
  } else if (key === 'bandito') { // little barrel
    P.put(new THREE.CylinderGeometry(70, 70, w - 16, 44, 4).rotateX(1.5708), m, at(c)); for (const s of [-1, 1]) P.put(new THREE.CylinderGeometry(s > 0 ? 62 : 70, s > 0 ? 70 : 62, 8, 44).rotateX(1.5708), m, at(c.clone().add(V(0, 0, s * (w / 2 - 4))))).put(new THREE.TorusGeometry(69.5, 2.6, 8, 44), M.web, at(c.clone().add(V(0, 0, s * (w / 2 - 8)))));
    put(box(4, 20, w - 14), M.web, 69, 14); put(box(3, 26, 40), tag, 70.5, -14); P.put(box(18, 4, w - 40), M.black, at(c.clone().add(V(0, 69))));
  } else if (key === 'outer') { // older Drawcord bag: fabric lid hinged at the front, cord hooks over the bars
    put(softBox(d, h, w, 8, 2, 2), m, 0, 0); put(softBox(13, h * .76, w * .98, 8, 2, 5), m, d * .5, -h * .11); put(softBox(14, 5, w * .98, 8, 0), M.web, d * .5, h * .27);
    for (const s of [-1, 1]) { const z = s * (w / 2 + 2); put(softBox(d * .86, h * .7, 20, 6, 2, 4 + s), m, 2, -h * .13, z); put(softBox(d * .87, 4, 21, 6, 0), M.web, 2, h * .215, z); for (const x of [-16, 16]) put(box(2.5, h * .62, 1.5), M.web, x, -h * .15, z + s * 10.5); put(box(15, 13, 3), M.web, 0, h * .36, z + s * 2); P.put(new THREE.TorusGeometry(8, 1.7, 8, 20), M.brass, at(T(0, h * .28, z + s * 9), q)); put(box(d + 8, 19, 2.5), M.web, -7, h * .5 - 7, s * (w / 2 + 6)); }
    put(softBox(d + 52, 7, w + 17, 12, 0), M.web, -20, h * .5 + 7); put(softBox(d + 47, 9, w + 11, 10, 1.2, 4), m, -20, h * .5 + 11.5); put(box(3, 20, w + 12), M.web, d * .5 + 6, h * .5 - 1);
    put(box(2.5, 13, 78), TAGO.m ||= std(0xffffff, .8, 0, { map: canvasTex(468, 78, (g, W, H) => { g.fillStyle = '#c9a877'; g.fillRect(0, 0, W, H); g.fillStyle = '#1d1d1f'; g.font = '700 54px "Familjen Grotesk",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OUTER SHELL', W / 2, H / 2 + 3, W - 40); }) }), d * .5 + 8, h * .33, 44);
    const bx = -(d / 2 + 30), by = h * .42; for (const s of [-1, 1]) P.put(sweep([T(bx - 10, h * .5 + 8, s * w * .46), T(bx - 19, h * .5 + 7, s * w * .36), T(bx - 24, by + 20, s * 42), T(bx - 25, by + 8, s * 30), T(bx - 30, by - 10, s * 25), T(bx - 36, by - 32, s * 8)], 2.1, 60, 8), M.black); put(softBox(13, 20, 12, 5, 0), M.black, bx - 37, by - 36); put(sphere(3.6), M.black, bx - 38, by - 50);
  } else if (key === 'kestrel') { put(softBox(d, h, w, 5, 2, 2), m, 0, 0); put(softBox(20, h * .58, w * .86, 5, 1, 3), m, d * .46, -h * .12); put(box(5, 8, w * .84), M.black, d * .53, h * .23); put(box(4, 29, 44), tag, d * .6, -h * .12, w * .26); put(softBox(d * .8, 6, w * .9, 6, 0), M.black, 0, h * .49);
  } else { put(softBox(d, h, w, 5, 2.5, 2), m, 0, 0); put(softBox(d * .98, 40, w * .98, 3.5, 2, 4), m, 0, h * .5); put(softBox(22, h * .42, w * .92, 5, 1, 3), m, d * .48, -h * .24); put(softBox(24, 8, w * .93, 6, 0), M.web, d * .485, -h * .02); put(box(4, 27, 41), tag, d * .53, h * .3); }
}
export function barBag(L, key, color) {
  if (key === 'roll') return barRoll(L, color); if (key === 'tfbar' || key === 'harness') return barDry(L, key, color); const P = new Part(), [d, h] = sizes[key], c = V(L.bar.x + d / 2 + 30, L.bar.y - h * .42);
  hang(P, key, c, rotZ(0), bagMat(color), 1); for (const z of [-62, 62]) P.put(softBox(34, 34, 28, 5, 0), M.black, at(V(L.bar.x + 22, L.bar.y - 12, z))).put(new THREE.TorusGeometry(19, 3, 8, 24), M.web, at(V(L.bar.x + 2, L.bar.y, z))); // foam spacers and straps
  return P.done();
}
// a dry bag held off the bars: Revelate's harness, or Tailfin's clamp-on barrel
function dryRoll(P, c, r, w, m, end, q) { const T = (x, y, z) => V(x, y, z).applyQuaternion(q || rotZ(0)).add(c); P.put(new THREE.CapsuleGeometry(r, w - r * 1.2, 10, 36).rotateX(1.5708), m, at(c, q)); for (const s of [-1, 1]) P.put(new THREE.CylinderGeometry(r * .55, r * .9, 34, 30).rotateX(s * 1.5708), m, at(T(0, 0, s * (w / 2 - 14)))).put(softBox(r * 1.3, 15, 26, 5, 1, 2), end, at(T(0, 0, s * (w / 2 + 8)), q)).put(softBox(16, 14, 10, 6, 0), M.dark, at(T(r * .5, 0, s * (w / 2 + 16)), q)); return T; }
function barDry(L, key, color) {
  const P = new Part(), tf = key === 'tfbar', r = tf ? 84 : 78, c = V(L.bar.x + r + (tf ? 32 : 24), L.bar.y - (tf ? 46 : 52)), m = bagMat(color), m2 = panel(color); dryRoll(P, c, r, 372, m, M.web);
  const band = (z, w, mat, g = 2) => strapOn(P, c, r + g, z, w, mat);
  if (tf) { P.put(softBox(40, 96, 236, 6, 2, 3), m2, at(c.clone().add(V(r - 12, -6)))).put(new THREE.BoxGeometry(3, 34, 58), tagFor(key), at(c.clone().add(V(r + 9, 4, 64)))); for (const z of [-88, 88]) band(z, 15, M.black, 4); }
  else { P.put(softBox(30, 92, 212, 7, 0), M.web, at(c.clone().add(V(-r + 6, 4)))); for (const z of [-82, 82]) { band(z, 24, M.web, 3); band(z + 14, 2.4, M.cordred, 4); } P.put(new THREE.BoxGeometry(3, 34, 58), tagFor(key), at(c.clone().add(V(r + 2, 8)))); }
  for (const z of tf ? [-36, 36] : [-58, 58]) P.put(softBox(44, 26, 24, 6, 0), M.black, at(V(L.bar.x + 18, L.bar.y - 8, z))).put(new THREE.TorusGeometry(19, 3.4, 8, 24), M.black, at(V(L.bar.x, L.bar.y, z))); return P.done();
}
const strapOn = (P, c, R, z, w, mat) => P.put(new THREE.CylinderGeometry(R, R, w, 40, 1, true).rotateX(1.5708), mat, at(c.clone().add(V(0, 0, z))));
// roll-top seat packs: a soft wedge, narrow at the post and wide at the back. [length, height, width, litres-ish look]
const PACK = { ollie: [.84, .84, .84], api14: [1, 1, 1], api9: [.86, .93, .94], api17: [1.08, 1.1, 1.05] };
const WEDGE = [[16, -104, -160, 15], [26, -90, -178, 27], [52, -72, -187, 41], [100, -56, -178, 57], [160, -30, -154, 72], [220, 6, -124, 83], [290, 32, -94, 89], [360, 42, -64, 89], [420, 43, -46, 87], [452, 39, -34, 85], [474, 30, -20, 83], [482, 20, -6, 80]];
function seatPack(L, key, color) {
  const P = new Part(), S = L.sad, api = key !== 'ollie', [kl, kh, kw] = PACK[key], m = api && color === 'black' ? M.slate : bagMat(color), D = Math.PI / 180;
  const prof = d => { let i = 0; while (i < WEDGE.length - 2 && WEDGE[i + 1][0] < d) i++; const p = k => WEDGE[Math.max(0, Math.min(WEDGE.length - 1, k))], a = p(i), b = p(i + 1), t = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(j => { const m0 = (b[j] - p(i - 1)[j]) / (b[0] - p(i - 1)[0]) * (b[0] - a[0]), m1 = (p(i + 2)[j] - a[j]) / (p(i + 2)[0] - a[0]) * (b[0] - a[0]), q = t * t, c = q * t; return (2 * c - 3 * q + 1) * a[j] + (c - 2 * q + t) * m0 + (3 * q - 2 * c) * b[j] + (c - q) * m1; }); };
  const sq = (v, e) => Math.sign(v) * Math.abs(v) ** e; // squared-off ovals, the way a stuffed bag sits
  const at3 = (d, a, off = 0) => { const [T, B, W] = prof(d), c = (T + B) / 2, h = Math.max(1, (T - B) / 2), ca = Math.cos(a * D), sa = Math.sin(a * D), pk = Math.max(0, (d - 380) / 100), w = 1 + pk * .035 * Math.sin(a * D * 9) * Math.sin(d * .09); return V(S.x + 40 - d * kl, S.y - 88 + ((c + 88) + (h * w + off) * sq(sa, .78)) * kh, (W * w + off) * kw * sq(ca, .78)); };
  const patch = (d0, d1, a0, a1, off, mat, n = 24, k = 14) => { const pos = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const p = at3(lerp(d0, d1, i / n), lerp(a0, a1, j / k), off); pos.push(p.x, p.y, p.z); uv.push(p.x / 26, (a0 + (a1 - a0) * j / k) / 14); } for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); P.put(g, mat); };
  const norm = (d, a) => at3(d, a, 8).sub(at3(d, a, 0)).normalize();
  const ribbon = (pts, w, mat, off = 2.4) => { const c = new THREE.CatmullRomCurve3(pts.map(([d, a]) => V(d, a, 0))), n = 30, pos = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), q = c.getPoint(Math.min(1, i / n + .01)), r = c.getPoint(Math.max(0, i / n - .01)), N = norm(p.x, p.y), T = at3(q.x, q.y, off).sub(at3(r.x, r.y, off)).normalize(), side = T.cross(N).normalize(), o = at3(p.x, p.y, off); for (const k of [-1, 1]) { const v = o.clone().addScaledVector(side, k * w / 2); pos.push(v.x, v.y, v.z); uv.push(k, i / 4); } } for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); P.put(g, mat); };
  const stick = (d, a, d2, a2, g, mat, off) => { const N = norm(d, a), T = at3(d2, a2).sub(at3(d, a)); T.addScaledVector(N, -T.dot(N)).normalize(); const B = N.clone().cross(T); P.put(g, mat, new THREE.Matrix4().makeBasis(T, B, N).setPosition(at3(d, a, off))); };
  patch(16, 482, -180, 180, 0, m, 110, 64); patch(18, 318, -138, -42, 1.6, M.web, 60, 20); // body, tough black belly
  { const c = at3(16, 0); c.z = 0; P.put(new THREE.SphereGeometry(1, 20, 14), m, at(c, undefined, V(5, 27 * kh, 14 * kw))); } // closed nose
  const lip = at3(482, 90); P.put(new THREE.CapsuleGeometry(9, 150 * kw, 6, 16).rotateX(1.5708), m, at(V(lip.x - 1, lip.y - 12, 0), undefined, V(1.1, 1.7, 1))); // rolled end
  for (const s of [0, 1]) { const A = a => s ? 180 - a : a, rb = (p, w, mat, off) => ribbon((s ? p.slice().reverse() : p).map(([d, a]) => [d, A(a)]), w, mat, off), z = s ? -1 : 1;
    rb([[222, 24], [300, 24], [380, 18], [450, 8], [478, 2]], 19, M.web); stick(352, A(21), 372, A(19), new THREE.BoxGeometry(34, 25, 7), M.black, 5); // squeezes the roll down
    rb([[152, 42], [186, 14], [224, -18], [262, -50]], 19, M.web, 3); stick(184, A(16), 196, A(5), new THREE.BoxGeometry(34, 25, 7), M.black, 6);
    const r0 = V(S.x - 88, S.y - 40, z * 22), r1 = at3(152, A(42), 3); P.put(sweep([r0, r0.clone().lerp(r1, .5).add(V(0, -2, z * 6)), r1], 4, 20, 8), M.web); // up and over the saddle rails
    for (const [a, b] of api ? [[-4, 14], [-38, -20]] : [[-18, 6]]) patch(18, 74, s ? 180 - b : a, s ? 180 - a : b, 2.2, M.web, 12, 6);
    if (api) { rb([[262, -16], [270, 6], [290, 12], [312, 10], [322, -14]], 7, M.yellow, 2); rb([[214, -36], [224, -20], [240, -14]], 7, M.yellow, 2); }
    stick(api ? 124 : 300, A(api ? -8 : -14), api ? 144 : 320, A(api ? -8 : -14), new THREE.BoxGeometry(api ? 42 : 40, api ? 24 : 27, 2).rotateZ(s ? 0 : Math.PI), tagFor(key), api ? 2.6 : 3); }
  if (api) for (const q of [[[262, 66], [300, 114], [338, 66], [376, 114], [408, 72]], [[262, 114], [300, 66], [338, 114], [376, 66], [408, 108]]]) P.put(sweep(q.map(([d, a]) => at3(d, a, 3)), 1.9, 60, 6), M.black); // bungee on top
  const post = y => V(L.st.x / L.st.y * y, y); for (const y of api ? [-112, -142] : [-126]) { const c = post(S.y + y * kh); P.put(rod(c.clone().addScaledVector(L.st, -11), c.clone().addScaledVector(L.st, 11), 17.2, 17.2, 28), M.web); } // velcro around the post
  return P.done();
}
export function seatBag(L, key, color, tire, saddle = 'b17') {
  if (key === 'tfcargo' || key === 'tfspeed') return archPack(L, tire, key, color); if (PACK[key]) return seatPack(L, key, color);
  const P = new Part(), m = bagMat(color), S = L.sad;
  // saddlebags: pulled up under the tail of the saddle by two straps through the loops, with the bottom tied to the seatpost
  const [d, h] = sizes[key], bx = S.x + 165 - SADDLES[saddle].len, barrel = key === 'bandito', th = barrel ? 0 : .24, q = rotZ(th), loop = V(bx + 5, S.y - 24), c = barrel ? V(bx - 51, S.y - 64) : V(bx - 7, S.y - 15).sub(V(d * .515, h * .5).applyQuaternion(q)); hang(P, key, c, q, m, -1);
  const w = (x, y) => V(x, y).applyQuaternion(q).add(c), hold = barrel ? w(38, 30) : w(d * .5 - 20, h * .5 - 12);
  const band = (a, b, r, z, wd) => { const u = b.clone().sub(a).normalize(), n = V(-u.y, u.x), pts = []; for (let k = 0; k <= 6; k++) { const f = k / 6 * Math.PI; pts.push(b.clone().addScaledVector(n, Math.cos(f) * r).addScaledVector(u, Math.sin(f) * r)); } for (let k = 0; k <= 6; k++) { const f = k / 6 * Math.PI; pts.push(a.clone().addScaledVector(n, -Math.cos(f) * r).addScaledVector(u, -Math.sin(f) * r)); } strap(P, pts.map(v => v.setZ(z)), wd); };
  for (const s of [-1, 1]) { band(loop, hold, 9, s * 43, 19); P.put(softBox(20, 6, 25, 4, 0), M.black, at(loop.clone().lerp(hold, .35).add(V(0, 11, s * 43)), rotZ(Math.atan2(hold.y - loop.y, hold.x - loop.x)))); }
  const f = barrel ? w(56, -34) : w(d * .5 - 6, -h * .2), py = Math.max(f.y + 4, L.stTop.y + 20), pp = V(L.st.x / L.st.y * py, py), len = pp.distanceTo(f), ang = Math.atan2(pp.y - f.y, pp.x - f.x);
  if (!barrel) P.put(softBox(7, h * .5, 34, 6, 0), M.web, at(w(d * .5 - 1, -h * .2), q)); // daisy chain the lower strap threads through
  P.put(rod(pp.clone().addScaledVector(L.st, -11), pp.clone().addScaledVector(L.st, 11), 16.8, 16.8, 28), M.web); for (const s of [-1, 1]) P.put(new THREE.BoxGeometry(len, 21, 2.6), M.web, at(f.clone().lerp(pp, .5).add(V(0, 0, s * 15.4)), rotZ(ang))); P.put(softBox(26, 25, 8, 4, 0), M.black, at(f.clone().lerp(pp, .5).add(V(0, 0, 18)), rotZ(ang))); return P.done();
}
function barRoll(L, color) {
  const P = new Part(), c = V(L.bar.x + 92, L.bar.y - 58), m = bagMat(color); P.put(new THREE.CapsuleGeometry(72, 230, 10, 34).rotateX(1.5708), m, at(c));
  for (const s of [-1, 1]) P.put(new THREE.CylinderGeometry(50, 66, 46, 28).rotateX(s * 1.5708), m, at(c.clone().add(V(0, 0, s * 182)))).put(new THREE.CylinderGeometry(52, 52, 12, 28).rotateX(1.5708), M.web, at(c.clone().add(V(0, 0, s * 205))));
  for (const z of [-56, 56]) { strap(P, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832; return V(c.x + Math.cos(a) * 74, c.y + Math.sin(a) * 74, z); }), 22); P.put(softBox(34, 30, 26, 5, 0), M.web, at(V(L.bar.x + 24, L.bar.y - 14, z))); }
  P.put(softBox(26, 86, 130, 5, 2, 3), m, at(c.clone().add(V(72, 0)))); return P.done();
}
/* Bags that sit on a front rack. */
export function rackBag(L, tire, rack, key, color) {
  if (key === 'rando') return randoBag(L, tire, rack, color); const P = new Part(), m = bagMat(color), top = wheelTop(L.front, tire);
  if (key === 'salty') { // Saltyroll strapped down with Voile-type straps
    const J = /^jack/.test(rack) && jackDeck(L, tire), r = 78, c = J ? J.o.clone().addScaledVector(J.f, 128).addScaledVector(J.n, r + 5) : V(L.front.x + 20, top + 24 + r); dryRoll(P, c, r, 366, m, M.web); for (const z of [-70, 70]) strapOn(P, c, r + 2, z, 19, M.yellow); P.put(new THREE.BoxGeometry(3, 34, 58), tagFor(key), at(c.clone().add(V(r + 1, 4)))); return P.done();
  }
  if (key === 'loaf') { // a duffel made for the Wald 137
    const c = V(L.front.x - 4, top + 24 + 92); P.put(softBox(196, 172, 340, 3.6, 3, 2), m, at(c)).put(new THREE.BoxGeometry(5, 4, 290), M.black, at(c.clone().add(V(0, 87)))); for (const s of [-1, 1]) { P.put(softBox(14, 70, 300, 6, 1, 3), m, at(c.clone().add(V(s * 90, 40)))).put(softBox(15, 6, 300, 6, 0), M.web, at(c.clone().add(V(s * 91, 8)))); P.put(sweep([c.clone().add(V(s * 60, 74, -66)), c.clone().add(V(s * 34, 118, -46)), c.clone().add(V(s * 26, 124, 0)), c.clone().add(V(s * 34, 118, 46)), c.clone().add(V(s * 60, 74, 66))], 6, 40, 10), M.web); P.put(softBox(120, 6, 60, 5, 0), m, at(c.clone().add(V(0, 42, s * 176)), new THREE.Quaternion().setFromAxisAngle(V(1, 0), s * .9))); }
    P.put(new THREE.BoxGeometry(3, 27, 41), tag, at(c.clone().add(V(127, -24, 60)))); return P.done();
  }
  if (/^jack/.test(rack)) { // the ILE bag rolled down and netted onto Jack
    const J = jackDeck(L, tire), q = rotZ(J.a), W = 392, h = 150, c = J.o.clone().addScaledVector(J.f, 136).addScaledVector(J.n, h / 2 + 7), pt = (g, mat, x, y, z) => P.put(g, mat, at(c.clone().addScaledVector(J.f, x).addScaledVector(J.n, y).add(V(0, 0, z)), q)), W3 = (x, y, z) => c.clone().addScaledVector(J.f, x).addScaledVector(J.n, y).add(V(0, 0, z));
    pt(softBox(236, h, W, 4.6, 6, 3), m, 0, 0, 0); pt(softBox(206, 34, W * .6, 4.5, 3, 5), m, 6, h * .47, 0); pt(softBox(30, h * .62, W * .62, 5, 2, 2), m, 108, 6, 0); for (const s of [-1, 1]) { pt(new THREE.BoxGeometry(200, 4, 18), M.web, 4, h * .47 + 17, s * W * .29); pt(new THREE.BoxGeometry(4, h * .74, 18), M.web, 125, 4, s * W * .29); pt(softBox(120, 20, 34, 6, 0), M.web, 0, h * .16, s * (W / 2 - 4)); }
    const net = pts => P.put(sweep(pts, 2.5, 60, 7), M.black); for (const z of [-84, -28, 28, 84]) net([W3(-112, 20, z), W3(-84, 84, z), W3(10, 99, z * .96), W3(96, 88, z), W3(128, 30, z * 1.03), W3(122, -66, z)]); for (const [x, y] of [[-50, 98], [30, 100], [104, 84], [130, 24], [128, -30]]) net([W3(x - 2, y - 4, -104), W3(x + 2, y + 1, -52), W3(x + 3, y + 1, 0), W3(x + 2, y + 1, 52), W3(x - 2, y - 4, 104)]);
    return P.done();
  }
  // ILE porteur rack bag, 35 x 28 x 20 cm: big square flap, metal buckles, rolled top underneath
  const y0 = top + 28, h = Math.max(120, Math.min(195, L.bar.y - 34 - y0)), c = V(L.front.x + 42, y0 + h / 2), pt = (g, mat, x, y, z, q) => P.put(g, mat, at(c.clone().add(V(x, y, z)), q)), bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  pt(softBox(346, h, 280, 9, 1.8, 2), m, 0, 0, 0); pt(softBox(352, 20, 286, 9, .8, 4), m, 0, h / 2 - 2, 0); pt(softBox(14, h * .66, 284, 8, .8, 5), m, 173, h * .17, 0); pt(softBox(15, 7, 285, 8, 0), M.web, 174, -h * .165, 0); pt(bx(350, 12, 284), M.web, 0, -h / 2 + 6, 0); // body, flap, bound edge, stiff base
  for (const s of [-1, 1]) { const z = s * 82; pt(bx(330, 3, 25), M.web, 4, h / 2 + 9, z); pt(bx(4, h * .92, 25), M.web, 181, 0, z); pt(softBox(12, 44, 38, 7, 0), M.silver, 185, -h * .06, z); pt(bx(4, 14, 26), M.dark, 191, -h * .06, z); pt(bx(3, 46, 22), M.web, 186, -h * .42, z); pt(softBox(20, h * .62, 118, 6, 1.5, 3), m, -176, -h * .12, s * 68); pt(softBox(21, 6, 118, 6, 0), M.web, -177, h * .19, s * 68); pt(bx(9, 34, 9), M.silver, -120, h * .3, s * 143); }
  pt(bx(3, 26, 54), M.paper, 182, h * .3, 0); return P.done();
}
export function stemBags(L, key, color) { // Sidekick is a round pouch, Gibby is taller and flatter
  const P = new Part(), m = bagMat(color), tag = tagFor(key), g = key === 'gibby', h = g ? 214 : 158, k = g ? V(1.25, 1, .68) : V(1, 1, 1); for (const s of [-1, 1]) { const c = V(L.stem.x + 14, L.bar.y - (g ? 78 : 62), s * (g ? 58 : 73)), pt = (geo, mat, y) => P.put(geo, mat, at(c.clone().add(V(0, y)), undefined, k));
    pt(new THREE.CylinderGeometry(50, 46, h, 34, 6), m, 0); pt(new THREE.CylinderGeometry(50.8, 50.4, 18, 34), M.web, h * .22); pt(new THREE.CylinderGeometry(27, 50, 30, 34), M.black, h / 2 + 14); pt(new THREE.SphereGeometry(28, 20, 10), M.black, h / 2 + 28); P.put(new THREE.BoxGeometry(32, 14, 3), tag, at(c.clone().add(V(0, h * .38, s * (g ? 35 : 50))))); P.put(sweep([c.clone().add(V(-20, h / 2 + 34, s * 8)), c.clone().add(V(-52, h / 2 + 18, s * 14)), c.clone().add(V(-58, h * .1, s * 16))], 2.6, 24, 8), key === 'feed' ? M.black : M.cord); }
  return P.done();
}
export function forkPacks(L, key, color) { const tf = key === 'tfcage', tag = tagFor(key), m3 = tf ? panel(color) : M.web; // Gemini: stiff 5 x 9 in canister in a cargo cage
  if (key === 'tffork') { const P = new Part(), m = bagMat(color), m2 = panel(color); for (const s of [-1, 1]) { const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1), L.hd), c = L.crown.clone().addScaledVector(L.hd, 214).add(V(0, 0, s * 132)), pt = (g, mat, x, y, z = 0) => P.put(g, mat, at(V(x, y, z).applyQuaternion(q).add(c), q)); // the 10 L mini pannier, hung on the fork
    pt(softBox(190, 300, 112, 5, 4, 2 + s), m, 0, -8); pt(softBox(193, 128, 115, 6, 1, 3), m2, 0, -92); pt(softBox(176, 46, 66, 4, 2, 1), m, 0, 152); pt(new THREE.CapsuleGeometry(20, 138, 6, 18).rotateZ(1.5708), m, 0, 180); for (const x of [-1, 1]) pt(new THREE.BoxGeometry(5, 128, 20), M.web, x * 93, 116); pt(new THREE.BoxGeometry(18, 312, 4), M.web, 0, 26, s * 59); pt(new THREE.BoxGeometry(46, 30, 3), tag, 44, -92, s * 59); pt(softBox(34, 190, 14, 5, 0), M.dark, 0, 0, -s * 63); } return P.done(); }
  const P = new Part(), m = bagMat(color); for (const s of [-1, 1]) { const z = s * 136, f = d => L.crown.clone().addScaledVector(L.hd, d).addScaledVector(L.rk, 4).add(V(0, 0, z)), a = f(88), b = f(312), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1), a.clone().sub(b).normalize());
    P.put(rod(b, a, 62, 62, 40), m).put(rod(b, f(tf ? 262 : 306), 64, 64, 40), m3).put(rod(a, f(70), 62, 34, 32), m).put(softBox(104, 22, 34, 4, 1, 2), m, at(f(62), q)).put(softBox(112, 6, 36, 4, 0), m3, at(f(52), q)).put(rod(f(110).add(V(0, 0, -s * 63)), f(300).add(V(0, 0, -s * 63)), 8), M.dark).put(new THREE.BoxGeometry(34, 48, 3), tag, at(f(246).add(V(0, 0, s * 62)), q));
    for (const d of [150, 232]) { const o = f(d), ring = Array.from({ length: 16 }, (_, i) => { const t = i / 16 * 6.2832; return o.clone().addScaledVector(L.rk, Math.cos(t) * 64).add(V(0, 0, Math.sin(t) * 64)); }); P.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 50, 4, 6, true), M.web); } }
  return P.done();
}
const TOP = { moxie: [1, 1], gas: [1.06, 1.08], tftop: [1.04, .98], tflong: [1.9, .92] };
export function topBag(L, key, color) { const [kx, ky] = TOP[key], tag = tagFor(key), tf = /^tf/.test(key); // Moxie: tall at the stem, sloping back
  const P = new Part(), u = L.ttF.clone().sub(L.ttR).normalize(), a = Math.atan2(u.y, u.x), o = L.ttF.clone().addScaledVector(u, -30 - 216 * kx).add(V(-u.y * (L.F.tt + 2.4), u.x * (L.F.tt + 2.4))), q = rotZ(a), sh = new THREE.Shape(); sh.moveTo(6, 0); sh.lineTo(204, 0); sh.quadraticCurveTo(216, 0, 216, 12); sh.lineTo(212, 84); sh.quadraticCurveTo(208, 104, 186, 104); sh.quadraticCurveTo(110, 104, 56, 62); sh.quadraticCurveTo(14, 34, 2, 16); sh.quadraticCurveTo(-2, 2, 6, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 28, bevelEnabled: true, bevelSize: 0, bevelThickness: 11, bevelSegments: 6, curveSegments: 14 }).translate(0, 0, -14).scale(kx, ky, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 26, uv.getY(i) / 26);
  P.put(g, bagMat(color), at(o, q)); if (tf) P.put(new THREE.ExtrudeGeometry(sh, { depth: 29, bevelEnabled: true, bevelSize: 0, bevelThickness: 11.6, bevelSegments: 6, curveSegments: 14 }).translate(0, 0, -14.5).scale(kx, ky * .34, 1), panel(color), at(o, q)); const T = (x, y, z) => V(x * kx, y * ky, z).applyQuaternion(q).add(o); P.put(sweep([T(34, 48, 0), T(90, 88, 0), T(150, 104, 0), T(192, 105, 0)], 3.4, 40, 8), M.black); for (const s of [-1, 1]) P.put(new THREE.BoxGeometry(44, 29, 2), tag, at(T(150, 42, s * 25.2), q)); for (const x of [40, 176]) P.put(new THREE.BoxGeometry(20, 44, 38), M.web, at(T(x, -16, 0), q)); return P.done();
}

/* ---------- fenders, lights, small things ---------- */
const hammer = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = (x + (y % 2) / 2) * 32 + 8, Y = y * 32 + 16, q = g.createRadialGradient(X, Y, 1, X, Y, 17); q.addColorStop(0, '#222'); q.addColorStop(1, 'rgba(136,136,136,0)'); g.fillStyle = q; g.fillRect(X - 17, Y - 17, 34, 34); } }, false);
const FM = { silver: std(0xdcdde0, .2, 1, { bumpMap: hammer, bumpScale: 2.5, side: THREE.DoubleSide }), black: std(0x1b1b1f, .4, .3, { side: THREE.DoubleSide }) };
function clipOn(L, which, tire) { // plastic strap-on guards, the kind you put on at the door
  const P = new Part(), rear = which === 'rear', c = rear ? L.rear : L.front, R = L.R + TIRES[tire].w + 13, n = 50; FM.clip ||= std(0x1f2024, .6, 0, { side: THREE.DoubleSide });
  for (const [a0, a1, flick] of rear ? [[.42, 2.5, 1]] : [[.95, 3.55, 0]]) { const pos = [], idx = [], k = 10, fw = rear ? 1 : 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const t = i / n, a = lerp(rear ? 1.0 : a0, rear ? 3.3 : a1, t), h = 25 * (t < .06 ? .5 + t * 8 : t > .94 ? .5 + (1 - t) * 8 : 1), f = j / k * 2 - 1, tail = rear ? Math.max(0, (t - .55) / .45) ** 2 * 14 : a0 < 1.5 ? Math.max(0, (.5 - t)) * 20 : 0, r = R + tail - f * f * 9; pos.push(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, f * h); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = i * (k + 1) + j, w = q + k + 1; idx.push(q, q + 1, w, w, q + 1, w + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); P.put(g, FM.clip); }
  const on = rear ? L.ttR.clone().lerp(L.rear, .3) : L.crown.clone().addScaledVector(L.hd, 34), rim = rear ? V(c.x + Math.cos(1.1) * R, c.y + Math.sin(1.1) * R) : L.crown.clone().addScaledVector(L.hd, 30).add(V(-16, 0));
  if (rear) for (const s of [-1, 1]) P.put(rod(rim.clone().add(V(0, 2, s * 12)), on.clone().add(V(-4, 0, s * 38)), 4.5), M.black).put(new THREE.SphereGeometry(13, 14, 10), M.black, at(on.clone().add(V(0, 0, s * 40)))); else for (const s of [-1, 1]) P.put(rod(rim.clone().add(V(0, 0, s * 8)), on.clone().add(V(0, 0, s * 38)), 5), M.black).put(rod(on.clone().addScaledVector(L.hd, -8).add(V(0, 0, s * 38)), on.clone().addScaledVector(L.hd, 8).add(V(0, 0, s * 39)), 20), M.black);
  const a = rear ? 2.1 : 3.2; for (const s of [-1, 1]) P.put(rod(V(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R + (rear ? 14 : 0), s * 22), rear ? L.ttR.clone().lerp(L.rear, .72).add(V(0, 0, s * 58)) : L.crown.clone().addScaledVector(L.hd, 150).add(V(4, 0, s * 50)), 2.2, 2.2, 8), M.black); return P.done();
}
export function fender(L, which, tire, finish) { // 65 mm wide shell round the tire
  if (finish === 'clip') return clipOn(L, which, tire); const P = new Part(), rear = which === 'rear', c = rear ? L.rear : L.front, R = L.R + TIRES[tire].w + 15, h = Math.max(33, TIRES[tire].w / 2 + 4), a0 = rear ? .02 : .62, a1 = rear ? 3.62 : 3.75, n = 90, k = 16, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const a = lerp(a0, a1, i / n), f = lerp(-1.35, 1.35, j / k), r = R - (1 - Math.cos(f)) * 30; pos.push(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, Math.sin(f) * h); uv.push(i / n * 11, j / k * 1.2); }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = i * (k + 1) + j, w = q + k + 1; idx.push(q, q + 1, w, w, q + 1, w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); P.put(g, FM[finish]);
  for (const a of rear ? [2.15, 3.2] : [3.1]) for (const s of [-1, 1]) P.put(rod(V(c.x + Math.cos(a) * (R - 22), c.y + Math.sin(a) * (R - 22), s * h), V(c.x - 8, c.y + 12, s * (rear ? 74 : 60)), 2.4, 2.4, 8), M.steel);
  const e = V(c.x + Math.cos(a1) * (R - 6), c.y + Math.sin(a1) * (R - 6)), t = V(Math.sin(a1), -Math.cos(a1)).multiplyScalar(-1); P.put(softBox(5, 100, 74, 6, 0), M.leather, at(e.clone().addScaledVector(t, 38), new THREE.Quaternion().setFromUnitVectors(V(0, 1), t.clone().negate()))); // leather mud flap
  return P.done();
}
export function lights(L, tire, front) {
  const P = new Part(), c = front === 'none' ? L.crown.clone().add(V(54, 4)) : V(L.front.x + (front === 'porteur' ? 232 : front === 'basket' ? 128 : 182), wheelTop(L.front, tire) + 6); // on the crown, or out front on the rack
  P.put(new THREE.SphereGeometry(27, 28, 18, 0, 6.2832, 0, 1.75).rotateZ(1.5708), M.silver, at(c)).put(new THREE.CylinderGeometry(26, 26, 12, 32).rotateZ(1.5708), M.silver, at(c.clone().add(V(6, 0)))).put(new THREE.CylinderGeometry(22, 22, 4, 32).rotateZ(1.5708), M.glow, at(c.clone().add(V(12, 0)))).put(rod(c.clone().add(V(-6, -20)), c.clone().add(V(front === 'none' ? -40 : -22, front === 'none' ? -8 : 10)), 4), M.silver);
  const b = L.st.clone().multiplyScalar(L.s.st + 34).add(V(-24, 0)); P.put(softBox(18, 48, 28, 5, 0), M.dark, at(b, rotZ(.28))).put(softBox(10, 40, 23, 5, 0), M.red, at(b.clone().add(V(-8, -2)), rotZ(.28))).put(rod(b.clone().add(V(4, 0)), b.clone().add(V(24, 4)), 6), M.dark); return P.done();
}
const screen = new THREE.MeshStandardMaterial({ roughness: .25, emissive: 0xffffff, emissiveIntensity: .35, map: canvasTex(200, 320, (g, w, h) => {
  g.fillStyle = '#eef0e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9cdb8'; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-10, i * 46); g.bezierCurveTo(60, i * 46 + 50, 130, i * 46 - 40, 210, i * 46 + 26); g.stroke(); } g.fillStyle = '#a9d3e8'; g.beginPath(); g.ellipse(150, 90, 44, 26, .4, 0, 7); g.fill(); g.strokeStyle = '#e0452f'; g.lineWidth = 11; g.beginPath(); g.moveTo(96, 236); g.lineTo(88, 190); g.lineTo(120, 150); g.lineTo(70, 110); g.lineTo(92, 40); g.lineTo(84, 0); g.stroke();
  g.fillStyle = '#1f1a63'; g.beginPath(); g.moveTo(96, 206); g.lineTo(114, 246); g.lineTo(96, 236); g.lineTo(78, 246); g.fill(); g.fillStyle = '#17171a'; g.fillRect(0, 258, w, 62); g.fillStyle = '#fff'; g.font = '700 40px sans-serif'; g.textAlign = 'center'; g.fillText('8.2 mph', w / 2, 303); }) }); screen.emissiveMap = screen.map;
export function gps(L, off = 0) { const P = new Part(), o = L.bar, c = o.clone().add(V(66, 26, off)), q = rotZ(.22); P.put(sweep([V(o.x, o.y, off ? off : 28), V(o.x + 34, o.y + 10, off ? off : 26), V(o.x + 62, o.y + 14, off ? off : 4)], 6, 20, 12), M.dark).put(new THREE.CylinderGeometry(15, 15, 8, 24), M.dark, at(c.clone().add(V(0, -11)), q)).put(softBox(88, 17, 56, 7, 0), M.black, at(c, q)); P.done(); const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 74).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2).applyMatrix4(at(c.clone().add(V(-2, 9)), q)), screen); P.add(m); return P; }
export { screen };
export function bell(L) { const P = new Part(), c = L.bar.clone().add(V(4, 32, 42)); return P.put(new THREE.SphereGeometry(21, 28, 14, 0, 6.2832, 0, 1.6), M.brass, at(c.clone().add(V(0, -4)), undefined, V(1, .9, 1))).put(new THREE.SphereGeometry(4, 10, 8), M.steel, at(c.clone().add(V(0, 15)))).put(rod(c.clone().add(V(0, -14)), c.clone().add(V(0, 2)), 6), M.steel).put(zrod(L.bar.x, L.bar.y, 36, 48, 16.5), M.steel).put(sweep([c.clone().add(V(-14, -8, 10)), c.clone().add(V(-30, -4, 22))], 3, 8, 8), M.steel).done(); }
export function bottles(L, topOK) { if (L.key !== 'bombora') return inside(L, topOK); // one inside the triangle if there's room, one slung underneath
  const P = new Part(), u = L.dtF.clone().normalize(), n = V(-u.y, u.x), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1), u), one = (d, side, mat) => { const c = u.clone().multiplyScalar(d).addScaledVector(n, side * 57), f = (a, b) => c.clone().addScaledVector(u, a).addScaledVector(n, b * side);
    P.put(new THREE.CylinderGeometry(36.5, 36.5, 132, 32), mat, at(f(-12, 0), q)).put(new THREE.CylinderGeometry(30, 36.5, 20, 32), mat, at(f(64, 0), q)).put(new THREE.CylinderGeometry(28, 28, 18, 32), M.black, at(f(82, 0), q)).put(new THREE.CylinderGeometry(9, 12, 20, 20), M.black, at(f(100, 0), q));
    for (const s of [-1, 1]) P.put(sweep([f(-84, -34).add(V(0, 0, s * 8)), f(-84, 10).add(V(0, 0, s * 30)), f(-30, 38).add(V(0, 0, s * 20)), f(34, 20).add(V(0, 0, s * 36)), f(30, -30).add(V(0, 0, s * 26)), f(-20, -39).add(V(0, 0, s * 8))], 3, 60, 8), M.steel); P.put(rod(f(-60, -39), f(30, -39), 5), M.steel); };
  if (topOK) one(196, 1, M.paper); one(176, -1, M.ring); return P.done();
}

function inside(L, both) { // seat tube bottle, and a second cage that stays empty under a frame bag
  const P = new Part(), cage = (u, n, d, full) => { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1), u), c = u.clone().multiplyScalar(d).addScaledVector(n, 56), f = (a, b) => c.clone().addScaledVector(u, a).addScaledVector(n, b), cy = (r1, r2, h, a, m) => P.put(new THREE.CylinderGeometry(r1, r2, h, 34), m, at(f(a, 0), q));
    if (full) { cy(36.5, 36.5, 76, -40, M.smoke); cy(33, 36.5, 12, 4, M.smoke); cy(33, 33, 14, 17, M.smoke); cy(36.5, 33, 12, 30, M.smoke); cy(36.5, 36.5, 30, 50, M.smoke); cy(35, 37, 22, 76, M.black); cy(14, 30, 12, 92, M.black); cy(9, 11, 18, 105, M.grey); }
    for (const s of [-1, 1]) P.put(sweep([f(-84, -32).add(V(0, 0, s * 8)), f(-86, 8).add(V(0, 0, s * 24)), f(-70, 38).add(V(0, 0, s * 15)), f(-20, 34).add(V(0, 0, s * 22)), f(26, 24).add(V(0, 0, s * 33)), f(44, 0).add(V(0, 0, s * 40)), f(36, -26).add(V(0, 0, s * 28)), f(-10, -37).add(V(0, 0, s * 9))], 3, 70, 10), M.silver); P.put(rod(f(-54, -38), f(24, -38), 5), M.silver); };
  const u = L.dtF.clone().normalize(); cage(L.st, V(L.st.y, -L.st.x), 168, true); cage(u, V(-u.y, u.x), 262, both); return P.done();
}

/* ---------- the rider: a printed figure, not a portrait ---------- */
const RM = { body: std(0x1f1a63, .95, 0, {}, .5), shirt: std(0xf4f1e8, .95, 0, {}, .5), cap: std(0xe0452f, .9, 0, {}, .5) };
export const riderInk = c => RM.body.color.set(c);
function bend(p, q, a, b, sign) { const d = q.clone().sub(p), D = Math.min(d.length(), a + b - 2), k = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - k * k)); d.z = 0; d.normalize(); const m = p.clone().addScaledVector(d, k).add(V(-d.y * h * sign, d.x * h * sign)); m.z = (p.z + q.z) / 2; return m; }
export function pose(L, bars, h) {
  const S = L.sad, B = BARS[bars], hip = V(S.x - 34, S.y + h * .042), g = B.drop ? B.pts[5] : B.pts.at(-1), g2 = B.pts.at(-2), hand = B.drop ? V(L.bar.x + g[0] + 40, L.bar.y + g[1] + 34) : V(L.bar.x + lerp(g2[0], g[0], .6), L.bar.y + lerp(g2[1], g[1], .6) + 18), hz = B.drop ? g[2] + 4 : lerp(g2[2], g[2], .6);
  const T = h * .295, arm = h * .315, d = hand.clone().sub(hip), D = Math.min(d.length(), T + arm - 4), k = (T * T - arm * arm + D * D) / (2 * D), q = Math.sqrt(Math.max(0, T * T - k * k)); d.normalize(); const sh = hip.clone().addScaledVector(d, k).add(V(-d.y * q, d.x * q));
  const leg = Math.hypot(hip.x + 95, hip.y + 168 - 95), a = h * .245, b = h * .246, c = Math.max(-1, Math.min(1, (a * a + b * b - leg * leg) / (2 * a * b))); return { hip, sh, hand, hz, back: Math.round(Math.atan2(sh.y - hip.y, sh.x - hip.x) * 57.3), knee: Math.round(180 - Math.acos(c) * 57.3) };
}
export function rider(L, bars, h) {
  const P = new Part(), { hip, sh, hand, hz } = pose(L, bars, h), k = h / 1750;
  for (const s of [1, -1]) { const H = hip.clone().add(V(0, 0, s * 84 * k)), ped = V(s * 168, -s * 28 + 18, s * 134), an = ped.clone().add(V(-78, 88, -s * 8)), kn = bend(H, an, h * .245, h * .246, 1);
    P.put(sweep([H, H.clone().lerp(kn, .5), kn], t => lerp(82, 54, t) * k, 30, 20), RM.body).put(sweep([kn, kn.clone().lerp(an, .35).add(V(-14, 0)), an], t => (t < .4 ? lerp(54, 56, t / .4) : lerp(56, 34, (t - .4) / .6)) * k, 30, 20), RM.body).put(new THREE.SphereGeometry(55 * k, 20, 14), RM.body, at(kn));
    P.put(sweep([an.clone().add(V(-40, -30)), an.clone().add(V(20, -46)), ped.clone().add(V(24, 14)), ped.clone().add(V(76, 10))], t => lerp(38, 26, t) * k, 24, 16), RM.cap).put(new THREE.SphereGeometry(37 * k, 16, 12), RM.body, at(an)).put(softBox(260 * k, 18, 78 * k, 6, 0), M.paper, at(ped.clone().add(V(2, -8))));
    const A = sh.clone().add(V(0, -14 * k, s * 170 * k)), w = hand.clone(); w.z = s * hz; const el = bend(A, w, h * .165, h * .16, -1); el.z += s * 26;
    P.put(sweep([A, A.clone().lerp(el, .5)], t => lerp(56, 50, t) * k, 14, 18), RM.shirt).put(sweep([A, el], t => lerp(46, 36, t) * k, 20, 18), RM.body).put(new THREE.SphereGeometry(37 * k, 16, 12), RM.body, at(el)).put(sweep([el, w], t => lerp(36, 26, t) * k, 20, 18), RM.body).put(new THREE.SphereGeometry(33 * k, 18, 14), RM.body, at(w, undefined, V(1.3, .9, 1))).put(new THREE.SphereGeometry(58 * k, 18, 14), RM.shirt, at(A)); }
  const d = sh.clone().sub(hip), mid = hip.clone().lerp(sh, .5).add(V(-d.y * .1, d.x * .1)), wide = new THREE.Matrix4().makeScale(1, 1, 1.55);
  P.put(sweep([hip.clone().add(V(-6, -8)), hip.clone().lerp(sh, .2), mid, sh.clone().addScaledVector(d, .02)], t => (t < .08 ? lerp(70, 96, t / .08) : t > .9 ? lerp(112, 60, (t - .9) / .1) : lerp(96, 112, t)) * k, 50, 30), RM.shirt, wide).put(sweep([hip.clone().add(V(-24, -26)), hip.clone().lerp(sh, .16)], t => lerp(100, 105, t) * k, 12, 28), RM.body, wide).put(new THREE.SphereGeometry(90 * k, 24, 16), RM.body, at(hip.clone().add(V(-18, -22)), undefined, V(1, .8, 1.5)));
  const dir = d.clone().normalize().add(V(.12, .75)).normalize(), hd = sh.clone().addScaledVector(dir, 196 * k); P.put(rod(sh, hd, 50 * k, 44 * k), RM.body).put(new THREE.SphereGeometry(94 * k, 30, 22), RM.body, at(hd, undefined, V(1.02, 1.2, .84))).put(new THREE.SphereGeometry(99 * k, 30, 16, 0, 6.2832, 0, 1.45), RM.cap, at(hd.clone().add(V(-2, 14 * k)), rotZ(.12), V(1.03, 1.12, .88))).put(softBox(88 * k, 9, 120 * k, 3, 0), RM.cap, at(hd.clone().add(V(118 * k, 26 * k)), rotZ(.06)));
  return P.done();
}
