// mount.js — Har HaBayit shell: terrain, 500x500 esplanade, Herodian temenos
// walls with 5 gates, double porticoes (E/N/W), the Royal Stoa (S), the soreg.
// Units: amah. X+ east, Z+ south, Y up. Esplanade floor = LV.HAR = 0.
import * as THREE from 'three';
import { LV, CO } from './core.js';

export default async function build(ctx) {
  const { M, H } = ctx;
  const g = new THREE.Group();
  g.name = 'har-habayit';
  ctx.root.add(g);

  const CX = (CO.harW + CO.harE) / 2;   // 103  — mount center x
  const CZ = (CO.harN + CO.harS) / 2;   // 82.5 — mount center z
  const T = 5;                          // temenos wall thickness
  const WH = 27;                        // wall height above esplanade
  const GROUND_Y = -28;                 // terrain level outside the walls
  const M4 = new THREE.Matrix4();

  /* ================= 1. TERRAIN (retained mount rises out of it) ========= */
  const earth = H.box(g, 2600, 5, 2600, M.ground, CX, GROUND_Y - 5, CZ);
  earth.castShadow = false;
  // gentle surrounding hills (Mount of Olives E, Bezetha N, Upper City SW...)
  for (const h of [
    { x: 830, z: 40, rt: 170, rb: 440, hh: 58 },
    { x: 60, z: -650, rt: 140, rb: 370, hh: 38 },
    { x: -600, z: 470, rt: 190, rb: 430, hh: 46 },
    { x: 340, z: 740, rt: 90, rb: 250, hh: 22 },
  ]) {
    const hill = H.cyl(g, h.rt, h.rb, h.hh, M.ground, h.x, GROUND_Y, h.z, 28);
    hill.castShadow = false;
  }

  /* ================= 2. ESPLANADE PAVING ================================= */
  H.box(g, CO.HAR, 1.5, CO.HAR, M.pave, CX, -1.5, CZ); // top exactly at y=0

  /* ================= 3. OUTER TEMENOS WALLS ============================== */
  // retaining bases: from bedrock (-30) to esplanade (0)
  H.box(g, 505, 30, T, M.stone, CX, -30, CO.harN);
  H.box(g, 505, 30, T, M.stone, CX, -30, CO.harS);
  H.box(g, T, 30, 495, M.stone, CO.harE, -30, CZ);
  H.box(g, T, 30, 495, M.stone, CO.harW, -30, CZ);
  // upper walls with real gate openings
  // N wall — Tadi gate (rectangular; leaning-stone pediment added below)
  H.wall(g, {
    axis: 'x', length: 505, height: WH, thickness: T, mat: M.stone,
    cx: CX, cz: CO.harN, y: 0,
    openings: [{ center: 55 - CX, width: 10, height: 17 }],
  });
  // S wall — two Huldah gates
  H.wall(g, {
    axis: 'x', length: 505, height: WH, thickness: T, mat: M.stone,
    cx: CX, cz: CO.harS, y: 0,
    openings: [
      { center: 0 - CX, width: 10, height: 20, arched: true },
      { center: 110 - CX, width: 10, height: 20, arched: true },
    ],
  });
  // E wall — Shushan gate on the axis z=0 (world z = cz - center)
  H.wall(g, {
    axis: 'z', length: 495, height: WH, thickness: T, mat: M.stone,
    cx: CO.harE, cz: CZ, y: 0,
    openings: [{ center: CZ, width: 10, height: 20, arched: true }],
  });
  // W wall — Kiponus gate, facing the rear of the Heichal (z=0)
  H.wall(g, {
    axis: 'z', length: 495, height: WH, thickness: T, mat: M.stone,
    cx: CO.harW, cz: CZ, y: 0,
    openings: [{ center: CZ, width: 10, height: 20, arched: true }],
  });
  // cornice ledges near the top (N/S nudged 0.06 up to avoid coplanar corners)
  H.box(g, 506, 1.3, 6.6, M.stoneLight, CX, 25.36, CO.harN);
  H.box(g, 506, 1.3, 6.6, M.stoneLight, CX, 25.36, CO.harS);
  H.box(g, 6.6, 1.3, 496, M.stoneLight, CO.harE, 25.3, CZ);
  H.box(g, 6.6, 1.3, 496, M.stoneLight, CO.harW, 25.3, CZ);
  // battlements along the outer top edges
  H.crenellate(g, { x1: -149.5, z1: -169.5, x2: 355.5, z2: -169.5, y: WH, mat: M.stoneLight });
  H.crenellate(g, { x1: -149.5, z1: 334.5, x2: 355.5, z2: 334.5, y: WH, mat: M.stoneLight });
  H.crenellate(g, { x1: 355.1, z1: -165, x2: 355.1, z2: 330, y: WH, mat: M.stoneLight });
  H.crenellate(g, { x1: -149.1, z1: -165, x2: -149.1, z2: 330, y: WH, mat: M.stoneLight });
  // engaged pilasters on the OUTER faces, every ~25 amot (Josephus)
  const pil = [];
  for (let x = -135; x <= 340.1; x += 25) {
    if (Math.abs(x - 55) > 10) pil.push({ x, z: CO.harN - T / 2 - 0.35, r: 0 });
    if (Math.abs(x) > 10 && Math.abs(x - 110) > 10) pil.push({ x, z: CO.harS + T / 2 + 0.35, r: 0 });
  }
  for (let z = -150; z <= 325.1; z += 25) {
    if (Math.abs(z) > 10) {
      pil.push({ x: CO.harE + T / 2 + 0.35, z, r: Math.PI / 2 });
      pil.push({ x: CO.harW - T / 2 - 0.35, z, r: Math.PI / 2 });
    }
  }
  const pilGeo = H.uvWorldBox(new THREE.BoxGeometry(2.6, 17.4, 1.1), 2.6, 17.4, 1.1);
  const pilInst = new THREE.InstancedMesh(pilGeo, M.stoneLight, pil.length);
  pil.forEach((p, i) => {
    M4.makeRotationY(p.r);
    M4.setPosition(p.x, 16.7, p.z);
    pilInst.setMatrixAt(i, M4);
  });
  pilInst.castShadow = pilInst.receiveShadow = true;
  g.add(pilInst);

  /* ================= 4. GATES ============================================ */
  // jambs + lintel band + threshold + double doors slightly ajar
  function gateTrim({ axis, gx, gz, arched = true, doorH = 15, doorMat = M.cedar, inward = 1 }) {
    const jw = 1.8, jh = 21.5, jd = T + 1.6;
    if (axis === 'x') {
      for (const s of [-1, 1]) H.box(g, jw, jh, jd, M.stoneLight, gx + s * 5.9, 0, gz);
      if (arched) H.box(g, 13.6, 1.6, T + 1.2, M.stoneLight, gx, 20.3, gz);
      H.box(g, 11.8, 0.18, T + 1.4, M.stoneSmooth, gx, 0, gz);
    } else {
      for (const s of [-1, 1]) H.box(g, jd, jh, jw, M.stoneLight, gx, 0, gz + s * 5.9);
      if (arched) H.box(g, T + 1.2, 1.6, 13.6, M.stoneLight, gx, 20.3, gz);
      H.box(g, T + 1.4, 0.18, 11.8, M.stoneSmooth, gx, 0, gz);
    }
    const pw = 4.8; // door leaf width
    for (const s of [-1, 1]) {
      const leaf = new THREE.Group();
      const ajar = s === 1 ? 0.38 : 0.2; // asymmetric, slightly ajar
      if (axis === 'x') {
        leaf.position.set(gx + s * 5, 0, gz);
        H.box(leaf, pw, doorH, 0.4, doorMat, -s * (pw / 2 + 0.05), 0, 0);
      } else {
        leaf.position.set(gx, 0, gz + s * 5);
        H.box(leaf, 0.4, doorH, pw, doorMat, 0, 0, -s * (pw / 2 + 0.05));
      }
      leaf.rotation.y = s * ajar * inward;
      g.add(leaf);
    }
  }

  // --- Shushan gate (EAST, on the axis) — bronze doors + Shushan relief ---
  gateTrim({ axis: 'z', gx: CO.harE, gz: 0, doorMat: M.bronze, inward: 1 });
  H.box(g, 0.6, 5.5, 10, M.stoneLight, CO.harE + 2.6, 21, 0);   // relief panel
  H.box(g, 0.5, 4.2, 8.4, M.stoneSmooth, CO.harE + 2.9, 21.6, 0); // inset frame
  H.box(g, 0.45, 2.4, 5, M.marble, CO.harE + 3.1, 22.4, 0);     // palace motif

  // --- Tadi gate (NORTH, x=55) — two leaning stones instead of an arch ---
  gateTrim({ axis: 'x', gx: 55, gz: CO.harN, arched: false, doorH: 14, inward: 1 });
  for (const s of [-1, 1]) {
    const stone = H.box(g, 7.6, 1.4, T + 1.2, M.stoneLight, 0, 0, 0);
    stone.position.set(55 + s * 2.6, 19.5, CO.harN);
    stone.rotation.z = -s * Math.PI / 4; // pediment: stones leaning together
  }

  // --- two Huldah gates (SOUTH, x=0 and x=110) ---
  gateTrim({ axis: 'x', gx: 0, gz: CO.harS, inward: -1 });
  gateTrim({ axis: 'x', gx: 110, gz: CO.harS, inward: -1 });

  // --- Kiponus gate (WEST, z=0) ---
  gateTrim({ axis: 'z', gx: CO.harW, gz: 0, inward: -1 });

  // monumental approach stairs from the outside terrain up to each gate
  const RUN = 36 * 0.8; // 36 steps x 0.8 tread, rise 28
  H.stairs(g, { width: 16, totalRise: 28, steps: 36, dir: 'N', x: 0, y: GROUND_Y, z: CO.harS + T / 2 + RUN, tread: 0.8 });
  H.stairs(g, { width: 16, totalRise: 28, steps: 36, dir: 'N', x: 110, y: GROUND_Y, z: CO.harS + T / 2 + RUN, tread: 0.8 });
  H.stairs(g, { width: 14, totalRise: 28, steps: 36, dir: 'W', x: CO.harE + T / 2 + RUN, y: GROUND_Y, z: 0, tread: 0.8 });
  H.stairs(g, { width: 12, totalRise: 28, steps: 36, dir: 'S', x: 55, y: GROUND_Y, z: CO.harN - T / 2 - RUN, tread: 0.8 });
  H.stairs(g, { width: 12, totalRise: 28, steps: 36, dir: 'E', x: CO.harW - T / 2 - RUN, y: GROUND_Y, z: 0, tread: 0.8 });

  /* ================= 5. DOUBLE PORTICOES (E / N / W walls) =============== */
  const colPos = [];
  const addRun = (axis, fixed, from, to, step, gaps) => {
    for (let v = from; v <= to + 0.01; v += step) {
      if (gaps.some(c => Math.abs(v - c) < 9)) continue; // leave gaps at gates
      colPos.push(axis === 'x' ? { x: v, z: fixed } : { x: fixed, z: v });
    }
  };
  addRun('z', 346, -142, 277, 13, [0]);       // east portico, wall row
  addRun('z', 336, -142, 277, 13, [0]);       // east portico, inner row
  addRun('z', -140.5, -142, 277, 13, [0]);    // west portico
  addRun('z', -130.5, -142, 277, 13, [0]);
  addRun('x', -160.5, -136, 326, 13.2, [55]); // north portico
  addRun('x', -150.5, -136, 326, 13.2, [55]);
  H.colonnade(g, colPos, { height: 22, rShaft: 1.1, mat: M.marble, style: 'corinthian' });
  // architrave beams over each row + flat cedar roof from wall to inner row
  H.box(g, 2.4, 1.6, 431, M.stoneLight, 346, 22, 67.5);
  H.box(g, 2.4, 1.6, 431, M.stoneLight, 336, 22, 67.5);
  const roofE = H.box(g, 17, 0.9, 431, M.cedar, 342, 23.6, 67.5);
  H.box(g, 2.4, 1.6, 431, M.stoneLight, -140.5, 22, 67.5);
  H.box(g, 2.4, 1.6, 431, M.stoneLight, -130.5, 22, 67.5);
  const roofW = H.box(g, 17, 0.9, 431, M.cedar, -136, 23.6, 67.5);
  H.box(g, 478, 1.6, 2.4, M.stoneLight, 94.5, 22, -160.5);
  H.box(g, 478, 1.6, 2.4, M.stoneLight, 94.5, 22, -150.5);
  const roofN = H.box(g, 478, 0.9, 17, M.cedar, 94.5, 23.6, -156.5);

  /* ================= 6. ROYAL STOA (basilica, south side) ================ */
  const stoaRows = [288, 301, 314, 327]; // 4 rows E-W inside the south wall
  const stoaPos = [];
  for (const z of stoaRows)
    for (let x = -133; x <= 339; x += 12.3) stoaPos.push({ x, z }); // 39x4=156 cols
  H.colonnade(g, stoaPos, { height: 25, rShaft: 1.35, mat: M.marble, style: 'corinthian' });
  for (const z of stoaRows) H.box(g, 486, 1.8, 2.8, M.stoneLight, CX, 25, z); // architraves
  const aisleN = H.box(g, 486, 1.0, 16, M.cedar, CX, 26.8, 294.5); // aisle roofs
  const aisleS = H.box(g, 486, 1.0, 16, M.cedar, CX, 26.8, 320.5);
  H.box(g, 486, 9.5, 1.4, M.plaster, CX, 26.8, 301);  // clerestory strips
  H.box(g, 486, 9.5, 1.4, M.plaster, CX, 26.8, 314);
  const naveRoof = H.box(g, 490, 1.2, 16.5, M.cedar, CX, 36.3, 307.5); // raised nave
  for (const ex of [-140, 346]) { // basilica end walls with arched openings
    H.wall(g, {
      axis: 'z', length: 45, height: 26.8, thickness: 2.5, mat: M.stoneLight,
      cx: ex, cz: 307.5, y: 0,
      openings: [
        { center: 0, width: 9, height: 16, arched: true },
        { center: 13, width: 7, height: 12, arched: true },
        { center: -13, width: 7, height: 12, arched: true },
      ],
    });
    H.box(g, 2.5, 9.5, 15.5, M.stoneLight, ex, 26.8, 307.5); // nave-end gable
  }
  ctx.cutaway.push(naveRoof, aisleN, aisleS, roofE, roofW, roofN);

  /* ================= 7. SOREG (lattice fence + warning stelae) =========== */
  const sx1 = CO.azW - 12, sx2 = CO.eznE + 12;  // -105.5 .. 240.5
  const sz1 = CO.azN - 12, sz2 = CO.azS + 12;   // -79.5 .. 79.5
  const posts = [], postKeys = new Set();
  const addPost = (x, z) => {
    const k = x.toFixed(1) + '|' + z.toFixed(1);
    if (!postKeys.has(k)) { postKeys.add(k); posts.push({ x, z }); }
  };
  const soregSide = (axis, fixed, from, to, gaps) => {
    const runs = [];
    let a = from;
    for (const c of gaps.slice().sort((p, q) => p - q)) { runs.push([a, c - 2]); a = c + 2; }
    runs.push([a, to]);
    for (const [r0, r1] of runs) {
      const len = r1 - r0;
      if (len < 0.6) continue;
      const mid = (r0 + r1) / 2;
      if (axis === 'x') H.box(g, len, 1.7, 0.25, M.lattice, mid, 0, fixed);
      else H.box(g, 0.25, 1.7, len, M.lattice, fixed, 0, mid);
      const n = Math.max(1, Math.round(len / 12)); // stone posts every ~12
      for (let i = 0; i <= n; i++) {
        const t = r0 + len * i / n;
        if (axis === 'x') addPost(t, fixed); else addPost(fixed, t);
      }
    }
  };
  soregSide('x', sz1, sx1, sx2, [-40, 0, 40, 161]); // north, gaps at court gates
  soregSide('x', sz2, sx1, sx2, [-40, 0, 40, 161]); // south
  soregSide('z', sx2, sz1, sz2, [0]);               // east, gap on the axis
  soregSide('z', sx1, sz1, sz2, [0]);               // west
  const postGeo = H.uvWorldBox(new THREE.BoxGeometry(0.55, 2.05, 0.55), 0.55, 2.05, 0.55);
  const postInst = new THREE.InstancedMesh(postGeo, M.stoneSmooth, posts.length);
  posts.forEach((p, i) => {
    M4.makeTranslation(p.x, 1.025, p.z);
    postInst.setMatrixAt(i, M4);
  });
  postInst.castShadow = postInst.receiveShadow = true;
  g.add(postInst);
  // Greek warning inscriptions on stelae just outside the soreg, east side
  for (const z of [-26, 8, 34]) H.box(g, 0.5, 2.2, 1.1, M.marble, 243.1, 0, z);

  /* ================= 8. LABELS =========================================== */
  ctx.labels.push(
    { text: 'הר הבית', x: CX, y: 55, z: 210, size: 8 },
    { text: 'שער שושן', x: 362, y: 30, z: 0, size: 5 },
    { text: 'שער טדי', x: 55, y: 30, z: -176, size: 5 },
    { text: 'שערי חולדה', x: 55, y: 30, z: 341, size: 5 },
    { text: 'שער קיפונוס', x: -156, y: 30, z: 0, size: 5 },
    { text: 'הסטיו המלכותי', x: CX, y: 46, z: 307, size: 6 },
    { text: 'הסורג', x: 246, y: 6, z: 14, size: 4 },
  );

  /* ================= 9. FLY POINTS ======================================= */
  ctx.shared.flyPoints = ctx.shared.flyPoints || {};
  Object.assign(ctx.shared.flyPoints, {
    harHabayit: { pos: [720, 320, 520], target: [100, 10, 80] },
    shushanGate: { pos: [500, 35, 0], target: [353, 15, 0] },
    royalStoa: { pos: [100, 60, 480], target: [100, 20, 310] },
  });
}
