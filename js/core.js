// core.js — shared constants, procedural textures, materials, geometry helpers
// Units: 1 = amah. X+ east, Z+ south, Y up. Origin = Azarah center.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ============================== constants ============================== */
export const LV = { HAR: 0, EZN: 6, AZ: 13.5, KOH: 16, HEI: 22 };
export const CO = {
  azE: 93.5, azW: -93.5, azN: -67.5, azS: 67.5, AZ_L: 187, AZ_W: 135,
  eznW: 93.5, eznE: 228.5, EZN: 135,
  harW: -147, harE: 353, harN: -167.5, harS: 332.5, HAR: 500,
  xIsraelW: 82.5, xKohanimW: 71.5,
  xAltarE: 71.5, xAltarW: 39.5,
  xUlamE: 17.5, xHeiW: -82.5,
};

/* ============================== texture lab ============================== */
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(c1, c2, t) { return c1.map((v, i) => v + (c2[i] - v) * t); }
function css(c) { return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; }

function makeTex(size, draw, { bump = null } = {}) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  draw(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  let b = null;
  if (bump) {
    const bc = document.createElement('canvas'); bc.width = bc.height = size;
    bump(bc.getContext('2d'), size);
    b = new THREE.CanvasTexture(bc);
    b.wrapS = b.wrapT = THREE.RepeatWrapping;
    b.anisotropy = 4;
  }
  return { map: t, bumpMap: b };
}

/* Herodian drafted-margin ashlar: each block has a recessed border ("margin")
   and a raised flat boss. Rows of large blocks with fine joints.  */
function ashlarDraw(base, joint, rows, drafted) {
  const cb = hex2rgb(base), cj = hex2rgb(joint);
  return (ctx, s) => {
    ctx.fillStyle = css(cj); ctx.fillRect(0, 0, s, s);
    const rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 2 + (r % 2);
      const cw = s / cols, off = (r % 2) ? cw / 2 : 0;
      for (let i = -1; i <= cols; i++) {
        const x = i * cw + off, y = r * rh;
        const tone = (hash(r * 37.7 + i * 11.3) - 0.5) * 0.18;
        const blockC = mix(cb, [255, 250, 235], tone > 0 ? tone : 0);
        const blockD = mix(cb, [60, 48, 30], tone < 0 ? -tone : 0);
        const c = tone > 0 ? blockC : blockD;
        const j = 2; // joint
        // margin (slightly darker, recessed)
        ctx.fillStyle = css(mix(c, [70, 58, 40], 0.28));
        ctx.fillRect(x + j, y + j, cw - 2 * j, rh - 2 * j);
        // boss (raised center)
        const m = drafted ? Math.max(3, s / 110) : j + 1;
        const g = ctx.createLinearGradient(x, y + m, x, y + rh - m);
        g.addColorStop(0, css(mix(c, [255, 252, 240], 0.13)));
        g.addColorStop(1, css(mix(c, [90, 75, 50], 0.13)));
        ctx.fillStyle = g;
        ctx.fillRect(x + m, y + m, cw - 2 * m, rh - 2 * m);
        // weathering speckle
        for (let k = 0; k < 26; k++) {
          const px = x + m + hash(r * 51 + i * 13 + k) * (cw - 2 * m);
          const py = y + m + hash(r * 29 + i * 7 + k * 3) * (rh - 2 * m);
          const a = 0.04 + hash(k * 3.3 + i + r) * 0.09;
          ctx.fillStyle = hash(k + r * i) > 0.5 ? `rgba(110,92,60,${a})` : `rgba(250,246,230,${a})`;
          ctx.beginPath(); ctx.arc(px, py, 0.6 + hash(k * 7 + r) * 2.2, 0, 7); ctx.fill();
        }
      }
    }
  };
}
function ashlarBump(rows, drafted) {
  return (ctx, s) => {
    ctx.fillStyle = '#404040'; ctx.fillRect(0, 0, s, s); // joints low
    const rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 2 + (r % 2);
      const cw = s / cols, off = (r % 2) ? cw / 2 : 0;
      for (let i = -1; i <= cols; i++) {
        const x = i * cw + off, y = r * rh;
        const j = 2;
        ctx.fillStyle = '#888888'; // margin mid
        ctx.fillRect(x + j, y + j, cw - 2 * j, rh - 2 * j);
        const m = drafted ? Math.max(3, s / 110) : j + 1;
        ctx.fillStyle = '#e8e8e8'; // boss high
        ctx.fillRect(x + m, y + m, cw - 2 * m, rh - 2 * m);
        for (let k = 0; k < 20; k++) {
          const px = x + m + hash(r * 5 + i * 3 + k) * (cw - 2 * m);
          const py = y + m + hash(r * 9 + i * 5 + k) * (rh - 2 * m);
          ctx.fillStyle = `rgba(60,60,60,${0.10 + hash(k) * 0.15})`;
          ctx.beginPath(); ctx.arc(px, py, 0.6 + hash(k * 3) * 2, 0, 7); ctx.fill();
        }
      }
    }
  };
}

