// Builds every part of the bike in code. Units are millimetres.
// Origin = bottom bracket, x = forward, y = up, z = drive side.
import * as THREE from 'three';
import { modernFrame, modernFork, steelFork, runCables } from './more.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const rad = d => d * Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
export const U = { mud: { value: 0 } };

/* ---------- catalog data ---------- */
// Crust's published Bombora chart
const BOMB = {
  XS: { ett: 520, tt: 502, slope: 11.5, st: 456, hta: 69.5, sta: 74.5, ht: 121, stack: 540, reach: 365, cs: 425, drop: 64, sad: 650 },
  S:  { ett: 540, tt: 525, slope: 7.4, st: 502, hta: 70, sta: 74, ht: 132, stack: 553, reach: 378, cs: 425, drop: 64, sad: 690 },
  M:  { ett: 560, tt: 546, slope: 5.7, st: 543, hta: 71, sta: 73, ht: 153, stack: 576, reach: 382, cs: 425, drop: 64, sad: 730 },
  L:  { ett: 580, tt: 569, slope: 4.3, st: 574, hta: 71, sta: 73, ht: 177, stack: 599, reach: 395, cs: 425, drop: 64, sad: 765 },
  XL: { ett: 600, tt: 594, slope: 2.1, st: 629, hta: 71, sta: 73, ht: 208, stack: 628, reach: 406, cs: 425, drop: 64, sad: 810 },
};
// Stinner's and Lynskey's charts. Seat angles for the Stinner are worked back from its stack, reach and top tube.
const row = (st, hta, sta, ht, stack, reach, cs, drop, ett, sad) => ({ st, hta, sta, ht, stack, reach, cs, drop, ett, sad, tt: ett, slope: 0 });
export const FRAMES = {
  bombora: { sizes: BOMB, R: 292, ac: 395, rake: 48, max: 58, up: 62, out: 60, lift: 6, tt: 14.6, ring: 44 },
  surly: { R: 311, ac: 407.6, rake: 44, max: 50, up: 50, out: 80, lift: 2, tt: 14.3, dt: 17.6, stR: 14.3, ht: [22, 22], bb: 20.5, ring: 50, sizes: Object.fromEntries([ // the small ones run 650b
    ['46 cm', 390, 70, 75, 90, 507.9, 363.9, 416, 62, 500, 630], ['49 cm', 430, 71, 73.5, 110, 530.4, 362.9, 416, 62, 520, 660], ['52 cm', 460, 71, 72.5, 135, 554, 365.3, 416, 62, 540, 690], ['54 cm', 490, 71.5, 74, 120, 570.7, 391.4, 435, 72, 555, 715], ['56 cm', 520, 72, 73, 140, 591.6, 389.1, 435, 72, 570, 740], ['58 cm', 545, 72, 72.5, 160, 610.6, 392.5, 435, 72, 585, 765], ['61 cm', 570, 72, 72.5, 190, 639.1, 403.5, 435, 72, 605, 795], ['64 cm', 620, 72, 72.5, 220, 667.7, 419.5, 435, 72, 630, 830]].map(([k, ...a], i) => [k, { ...row(...a), ...(i < 3 ? { R: 292, ac: 387.5 } : {}) }])) },
  // Rivendell's 2026 chart; head tubes are worked back from its stack, reach and bottom bracket drop
  appa: { rim: true, R: 311, ac: 410, rake: 55, max: 55, up: 84, out: 80, lift: 3, tt: 14.3, dt: 15.9, stR: 14.3, ht: [17.5, 17.5], bb: 20, ring: 46, sizes: {
    '46 cm': { ...row(460, 69, 71.5, 122, 533, 384, 515, 67, 565, 650), R: 292, ac: 390 }, '51 cm': { ...row(510, 70, 71.5, 170, 581, 379, 520, 66, 575, 690), R: 292, ac: 390 }, '54 cm': row(540, 70, 71.5, 171, 613, 391, 525, 78, 598, 725), '57 cm': row(570, 70, 71.5, 205, 645, 408, 530, 78, 625, 755), '60 cm': row(600, 70, 71.5, 237, 675, 413, 535, 78, 640, 785) } },
  neutrino: { R: 203, ac: 325, rake: 25, max: 63, up: 58, out: 60, lift: 4, tt: 15.9, dt: 19, stR: 17.5, ht: [18.5, 18.5], bb: 21, ring: 48, sizes: { S: row(360, 71, 72.5, 180, 450, 398, 370, -30, 540, 655), ML: row(420, 71, 73, 240, 507, 425, 380, -30, 580, 730), XL: row(480, 71, 73.5, 280, 545, 459, 410, -30, 620, 800) } },
  stinner: { R: 311, ac: 382, rake: 47, max: 40, up: 56, out: 90, lift: 2, tt: 14.3, dt: 18.5, stR: 14.6, ht: [18.5, 23], bb: 23, ring: 44, sizes: {
    '50 cm': row(480, 71, 74.3, 98, 526, 377, 426, 77, 525, 680), '52 cm': row(500, 71.5, 73.9, 110, 539, 382, 426, 77, 538, 700), '54 cm': row(520, 72, 73.5, 128, 556, 388, 426, 75, 553, 725), '56 cm': row(540, 72.5, 73.5, 148, 577, 392, 426, 75, 563, 745), '58 cm': row(560, 72.5, 73.2, 175, 603, 399, 426, 75, 581, 770), '60 cm': row(580, 73, 73, 195, 624, 407, 426, 75, 598, 795) } },
  lynskey: { R: 311, ac: 395, rake: 47, max: 45, up: 50, out: 90, lift: 2, tt: 16, dt: 19, stR: 15.9, ht: [22, 22], bb: 21, ring: 46, sizes: {
    XS: row(450, 70, 74, 110, 530, 370, 435, 80, 524, 660), S: row(470, 70, 73.5, 126, 550, 375, 435, 77.5, 538, 695), M: row(490, 70.5, 73.5, 145, 570, 380, 435, 77.5, 550, 725), ML: row(510, 70.5, 73, 169, 590, 385, 435, 75, 565, 750), L: row(530, 71, 73, 193, 615, 390, 435, 75, 580, 780), XL: row(550, 71, 72.5, 217, 635, 400, 435, 72.5, 600, 810) } },
};
// Half a handlebar each: centre line from the stem out to the end [x, y, z]
// drop: road-style hoods on point 5. tape / grip: where the covering starts along the curve (0 to 1)
export const BARS = {
  towel: { drop: true, tape: .4, pts: [[0,0,0],[0,0,60],[-6,10,150],[-4,14,225],[22,10,262],[68,-2,277],[98,-34,288],[92,-78,303],[48,-105,316],[-8,-110,325],[-62,-112,332]] },
  nulla: { drop: true, tape: .28, pts: [[0,0,0],[0,0,50],[-8,4,120],[-6,5,175],[16,2,212],[55,-10,228],[78,-46,242],[68,-94,258],[20,-124,272],[-50,-132,286],[-130,-136,300]] },
  gravel: { drop: true, tape: .125, pts: [[0,0,0],[0,0,60],[-5,2,130],[-5,2,180],[12,0,207],[48,-5,214],[70,-26,218],[72,-60,225],[48,-98,233],[8,-118,239],[-48,-122,246]] },
  coast: { drop: true, black: true, tape: .1, pts: [[0,0,0],[0,0,60],[-6,4,130],[-8,6,205],[10,3,238],[44,-4,248],[66,-24,256],[64,-58,268],[40,-90,282],[0,-106,294],[-58,-110,308]] },
  noodle: { drop: true, tape: .2, pts: [[0,0,0],[0,0,55],[-8,2,125],[-12,3,180],[8,1,214],[50,-8,226],[84,-34,229],[92,-74,232],[68,-120,235],[20,-139,238],[-48,-141,242]] },
  mushman: { grip: .7, pts: [[0,0,0],[0,0,45],[2,10,75],[4,62,150],[0,75,185],[-14,80,270],[-32,86,400]] },
  albatross: { grip: .7, pts: [[0,0,0],[0,0,45],[28,8,92],[35,34,145],[14,48,200],[-46,50,244],[-137,44,275]] },
  moustache: { grip: .42, wrap: true, pts: [[0,0,0],[0,0,50],[34,-6,100],[76,-20,155],[94,-32,205],[80,-40,246],[26,-44,264],[-72,-48,272]] },
  jones: { grip: .68, pts: [[0,0,0],[0,0,45],[8,4,105],[30,11,170],[40,13,188],[32,13,198],[-45,13,275],[-125,13,355]], more: [[[116,13,0],[116,13,66],[102,13,118],[72,13,156],[40,13,189],[10,13,219]]] },
  moloko: { grip: .69, pts: [[0,0,0],[0,0,40],[18,0,78],[50,0,112],[64,0,128],[60,0,142],[-16,0,255],[-92,0,367]], more: [[[56,0,120],[98,2,138],[166,6,148]], [[120,3,0],[120,3,142]]] },
  crazy: { grip: .7, pts: [[0,0,0],[0,0,45],[10,12,86],[24,35,130],[22,40,158],[2,40,190],[-138,40,390]], more: [[[20,38,146],[52,44,144],[88,56,134],[112,74,124]]] },
  persuader: { grip: .7, pts: [[0,0,0],[0,0,62],[2,8,96],[2,42,158],[-8,50,190],[-134,50,400]] },
  bosco: { grip: .74, pts: [[0,0,0],[0,0,45],[24,20,80],[34,64,122],[12,94,176],[-58,100,236],[-196,98,290]] },
  bmx: { grip: .68, cross: [56, 132], pts: [[0,0,0],[0,0,44],[-2,14,74],[-4,62,142],[-10,74,178],[-34,76,214],[-118,76,300],[-142,76,324]] }, // Velo Orange Klunker: 680 wide, 76 up, 45 degrees back
};
// rows: [across the tread as a fraction of width, along-size, across-size, height, offset, twist]
export const TIRES = {
  rose:   { w: 48, d: 292, n: 74, rows: [[0,17,7,1.6,0,0],[.2,10,5,1.8,.5,.35],[-.2,10,5,1.8,.5,-.35],[.4,11,6,2.8,0,.2],[-.4,11,6,2.8,0,-.2]] },
  cava:   { w: 58, d: 292, n: 110, rows: [[0,8,16,.8,0,0],[.2,7,8,.9,.5,.8],[-.2,7,8,.9,.5,-.8],[.38,7,7,.9,0,.8],[-.38,7,7,.9,0,-.8]] },
  umtanum:{ w: 55, d: 292, n: 46, rows: [[.1,13,11,3.6,0,0],[-.1,13,11,3.6,.5,0],[.29,14,10,3.6,.5,0],[-.29,14,10,3.6,0,0],[.44,15,9,4,0,0],[-.44,15,9,4,.5,0]] },
  mars:   { w: 58, d: 292, n: 58, rows: [[0,9,15,3,0,0],[.17,12,7,3.2,.5,.6],[-.17,12,7,3.2,.5,-.6],[.32,10,8,3.4,0,.4],[-.32,10,8,3.4,0,-.4],[.45,13,8,4,.5,0],[-.45,13,8,4,.5,0]] },
};
// 700c versions. The G-One is hundreds of little round dots.
Object.assign(TIRES, {
  gone: { w: 35, d: 311, n: 170, dots: true, label: true, rows: [[0,5,4.6,1,0,0],[.11,5,4.4,1,.5,0],[-.11,5,4.4,1,.5,0],[.22,5,4.4,1,0,0],[-.22,5,4.4,1,0,0],[.33,5,4,1,.5,0],[-.33,5,4,1,.5,0],[.44,5.5,4,1.1,0,0],[-.44,5.5,4,1.1,0,0]] },
  gk: { w: 38, d: 311, n: 190, label: 'gk', rows: [[.27,4,4,-.55,0,.7],[-.27,4,4,-.55,0,-.7],[.38,4.5,5,-.3,.5,.7],[-.38,4.5,5,-.3,.5,-.7]] },
  steil: { w: 38, d: 311, n: 54, rows: TIRES.umtanum.rows.map(r => [r[0], r[1], r[2] * .72, 3, r[4], 0]) },
  cava7: { w: 39, d: 311, n: 120, rows: TIRES.cava.rows.map(r => [r[0], r[1], r[2] * .68, .8, r[4], r[5]]) },
  rose7: { w: 42, d: 311, n: 80, rows: TIRES.rose.rows },
  snoq: { w: 44, d: 311, n: 150, rows: [[0,6,15,.5,0,0],[.28,5,9,.5,.5,.5],[-.28,5,9,.5,.5,-.5]] },
  mana: { w: 44, d: 311, n: 52, rows: TIRES.umtanum.rows.map(r => [r[0], r[1], r[2] * .82, 3.2, r[4], 0]) },
  cava48: { w: 48, d: 292, n: 110, rows: TIRES.cava.rows.map(r => [r[0], r[1], r[2] * .84, .8, r[4], r[5]]) },
  juni: { w: 48, d: 292, n: 48, rows: TIRES.umtanum.rows.map(r => [r[0], r[1], r[2] * .88, 3.2, r[4], 0]) },
  swit: { w: 48, d: 292, n: 140, rows: [[0,6,17,.5,0,0],[.28,5,10,.5,.5,.5],[-.28,5,10,.5,.5,-.5]] },
  gkss: { w: 48, d: 292, n: 120, rows: [[0,5,15,.6,0,0],[.2,6,6,1,.5,.78],[-.2,6,6,1,.5,-.78],[.36,8,6,2,0,0],[-.36,8,6,2,0,0]] },
  wash: { w: 47, d: 292, n: 96, rows: [[0,9,13,.9,0,0],[.2,8,5,1.4,.5,.4],[-.2,8,5,1.4,.5,-.4],[.37,9,7,2.6,0,0],[-.37,9,7,2.6,0,0]] },
  wash7: { w: 47, d: 311, n: 102, rows: [[0,9,13,.9,0,0],[.2,8,5,1.4,.5,.4],[-.2,8,5,1.4,.5,-.4],[.37,9,7,2.6,0,0],[-.37,9,7,2.6,0,0]] },
  orac: { w: 48, d: 311, n: 52, rows: TIRES.umtanum.rows.map(r => [r[0], r[1], r[2] * .88, 3.2, r[4], 0]) },
  hatc: { w: 48, d: 311, n: 150, rows: [[0,6,17,.5,0,0],[.28,5,10,.5,.5,.5],[-.28,5,10,.5,.5,-.5]] },
  knard: { w: 41, d: 311, n: 150, rows: [[0,6,5,1.9,0,0],[.14,5.5,5,1.9,.5,0],[-.14,5.5,5,1.9,.5,0],[.27,5.5,5,2.1,0,0],[-.27,5.5,5,2.1,0,0],[.4,6,6,2.4,.5,0],[-.4,6,6,2.4,.5,0]] },
  knard6: { w: 41, d: 292, n: 142, rows: [[0,6,5,1.9,0,0],[.14,5.5,5,1.9,.5,0],[-.14,5.5,5,1.9,.5,0],[.27,5.5,5,2.1,0,0],[-.27,5.5,5,2.1,0,0],[.4,6,6,2.4,.5,0],[-.4,6,6,2.4,.5,0]] },
  flint: { w: 40, d: 311, n: 120, rows: [[0,8,9,1.2,0,0],[.16,6,7,1.5,.5,.3],[-.16,6,7,1.5,.5,-.3],[.34,8,7,2.4,0,0],[-.34,8,7,2.4,0,0]] },
  billy: { w: 50, d: 203, n: 62, rows: [[0,7,9,1.6,0,0],[.15,7,7,1.6,.5,.3],[-.15,7,7,1.6,.5,-.3],[.3,7,7,1.8,0,.3],[-.3,7,7,1.8,0,-.3],[.43,8,6,2,.5,0],[-.43,8,6,2,.5,0]] },
  apple: { w: 55, d: 203, n: 90, rows: [[0,4,20,.6,0,0],[.27,4,8,.6,.5,.6],[-.27,4,8,.6,.5,-.6]] },
  ron: { w: 57, d: 203, n: 46, rows: [[.07,7,8,2.8,0,0],[-.07,7,8,2.8,.5,0],[.25,8,7,2.8,.5,.3],[-.25,8,7,2.8,0,-.3],[.43,10,7,3.2,0,0],[-.43,10,7,3.2,.5,0]] },
});

