// heichal.js — בניין הקודש: האולם, ההיכל, קודש הקדשים, התאים, 12 המעלות, כלי הקודש
// Sources: Mishnah Middot 3:6-8, 4:1-7; Yoma 33b, 51b, 5:2; Josephus, War 5.
// Units: amah. Building floor = LV.HEI (22); surrounding Azarah floor = LV.KOH (16).
import * as THREE from 'three';
import { LV, CO } from './core.js';

/* instance matrix helper */
function m4(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Matrix4();
  m.compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz));
  return m;
}
function instMesh(parent, geo, mat, mats, shadows = true) {
  const im = new THREE.InstancedMesh(geo, mat, mats.length);
  mats.forEach((mm, i) => im.setMatrixAt(i, mm));
  im.castShadow = shadows; im.receiveShadow = shadows;
  parent.add(im);
  return im;
}
/* rows of gold spikes (kalya orev) along roof-edge segments, ~2 amot apart */
function spikeMats(segs) {
  const out = [];
  for (const s of segs) {
    const dx = s.x2 - s.x1, dz = s.z2 - s.z1;
    const n = Math.max(2, Math.floor(Math.hypot(dx, dz) / 2) + 1);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      out.push(m4(s.x1 + dx * t, s.y, s.z1 + dz * t));
    }
  }
  return out;
}