function marbleDraw(ctx, s) {
  ctx.fillStyle = '#efece2'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 70; i++) {
    const grey = 150 + hash(i) * 60;
    ctx.strokeStyle = `rgba(${grey | 0},${grey - 8 | 0},${grey - 18 | 0},${0.07 + hash(i * 5) * 0.13})`;
    ctx.lineWidth = 0.5 + hash(i * 11) * 2.2;
    ctx.beginPath();
    let x = hash(i * 13) * s, y = -10;
    ctx.moveTo(x, y);
    while (y < s + 10) { y += 5 + hash(i + y) * 15; x += (hash(i * 3.1 + y) - 0.5) * 34; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = `rgba(200,196,184,${hash(i * 7) * 0.1})`;
    ctx.fillRect(hash(i * 3) * s, hash(i * 5) * s, 1 + hash(i) * 2, 1 + hash(i * 2) * 2);
  }
}
function goldDraw(ctx, s) {
  const g = ctx.createLinearGradient(0, 0, s, s * 0.8);
  g.addColorStop(0, '#f8dd82'); g.addColorStop(0.35, '#e0b23a');
  g.addColorStop(0.6, '#f3d068'); g.addColorStop(1, '#d6a52f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  // beaten-gold plate seams
  ctx.strokeStyle = 'rgba(140,100,20,0.35)'; ctx.lineWidth = 2;
  const n = 5;
  for (let i = 1; i < n; i++) {
    ctx.beginPath(); ctx.moveTo(i * s / n, 0); ctx.lineTo(i * s / n, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * s / n); ctx.lineTo(s, i * s / n); ctx.stroke();
  }
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(255,244,190,${hash(i) * 0.18})`;
    ctx.fillRect(hash(i * 3) * s, hash(i * 7) * s, 1 + hash(i) * 2.5, 1 + hash(i * 2) * 2.5);
  }
}
function paveDraw(scale) {
  return (ctx, s) => {
    ctx.fillStyle = '#c3b493'; ctx.fillRect(0, 0, s, s);
    const n = scale, c = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const t = (hash(i * 13.1 + j * 7.7) - 0.5) * 0.16;
      const base = mix(hex2rgb('#c3b493'), t > 0 ? [255, 250, 235] : [80, 66, 44], Math.abs(t));
      const g = ctx.createLinearGradient(i * c, j * c, i * c + c, j * c + c);
      g.addColorStop(0, css(mix(base, [255, 252, 240], 0.06)));
      g.addColorStop(1, css(mix(base, [90, 75, 50], 0.08)));
      ctx.fillStyle = g;
      ctx.fillRect(i * c + 1.2, j * c + 1.2, c - 2.4, c - 2.4);
      for (let k = 0; k < 8; k++) {
        ctx.fillStyle = `rgba(105,90,60,${0.05 + hash(i + j + k) * 0.07})`;
        ctx.beginPath();
        ctx.arc(i * c + hash(i * j + k) * c, j * c + hash(i + j * k + 1) * c, 0.5 + hash(k) * 1.8, 0, 7);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(120,105,75,0.9)'; ctx.lineWidth = 1.6;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * c); ctx.lineTo(s, i * c); ctx.stroke();
    }
  };
}
function altarDraw(ctx, s) {
  ctx.fillStyle = '#9d8d6d'; ctx.fillRect(0, 0, s, s);
  const cb = hex2rgb('#9d8d6d');
  for (let i = 0; i < 320; i++) {
    const t = (hash(i * 3.7) - 0.5) * 0.34;
    ctx.fillStyle = css(mix(cb, t > 0 ? [235, 226, 200] : [58, 48, 32], Math.abs(t)));
    const x = hash(i * 13) * s, y = hash(i * 29) * s, r = 4 + hash(i) * 16;
    ctx.beginPath();
    for (let a = 0; a < 8; a++) {
      const ang = a / 8 * Math.PI * 2, rr = r * (0.55 + hash(i + a) * 0.7);
      a ? ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr)
        : ctx.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
    }
    ctx.fill();
  }
  // whitewash streaks (the altar was plastered)
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(240,235,220,${0.05 + hash(i * 9) * 0.1})`;
    ctx.fillRect(hash(i * 3) * s, hash(i * 5) * s, 3 + hash(i) * 20, 2 + hash(i * 2) * 6);
  }
}
function groundDraw(ctx, s) {
  ctx.fillStyle = '#9e8a60'; ctx.fillRect(0, 0, s, s);
  const cb = hex2rgb('#9e8a60');
  for (let i = 0; i < 900; i++) {
    const t = (hash(i * 1.7) - 0.5) * 0.3;
    ctx.fillStyle = css(mix(cb, t > 0 ? [225, 212, 180] : [70, 58, 38], Math.abs(t)));
    ctx.beginPath(); ctx.arc(hash(i * 3) * s, hash(i * 7) * s, 1 + hash(i) * 6, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 40; i++) { // scrub patches
    ctx.fillStyle = `rgba(110,115,60,${0.10 + hash(i * 13) * 0.14})`;
    ctx.beginPath(); ctx.arc(hash(i * 31) * s, hash(i * 17) * s, 4 + hash(i) * 14, 0, 7); ctx.fill();
  }
}
function cedarDraw(ctx, s) {
  ctx.fillStyle = '#7a5230'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 46; i++) {
    ctx.strokeStyle = `rgba(${50 + hash(i) * 60 | 0},${30 + hash(i * 3) * 40 | 0},${12 + hash(i * 7) * 25 | 0},${0.25 + hash(i * 5) * 0.4})`;
    ctx.lineWidth = 1 + hash(i * 11) * 3;
    ctx.beginPath();
    let y = i / 46 * s + (hash(i) - 0.5) * 8;
    ctx.moveTo(0, y);
    for (let x = 0; x <= s; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.05 + i) * 2.5);
    ctx.stroke();
  }
}
function parochetDraw(ctx, s) {
  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, '#4a1d5e'); g.addColorStop(0.5, '#5c2470'); g.addColorStop(1, '#43195a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  // weave
  for (let y = 0; y < s; y += 4) {
    ctx.fillStyle = `rgba(20,8,30,${0.12 + hash(y) * 0.08})`;
    ctx.fillRect(0, y, s, 1.4);
  }
  // scarlet + gold bands
  ctx.fillStyle = 'rgba(160,30,40,0.55)';
  ctx.fillRect(0, s * 0.12, s, s * 0.06); ctx.fillRect(0, s * 0.82, s, s * 0.06);
  ctx.fillStyle = 'rgba(212,164,40,0.7)';
  ctx.fillRect(0, s * 0.20, s, s * 0.025); ctx.fillRect(0, s * 0.78, s, s * 0.025);
  // cherub-like diamond medallions
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const cx = (i + 0.5) * s / 4, cy = s * 0.32 + j * s * 0.16;
    ctx.strokeStyle = 'rgba(220,175,60,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14); ctx.lineTo(cx + 11, cy); ctx.lineTo(cx, cy + 14); ctx.lineTo(cx - 11, cy);
    ctx.closePath(); ctx.stroke();
  }
}
function latticeDraw(ctx, s) {
  ctx.fillStyle = 'rgba(122,102,66,1)'; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = '#584828'; ctx.lineWidth = 7;
  for (let i = -s; i < s * 2; i += 26) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + s, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + s, 0); ctx.lineTo(i, s); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(200,180,130,0.25)'; ctx.lineWidth = 2;
  for (let i = -s; i < s * 2; i += 26) {
    ctx.beginPath(); ctx.moveTo(i + 2, 0); ctx.lineTo(i + s + 2, s); ctx.stroke();
  }
}
function plasterDraw(ctx, s) {
  ctx.fillStyle = '#e9e2d0'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(${170 + hash(i) * 60 | 0},${160 + hash(i * 2) * 55 | 0},${135 + hash(i * 3) * 50 | 0},${0.06 + hash(i * 5) * 0.09})`;
    ctx.beginPath(); ctx.arc(hash(i * 3) * s, hash(i * 7) * s, 1 + hash(i) * 5, 0, 7); ctx.fill();
  }
}

/* World-scale texturing: geometry UVs are in AMOT; texture.repeat shrinks tiles
   so one texture tile covers TILE amot. */
function worldTex(texObj, tileAmot) {
  const r = 1 / tileAmot;
  texObj.map.repeat.set(r, r);
  if (texObj.bumpMap) texObj.bumpMap.repeat.set(r, r);
  return texObj;
}

export const TEX = {
  stone: worldTex(makeTex(1024, ashlarDraw('#d9c9a4', '#8f7d58', 5, true), { bump: ashlarBump(5, true) }), 15),
  stoneLight: worldTex(makeTex(1024, ashlarDraw('#e7dcbd', '#a89870', 6, false), { bump: ashlarBump(6, false) }), 12),
  stoneSmooth: worldTex(makeTex(512, ashlarDraw('#ddd2b2', '#a09070', 8, false), { bump: ashlarBump(8, false) }), 6),
  marble: worldTex(makeTex(1024, marbleDraw), 20),
  gold: worldTex(makeTex(512, goldDraw), 8),
  pave: worldTex(makeTex(1024, paveDraw(10)), 30),
  paveFine: worldTex(makeTex(1024, paveDraw(14)), 20),
  altar: worldTex(makeTex(1024, altarDraw), 12),
  ground: worldTex(makeTex(1024, groundDraw), 60),
  cedar: worldTex(makeTex(512, cedarDraw), 8),
  parochet: worldTex(makeTex(1024, parochetDraw), 40),
  lattice: worldTex(makeTex(256, latticeDraw), 3),
  plaster: worldTex(makeTex(512, plasterDraw), 10),
};

function std(tex, opts = {}) {
  return new THREE.MeshStandardMaterial(Object.assign(
    { map: tex.map, bumpMap: tex.bumpMap || null, bumpScale: tex.bumpMap ? 1.2 : 0, roughness: 0.92, metalness: 0.0 },
    opts));
}
export const M = {
  stone: std(TEX.stone),
  stoneLight: std(TEX.stoneLight),
  stoneSmooth: std(TEX.stoneSmooth, { roughness: 0.85 }),
  marble: std(TEX.marble, { roughness: 0.42, metalness: 0.04, bumpScale: 0 }),
  gold: std(TEX.gold, { roughness: 0.28, metalness: 0.72, color: 0xf0c964, envMapIntensity: 2.2 }),
  bronze: new THREE.MeshStandardMaterial({ color: 0xa2702e, roughness: 0.34, metalness: 0.95, envMapIntensity: 1.1 }),
  cedar: std(TEX.cedar, { roughness: 0.8 }),
  pave: std(TEX.pave, { roughness: 0.95 }),
  paveFine: std(TEX.paveFine, { roughness: 0.95 }),
  altarStone: std(TEX.altar, { roughness: 1 }),
  ground: std(TEX.ground, { roughness: 1 }),
  plaster: std(TEX.plaster, { roughness: 0.9 }),
  parochet: std(TEX.parochet, { roughness: 0.95, side: THREE.DoubleSide }),
  lattice: std(TEX.lattice, { roughness: 0.9 }),
};

/* ============================== geometry helpers ============================== */
/* Scale BoxGeometry UVs to world units so world-tiled textures look right. */
export function uvWorldBox(geo, w, h, d) {
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  // BoxGeometry group order: +x,-x,+y,-y,+z,-z ; 4 verts each * ... (non-indexed groups share verts via index)
  // Simpler: infer from normals.
  const nrm = geo.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)), nz = Math.abs(nrm.getZ(i));
    let su = 1, sv = 1;
    if (nx > 0.5) { su = d; sv = h; }
    else if (ny > 0.5) { su = w; sv = d; }
    else { su = w; sv = h; }
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  uv.needsUpdate = true;
  return geo;
}
export function uvWorld(geo, sx, sy) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  uv.needsUpdate = true;
  return geo;
}

export function box(parent, w, h, d, mat, x = 0, y = 0, z = 0) {
  const geo = uvWorldBox(new THREE.BoxGeometry(w, h, d), w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function cyl(parent, rT, rB, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const geo = uvWorld(new THREE.CylinderGeometry(rT, rB, h, seg), 2 * Math.PI * Math.max(rT, rB), h);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function lathe(parent, pts, mat, x = 0, y = 0, z = 0, segs = 24) {
  const v = pts.map(p => new THREE.Vector2(p[0], p[1]));
  const geo = new THREE.LatheGeometry(v, segs);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function ring(parent, r, tube, mat, x = 0, y = 0, z = 0, rotX = Math.PI / 2) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 28), mat);
  m.rotation.x = rotX;
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

/* Wall with door/window openings (optionally arched). Built from a Shape with holes,
   extruded to thickness. axis 'x': runs east-west; axis 'z': runs north-south. */
export function wall(parent, { axis = 'x', length, height, thickness = 4, mat = M.stone, cx = 0, cz = 0, y = 0, openings = [] }) {
  const shape = new THREE.Shape();
  shape.moveTo(-length / 2, 0);
  shape.lineTo(length / 2, 0);
  shape.lineTo(length / 2, height);
  shape.lineTo(-length / 2, height);
  shape.closePath();
  for (const o of openings) {
    const w2 = o.width / 2, hc = o.center || 0, hh = o.height;
    const p = new THREE.Path();
    if (o.arched) {
      const straight = Math.max(hh - w2, 0.001);
      p.moveTo(hc - w2, 0);
      p.lineTo(hc + w2, 0);
      p.lineTo(hc + w2, straight);
      p.absarc(hc, straight, w2, 0, Math.PI, false);
      p.lineTo(hc - w2, 0);
    } else {
      p.moveTo(hc - w2, 0); p.lineTo(hc + w2, 0);
      p.lineTo(hc + w2, hh); p.lineTo(hc - w2, hh);
      p.closePath();
    }
    shape.holes.push(p);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, -thickness / 2);
  const m = new THREE.Mesh(geo, mat);
  if (axis === 'z') m.rotation.y = Math.PI / 2;
  m.position.set(cx, y, cz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function stairs(parent, { width, totalRise, steps, dir = 'W', x = 0, y = 0, z = 0, mat = M.stoneSmooth, tread = 0.75 }) {
  const rise = totalRise / steps;
  const g = new THREE.Group();
  const geos = [];
  for (let i = 0; i < steps; i++) {
    const h = (i + 1) * rise;
    const bg = new THREE.BoxGeometry(tread, h, width);
    uvWorldBox(bg, tread, h, width);
    bg.translate(i * tread + tread / 2, h / 2, 0);
    geos.push(bg);
  }
  const merged = mergeGeometries(geos);
  const mesh = new THREE.Mesh(merged, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  g.add(mesh);
  const rotY = { W: Math.PI, E: 0, N: Math.PI / 2, S: -Math.PI / 2 }[dir];
  g.rotation.y = rotY;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

/* Column: base + tapered shaft + capital. Origin at bottom center. */
export function columnGeo({ height = 25, rShaft = 1, style = 'doric' } = {}) {
  const parts = [];
  const baseH = rShaft * 0.55;
  const b1 = new THREE.CylinderGeometry(rShaft * 1.45, rShaft * 1.55, baseH * 0.5, 20);
  b1.translate(0, baseH * 0.25, 0); parts.push(b1);
  const b2 = new THREE.TorusGeometry(rShaft * 1.18, rShaft * 0.22, 10, 22);
  b2.rotateX(Math.PI / 2); b2.translate(0, baseH * 0.68, 0); parts.push(b2);
  const shaftH = height - baseH - rShaft * 1.5;
  const sh = new THREE.CylinderGeometry(rShaft * 0.82, rShaft, shaftH, 20);
  sh.translate(0, baseH + shaftH / 2, 0); parts.push(sh);
  const capY = baseH + shaftH;
  if (style === 'corinthian') {
    const bell = new THREE.CylinderGeometry(rShaft * 1.25, rShaft * 0.8, rShaft * 1.1, 20);
    bell.translate(0, capY + rShaft * 0.55, 0); parts.push(bell);
    const ab = new THREE.BoxGeometry(rShaft * 2.7, rShaft * 0.4, rShaft * 2.7);
    ab.translate(0, capY + rShaft * 1.3, 0); parts.push(ab);
    // volute hints
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const v = new THREE.SphereGeometry(rShaft * 0.28, 8, 8);
      v.translate(sx * rShaft * 1.05, capY + rShaft * 1.0, sz * rShaft * 1.05);
      parts.push(v);
    }
  } else {
    const ech = new THREE.CylinderGeometry(rShaft * 1.3, rShaft * 0.85, rShaft * 0.6, 20);
    ech.translate(0, capY + rShaft * 0.3, 0); parts.push(ech);
    const ab = new THREE.BoxGeometry(rShaft * 2.5, rShaft * 0.45, rShaft * 2.5);
    ab.translate(0, capY + rShaft * 0.85, 0); parts.push(ab);
  }
  const merged = mergeGeometries(parts);
  uvWorld(merged, 1, 1);
  return merged;
}

export function colonnade(parent, positions, { height = 25, rShaft = 1, mat = null, style = 'corinthian' } = {}) {
  const geo = columnGeo({ height, rShaft, style });
  const material = mat || M.marble;
  const inst = new THREE.InstancedMesh(geo, material, positions.length);
  const m4 = new THREE.Matrix4();
  positions.forEach((p, i) => {
    m4.makeTranslation(p.x, p.y || 0, p.z);
    inst.setMatrixAt(i, m4);
  });
  inst.castShadow = inst.receiveShadow = true;
  parent.add(inst);
  return inst;
}

/* Battlements along a straight line. */
export function crenellate(parent, { x1, z1, x2, z2, y, mat = M.stoneLight, h = 1.5, w = 1.5, gap = 1.4, depth = 0.9 }) {
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.floor(len / (w + gap)));
  const geo = uvWorldBox(new THREE.BoxGeometry(w, h, depth), w, h, depth);
  const inst = new THREE.InstancedMesh(geo, mat, n);
  const m4 = new THREE.Matrix4();
  const ang = Math.atan2(dx, dz) + Math.PI / 2;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    m4.makeRotationY(ang);
    m4.setPosition(x1 + dx * t, y + h / 2, z1 + dz * t);
    inst.setMatrixAt(i, m4);
  }
  inst.castShadow = true;
  parent.add(inst);
  return inst;
}

export const H = { box, cyl, wall, stairs, columnGeo, colonnade, crenellate, ring, lathe, uvWorld, uvWorldBox };