/* ---------- materials: everything can get muddy ---------- */
function muddy(m, amount = 1) {
  m.onBeforeCompile = s => {
    s.uniforms.uMud = U.mud;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vB; uniform float uMud;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float mudAt(vec3 p){
        float low=1.-smoothstep(-260.,640.,p.y);
        float n=n3(p*.018)*.5+n3(p*.07)*.3+n3(p*.24)*.2;
        float spl=smoothstep(.70,.76,n3(p*.11+9.)*.6+n3(p*.33)*.4);
        float k=smoothstep(.62,.72,n+low*.62*uMud-.52+uMud*.42);
        return clamp(max(k,spl*uMud*(.35+low))*step(.01,uMud)*${amount.toFixed(2)},0.,1.);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float mudK=mudAt(vB); diffuseColor.rgb=mix(diffuseColor.rgb, mix(vec3(.055,.03,.016),vec3(.16,.09,.045),n3(vB*.2)), mudK*.94);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.97,mudK);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-mudK;')
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>');
  };
  m.customProgramCacheKey = () => 'mud' + amount;
  return m;
}
const std = (color, roughness, metalness = 0, extra = {}, a = 1) => muddy(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra }), a);

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const crackle = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#16a9b2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { // wrapped blotches so it tiles
    const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * 7; g.fillStyle = rnd() < .55 ? 'rgba(6,38,46,.75)' : 'rgba(64,214,214,.65)';
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx < -12 || x + dx > w + 12 || y + dy < -12 || y + dy > h + 12) continue;
      g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, q = r * (.5 + ((i * 31 + k * 17) % 10) / 12); g.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q); } g.fill();
    }
  }
});
const wrapBump = canvasTex(64, 64, (g) => { const q = g.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, '#000'); q.addColorStop(.12, '#ddd'); q.addColorStop(.9, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, false);
const weave = canvasTex(64, 64, g => { g.fillStyle = '#888'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? '#aaa' : '#666'; g.fillRect(i * 4, j * 4, 4, 4); } }, false);