export default async function build(ctx) {
  const { H, M } = ctx;
  const g = new THREE.Group();
  g.name = 'heichal';
  ctx.root.add(g);

  const F = LV.HEI;            // 22 — building floor
  const AZ = LV.KOH;           // 16 — surrounding floor
  const E = CO.xUlamE;         // 17.5 — east face of the Ulam
  const W = CO.xHeiW;          // -82.5 — west face
  const cut = [];              // meshes pushed to ctx.cutaway at the end

  /* ============ 1. OTEM plinth + 12 MA'ALOT (Middot 3:6) ============ */
  // solid 6-amah foundation from the Azarah floor to the building floor
  H.box(g, 16.5, 6, 102, M.stoneLight, 9.25, AZ, 0);      // under the Ulam strip  x 1..17.5
  H.box(g, 84.5, 6, 72, M.stoneLight, -41.25, AZ, 0);     // under the body        x -83.5..1
  // three flights of four steps with two 3-amah landings (amah-amah-rovad)
  H.stairs(g, { width: 24, totalRise: 2, steps: 4, dir: 'W', x: 32.5, y: AZ, z: 0, mat: M.stoneSmooth, tread: 0.75 });
  H.box(g, 3, 2, 24, M.stoneSmooth, 28, AZ, 0);           // landing 1 (top y18)
  H.stairs(g, { width: 24, totalRise: 2, steps: 4, dir: 'W', x: 26.5, y: AZ + 2, z: 0, mat: M.stoneSmooth, tread: 0.75 });
  H.box(g, 3, 2, 24, M.stoneLight, 25, AZ, 0);            // fill under flight 2
  H.box(g, 3, 4, 24, M.stoneSmooth, 22, AZ, 0);           // landing 2 (top y20)
  H.stairs(g, { width: 24, totalRise: 2, steps: 4, dir: 'W', x: 20.5, y: AZ + 4, z: 0, mat: M.stoneSmooth, tread: 0.75 });
  H.box(g, 3, 4, 24, M.stoneLight, 19, AZ, 0);            // fill under flight 3

  /* ============ 2. ULAM FACADE — 100×100 white marble (Middot 4:7) ============ */
  // east wall x 12.5..17.5, doorway 20w × 40h with no doors (Middot 3:7)
  H.wall(g, {
    axis: 'z', length: 100, height: 100, thickness: 5, mat: M.marble,
    cx: 15, cz: 0, y: F,
    openings: [{ center: 0, width: 20, height: 40 }],
  });
  // base course (split around the doorway)
  H.box(g, 0.4, 2.5, 40, M.stoneSmooth, 17.5, F, -30);
  H.box(g, 0.4, 2.5, 40, M.stoneSmooth, 17.5, F, 30);
  // gold plating around the doorway (Josephus, War 5) — vertical bands + panel above
  H.box(g, 0.15, 37.5, 5, M.gold, 17.575, F + 2.5, -12.7);
  H.box(g, 0.15, 37.5, 5, M.gold, 17.575, F + 2.5, 12.7);
  H.box(g, 0.15, 3.5, 32, M.gold, 17.575, 72.5, 0);
  // wide gold cornice band across the facade at y≈100
  H.box(g, 0.18, 3, 100, M.gold, 17.59, 99, 0);
  // FIVE MILTERAOT — carved cedar beams, each 2 amot longer, a stone course between
  const beamW = [22, 24, 26, 28, 30];
  for (let i = 0; i < 5; i++) H.box(g, 0.8, 1, beamW[i], M.cedar, 17.6, 62.5 + i * 2, 0);
  // pilaster strips on the outer thirds of the facade
  const pilG = H.uvWorldBox(new THREE.BoxGeometry(0.5, 76, 1.6), 0.5, 76, 1.6);
  const pilMats = [];
  for (const zz of [34.5, 39.5, 44.5, 49]) { pilMats.push(m4(17.6, 60, zz)); pilMats.push(m4(17.6, 60, -zz)); }
  instMesh(g, pilG, M.marble, pilMats);

  /* ============ 3. ULAM strip massing (wide in front, like a lion) ============ */
  // wings of the wide facade return west to the body front at x=1.5
  const wingN = H.box(g, 11, 95, 22.5, M.stoneLight, 7, F, -38.75);   // z -50..-27.5
  const wingS = H.box(g, 11, 95, 22.5, M.stoneLight, 7, F, 38.75);    // z 27.5..50
  cut.push(wingS);
  // ulam interior ceiling (cedar) at y64 + structural fill above, up to the roofline
  const ulamCeil = H.box(g, 11, 0.4, 55, M.cedar, 7, 63.9, 0);
  const ulamFill = H.box(g, 11, 52.7, 55, M.stoneLight, 7, 64.3, 0);
  cut.push(ulamCeil, ulamFill);
  // ulam roof cornice + parapet
  H.box(g, 11.7, 1.5, 102.4, M.stoneSmooth, 6.65, 117, 0);            // x 0.8..12.5
  H.box(g, 11, 3, 0.9, M.stoneLight, 7, 118.5, -50.7);                // north parapet
  const ulamParS = H.box(g, 11, 3, 0.9, M.stoneLight, 7, 118.5, 50.7);
  H.box(g, 0.9, 3, 14.5, M.stoneLight, 1.3, 118.5, -43.6);            // wing N west edge
  const wingParS = H.box(g, 0.9, 3, 14.5, M.stoneLight, 1.3, 118.5, 43.6);
  cut.push(ulamParS, wingParS);

  /* ============ 4. BODY — 70 wide, x 1.5..-82.5 (Middot 4:7) ============ */
  const bodyN = H.box(g, 84, 85, 25, M.stoneLight, -40.5, F, -22.5);  // z -35..-10
  const bodyS = H.box(g, 84, 85, 25, M.stoneLight, -40.5, F, 22.5);   // z  10..35
  H.box(g, 17, 85, 20, M.stoneLight, -74, F, 0);                      // west mass x -82.5..-65.5
  cut.push(bodyS);
  // fill above the interior cavity (roof over the Kodesh), pushed to cutaway
  const goldCeil = H.box(g, 61, 0.4, 20, M.gold, -35, 62, 0);
  const innerFill = H.box(g, 61, 44.6, 20, M.stoneLight, -35, 62.4, 0);
  cut.push(goldCeil, innerFill);
  // aliyah band (inset), cornice, parapet — total top = 121.5, spikes reach ≈122.5
  H.box(g, 83, 10, 68, M.stoneLight, -40, 107, 0);                    // y 107..117
  H.box(g, 84.78, 1.5, 73, M.stoneSmooth, -41.61, 117, 0);            // cornice x -84..0.78
  H.box(g, 85, 3, 0.9, M.stoneLight, -41, 118.5, -35.9);              // parapet N
  H.box(g, 85, 3, 0.9, M.stoneLight, -41, 118.5, 35.9);               // parapet S
  H.box(g, 0.9, 3, 70, M.stoneLight, -83.2, 118.5, 0);                // parapet W

  // TA'IM articulation (Middot 4:3-4) — string courses at the three stories
  for (const yy of [36, 50, 64]) {
    H.box(g, 84, 0.6, 0.7, M.stoneSmooth, -40.5, yy, -35);
    cut.push(H.box(g, 84, 0.6, 0.7, M.stoneSmooth, -40.5, yy, 35));
  }
  H.box(g, 0.7, 0.6, 70, M.stoneSmooth, -82.5, 36, 0);                // west face courses
  H.box(g, 0.7, 0.6, 70, M.stoneSmooth, -82.5, 50, 0);
  // vertical strips suggesting the 38 side chambers
  const taG = H.uvWorldBox(new THREE.BoxGeometry(0.8, 42, 0.3), 0.8, 42, 0.3);
  const taN = [], taS = [];
  for (let x = -80.5; x <= -3.5 + 0.01; x += 7) { taN.push(m4(x, 43, -35.15)); taS.push(m4(x, 43, 35.15)); }
  instMesh(g, taG, M.stoneSmooth, taN);
  cut.push(instMesh(g, taG, M.stoneSmooth, taS));
  // windows — shkufim atumim: recessed dark insets, two rows high on the walls
  const winG = new THREE.BoxGeometry(1.5, 4, 0.3);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x161009, roughness: 1 });
  const winN = [], winS = [];
  for (let x = -76; x <= -6 + 0.01; x += 10) {
    for (const yy of [70, 95]) { winN.push(m4(x, yy, -35.15)); winS.push(m4(x, yy, 35.15)); }
  }
  instMesh(g, winG, winMat, winN, false);
  cut.push(instMesh(g, winG, winMat, winS, false));
  // MESIBAH hint — protruding stair-tower ridge, NE corner (Middot 4:5)
  H.box(g, 6, 85, 1.1, M.stoneLight, -2, F, -35);

  // KALYA OREV — gold spikes on every roof edge (Middot 4:6)
  const spikeG = new THREE.ConeGeometry(0.12, 1, 6);
  spikeG.translate(0, 0.5, 0);
  instMesh(g, spikeG, M.gold, spikeMats([
    { x1: 15, z1: -49, x2: 15, z2: 49, y: 122 },                      // facade top
    { x1: -83, z1: -35.9, x2: 1, z2: -35.9, y: 121.5 },               // body N
    { x1: -83, z1: 35.9, x2: 1, z2: 35.9, y: 121.5 },                 // body S
    { x1: -83.2, z1: -34, x2: -83.2, z2: 34, y: 121.5 },              // body W
    { x1: 2, z1: -50.7, x2: 12, z2: -50.7, y: 121.5 },                // ulam N
    { x1: 1.3, z1: -50, x2: 1.3, z2: -37, y: 121.5 },                 // wing N return
  ]), false);
  cut.push(instMesh(g, spikeG, M.gold, spikeMats([
    { x1: 2, z1: 50.7, x2: 12, z2: 50.7, y: 121.5 },
    { x1: 1.3, z1: 37, x2: 1.3, z2: 50, y: 121.5 },
  ]), false));

  /* ============ 5. INTERIOR — the golden room (h=40, y 22..62) ============ */
  // marble floors
  H.box(g, 60.3, 0.06, 18.6, M.marble, -34.71, F + 0.01, 0);          // Kodesh + KhK
  H.box(g, 6.24, 0.06, 10.1, M.marble, -1.42, F + 0.01, 0);           // doorway threshold
  H.box(g, 10.68, 0.06, 54.8, M.marble, 7.06, F + 0.01, 0);           // Ulam floor
  const FL = F + 0.08;                                                 // finished floor level
  // gold-plated inner lining (the whole interior was overlaid with gold)
  H.box(g, 61, 40, 0.6, M.gold, -35, F, -9.68);                        // north
  const lineS = H.box(g, 61, 40, 0.6, M.gold, -35, F, 9.68);           // south → cutaway
  H.box(g, 0.6, 40, 18.76, M.gold, -65.18, F, 0);                      // west
  cut.push(lineS);
  // HEICHAL entrance wall (x -4.5..1.5) — doorway 10×20 (Middot 4:1), gold-faced
  H.wall(g, {
    axis: 'z', length: 20, height: 85, thickness: 6, mat: M.gold,
    cx: -1.5, cz: 0, y: F,
    openings: [{ center: 0, width: 10, height: 20 }],
  });
  // FOUR gold doors — outer pair ajar into the Ulam, inner pair ajar inward
  const doorSpec = [
    { hx: 1.62, hz: -5, dz: 2.45, ry: 0.55 }, { hx: 1.62, hz: 5, dz: -2.45, ry: -0.55 },
    { hx: -4.62, hz: -5, dz: 2.45, ry: -0.5 }, { hx: -4.62, hz: 5, dz: -2.45, ry: 0.5 },
  ];
  for (const d of doorSpec) {
    const hinge = new THREE.Group();
    hinge.position.set(d.hx, F, d.hz);
    hinge.rotation.y = d.ry;
    g.add(hinge);
    H.box(hinge, 0.22, 19.8, 4.9, M.gold, 0.11, 0.05, d.dz);
  }
  // gold panels flanking the doorway on the Ulam west wall
  H.box(g, 0.15, 42, 17.1, M.gold, 1.6, F, -18.75);
  H.box(g, 0.15, 42, 17.1, M.gold, 1.6, F, 18.75);

  // GEFEN SHEL ZAHAV — the golden vine over the Heichal doorway (Middot 3:8)
  H.cyl(g, 0.15, 0.18, 22, M.cedar, 2.3, F, -5.7, 10);
  H.cyl(g, 0.15, 0.18, 22, M.cedar, 2.3, F, 5.7, 10);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 12, 10), M.gold);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(2.3, 43.5, 0);
  rod.castShadow = true;
  g.add(rod);
  const leafG = new THREE.BoxGeometry(0.55, 0.06, 0.4);
  const leafMats = [], grapeMats = [];
  for (let i = 0; i < 14; i++) {
    leafMats.push(m4(2.35 + Math.sin(i * 3.7) * 0.15, 43.2 + Math.sin(i * 2.1) * 0.9,
      -5.5 + i * (11 / 13), Math.sin(i) * 0.6, i * 0.9, 0.4 + Math.sin(i * 1.3) * 0.5));
  }
  for (let i = 0; i < 10; i++) {
    grapeMats.push(m4(2.4, 42.3 + Math.sin(i * 2.7) * 0.5, -4.5 + i, 0, 0, 0, 1, 1.6, 1));
  }
  instMesh(g, leafG, M.gold, leafMats, false);
  instMesh(g, new THREE.SphereGeometry(0.2, 8, 8), M.gold, grapeMats, false);
  // golden chains hanging in the Ulam (Middot 3:8)
  const chainG = new THREE.CylinderGeometry(0.07, 0.07, 24, 8);
  instMesh(g, chainG, M.gold,
    [m4(7, 52, -21), m4(7, 52, 21), m4(7, 52, -25), m4(7, 52, 25)], false);

  /* ============ 6. KODESH furnishings (Yoma 33b) ============ */
  // --- MENORAH, south (x -25, z +6) ---
  const mx = -25, mz = 6;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + 0.5;
    H.cyl(g, 0.09, 0.13, 0.35, M.gold, mx + Math.cos(a) * 0.6, FL, mz + Math.sin(a) * 0.6, 8);
  }
  H.lathe(g, [[0.85, 0], [0.8, 0.1], [0.45, 0.25], [0.25, 0.38], [0.16, 0.5]], M.gold, mx, FL + 0.28, mz);
  H.cyl(g, 0.08, 0.14, 2.35, M.gold, mx, FL + 0.72, mz, 10);
  // six branches — straight and diagonal, per the Rambam's own drawing
  // (as explained by the Lubavitcher Rebbe, Likkutei Sichot vol. 21)
  for (let i = 1; i <= 3; i++) for (const s of [-1, 1]) {
    const dx = 0.45 * i, len = dx * Math.SQRT2;
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, len, 10), M.gold);
    br.rotation.z = -s * Math.PI / 4;
    br.position.set(mx + s * dx / 2, FL + 3.07 - dx / 2, mz);
    br.castShadow = br.receiveShadow = true;
    g.add(br);
  }
  const lampX = [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35];
  const cupG = new THREE.CylinderGeometry(0.14, 0.09, 0.16, 8);
  instMesh(g, cupG, M.gold, lampX.map(dx => m4(mx + dx, FL + 3.13, mz)), false);
  const flameG = new THREE.ConeGeometry(0.09, 0.34, 8);
  flameG.translate(0, 0.17, 0);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc25e });
  const flames = instMesh(g, flameG, flameMat, lampX.map(dx => m4(mx + dx, FL + 3.2, mz)), false);
  const menorahLight = new THREE.PointLight(0xffbe6a, 16, 25, 2);
  menorahLight.position.set(mx, FL + 4.6, mz);
  g.add(menorahLight);
  ctx.animated.push((t) => {
    for (let i = 0; i < 7; i++) {
      const s = 1 + 0.28 * Math.sin(t * 0.012 + i * 1.9) * Math.sin(t * 0.0043 + i);
      flames.setMatrixAt(i, m4(mx + lampX[i], FL + 3.2, mz,
        Math.sin(t * 0.009 + i) * 0.1, 0, Math.cos(t * 0.011 + i * 2) * 0.1, 1, s, 1));
    }
    flames.instanceMatrix.needsUpdate = true;
    menorahLight.intensity = 15.5 + 2.2 * Math.sin(t * 0.011) + 1.3 * Math.sin(t * 0.029 + 1);
  });

  // --- SHULCHAN of the showbread, north (x -25, z -6): 2×1, 1.5 high ---
  const sx = -25, sz = -6;
  for (const dx of [-0.85, 0.85]) for (const dz of [-0.38, 0.38])
    H.box(g, 0.15, 1.33, 0.15, M.gold, sx + dx, FL, sz + dz);
  H.box(g, 2, 0.12, 1, M.gold, sx, FL + 1.33, sz);
  H.box(g, 0.08, 1.5, 1.05, M.gold, sx - 0.99, FL + 1.45, sz);     // snifin frames
  H.box(g, 0.08, 1.5, 1.05, M.gold, sx + 0.99, FL + 1.45, sz);
  const loafMat = M.plaster.clone();
  loafMat.color = new THREE.Color(0xd9b878);
  const loafG = new THREE.BoxGeometry(0.9, 0.2, 0.38);
  const loafMats = [];
  for (let i = 0; i < 6; i++) for (const dz of [-0.27, 0.27])
    loafMats.push(m4(sx, FL + 1.56 + i * 0.23, sz + dz, 0, (i % 2) * 0.06));
  instMesh(g, loafG, loafMat, loafMats, false);

  // --- MIZBACH HAZAHAV, centered, drawn east (x -18, z 0): 1×1, 2 high ---
  H.box(g, 1, 2, 1, M.gold, -18, FL, 0);
  for (const dx of [-0.45, 0.45]) for (const dz of [-0.45, 0.45])
    H.box(g, 0.16, 0.2, 0.16, M.gold, -18 + dx, FL + 1.98, dz);
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: 0.22, depthWrite: false });
  const smoke = [];
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.26 + i * 0.14, 1.4 + i * 0.6, 8), smokeMat.clone());
    c.castShadow = c.receiveShadow = false;
    g.add(c);
    smoke.push(c);
  }
  ctx.animated.push((t) => {
    smoke.forEach((c, i) => {
      const f = ((t * 0.00022) + i * 0.5) % 1;
      c.position.set(-18 + Math.sin(t * 0.001 + i * 2) * 0.15, FL + 2.3 + f * 3.2, Math.cos(t * 0.0008 + i) * 0.1);
      c.scale.setScalar(0.55 + f * 1.15);
      c.material.opacity = 0.26 * (1 - f);
    });
  });

  /* ============ 7. AMAH TRAKSIN — the two curtains (Yoma 51b) ============ */
  // outer parochet (x -44.5) open at the south end; inner (x -45.5) at the north
  H.box(g, 0.12, 39.9, 18.4, M.parochet, -44.5, FL, -0.8);
  H.box(g, 0.12, 39.9, 18.4, M.parochet, -45.5, FL, 0.8);

  /* ============ 8. KODESH HAKODASHIM + EVEN HASHETIYA (Yoma 5:2) ============ */
  const rockMat = M.stone.clone();
  rockMat.color = new THREE.Color(0xb9a98c);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 0), rockMat);
  rock.scale.set(1, 0.28, 1.15);
  rock.rotation.y = 0.4;
  rock.position.set(-55.5, F + 0.3, 0);
  rock.castShadow = rock.receiveShadow = true;
  g.add(rock);
  const kodeshLight = new THREE.PointLight(0xffd9a0, 12, 50, 1.8);
  kodeshLight.position.set(-35, 42, 0);
  g.add(kodeshLight);

  /* ============ 9. labels, fly points, cutaway ============ */
  ctx.labels.push(
    { text: 'ההיכל', x: -32.5, y: 130, z: 0, size: 8 },
    { text: 'האולם', x: 7, y: 55, z: 0, size: 3.5 },
    { text: 'הקודש', x: -25, y: 45, z: 0, size: 3 },
    { text: 'קודש הקדשים', x: -55.5, y: 40, z: 0, size: 3 },
    { text: 'המנורה', x: -25, y: 27.5, z: 6, size: 2.5 },
    { text: 'שולחן לחם הפנים', x: -25, y: 26.5, z: -6, size: 2.5 },
    { text: 'מזבח הזהב', x: -18, y: 26.5, z: 0, size: 2.5 },
    { text: 'הגפן של זהב', x: 2.5, y: 46.5, z: 0, size: 2.5 },
    { text: 'אבן השתייה', x: -55.5, y: 24.5, z: 0, size: 2.5 },
  );
  ctx.shared.flyPoints = ctx.shared.flyPoints || {};
  Object.assign(ctx.shared.flyPoints, {
    heichalFront: { pos: [130, 55, 45], target: [17, 60, 0] },
    ulam: { pos: [45, 35, 0], target: [5, 35, 0] },
    kodesh: { pos: [15, 32, 28], target: [-25, 30, 0] },
    kodeshHakodashim: { pos: [-30, 30, 22], target: [-55.5, 26, 0] },
  });
  for (const m of cut) ctx.cutaway.push(m);
}