const brush = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const v = Math.floor(90 + rnd() * 90); g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * w, 0, 1 + rnd() * 1.5, h); } }, false);
export const diamond = canvasTex(128, 128, (g, w) => { g.fillStyle = '#6b4a35'; g.fillRect(0, 0, w, w); g.lineCap = 'square'; for (const [c, t] of [['#3a2418', 30], ['#b39377', 13]]) { g.strokeStyle = c; g.lineWidth = t; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(k * w, 0); g.lineTo(k * w + w, w); g.moveTo(k * w + w, 0); g.lineTo(k * w, w); g.stroke(); } } });
const gloss = (color, metalness = 0) => () => muddy(new THREE.MeshPhysicalMaterial({ color, metalness, roughness: .38, clearcoat: 1, clearcoatRoughness: .1 }));
export const PAINT = {
  hiviz: gloss(0x0c0c0e), carpet: gloss(0xa83c17, .25), algae: gloss(0x0b4a3f, .35), bahama: gloss(0xf2a50a), celery: gloss(0x8fc850), salmon: gloss(0xf0705a), lime: gloss(0x74752a, .3), gug: gloss(0x3c6a4c, .28),
  violet: () => muddy(new THREE.MeshPhysicalMaterial({ color: 0xb27fa9, roughness: .42, clearcoat: 1, clearcoatRoughness: .12 })),
  raw: () => muddy(new THREE.MeshPhysicalMaterial({ color: 0x8d8f8c, metalness: .75, roughness: .5, clearcoat: .35, clearcoatRoughness: .5 })),
  desert: () => muddy(new THREE.MeshPhysicalMaterial({ color: 0xcfb78c, roughness: .52, clearcoat: .55, clearcoatRoughness: .35 })),
  mint: () => muddy(new THREE.MeshPhysicalMaterial({ color: 0x8fc0a6, roughness: .5, clearcoat: .55, clearcoatRoughness: .35 })),
  ti: () => muddy(new THREE.MeshPhysicalMaterial({ color: 0xa79f94, metalness: 1, roughness: .36, bumpMap: brush, bumpScale: .5 })),
  turquoise: () => muddy(new THREE.MeshPhysicalMaterial({ map: crackle, roughness: .45, clearcoat: 1, clearcoatRoughness: .1 })),
};
export const M = {
  grille: std(0x232327, .95, 0, { bumpMap: weave, bumpScale: 3 }), mesh: std(0x1b1b1e, .95, 0, { bumpMap: weave, bumpScale: 6 }), grey: std(0x8b8d91, .8), spoke: std(0x26272b, .5), slate: std(0x4b4c50, .82, 0, { bumpMap: weave, bumpScale: 1.6 }), smoke: std(0x1d1e22, .25, .1), gun: std(0x5b5e63, .42, .75), yellow: std(0xe8d21c, .8), cordred: std(0xd2322b, .8), rim: std(0xd9dade, .26, 1), kit: std(0xd9dade, .24, 1), carbon: std(0x1b1c1f, .42, .25), darkspoke: std(0x26272b, .4, .7), olive: std(0x25262a, .6), tread: std(0x202022, .92, 0, {}, .9), wall: std(0x85603c, .85, 0, {}, .9), ring: std(0x26272b, .35, .8),
  paper: std(0xf1ede2, .9), glow: muddy(new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xffe9a8, emissiveIntensity: .9, roughness: .3 })), red: muddy(new THREE.MeshStandardMaterial({ color: 0xd51f1f, emissive: 0xc00808, emissiveIntensity: .7, roughness: .3 })),
  cord: std(0xee2f8b, .8), brass: std(0xd8a94a, .22, 1), sat: std(0x2a2b30, .5, .6), foam: std(0x141416, .7, 0, { side: THREE.DoubleSide }),
  silver: std(0xd9dade, .24, 1), dark: std(0x3b3c42, .4, .85), black: std(0x17171a, .55), rubber: std(0x202022, .92, 0, {}, .9), hood: std(0x202022, .85, 0, {}, .9),
  steel: std(0xb4b7bd, .34, 1), gold: std(0xc08a3e, .35, 1), hose: std(0x141416, .5), brown: std(0x7a4426, .55),
  tape: std(0x8a5230, .8, 0, { bumpMap: wrapBump, bumpScale: 3 }), leather: std(0x8b4a22, .42, 0, { side: THREE.DoubleSide }),
  copper: std(0xc77b4a, .3, 1), wire: std(0xc9ccd2, .28, 1), web: std(0x1c1c20, .85), tote: std(0xe9e2d0, .95),
};
// bag cloth. Two of these are prints: a watery blue like Swift's Luminary, and a black camo
const splash = (w, h, base, n, cols, big) => canvasTex(w, h, g => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, c = cols[Math.floor(rnd() * cols.length)], a = rnd() * 3.14, l = big * (.4 + rnd()), t = l * (.18 + rnd() * .4); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.scale(l, t); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } } });
const blob = (bg, cols) => canvasTex(512, 512, g => { g.fillStyle = bg; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 64; i++) { const x = rnd() * 512, y = rnd() * 512, R = 26 + rnd() * 52, a = rnd() * 3; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.fillStyle = cols[i % 4]; g.beginPath(); const n = 12, p = k => { const t = k / n * 6.2832, q = R * (.45 + ((i * 37 + (k % n) * 29) % 10) / 12); return [x + dx + Math.cos(t + a) * q * 1.4, y + dy + Math.sin(t + a) * q * .8]; }; for (let k = 0; k < n; k++) { const u = p(k), v = p(k + 1), m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; k ? g.quadraticCurveTo(...u, ...m) : g.moveTo(...m); } g.quadraticCurveTo(...p(0), (p(0)[0] + p(1)[0]) / 2, (p(0)[1] + p(1)[1]) / 2); g.fill(); } } });
const PRINT = {
  lum: () => splash(512, 512, '#2277b8', 210, ['#0f3f86dd', '#0a2c63cc', '#2fa3d6cc', '#58c4e0aa', '#1d5aa5dd', '#e8dc7acc', '#d65fb0bb', '#7a4fb0aa'], 90),
  dcam: () => blob('#c3a884', ['#a9855c', '#8c8a5e', '#dccbae', '#6e5b41']), wood: () => blob('#a08058', ['#3d5b34', '#5a3a24', '#1c1c1a', '#4f7440']),
  cam: () => canvasTex(512, 512, g => { g.fillStyle = '#2c2d2e'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { const x = rnd() * 512, y = rnd() * 512, c = ['#17181a', '#3e403f', '#53544f', '#1f2022'][i % 4], R = 14 + rnd() * 34; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, q = R * (.45 + ((i * 37 + k * 29) % 10) / 13); g.lineTo(x + dx + Math.cos(a) * q * 1.5, y + dy + Math.sin(a) * q * .7); } g.fill(); } } }),
};
export const CLOTH = { black: '#26272b', coyote: '#b08a54', lum: '#fff', forest: '#2f4a35', blaze: '#f0622a', grey: '#85888b', purple: '#5b3a94', cam: '#fff', teal: '#1f8284', pink: '#ee3f8e', dcam: '#fff', wood: '#fff', brown: '#6d5c4e', candy: '#cdbd9c', grass: '#a2986b' };
const SECOND = { candy: '#8f8878', grass: '#4d5536' };
const bagMats = {};
const bagMat = k => bagMats[k] ||= (() => { let map = null; if (PRINT[k]) { map = PRINT[k](); map.repeat.set(1 / 19, 1 / 15); } return std(new THREE.Color(CLOTH[k]), .86, 0, { bumpMap: weave, bumpScale: 1.2, map }); })();
const second = {}; export const panel = k => SECOND[k] ? second[k] ||= std(new THREE.Color(SECOND[k]), .8, 0, { bumpMap: weave, bumpScale: 1 }) : bagMat(k); // the second tone on two-tone bags
const label = (a, b, bg, ca, cb) => std(0xffffff, .7, 0, { map: canvasTex(256, 168, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px "Familjen Grotesk",sans-serif'; g.fillStyle = ca; g.fillText(a, w / 2, b ? 62 : h / 2, w - 20); if (b) { g.fillStyle = cb; g.font = '700 42px "Familjen Grotesk",sans-serif'; g.fillText(b, w / 2, 118, w - 20); } }) });
export const TAGS = {}; export const tagFor = key => /^(tang|salt|egr|gas|feed|nano|harn)/.test(key) ? TAGS.rev ||= label('REVELATE', 'DESIGNS', '#1b1b1e', '#f4f4f4', '#e0322c') : /^api/.test(key) ? TAGS.api ||= label('APIDURA', '', '#232427', '#e9e9ea') : key === 'outer' ? TAGS.os ||= label('OUTER', 'SHELL', '#2a2b2e', '#f4f4f4', '#f4f4f4') : key === 'ral' ? TAGS.ral ||= label('RAL', '', '#f1ede2', '#17181a') : /^tf/.test(key) ? TAGS.tf ||= label('TAILFIN', '', '#2a2b2e', '#d6d7d9') : tag;
const tag = std(0xffffff, .7, 0, { map: canvasTex(192, 128, (g, w, h) => { g.fillStyle = '#ee2f8b'; g.fillRect(0, 0, w, h); g.fillStyle = '#17171a'; g.font = '900 54px "Dela Gothic One",Impact'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SWIFT', w / 2, h / 2 + 3, 164); }) });

/* ---------- geometry helpers ---------- */
class Part extends THREE.Group {
  constructor() { super(); this.bins = new Map(); }
  put(geo, mat, matrix) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (matrix) g.applyMatrix4(matrix);
    if (!this.bins.has(mat)) this.bins.set(mat, []); this.bins.get(mat).push(g); return this;
  }
  done() {
    for (const [mat, list] of this.bins) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = true; m.receiveShadow = true; this.add(m); }
    this.bins.clear(); return this;
  }
  free() { this.traverse(o => o.geometry?.dispose()); }
}
const at = (p, q = new THREE.Quaternion(), s = V(1, 1, 1)) => new THREE.Matrix4().compose(p, q, s);
const rotZ = a => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);

function sweep(pts, r, n = 48, k = 20, tile = 120) { // tube whose radius can change along its length
  const c = pts.getPoint ? pts : pts.length === 2 ? new THREE.LineCurve3(...pts) : new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const g = new THREE.TubeGeometry(c, n, 1, k), p = g.attributes.position, uv = g.attributes.uv, q = V(0, 0), len = c.getLength();
  for (let i = 0; i <= n; i++) {
    const o = c.getPointAt(i / n), R = typeof r === 'function' ? r(i / n) : r;
    for (let j = 0; j <= k; j++) { const a = i * (k + 1) + j; q.fromBufferAttribute(p, a).sub(o).multiplyScalar(R).add(o); p.setXYZ(a, q.x, q.y, q.z); uv.setXY(a, i / n * len / tile, j / k * Math.max(1, Math.round(6.28 * R / tile))); }
  }
  g.computeVertexNormals(); // re-weld the seam
  const nn = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (k + 1), b = a + k, x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
function rod(a, b, r1, r2 = r1, k = 20) { // capped cylinder between two points
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r1, d.length(), k);
  return g.applyMatrix4(at(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1), d.normalize())));
}
const zrod = (x, y, z1, z2, r, r2 = r, k = 28) => rod(V(x, y, z1), V(x, y, z2), r, r2, k);
function lathe(prof, k = 96) { return new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), k).rotateX(Math.PI / 2); } // [radius, z]
function plate(shape, t, z, bevel = .6) { return new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, z - t / 2); }
function toothed(teeth) {
  const s = new THREE.Shape(), R = teeth * 12.7 / (2 * Math.PI); let first = true;
  for (let i = 0; i < teeth; i++) for (const [f, r] of [[0, R - 3], [.28, R - 3], [.42, R + 3.2], [.58, R + 3.2]]) { const a = (i + f) / teeth * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r; first ? s.moveTo(x, y) : s.lineTo(x, y); first = false; }
  s.closePath(); return s;
}
const hole = (s, x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, 6.2832, true); s.holes.push(h); };
function cog(teeth, z, t = 2, k = .45) { const s = toothed(teeth); hole(s, 0, 0, teeth * 12.7 / 6.2832 * k); return plate(s, t, z, .25); }
function softBox(w, h, d, n = 5, puff = 3, seed = 1) { // stuffed fabric box
  const g = new THREE.BoxGeometry(2, 2, 2, 22, 22, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, 1 / n);
    const wr = Math.sin(x * 5 + y * 3 + seed) * Math.sin(y * 7 - z * 4 + seed * 2) * puff;
    p.setXYZ(i, x / q * w / 2 + wr * .4, y / q * h / 2 + wr * .5, z / q * d / 2 + wr);
  }
  // smooth shading across the box's face edges
  const m = new Map(); g.computeVertexNormals(); const N = g.attributes.normal;
  const key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2)).join();
  for (let i = 0; i < p.count; i++) { const k = key(i); (m.get(k) || m.set(k, V(0, 0)).get(k)).add(V(N.getX(i), N.getY(i), N.getZ(i))); }
  for (let i = 0; i < p.count; i++) { const v = m.get(key(i)).clone().normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 9, uv.getY(i) * 7);
  return g;
}
// a printed patch wrapped round a tube, facing +z or -z
function decal(a, b, t, r, len, wide, tex, side = 1, lift = .35) {
  const ax = b.clone().sub(a).normalize(), up = V(-ax.y, ax.x), o = a.clone().lerp(b, t), nx = 24, ny = 10, half = wide / r / 2;
  const pos = [], uv = [], nor = [], idx = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const s = (i / nx - .5) * len, f = lerp(-half, half, j / ny), n = up.clone().multiplyScalar(Math.sin(f)).add(V(0, 0, side * Math.cos(f)));
    const p = o.clone().addScaledVector(ax, s).addScaledVector(n, r + lift); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(side > 0 ? i / nx : 1 - i / nx, j / ny);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = i * (ny + 1) + j, w = q + ny + 1; side > 0 ? idx.push(q, w, q + 1, w, w + 1, q + 1) : idx.push(q, q + 1, w, w, q + 1, w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
const decalMat = tex => muddy(new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

/* ---------- where everything goes ---------- */
// what a bar measures, and where: at the hoods for most drops, at the ends for the rest [half width as drawn, widths sold, the one we show first]
export const WIDTHS = { towel: ['end', 332, [600, 630, 660], 2], nulla: ['hood', 228, [480, 500, 520], 0], noodle: ['hood', 229, [400, 420, 440, 460, 480, 520, 540], 3], coast: ['hood', 248, [440, 480, 520], 1], gravel: ['hood', 214, [380, 400, 420, 440, 460, 480, 500, 520], 3], bosco: ['end', 290, [520, 550, 580], 2], albatross: ['end', 275, [550], 0], moustache: ['end', 272, [515], 0], bmx: ['end', 324, [680], 0], jones: ['end', 355, [710], 0], moloko: ['end', 367, [735], 0], mushman: ['end', 400, [800], 0], crazy: ['end', 390, [780], 0], persuader: ['end', 400, [800], 0] };
export function setWidth(key, mm) { // wider bars are longer across the tops, so slide everything past the clamp outward
  const B = BARS[key], [, half] = WIDTHS[key], d = mm / 2 - half, far = Math.min(half, B.drop ? B.pts[4][2] : half); B.was ||= { pts: B.pts, more: B.more }; if (B.mm === mm) return; B.mm = mm;
  const f = p => [p[0], p[1], p[2] <= 50 ? p[2] : p[2] + d * Math.min(1, (p[2] - 50) / (far - 50))]; B.pts = B.was.pts.map(f); if (B.more) B.more = B.was.more.map(l => l.map(f));
}
export const armOf = kind => kind === 'apex' ? 165 : ['eagle', 'axs', 'grx', 'cues'].includes(kind) ? 170 : 170;

export function layout(frame, size, sadH, stem) {
  const F = FRAMES[frame], s = F.sizes[size], sa = rad(s.sta), ha = rad(s.hta), L = {};
  L.s = s; L.F = F; L.key = frame; L.R = s.R || F.R; const old = frame === 'bombora';
  L.st = V(-Math.cos(sa), Math.sin(sa)); L.hd = V(Math.cos(ha), -Math.sin(ha)); // seat tube up, head axis down
  L.stTop = L.st.clone().multiplyScalar(s.st);
  L.htTop = V(s.reach, s.stack); L.htBot = L.htTop.clone().addScaledVector(L.hd, s.ht);
  L.ttR = L.st.clone().multiplyScalar(s.st - (old ? 46 : 24));
  const y = L.ttR.y + Math.tan(rad(s.slope)) * s.tt; L.ttF = old ? V(s.reach + (s.stack - y) / Math.tan(ha), y) : L.htTop.clone().addScaledVector(L.hd, 25);
  L.dtF = L.htBot.clone().addScaledVector(L.hd, -34);
  L.rear = V(-Math.sqrt(s.cs ** 2 - s.drop ** 2), s.drop);
  L.crown = L.htBot.clone().addScaledVector(L.hd, 12);
  L.rk = V(Math.sin(ha), Math.cos(ha));
  const fl = Math.sqrt((s.ac || F.ac) ** 2 - F.rake ** 2);
  L.front = L.crown.clone().addScaledVector(L.hd, fl).addScaledVector(L.rk, F.rake); L.front.y = s.drop; L.fl = fl;
  L.stem = L.htTop.clone().addScaledVector(L.hd, -F.up); L.up = F.up;
  L.bar = L.stem.clone().addScaledVector(L.rk, stem || F.out).add(V(0, F.lift));
  L.reachOut = stem || F.out; L.crank = 170; L.sadMin = s.st + 75; L.sadMax = s.st + 340; L.sadH = Math.min(L.sadMax, Math.max(L.sadMin, sadH || s.sad)); L.sad = L.st.clone().multiplyScalar(L.sadH);
  return L;
}

/* ---------- parts ---------- */
export function frame(L, paint, tex, stickers) {
  if (L.key !== 'bombora') return modernFrame(L, paint, tex, stickers);
  const P = new Part(), z = V(0, 0, 1), BB = V(0, 0), { rear } = L;
  P.put(sweep([BB, L.stTop], 14.6, 30), paint).put(sweep([L.ttR, L.ttF], 14.6, 30), paint).put(sweep([BB, L.dtF], 16, 30), paint);
  P.put(rod(L.htTop, L.htBot, 18.5, 18.5, 32), paint);
  for (const p of [L.htTop, L.htBot]) P.put(rod(p.clone().addScaledVector(L.hd, -5), p.clone().addScaledVector(L.hd, 5), 20.2, 20.2, 32), paint); // reinforcing rings
  P.put(zrod(0, 0, -34, 34, 20.5), paint);
  for (const s of [-1, 1]) {
    P.put(sweep([V(-8, 1, s * 20), V(-46, 8, s * 35), V(-95, 15, s * 46), V(-190, 29, s * 49), V(-300, 46, s * 56), V(rear.x + 22, rear.y - 3, s * 66)], t => t < .35 ? 10.5 : lerp(10.5, 7, (t - .35) / .65), 60, 16), paint);
    const a = L.ttR.clone().addScaledVector(L.st, 8), d = rear.clone().sub(a), q = (t, zz) => a.clone().addScaledVector(d, t).add(V(0, 0, zz * s));
    P.put(sweep([q(0, 9), q(.09, 21), q(.22, 41), q(.4, 48), q(.7, 57), q(.96, 66)], t => lerp(7.6, 6.4, t), 60, 14), paint);
    const sh = new THREE.Shape(); sh.moveTo(30, -9); sh.lineTo(34, 5); sh.lineTo(6, 34); sh.lineTo(-8, 32); sh.absarc(0, 0, 15, 2.4, 5.2, false); sh.lineTo(30, -9);
    P.put(plate(sh, 6, 0), M.dark, at(rear.clone().add(V(0, 0, s * 69))));
    P.put(zrod(rear.x, rear.y, s * 66, s * 80, 8.5), M.dark);
  }
  const br = rear.clone().add(L.ttR.clone().sub(rear).setLength(372)); P.put(zrod(br.x, br.y, -44, 44, 6), paint);
  const cb = rear.clone().multiplyScalar(-1).setLength(366).add(rear); P.put(zrod(cb.x, cb.y, -40, 40, 6), paint);
  // binder, bosses, bottle cage bolts
  const c = L.stTop.clone().addScaledVector(L.st, -10); P.put(rod(L.stTop.clone().addScaledVector(L.st, -16), L.stTop, 17.6), M.silver).put(zrod(c.x - 18, c.y - 4, -11, 11, 5.5), M.silver);
  const dt = L.dtF.clone().normalize(), dn = V(-dt.y, dt.x);
  for (const f of [150, 214]) P.put(rod(dt.clone().multiplyScalar(f).addScaledVector(dn, 13), dt.clone().multiplyScalar(f).addScaledVector(dn, 20), 4.5), M.silver);
  for (const f of [120, 184, 248]) P.put(rod(dt.clone().multiplyScalar(f).addScaledVector(dn, -13), dt.clone().multiplyScalar(f).addScaledVector(dn, -19), 4.5), M.silver);
  // rear brake
  P.put(softBox(46, 24, 26, 8, 0), M.black, at(V(rear.x + 62, rear.y + 26, -50), rotZ(.12)));
  const u = f => dt.clone().multiplyScalar(f).addScaledVector(dn, -13.5).add(V(0, 0, -12)), n = L.dtF.length();
  for (const f of [n - 108, 290, 110]) P.put(softBox(11, 9, 15, 4, 0), M.silver, at(dt.clone().multiplyScalar(f).addScaledVector(dn, -12).add(V(0, 0, -14)), rotZ(Math.atan2(dt.y, dt.x))));
  P.put(sweep([u(n - 104), u(n * .5), u(110), V(-30, -6, -48), V(-180, 22, -60), V(rear.x + 84, rear.y + 28, -58)], 2.5, 60, 8), M.hose);
  P.done();
  const add = (g, t) => { const m = new THREE.Mesh(g, decalMat(t)); m.receiveShadow = true; m.renderOrder = 2; P.add(m); };
  for (const s of [1, -1]) { add(decal(BB, L.dtF, .6, 16, 190, 25, 0, s), tex.crust); add(decal(L.ttR, L.ttF, .3, 14.6, 150, 21, 0, s), tex.bombora); }
  if (stickers) {
    add(decal(BB, L.dtF, .36, 16, 58, 34, 0, 1, .7), tex.st1); add(decal(L.ttR, L.ttF, .8, 14.6, 74, 30, 0, 1, .7), tex.st2);
    add(decal(BB, L.stTop, .42, 14.6, 40, 32, 0, 1, .7), tex.st3); add(decal(BB, L.dtF, .8, 16, 40, 34, 0, -1, .7), tex.st3);
  }
  return P;
}
export function fork(L, paint) {
  if (L.key === 'surly' || L.key === 'neutrino' || L.key === 'appa') return steelFork(L, paint); if (L.key !== 'bombora') return modernFork(L, L.key === 'lynskey' ? M.carbon : paint);
  const P = new Part(), f = (d, r, z) => L.crown.clone().addScaledVector(L.hd, d).addScaledVector(L.rk, r).add(V(0, 0, z));
  P.put(rod(f(-14, 0, 0), f(4, 0, 0), 19.5, 19.5, 32), M.silver).put(rod(f(3, 0, 0), f(26, 0, 0), 17.5, 16, 28), paint);
  for (const s of [-1, 1]) {
    P.put(sweep([f(12, 0, s * 4), f(21, 0, s * 26), f(44, 0, s * 45), f(90, 0, s * 51), f(200, 1, s * 52), f(290, 9, s * 53), f(345, 26, s * 54), f(L.fl - 14, 42, s * 55)], t => t < .35 ? 14 : lerp(14, 8.5, (t - .35) / .65), 80, 18), paint);
    const F = L.front; P.put(zrod(F.x, F.y, s * 51, s * 58, 14), M.dark).put(zrod(F.x, F.y, s * 57, s * 66, 8.5), M.dark);
    P.put(rod(V(F.x - 8, F.y + 12, s * 54.5), F.clone().add(V(0, 0, s * 54.5)), 8, 9), M.dark);
    for (const d of [140, 204, 268]) P.put(rod(f(d, d > 260 ? 5 : 0, s * 62), f(d, d > 260 ? 5 : 0, s * 68), 4), M.silver);
  }
  P.put(softBox(24, 52, 26, 8, 0), M.black, at(L.front.clone().add(V(-52, 66, -44)), rotZ(.36)));
  return P.done();
}
// print wrapped round a wheel: f(angle) is swept between two [radius, z] points
function ringLabel(c, from, to, mid, span, flip, tex) {
  const n = 40, pos = [], uv = [], nor = [], idx = [], nz = Math.sign(from[1] + to[1]) || 1; for (let i = 0; i <= n; i++) for (let j = 0; j <= 1; j++) { const a = mid + (i / n - .5) * span * (flip ? 1 : -1), r = j ? to[0] : from[0], z = j ? to[1] : from[1]; pos.push(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, z); nor.push(0, 0, nz); uv.push(i / n, j); }
  for (let i = 0; i < n; i++) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, tex); m.renderOrder = 2; return m;
}
const INK = {}, inkMat = (k, w, h, draw) => INK[k] ||= (() => { const m = decalMat(canvasTex(w, h, draw)); return m; })();
const gone = () => inkMat('gone', 1400, 64, (g, w, h) => { g.fillStyle = '#b9bcc2'; g.textBaseline = 'middle'; g.font = '700 46px "Familjen Grotesk",sans-serif'; g.fillText('S C H W A L B E', 20, h / 2); for (let i = 0; i < 9; i++) g.fillRect(430 + i * 15, 14, 8, 36); g.fillText('G - O N E   A L L R O U N D', 590, h / 2); });
const gkl = () => inkMat('gkl', 800, 64, (g, w, h) => { g.fillStyle = '#c9a25e'; g.textBaseline = 'middle'; g.font = '700 42px "Familjen Grotesk",sans-serif'; g.fillText('PANARACER   GRAVELKING', 20, h / 2, w - 40); });
const ailm = lt => inkMat('ail' + lt, 1000, 72, (g, w, h) => { g.fillStyle = lt ? '#c9cacd' : '#1a1b1e'; g.textBaseline = 'middle'; g.font = 'italic 700 44px "Familjen Grotesk",sans-serif'; g.fillText('Velocity', 30, h / 2); g.font = '400 66px "Familjen Grotesk",sans-serif'; g.letterSpacing = '8px'; g.fillText('aileron', 330, h / 2 - 4); g.letterSpacing = '0px'; });
const resv = () => inkMat('resv', 220, 220, (g, w, h) => { g.fillStyle = '#d2322b'; g.fillRect(4, 0, 5, h); g.fillRect(w - 9, 0, 5, h); g.fillStyle = '#eee'; g.textAlign = 'center'; g.font = '700 46px "Familjen Grotesk",sans-serif'; g.fillText('RESERVE', w / 2, h * .5, w - 30); g.fillRect(w / 2 - 14, h * .62, 28, 28); });
// alloy rims beyond the plain one: depth, width, spokes, flat-bottomed or pointed, and what's printed on them
const RIMS = { cliff: { h: 25, w: 30, n: 36, name: 'CLIFFHANGER' }, dyad: { h: 21, w: 24, n: 32, vee: 1, name: 'DYAD' }, deepv: { h: 30, w: 19.5, n: 32, vee: 1, name: 'DEEP-V' }, spin: { h: 20, w: 28, n: 24, name: 'SPINERGY' }, dt: { h: 23, w: 26, n: 24, name: 'DT SWISS' }, vis: { h: 30, w: 24, n: 24, vee: 1, name: 'VISION' }, alex: { h: 19, w: 28, n: 32, name: 'ALEX MD23' }, atlas: { h: 17, w: 25, n: 36, name: 'ATLAS' } };
const rimInk = (name, light) => inkMat(name + light, 820, 84, (g, w, h) => { g.fillStyle = light ? '#e9e9ea' : '#1a1b1e'; g.textBaseline = 'middle'; g.font = 'italic 700 66px "Familjen Grotesk",sans-serif'; g.letterSpacing = '6px'; g.fillText(name, 20, h / 2 + 2); g.letterSpacing = '0px'; });
function mag(L, P, X) { // five fat nylon spokes, one piece
  const R = L.R, m = M.spoke, o = R + 6, ri = R - 21; P.put(lathe([[ri, -15], [o, -16], [o, -12], [o - 9, -11], [o - 9, 11], [o, 12], [o, 16], [ri, 15], [ri - 3, 12], [ri - 3, -12], [ri, -15]], 120), m, X);
  const s = new THREE.Shape(); s.moveTo(24, -19); s.lineTo(ri - 24, -15); s.quadraticCurveTo(ri - 6, -16, ri + 2, -36); s.lineTo(ri + 2, 36); s.quadraticCurveTo(ri - 6, 16, ri - 24, 15); s.lineTo(24, 19); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: true, bevelSize: 0, bevelThickness: 5, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -7); for (let i = 0; i < 5; i++) { const q = new THREE.Matrix4().makeRotationZ(i / 5 * 6.2832 + .31); P.put(g, m, X.clone().multiply(q)); for (const z of [-1, 1]) P.put(new THREE.CapsuleGeometry(3.4, ri - 66, 4, 12).rotateZ(1.5708).translate((ri + 30) / 2, 0, z * 12.5), m, X.clone().multiply(q)); }
  P.put(lathe([[0, -34], [31, -34], [38, -26], [38, 26], [31, 34], [0, 34]], 48), m, X);
}
export function wheel(L, which, tireKey, hoop = 'box', rim = 'silver') { const alt = RIMS[hoop], tuff = hoop === 'tuff';
  const P = new Part(), T = TIRES[tireKey], c = which === 'front' ? L.front : L.rear, X = at(c), w = T.w, D = L.R - 292, ail = hoop === 'ail', deep = hoop === 'deep' ? (which === 'front' ? 42 : 49) : 0, HB = hoop === 'box' ? M.kit : M.black, ri = deep ? L.R + 6 - deep : ail ? L.R + 6 - 30 : alt ? L.R + 6 - alt.h : tuff ? L.R - 22 : 272 + D, SP = deep || hoop === 'dt' || hoop === 'vis' || hoop === 'alex' || hoop === 'box' && rim === 'black' ? M.darkspoke : hoop === 'spin' ? M.spoke : M.steel, NP = deep || hoop === 'spin' ? M.darkspoke : ail || alt ? M.steel : M.gold, r0 = L.R + w / 2 - 2, h = w / 2;
  const arc = (a, b, R, n) => Array.from({ length: n + 1 }, (_, i) => { const q = lerp(a, b, i / n); return [r0 + Math.cos(q) * R, Math.sin(q) * R]; });
  P.put(lathe(arc(-2.6, -.95, h, 14), 128), M.wall, X).put(lathe(arc(.95, 2.6, h, 14), 128), M.wall, X).put(lathe(arc(-1.02, 1.02, h + .5, 18), 128), M.tread, X);
  const box = T.dots ? new THREE.CylinderGeometry(.5, .6, 1, 7).rotateZ(-1.5708) : new THREE.BoxGeometry(1, 1, 1);
  for (const [f, al, ac, ht, off, tw] of T.rows) for (let i = 0; i < T.n; i++) {
    const a = (i + off) / T.n * 6.2832, q = f * 2.15, R = h + ht / 2;
    const m = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(r0, 0, 0)).multiply(new THREE.Matrix4().makeRotationY(-q)).multiply(new THREE.Matrix4().makeTranslation(R, 0, 0)).multiply(new THREE.Matrix4().makeRotationX(tw)).multiply(new THREE.Matrix4().makeScale(ht + 2, al, ac));
    P.put(box, M.tread, X.clone().multiply(m));
  }
  if (deep || ail) { const o = L.R + 6, pr = [...(ail ? [[ri, 0], [ri + .5, 4], [ri + 4, 7.5], [ri + 14, 10.6]] : [[ri, 0], [ri + 1.5, 4.5], [ri + 7, 9], [ri + 16, 12.6], [ri + 26, 14.4]]), [o - 8, ail ? 13 : 15], [o, 14.4], [o, 11], [o - 10, 10]]; P.put(lathe([...pr.slice(1).reverse().map(p => [p[0], -p[1]]), ...pr, [o - 10, -10]].reverse(), 160), ail ? M.rim : M.carbon, X); }
  else if (tuff) mag(L, P, X);
  else if (alt) { const o = L.R + 6, a = alt.w / 2, H = alt.h, pr = alt.vee ? [[ri, 0], [ri + .6, a * .3], [ri + H * .22, a * .58], [ri + H * .5, a * .86], [o - 8, a], [o, a]] : [[ri, 0], [ri, a * .52], [ri + 1.6, a * .78], [ri + 6, a * .95], [o - 8, a], [o, a]]; P.put(lathe([...pr.slice(1).reverse().map(p => [p[0], -p[1]]), ...pr, [o, a - 3.2], [o - 9, a - 4.2], [o - 9, 4.2 - a], [o, 3.2 - a], [o, -a]].reverse(), 160), M.rim, X); }
  else P.put(lathe([[272, -9], [275, -13], [292, -14.5], [297, -14.5], [297, -11], [286, -10], [286, 10], [297, 11], [297, 14.5], [292, 14.5], [275, 13], [272, 9], [270, 0], [272, -9]].map(p => [p[0] + D, p[1]]), 128), M.rim, X);
  const fr = which === 'front', fl = fr ? [-28, 32] : [-34, 21], hr = fr ? 22 : 27;
  P.put(lathe([[0, -50], [9, -50], [10, fl[0] - 5], [hr + 4, fl[0] - 2], [hr + 4, fl[0] + 2], [13, fl[0] + 8], [11, 0], [13, fl[1] - 8], [hr + 4, fl[1] - 2], [hr + 4, fl[1] + 2], [10, fl[1] + 5], [9, fr ? 50 : 62], [0, fr ? 50 : 62]], 40), HB, X);
  const radial = hoop === 'spin' && fr, NS = tuff ? 0 : deep ? 24 : ail ? 28 : alt ? alt.n : 32, ft = hoop === 'spin' ? 1.55 : 1.05; for (let i = 0; i < NS; i++) { // three-cross lacing
    const side = i % 2, lead = (i >> 1) % 2 ? 1 : -1, ra = i / NS * 6.2832, ha = ra + (radial ? 0 : lead * rad(hoop === 'spin' ? 42 : 64)), zf = fl[side] + (lead > 0 ? 2.5 : -2.5);
    P.put(rod(V(Math.cos(ha) * hr, Math.sin(ha) * hr, zf), V(Math.cos(ra) * ri, Math.sin(ra) * ri, side ? 3 : -3), ft, ft, 6), SP, X);
    P.put(rod(V(Math.cos(ra) * (ri - 12), Math.sin(ra) * (ri - 12), side ? 3.3 : -3.3), V(Math.cos(ra) * ri, Math.sin(ra) * ri, side ? 3 : -3), 2, 2, 6), NP, X);
  }
  P.put(rod(V(ri, 0, 0), V(ri - 30, 0, 0), 3, 2.4, 10), NP, at(c, rotZ(1.47))); // valve
  if (!L.F.rim) { // no rotors on a rim brake bike
  const R = fr ? 90 : 80, circ = (x, y, q, n) => Array.from({ length: n }, (_, i) => new THREE.Vector2(x + Math.cos(i / n * 6.28318) * q, y + Math.sin(i / n * 6.28318) * q)), ring = new THREE.Shape(circ(0, 0, R, 90)); ring.holes.push(new THREE.Path(circ(0, 0, R - 15, 72)));
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832, rr = R - 7.5 + (i % 3 - 1) * 3.4; ring.holes.push(new THREE.Path(circ(Math.cos(a) * rr, Math.sin(a) * rr, 2.5, 10))); }
  const rz = -42; P.put(plate(ring, 1.8, rz, 0), M.steel, X);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; P.put(rod(V(Math.cos(a) * 20, Math.sin(a) * 20, rz), V(Math.cos(a + .45) * (R - 12), Math.sin(a + .45) * (R - 12), rz), 3.6, 2.6, 8), M.steel, X); }
  P.put(zrod(0, 0, rz - 3, rz + 3, 23), M.dark, X); }
  P.done();
  for (const s of [1, -1]) { const e = (q, k = 1) => [r0 + Math.cos(q) * (h + .4) * k, Math.sin(q) * (h + .4) * s];
    if (T.label) for (const a of [2, 5.14]) P.add(ringLabel(c, e(1.72), e(1.38), a, T.label === 'gk' ? .62 : .98, s < 0, T.label === 'gk' ? gkl() : gone()));
    if (alt) { const a0 = alt.w / 2, hh = alt.h, lt = !['silver', 'gold', 'white'].includes(rim); for (const a of [.8, 3.94]) P.add(ringLabel(c, alt.vee ? [ri + hh * .28, (a0 * .66 + .7) * s] : [ri + 6.5, (a0 * .96 + .5) * s], [L.R - 4, (a0 + .5) * s], a, hoop === 'cliff' ? .62 : .44, s < 0, rimInk(alt.name, lt))); }
    if (ail) for (const a of [.4, 2.5, 4.6]) P.add(ringLabel(c, [ri + 5.5, 9.6 * s], [L.R - 4, 14 * s], a, .82, s < 0, ailm(rim !== 'silver' && rim !== 'white')));
    if (deep) for (const a of [.95, 4.1]) P.add(ringLabel(c, [ri + 9, 11.6 * s], [ri + deep - 11, 16 * s], a, .095, s < 0, resv())); }
  return P;
}
export function cockpit(L, key, shifter = 'pod', full = true) {
  const P = new Part(), B = BARS[key], o = L.bar, H = L.hd;
  const top = L.htTop;
  P.put(rod(top.clone().addScaledVector(L.hd, 2), top.clone().addScaledVector(L.hd, -11), 20, 17.5, 32), M.kit);
  P.put(rod(top.clone().addScaledVector(L.hd, -11), top.clone().addScaledVector(L.hd, 18 - L.up), L.key === 'appa' ? 11.2 : 17, L.key === 'appa' ? 11.2 : 17, 32), L.key === 'lynskey' || L.key === 'appa' ? M.kit : M.black); // a tall quill on the Rivendell
  P.put(rod(L.stem.clone().addScaledVector(H, 19), L.stem.clone().addScaledVector(H, -19), 18.5, 18.5, 28), M.kit).put(rod(L.stem.clone().addScaledVector(H, -19), L.stem.clone().addScaledVector(H, -23), 16.5, 14, 28), M.dark);
  P.put(sweep([L.stem, o], t => lerp(15, 13.5, t), 10), M.kit).put(zrod(o.x, o.y, -21, 21, 21), M.kit);
  for (const y of [-11, 11]) for (const z of [-12, 12]) P.put(rod(V(o.x + 17, o.y + y, z), V(o.x + 23, o.y + y, z), 3), M.dark);
  for (const s of [-1, 1]) {
    const pts = B.pts.map(p => V(o.x + p[0], o.y + p[1], p[2] * s)), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    P.put(sweep(curve, t => t < .07 ? 15.5 : lerp(15.5, 11.9, Math.min(1, (t - .07) * 14)), 110, 18), B.black ? M.olive : M.kit);
    const e = curve.getPointAt(1), e0 = curve.getPointAt(.985).sub(e).normalize();
    if (B.drop) {
      const till = z => { let t = 0; while (t < .6 && Math.abs(curve.getPointAt(t).z) < z) t += .004; return t; }, a = full ? Math.min(B.tape, till(64)) : Math.max(B.tape, till(B.pts[4][2] * .9)), tp = Array.from({ length: 50 }, (_, i) => curve.getPointAt(lerp(a, .985, i / 49)));
      P.put(sweep(tp, 15.8, 110, 18, 17), M.tape); P.put(rod(e.clone().addScaledVector(e0, 4), e.clone().addScaledVector(e0, -7), 13, 16), L.key === 'bombora' ? M.copper : M.black);
      // brake hood and lever
      const hp = V(o.x + B.pts[5][0], o.y + B.pts[5][1], B.pts[5][2] * s), out = s * 9;
      P.put(sweep([hp.clone().add(V(-6, 4, 0)), hp.clone().add(V(22, 14, out * .3)), hp.clone().add(V(50, 22, out * .5)), hp.clone().add(V(72, 44, out * .6)), hp.clone().add(V(76, 58, out * .6))], t => t > .93 ? 11 : 16.5 - Math.sin(t * 3.14) * 2, 40, 18), M.hood);
      P.put(new THREE.SphereGeometry(11.4, 18, 12), M.hood, at(hp.clone().add(V(76, 58, out * .6))));
      P.put(sweep([hp.clone().add(V(66, 26, out * .6)), hp.clone().add(V(84, 0, out)), hp.clone().add(V(80, -42, out * 1.7)), hp.clone().add(V(62, -88, out * 2.6))], t => lerp(7, 4.4, t), 40, 12), M.kit);
      for (let i = 0; i < 7; i++) { const k = i / 6; P.put(new THREE.SphereGeometry(2.3 - k * .5, 8, 6), M.dark, at(hp.clone().add(V(lerp(88.5, 71, k ** 1.7), lerp(-12, -78, k), out * lerp(1.2, 2.45, k))))); } // drilled
      const ex = curve.getPointAt(a + .012); // everything leaves from under the tape, next to the stem
      runCables(P, L, s, ex.clone().add(V(0, -7)), shifter !== 'none');
    } else {
      const g = Array.from({ length: 40 }, (_, i) => curve.getPointAt(lerp(B.grip, .995, i / 39)));
      P.put(B.wrap ? sweep(g, 15.8, 110, 18, 17) : sweep(g, t => 15.6 + (Math.sin(t * 160) > .2 ? .9 : 0), 160, 18, 17), M.tape); P.put(rod(e.clone().addScaledVector(e0, 3), e.clone().addScaledVector(e0, -5), 13, 15.5), B.wrap ? M.copper : M.black);
      // brake lever follows whichever way the bar is pointing
      const lt = B.grip - .07, l = curve.getPointAt(lt), T = curve.getPointAt(lt + .16).sub(l).normalize(), Fw = V(Math.abs(T.z), 0, T.x * s * Math.sign(T.z * s || 1)), lv = (a, b, c) => l.clone().addScaledVector(Fw, a).add(V(0, b, 0)).addScaledVector(T, c);
      P.put(softBox(24, 24, 30, 8, 0), M.dark, at(lv(4, -4, 0))).put(sweep([lv(14, -6, 0), lv(44, -22, 14), lv(46, -31, 60), lv(33, -34, 112)], t => lerp(6.5, 5, t), 40, 12), M.kit);
      if (s > 0 && shifter !== 'none') P.put(rod(lv(0, 6, -30), lv(0, 19, -30), 13), M.kit).put(rod(lv(-2, 15, -28), lv(-32, 27, -18), 4, 6), M.kit);
      runCables(P, L, s, lv(14, -6, -4), shifter !== 'none');
      for (const m of B.more || []) { const q = m.map(p => V(o.x + p[0], o.y + p[1], p[2] * s)); P.put(sweep(q, 11.2, 50, 18), M.kit); if (m[0][2]) { const z = q.at(-1), d = z.clone().sub(q.at(-2)).normalize(); P.put(rod(z.clone().addScaledVector(d, -3), z.clone().addScaledVector(d, 3), 12.4, 11.4), M.black); } } // loops and horns
      if (B.cross && s > 0) P.put(rod(V(o.x - 9, o.y + B.cross[0], -B.cross[1]), V(o.x - 9, o.y + B.cross[0], B.cross[1]), 9), M.kit);
    }
    if (B.drop && shifter === 'end' && s > 0) P.put(rod(e.clone().addScaledVector(e0, 2), e.clone().addScaledVector(e0, -20), 13, 11), M.black).put(softBox(30, 17, 24, 6, 0), M.dark, at(e.clone().addScaledVector(e0, -26).add(V(0, -4, 6)))).put(sweep([e.clone().addScaledVector(e0, -24), e.clone().addScaledVector(e0, -30).add(V(2, -20, 8)), e.clone().addScaledVector(e0, -22).add(V(2, -38, 10))], t => lerp(4, 7, t), 20, 12), M.black);
    if (B.drop && shifter === 'friction' && s > 0) P.put(rod(e.clone(), e.clone().addScaledVector(e0, -18), 12, 9), M.kit).put(sweep([e.clone().addScaledVector(e0, -14), e.clone().add(V(-34, -14, 4)), e.clone().add(V(-58, -34, 6))], t => lerp(5, 7, t), 20, 12), M.kit);
  }
  return P.done();
}
// nose and tail are half widths; skirt is how far the sides hang
export const SADDLES = {
  short: { len: 256, nose: 24, waist: 33, tail: 73, skirt: 15, shell: true, slim: true, cut: [.16, .8, 12.5, 15] }, // Novus Boost Gravel
  selle: { len: 248, nose: 20, waist: 29, tail: 72.5, skirt: 8, shell: true, slim: true, cut: [.2, .76, 11.5, 14] }, // SLR Boost Gravel, 145 wide
  argo: { len: 270, nose: 23, waist: 35, tail: 75, skirt: 9, wing: 21, shell: true, slim: true, cut: [.16, .86, 12, 13], kick: 9, rail: 'dark' }, // Terra Argo: short nose, deep wings, tail turned up
  volt: { len: 265, nose: 19, waist: 29, tail: 71, skirt: 20, shell: true, cut: [.3, .82, 10, 4.5], kick: 10 },
  silv: { len: 265, nose: 17, waist: 26, tail: 71, skirt: 9, shell: true, slim: true, cut: [.3, .8, 8, 3.5] },
  b17: { len: 275, nose: 19, waist: 30, tail: 84, skirt: 42, rivets: true },
  b67: { len: 260, nose: 20, waist: 34, tail: 101, skirt: 44, rivets: true, springs: true },
  slim: { len: 272, nose: 21, waist: 27, tail: 70, skirt: 20, shell: true },
  plush: { len: 262, nose: 27, waist: 42, tail: 98, skirt: 40, shell: true, puff: 9 },
};
export function perch(L, key = 'b17') { // seatpost + saddle
  const P = new Part(), D = SADDLES[key], S = L.sad, top = S.clone().add(V(-8, -64));
  P.put(rod(L.stTop.clone().addScaledVector(L.st, -30), L.st.clone().multiplyScalar(L.sadH - 66), 13.6, 13.6, 28), M.kit);
  { const pe = L.st.clone().multiplyScalar(L.sadH - 66); P.put(new THREE.SphereGeometry(13.6, 20, 14), M.kit, at(pe)).put(rod(pe, V(top.x, top.y + 4), 13.6, 12), M.kit); } // setback head
  P.put(zrod(top.x, top.y + 4, -25, 25, 13), M.kit).put(zrod(top.x, top.y + 14, -27, 27, 8), M.dark);
  const cut = D.cut, nu = cut ? 150 : 80, nv = cut ? 110 : 44, ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const skin = (grow, drop, skK) => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) {
      const t = i / nu, x = S.x + 165 + grow - t * (D.len + grow * 2), nose = Math.sqrt(1 - (1 - Math.min(1, t / .09)) ** 2), tail = Math.sqrt(1 - Math.max(0, (t - .86) / .14) ** 2 * .72);
      const w = grow + (D.nose + (D.waist - D.nose) * ss(.1, .5, t) + (D.tail - D.waist) * ss(.42, .92, t)) * (.12 + .88 * nose) * tail, ty = S.y + 12 * ss(.55, 1, t) + 5 * ss(.35, 0, t) - 4 - drop + (D.puff || 0) * ss(.3, .8, t) + (D.kick || 0) * ss(.72, 1, t) - (D.kick || 0) * .4 * ss(.2, .5, t) * (1 - ss(.5, .8, t)), cw = cut && !drop && t > cut[0] && t < cut[1] ? cut[2] * Math.sin((t - cut[0]) / (cut[1] - cut[0]) * Math.PI) ** .42 : 0, sk = skK * (D.skirt * .52 + D.skirt * .48 * ss(0, .3, t) - D.skirt * .28 * ss(.55, 1, t)) * (.35 + .65 * nose) + (D.wing || 0) * ss(.22, .6, t) * (1 - ss(.66, .97, t));
      for (let j = 0; j <= nv; j++) { // flat across the top, rolls over the edge, then hangs
        const a = lerp(-1, 1, j / nv), m = Math.abs(a), sg = Math.sign(a), R = Math.min(D.shell ? 17 : 13, w * .6); let z, y;
        if (m < .5) { z = (w - R) * m / .5; y = -2.5 * (m / .5) ** 2; } else if (m < .74) { const q = (m - .5) / .24 * 1.45; z = w - R + Math.sin(q) * R; y = -2.5 - (1 - Math.cos(q)) * R; } else { const q = (m - .74) / .26; z = w - q * q * lerp(-3, 9, ss(.5, .9, t)); y = -2.5 - R * .88 - q * Math.max(2, sk - R); }
        if (cw && Math.abs(z) < cw) y -= cut[3] * Math.min(1, (1 - Math.abs(z) / cw) * 5); pos.push(x + (t > .86 ? m * m * 14 * ss(.86, 1, t) : 0), ty + y, sg * z); uv.push(t, j / nv);
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  P.put(skin(0, 0, 1), M.leather); if (D.shell) P.put(D.slim ? skin(-1.5, 7, D.wing ? 1 : 1.5) : skin(1.2, 13, 1.25), M.foam);
  const back = S.x + 165 - D.len, k = D.tail / 84;
  if (D.rivets) {
    for (const z of [-46, -24, 0, 24, 46]) P.put(new THREE.SphereGeometry(5.5, 14, 8), M.copper, at(V(back + 9 + Math.abs(z) * .09, S.y + 6 - Math.abs(z) * .035, z * k), undefined, V(1, .45, 1)));
    for (const z of [-7, 7]) P.put(new THREE.SphereGeometry(4.5, 14, 8), M.copper, at(V(S.x + 150, S.y - 1.5, z), undefined, V(1, .5, 1)));
  }
  for (const s of [-1, 1]) {
    P.put(sweep([V(S.x + 140, S.y - 20, s * 6), V(S.x + 90, S.y - 44, s * 20), V(S.x + 30, S.y - 50, s * 22), V(S.x - 50, S.y - 50, s * 22), ...(D.springs ? [V(back + 34, S.y - 56, s * 30), V(back + 24, S.y - 60, s * 58)] : D.wing ? [V(back + 66, S.y - 40, s * 25), V(back + 44, S.y - 14, s * 29)] : [V(back + 18, S.y - 30, s * 44), V(back + 6, S.y - 6, s * 58)])], 3.6, 50, 10), D.rail ? M.sat : M.steel);
    if (D.springs) { const n = 90, c = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832 * 4.5; return V(back + 24 + Math.cos(a) * 14, S.y - 60 + i / n * 50, s * 58 + Math.sin(a) * 14); }); P.put(sweep(c, 3.4, 260, 10), M.steel); }
    if (D.rivets) P.put(new THREE.TorusGeometry(9, 2.2, 8, 20), M.steel, at(V(back - 2, S.y - 20, s * 42), new THREE.Quaternion().setFromAxisAngle(V(0, 1), 1.57)));
  }
  return P.done();
}
function chainPath(cs) { // belt round circles [x, y, r, dir]
  const T = cs.map((a, i) => { const b = cs[(i + 1) % cs.length], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy), f = Math.atan2(dy, dx) - Math.asin((b[3] * b[2] - a[3] * a[2]) / D), n = [-Math.sin(f), Math.cos(f)]; return { p: [a[0] - a[3] * a[2] * n[0], a[1] - a[3] * a[2] * n[1]], q: [b[0] - b[3] * b[2] * n[0], b[1] - b[3] * b[2] * n[1]] }; });
  const pts = []; cs.forEach((c, i) => { const inn = T[(i + cs.length - 1) % cs.length].q, out = T[i].p; let a = Math.atan2(inn[1] - c[1], inn[0] - c[0]), b = Math.atan2(out[1] - c[1], out[0] - c[0]); if (c[3] > 0) while (b < a) b += 6.2832; else while (b > a) b -= 6.2832; const n = Math.max(3, Math.ceil(Math.abs(b - a) * c[2] / 4)); for (let k = 0; k <= n; k++) { const q = lerp(a, b, k / n); pts.push([c[0] + Math.cos(q) * c[2], c[1] + Math.sin(q) * c[2]]); } });
  pts.push(pts[0]); return pts;
}
const PEDALS = {
  touring(P, e, s, pz) { for (const x of [-30, 30]) { P.put(new THREE.BoxGeometry(3, 17, 90), M.kit, at(V(e.x + x, e.y, pz))); for (let k = -5; k <= 5; k++) P.put(new THREE.ConeGeometry(3.4, 7, 6), M.kit, at(V(e.x + x, e.y + 11, pz + k * 8))); } for (const zz of [-41, 41]) P.put(new THREE.BoxGeometry(60, 14, 4), M.kit, at(V(e.x, e.y, pz + zz))); P.put(zrod(e.x, e.y, pz - 34, pz + 34, 11), M.kit); },
  clips(P, e, s, pz) { PEDALS.touring(P, e, s, pz); for (const z of [-14, 14]) P.put(sweep([V(e.x + 30, e.y - 4, pz + z), V(e.x + 92, e.y + 4, pz + z * .9), V(e.x + 112, e.y + 34, pz + z * .7), V(e.x + 84, e.y + 66, pz + z * .4), V(e.x + 34, e.y + 74, pz)], 2.4, 50, 8), M.steel); const r = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.2832; return V(e.x + 8 + Math.sin(a) * 14, e.y + 32 + Math.sin(a) * 40, pz + Math.cos(a) * 52); }); P.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r, true), 70, 4, 6, true).toNonIndexed(), M.leather); },
  flat(P, e, s, pz) { const sh = new THREE.Shape(), w = 58, h = 40; sh.moveTo(-w + 14, -h); sh.lineTo(w - 14, -h); sh.quadraticCurveTo(w, -h, w, -h + 14); sh.lineTo(w, h - 14); sh.quadraticCurveTo(w, h, w - 14, h); sh.lineTo(-w + 14, h); sh.quadraticCurveTo(-w, h, -w, h - 14); sh.lineTo(-w, -h + 14); sh.quadraticCurveTo(-w, -h, -w + 14, -h); for (const x of [-38, -14, 14, 38]) { const q = new THREE.Path(); q.moveTo(x - 9, -30); q.lineTo(x - 9, -10); q.lineTo(x + 9, -10); q.lineTo(x + 9, -30); sh.holes.push(q); const u = new THREE.Path(); u.moveTo(x - 9, 10); u.lineTo(x - 9, 30); u.lineTo(x + 9, 30); u.lineTo(x + 9, 10); sh.holes.push(u); }
    P.put(plate(sh, 14, 0, 1.4).rotateX(Math.PI / 2), M.kit, at(V(e.x, e.y, pz))); for (const x of [-52, -26, 0, 26, 52]) for (const z of [-35, 35]) for (const y of [-1, 1]) P.put(rod(V(e.x + x, e.y + y * 7, pz + z), V(e.x + x, e.y + y * 13, pz + z), 2, 1.6, 8), M.steel); P.put(zrod(e.x, e.y, pz - 38, pz + 38, 9), M.kit); },
  eh(P, e, s, pz) { // Shimano EH500: pins on one face, an SPD binding on the other
    const G = M.gun, sh = new THREE.Shape(), w = 47, h = 39; [[-w + 9, -h], [w - 9, -h], [w, -h + 13], [w, h - 13], [w - 9, h], [-w + 9, h], [-w, h - 13], [-w, -h + 13]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p)); sh.closePath();
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const q = new THREE.Path(); [[14, 6], [37, 6], [37, 21], [30, 30], [14, 30]].forEach((p, i) => i ? q.lineTo(p[0] * x, p[1] * z) : q.moveTo(p[0] * x, p[1] * z)); q.closePath(); sh.holes.push(q); }
    P.put(plate(sh, 11, 0, 1.6).rotateX(Math.PI / 2), G, at(V(e.x, e.y, pz))).put(softBox(25, 17, 76, 7, 0), G, at(V(e.x, e.y, pz))).put(zrod(e.x, e.y, pz - s * 50, pz + s * 36, 9), G); const up = s; // flat side up on the right, binding up on the left
    for (const [x, z] of [[-41, -24], [-41, 24], [41, -24], [41, 24], [-31, -35], [31, -35], [-31, 35], [31, 35]]) P.put(rod(V(e.x + x, e.y + up * 6, pz + z), V(e.x + x, e.y + up * 11.5, pz + z), 2.1, 1.7, 10), M.steel);
    const y = e.y - up * 9; P.put(softBox(20, 9, 36, 6, 0), M.dark, at(V(e.x + 20, y, pz))).put(softBox(17, 11, 40, 6, 0), M.silver, at(V(e.x - 22, y, pz))).put(softBox(9, 5, 30, 6, 0), M.silver, at(V(e.x + 27, y - up * 4, pz))).put(softBox(26, 4, 32, 8, 0), M.steel, at(V(e.x, y + up * 1, pz))); for (const z of [-11, 11]) P.put(rod(V(e.x - 36, y + up * 2, pz + z), V(e.x - 22, y + up * 2, pz + z), 5), M.steel); },
  taco(P, e, s, pz) { const S = M.silver; for (const x of [-46, 46]) P.put(softBox(9, 15, 84, 8, 0), S, at(V(e.x + x, e.y, pz))); for (const z of [-40, 40]) P.put(softBox(98, 13, 9, 8, 0), S, at(V(e.x, e.y, pz + z))); for (const x of [-20, 20]) P.put(softBox(7, 12, 76, 8, 0), S, at(V(e.x + x, e.y, pz))); P.put(zrod(e.x, e.y, pz - 42, pz + 42, 9), S); for (const x of [-46, -16, 16, 46]) for (const z of [-40, 40]) for (const y of [-1, 1]) P.put(rod(V(e.x + x, e.y + y * 6, pz + z), V(e.x + x, e.y + y * 12, pz + z), 1.9, 1.5, 8), M.steel); },
  clipless(P, e, s, pz) { const z = pz - s * 14; P.put(softBox(64, 17, 34, 6, 0), M.dark, at(V(e.x, e.y, z))).put(zrod(e.x, e.y, z - 24, z + 24, 9), M.kit); for (const x of [-26, 26]) P.put(softBox(16, 24, 40, 6, 0), M.kit, at(V(e.x + x, e.y, z))); },
};
export function pedals(L, key, sides = [1, -1]) { const P = new Part(); for (const s of sides) { const e = V(s * L.crank, -s * 28), pz = s * 136; P.put(zrod(e.x, e.y, s * 80, s * (key === 'clipless' ? 140 : 180), 7.5), M.kit); PEDALS[key](P, e, s, pz); } return P.done(); }
export const OWN = { apex: 42, axs: 40, eagle: 46, grx: 40, cues: 40 }; // cranks that come with their own ring; the rest are five-bolt, 110 mm
export const teethOf = (kind, ring) => OWN[kind] || (ring === 'holes' ? 48 : 40);
export function chainring(P, key, z, teeth = 40) { // 40 teeth, four ways to fill the middle
  const s = toothed(teeth), arms = () => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + .3; P.put(sweep([V(Math.cos(a) * 14, Math.sin(a) * 14, z + 7), V(Math.cos(a) * 62, Math.sin(a) * 62, z + 4)], t => lerp(10, 6, t), 10, 12), M.kit).put(zrod(Math.cos(a) * 62, Math.sin(a) * 62, z - 3, z + 8, 6), M.kit); } };
  if (key === 'classic') { hole(s, 0, 0, 57); arms(); }
  if (key === 'spider') { hole(s, 0, 0, teeth * 1.52); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + .94, R = teeth * 1.5, sh = new THREE.Shape(), q = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; sh.moveTo(...q(15, -.6)); sh.quadraticCurveTo(...q(34, -.16), ...q(R + 3, -.3)); sh.lineTo(...q(R + 3, .3)); sh.quadraticCurveTo(...q(34, .16), ...q(15, .6)); sh.closePath(); P.put(plate(sh, 5, z + 2.5, .8), M.ring).put(zrod(...q(R - 4, 0), z - 2, z + 7, 5), M.dark); } }
  if (key === 'white') { hole(s, 0, 0, teeth * 1.66); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + .314, R = teeth * 1.66 + 2, sh = new THREE.Shape(), q = (r, d) => [Math.cos(a + d / r) * r, Math.sin(a + d / r) * r]; sh.moveTo(...q(16, -9)); sh.lineTo(...q(R, -15)); sh.lineTo(...q(R, 15)); sh.lineTo(...q(16, 9)); sh.closePath(); for (const [k, h] of [[.46, 4.6], [.66, 6], [.87, 7.4]]) { const c = q(R * k, 0); hole(sh, ...c, h); } P.put(plate(sh, 3, z, .3), M.ring); } P.put(zrod(0, 0, z - 4, z + 6, 21), M.silver); }
  const inner = f => { const q = new THREE.Path(), n = 200; for (let i = 0; i <= n; i++) { const a = -i / n * 6.2832, R = f(a), x = Math.cos(a) * R, y = Math.sin(a) * R; i ? q.lineTo(x, y) : q.moveTo(x, y); } s.holes.push(q); }, lobe = (a, w) => { const d = ((a - .3) / 1.25664 % 1 + 1.5) % 1 - .5; return Math.exp(-((d * 1.25664 / w) ** 2)); };
  if (key === 'holes') { const e = teeth * 2.02; inner(a => 66 - 13 * lobe(a, .17)); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832 + .05; hole(s, Math.cos(a) * (e - 19), Math.sin(a) * (e - 19), 4.4); } arms(); } // Drillium: a band of little holes
  if (key === 'wolf') { inner(a => 69 - 16 * lobe(a, .14)); arms(); }
  if (key === 'strids') { inner(a => 64 - 11 * lobe(a, .3)); arms(); for (let i = 0; i < 5; i++) for (const d of [-.1, .1]) { const a = (i + .5) / 5 * 6.2832 + .3 + d; hole(s, Math.cos(a) * 69, Math.sin(a) * 69, 2.6); } }
  if (key === 'four') { hole(s, 0, 0, teeth * 1.56); for (const a of [.62, 2.52, 3.76, 5.66]) { const R = teeth * 1.54, sh = new THREE.Shape(), q = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; sh.moveTo(...q(18, -.9)); sh.quadraticCurveTo(...q(38, -.3), ...q(R + 4, -.26)); sh.lineTo(...q(R + 4, .26)); sh.quadraticCurveTo(...q(38, .3), ...q(18, .9)); sh.closePath(); P.put(plate(sh, 7, z + 2, 1.4), M.sat).put(zrod(...q(R - 5, 0), z - 2, z + 10, 5.5), M.dark); } P.put(zrod(0, 0, z - 3, z + 11, 24), M.sat); }
  P.put(plate(s, 3, z, .3), M.ring);
}
export function drive(L, kind = 'modern', ring = 'classic') {
  const P = new Part(), r = L.rear, z = 45, rx = r.x, ry = r.y, pr = 11 * 12.7 / 6.2832, axs = kind === 'axs', apex = kind === 'apex' || axs, eg = kind === 'eagle', sh = kind === 'grx' || kind === 'cues', TT = teethOf(kind, ring), AL = L.crank, arm = eg ? M.silver : OWN[kind] ? null : M.kit, body = eg || sh ? M.sat : apex ? M.olive : kind === 'modern' ? M.sat : M.silver, cr = t => t * 12.7 / 6.2832;
  chainring(P, ring, z, TT); P.put(zrod(0, 0, -46, 60, 12), M.dark);
  for (const s of [1, -1]) { const e = V(s * AL, -s * 28, s * 76), o = V(0, 0, s * 58); P.put(sweep([o, V(e.x * .5, e.y * .5, s * 67), e], t => lerp(15, 10.5, Math.min(1, t * 1.2)), 30, 18), arm || body).put(zrod(0, 0, s * 44, s * 72, 17), arm || body).put(zrod(0, 0, s * 71, s * 74, 10), M.dark).put(zrod(e.x, e.y, s * 64, s * 86, 13), arm || body); }
  let path;
  if (kind === 'single') { // one cog and a sprung chain tensioner
    P.put(cog(18, z, 3, .5), M.silver, at(V(rx, ry))).put(zrod(rx, ry, 22, 42, 19), M.dark).put(zrod(rx, ry, 47, 63, 17), M.dark);
    const t = [rx + 52, ry - 62]; P.put(cog(11, z, 2.6, .3), M.black, at(V(t[0], t[1]))).put(zrod(t[0], t[1], z - 6, z + 14, 7), M.silver).put(sweep([V(rx + 4, ry - 6, 66), V(t[0], t[1], 60)], t => lerp(11, 8, t), 10, 14), M.silver);
    path = [[0, 0, cr(TT), -1], [t[0], t[1], pr, 1], [rx, ry, cr(18), -1]];
  } else {
    const fr = kind === 'friction', cs = { modern: [48, 42, 36, 30, 26, 21, 18, 15, 13, 11], friction: [34, 28, 23, 20, 17, 15, 13, 11], axs: [44, 38, 32, 28, 24, 21, 19, 17, 15, 13, 11, 10], grx: [51, 45, 39, 33, 28, 24, 21, 18, 16, 14, 12, 10], cues: [50, 43, 36, 30, 26, 23, 20, 17, 15, 13, 11] }[kind] || (eg ? [52, 42, 36, 32, 28, 24, 21, 18, 16, 14, 12, 10] : apex ? [42, 36, 32, 28, 24, 21, 19, 17, 15, 13, 11] : []), st = fr ? 4.8 : cs.length > 11 ? 3.5 : 3.8, on = fr ? 3 : 5, zc = i => z + (i - on) * st;
    cs.forEach((t, i) => P.put(cog(t, zc(i), 1.7, t > 30 ? .72 : .5), eg ? M.sat : i % 2 ? M.steel : M.silver, at(V(rx, ry)))); P.put(zrod(rx, ry, 22, 63, 17), M.dark);
    const big = eg || sh, dn = fr ? .9 : big ? 1.28 : kind === 'modern' ? 1.2 : axs ? 1.1 : 1, up = [rx + (big ? 20 : 14), ry - 80 * dn], lo = [rx + (fr ? 30 : big ? 26 : 44), ry - (fr ? 130 : big ? 188 : kind === 'modern' ? 166 : axs ? 156 : 146)];
    for (const p of [up, lo]) P.put(cog(11, z, 2.6, .3), M.black, at(V(p[0], p[1]))).put(zrod(p[0], p[1], z - 7, z + 7, 7), body);
    for (const zz of [z - 7, z + 7]) P.put(rod(V(up[0], up[1], zz), V(lo[0], lo[1], zz), 9, 9, 12), body, new THREE.Matrix4().makeTranslation(0, 0, zz * .75).multiply(new THREE.Matrix4().makeScale(1, 1, .25)));
    if (fr) P.put(sweep([V(rx + 2, ry - 12, 70), V(rx + 22, ry - 34, 80), V(rx + 14, ry - 66, 70)], t => 9 - Math.sin(t * 3.14) * 2, 24, 14), body).put(zrod(rx + 2, ry - 12, 62, 82, 11), body).put(sweep([V(rx + 22, ry - 34, 88), V(rx + 8, ry - 50, 86)], 5, 8, 10), M.dark);
    else P.put(softBox(34, 40, 28, 5, 0), body, at(V(rx + 6, ry - 34, 74), rotZ(.4))).put(softBox(32, 58, 22, 5, 0), body, at(V(rx + 10, ry - 62, 68), rotZ(.35)));
    if (axs) P.put(softBox(20, 30, 20, 4, 0), M.dark, at(V(rx - 14, ry - 22, 78), rotZ(.4))).put(softBox(13, 5, 12, 2, 0), M.silver, at(V(rx - 8, ry - 5, 78), rotZ(.4))); // the battery, and no cable
    else { if (L.key === 'bombora') { const dt = L.dtF.clone().normalize(), dn = V(-dt.y, dt.x), n = L.dtF.length(), u = f => dt.clone().multiplyScalar(f).addScaledVector(dn, -8.5).add(V(0, 0, -16.5)); // under the bottom bracket, then along the chainstay
      P.put(sweep([u(n - 104), u(n * .5), u(110), V(14, -24, -13), V(-26, -20, 12), V(-95, 1, 40), V(-190, 15, 48), V(rx + 120, ry - 14, 62)], 2.4, 90, 8), M.hose); }
    P.put(sweep([V(rx + 2, ry - 40, 78), V(rx - 32, ry - 30, 82), V(rx - 24, ry + 18, 80), V(rx + 50, ry + 6, 66), V(rx + 120, ry - 14, 62)], 2.4, 50, 8), M.hose); }
    path = [[0, 0, cr(TT), -1], [lo[0], lo[1], pr, -1], [up[0], up[1], pr, 1], [rx, ry, cr(cs[on]), -1]];
  }
  const pts = chainPath(path).map(p => V(p[0], p[1], z)), cv = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > .01) cv.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  const n = Math.round(cv.getLength() / 12.7), all = cv.getSpacedPoints(n), link = new THREE.BoxGeometry(14.5, 7.4, 1.2), roll = new THREE.CylinderGeometry(3.9, 3.9, 6.4, 10).rotateX(1.5708);
  for (let i = 0; i < n; i++) { const a = all[i], b = all[i + 1], q = rotZ(Math.atan2(b.y - a.y, b.x - a.x)), m = a.clone().lerp(b, .5), o = i % 2 ? 3.4 : 2.1; for (const s of [-1, 1]) P.put(link, M.steel, at(m.clone().add(V(0, 0, s * o)), q)); P.put(roll, M.dark, at(a)); }
  P.done(); if (apex) { const t = inkMat('apex', 420, 70, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 50px "Familjen Grotesk",sans-serif'; g.fillText('SRAM   APEX', w / 2, h / 2); }); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(78, 13), t), q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), s > 0 ? Math.atan2(-28, AL) : Math.atan2(-28, AL)); m.applyMatrix4(at(V(s * AL * .5, -s * 14, s * 80.5), q)); if (s < 0) m.rotateY(Math.PI); m.renderOrder = 2; P.add(m); } }
  return P;
}
const strap = (P, pts, w = 11) => { const c = new THREE.CatmullRomCurve3(pts, true, 'centripetal'), n = 90, g = new THREE.BoxGeometry(1, 2.4, w), q = c.getSpacedPoints(n); for (let i = 0; i < n; i++) { const a = q[i], b = q[i + 1]; P.put(g, M.web, at(a.clone().lerp(b, .5), rotZ(Math.atan2(b.y - a.y, b.x - a.x)), V(a.distanceTo(b) + 1, 1, 1))); } };
export function frameBag(L, key, color) { // half-height bag, or a wedge tucked into the seat tube corner
  const P = new Part(), u = L.ttF.clone().sub(L.ttR).normalize(), n = V(u.y, -u.x), A = L.ttR.clone().addScaledVector(n, 16), B = L.ttF.clone().addScaledVector(n, 16);
  const dt = L.dtF.clone().normalize(), dn = V(-dt.y, dt.x), wedge = key === 'wedge', tf = /^tf/.test(key), tang = key === 'tangle', tfw = key === 'tfwedge', h = wedge ? Math.min(203, L.s.st * .37) : tang ? 112 : tfw ? 150 : tf ? 130 : 122, TG = tagFor(key), m = bagMat(color), sh = new THREE.Shape();
  const fwd = q => { let k = 0; while (k < 900 && A.clone().addScaledVector(u, k + 1).addScaledVector(n, q).dot(dn) > 21) k++; return k; }; // stop at the down tube
  const back = q => { let k = 0; const sn = V(L.st.y, -L.st.x); while (A.clone().addScaledVector(u, k).addScaledVector(n, q).dot(sn) < 21) k++; return k; };
  const len = u.dot(B.clone().sub(A)), p = (k, q) => A.clone().addScaledVector(u, k).addScaledVector(n, q);
  const r0 = tfw ? Math.max(back(70) + 4, len * .12) : back(84) + 4, lo = tfw ? 78 : 84; // where a Tailfin bag starts, and how deep its back edge is
  const c = wedge ? [p(back(4) + 4, 4), p(300, 4), p(304, 42), p(back(h) + 78, h), p(back(h) + 4, h)] : tf ? (() => { const f = fwd(h) - 8; return [p(tfw ? r0 : back(4) + 4, 4), p(Math.min(len - 30, fwd(4) - 4), 4), p(Math.min(len - 24, fwd(28) - 6), 28), p(f, h), p(f - 78, h), p(r0 + 2, lo)]; })() : [p(back(4) + 4, 4), p(Math.min(len - 30, fwd(4) - 4), 4), p(Math.min(len - 24, fwd(28) - 6), 28), p(fwd(h) - 8, h), p(back(h) + 4, h)];
  // how far the bag really reaches, front to back, at depth q: zippers, seams and straps all stay inside this
  const span = q => { const ks = []; c.forEach((a, i) => { const b = c[(i + 1) % c.length], qa = a.clone().sub(A).dot(n), qb = b.clone().sub(A).dot(n); if ((qa - q) * (qb - q) < 0) ks.push(lerp(a.clone().sub(A).dot(u), b.clone().sub(A).dot(u), (q - qa) / (qb - qa))); }); return [Math.min(...ks), Math.max(...ks)]; };
  P.fit = { span, h, litres: Math.abs(c.reduce((t, a, i) => { const b = c[(i + 1) % c.length]; return t + a.x * b.y - b.x * a.y; }, 0)) / 2 * 54 / 1e6 };
  const rr = tang ? 34 : 14; c.forEach((v, i) => { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length], k = Math.min(rr, v.distanceTo(a) / 2.2, v.distanceTo(b) / 2.2), s = v.clone().add(a.clone().sub(v).setLength(k)), e = v.clone().add(b.clone().sub(v).setLength(k)); i ? sh.lineTo(s.x, s.y) : sh.moveTo(s.x, s.y); sh.quadraticCurveTo(v.x, v.y, e.x, e.y); }); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 26, bevelEnabled: true, bevelSize: 0, bevelOffset: -0, bevelThickness: 14, bevelSegments: 6, curveSegments: 10 });
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 26, uv.getY(i) / 26);
  P.put(g, m, at(V(0, 0, -13)));
  const Z = span(32), zi = [p(Z[0] + 20, 32), p(Z[1] - 24, 32)]; for (const s of [-1, 1]) { P.put(rod(zi[0].clone().add(V(0, 0, s * 27.5)), zi[1].clone().add(V(0, 0, s * 27.5)), 2.6, 2.6, 8), M.black); P.put(rod(zi[1].clone().add(V(0, 0, s * 29)), zi[1].clone().add(V(-6, -26, s * 30)), 2.4), tang || tf ? M.black : M.copper);
    if (tang) for (const k of [-7, 7]) P.put(rod(zi[0].clone().addScaledVector(n, k).add(V(0, 0, s * 27.6)), zi[1].clone().addScaledVector(n, k).add(V(0, 0, s * 27.6)), .9, .9, 6), M.cordred);
    if (tf) { const a = p(r0 + 30, lo - 14), b = p(fwd(h) - 84, h - 14); P.put(rod(a.add(V(0, 0, s * 27.4)), b.add(V(0, 0, s * 27.4)), 1.6, 1.6, 6), panel(color)); } }
  { const l = p(wedge ? 150 : tang ? back(h) + 60 : tf ? fwd(h) - 74 : Math.min(len * .74, fwd(h) - 70), wedge ? 74 : tf ? 104 : 78); for (const s of [-1, 1]) P.put(new THREE.BoxGeometry(44, 29, 2), TG, at(l.clone().add(V(0, 0, s * 27.6)), rotZ(Math.atan2(u.y, u.x)))); }
  if (tang) { const band = (o, d, w, R) => P.put(rod(o.clone().addScaledVector(d, -w / 2), o.clone().addScaledVector(d, w / 2), R, R, 32), M.web); // wide velcro
    for (const [f, w] of [[.07, 24], [.47, 92], [.84, 28]]) { const o = L.ttR.clone().addScaledVector(u, len * f + 14); band(o, u, w, L.F.tt + 8.4); P.put(new THREE.BoxGeometry(w, 16, 44), M.web, at(o.clone().addScaledVector(n, 16), rotZ(Math.atan2(u.y, u.x)))); }
    band(L.st.clone().multiplyScalar(A.clone().addScaledVector(n, h * .55).dot(L.st)), L.st, 40, L.F.stR + 3); return P.done(); }
  for (const f of wedge ? [.1, .42] : tfw ? [.2, .84] : [.14, .5, .84]) { const T = span(8), o = p(Math.max(T[0] + 24, Math.min(T[1] - 24, len * f)), -16); const ring = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832; return o.clone().addScaledVector(n, Math.cos(a) * 17.5 * (Math.cos(a) > 0 ? 1.5 : 1)).add(V(0, 0, Math.sin(a) * 18)); }); P.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 50, 2, 6, true), M.web, new THREE.Matrix4()); }
  return P.done();
}
export function basket(L, tireKey, stuff = true) { // 15 x 10 x 4.75 in wire basket on a small front rack
  const P = new Part(), F = L.front, y = F.y + L.R + TIRES[tireKey].w + 24, cx = F.x - 4, w = 381, d = 254, h = 121;
  const R = (a, b, r = 2.4, m = M.wire) => P.put(rod(a, b, r, r, 8), m), loop = (k, yy, r) => { const x = d / 2 * k, z = w / 2 * k; const c = [V(cx - x, yy, -z), V(cx + x, yy, -z), V(cx + x, yy, z), V(cx - x, yy, z)]; c.forEach((p, i) => { R(p, c[(i + 1) % 4], r); P.put(new THREE.SphereGeometry(r, 8, 6), M.wire, at(p)); }); };
  loop(1, y + h, 4); loop(.96, y + h * .66, 2.4); loop(.92, y + h * .33, 2.4); loop(.88, y, 3.2);
  for (let i = 0; i <= 10; i++) { const f = i / 5 - 1; for (const s of [-1, 1]) R(V(cx + s * d / 2 * .88, y, f * w / 2 * .88), V(cx + s * d / 2, y + h, f * w / 2)); R(V(cx - d / 2 * .88, y, f * w / 2 * .88), V(cx + d / 2 * .88, y, f * w / 2 * .88)); }
  for (let i = 0; i <= 7; i++) { const f = i / 3.5 - 1; for (const s of [-1, 1]) R(V(cx + f * d / 2 * .88, y, s * w / 2 * .88), V(cx + f * d / 2, y + h, s * w / 2)); if (i % 2) R(V(cx + f * d / 2 * .88, y, -w / 2 * .88), V(cx + f * d / 2 * .88, y, w / 2 * .88)); }
  for (const s of [-1, 1]) { P.put(sweep([V(cx - 100, y - 6, s * 48), V(cx + 100, y - 6, s * 48)], 5, 6, 12), M.silver); P.put(sweep([V(cx + 20, y - 6, s * 48), V(cx + 14, y - 40, s * 66), V(F.x - 16, F.y + 40, s * 68), V(F.x - 9, F.y + 10, s * 62)], 4.6, 40, 12), M.silver); }
  for (const x of [-100, -34, 34, 100]) P.put(zrod(cx + x, y - 6, -48, 48, 4.6), M.silver); P.put(rod(V(cx - 100, y - 6, 0), L.crown.clone().add(V(22, -4, 0)), 4.6), M.silver);
  if (!stuff) return P.done();
  // a tote and a rolled blanket, because it's never empty
  P.put(softBox(150, 132, 190, 4, 6, 4), M.tote, at(V(cx + 28, y + 76, -66))); const roll = std(0xd8442f, .95); M.roll ||= roll;
  P.put(new THREE.CapsuleGeometry(46, 150, 8, 26).rotateX(1.5708), M.roll, at(V(cx - 56, y + 58, 40))); P.put(new THREE.CylinderGeometry(27, 27, 158, 26), M.dark, at(V(cx + 66, y + 82, 96))); P.put(new THREE.CylinderGeometry(21, 24, 26, 26), M.silver, at(V(cx + 66, y + 172, 96)));
  return P.done();
}
export { decal, decalMat, inkMat, lathe, Part, V, rad, lerp, at, rotZ, sweep, rod, zrod, plate, softBox, strap, bagMat, tag, canvasTex, std, cog };
