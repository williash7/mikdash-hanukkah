// altar.js — המזבח החיצון, הכבש, המערכות, הכיור, בית המטבחיים
// Sources: Middot 3:1-6, 5:2; Yoma 4:6. Units: amah. Floor = LV.KOH (y=16).
import * as THREE from 'three';
import { LV, CO } from './core.js';

/* Sloped slab: top surface runs from (z1,y1) to (z2,y2), width w centered at x. */
function slopedSlab(parent, H, mat, x, w, z1, y1, z2, y2, th = 0.65) {
  const run = z2 - z1, drop = y2 - y1, len = Math.hypot(run, drop);
  const geo = H.uvWorldBox(new THREE.BoxGeometry(w, th, len), w, th, len);
  const m = new THREE.Mesh(geo, mat);
  const r = -Math.asin(drop / len);
  m.rotation.x = r;
  m.position.set(x, (y1 + y2) / 2 - (th / 2) * Math.cos(r), (z1 + z2) / 2);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export default async function build(ctx) {
  const { H, M } = ctx;
  const g = new THREE.Group();
  g.name = 'altar';
  ctx.root.add(g);

  const F = LV.KOH;                 // 16 — floor level of the altar area
  const ACX = 55.5, ACZ = -3.5;     // altar center (Middot 5:2 — shifted off-axis)
  const TOP = F + 9;                // 25 — altar top surface
  const AS = M.altarStone;

  /* ================= 1. THE ALTAR (Middot 3:1) ================= */
  // YESOD: 1-amah ledge (y16..17) — full west + full north sides,
  // turning the corner by 1 amah at the SW (south face) and NE (east face).
  H.box(g, 32, 1, 1, AS, ACX, F, -19);       // north strip  z −19.5..−18.5, x 39.5..71.5
  H.box(g, 1, 1, 31, AS, 40, F, -3);         // west strip   x 39.5..40.5,  z −18.5..12.5
  H.box(g, 1, 1, 1, AS, 41, F, 12);          // SW stub — 1 amah along the south face
  H.box(g, 1, 1, 1, AS, 71, F, -18);         // NE stub — 1 amah along the east face
  // main mass 30×30, floor → sovev level (y16..22)
  H.box(g, 30, 6, 30, AS, ACX, F, ACZ);
  // upper mass 28×28 above the SOVEV walkway (y22..25); sunk 0.1 to avoid z-fighting
  H.box(g, 28, 3.1, 28, AS, ACX, F + 5.9, ACZ);
  // KERANOT — four 1×1×1 horns at the corners of the 28×28 top (sunk 0.1)
  for (const hx of [42, 69]) for (const hz of [-17, 10])
    H.box(g, 1, 1.1, 1, AS, hx, F + 8.9, hz);

  // CHUT HASIKRA — the red line at mid-height (y≈21), slightly proud of the 30×30 body
  const sikra = M.plaster.clone();
  sikra.color.set(0x8e2f23);
  const bandY = F + 4.925;
  H.box(g, 30.24, 0.15, 0.12, sikra, ACX, bandY, -18.53);   // north
  H.box(g, 30.24, 0.15, 0.12, sikra, ACX, bandY, 11.53);    // south
  H.box(g, 0.12, 0.15, 30.2, sikra, 40.47, bandY, ACZ);     // west
  H.box(g, 0.12, 0.15, 30.2, sikra, 70.53, bandY, ACZ);     // east

  /* ================= 2. KEVESH — the ramp (Middot 3:3) ================= */
  {
    // wedge profile in (u = south-of-altar, h): flat 1-amah landing at top, then slope
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(32.98, 0); sh.lineTo(0.98, 9); sh.lineTo(0, 9);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 16, bevelEnabled: false });
    geo.rotateY(-Math.PI / 2);          // shape-X → world +Z, extrusion → world −X
    geo.translate(63.5, F, 11.52);      // x 47.5..63.5, z 11.52..44.5, top y=25
    const ramp = new THREE.Mesh(geo, AS);
    ramp.castShadow = ramp.receiveShadow = true;
    g.add(ramp);
  }
  // thin stone tongue bridging the small gap between ramp top and altar top
  H.box(g, 14, 0.3, 1.1, AS, ACX, F + 8.72, 11.02);
  // small side ramp descending west-side to the SOVEV (y22)...
  slopedSlab(g, H, AS, 46.2, 2.5, 11.5, 22.0, 17.3, 23.62);
  H.box(g, 1, 5.6, 1, AS, 46.2, F, 12.4);
  // ...and a longer one down to the YESOD (y17)
  slopedSlab(g, H, AS, 43.5, 2.5, 13.0, 17.0, 27.0, 20.92);
  H.box(g, 0.9, 2.35, 0.9, AS, 43.5, F, 20);

  /* ================= 3. MA'ARACHOT — the three fires (Yoma 4:6) ================= */
  const logs = [];
  const addPyre = (cx, cz, len, r, layers) => {
    for (let l = 0; l < layers; l++) {
      const n = l === layers - 1 ? 2 : 3, alongX = l % 2 === 0;
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * len * 0.3;
        logs.push({
          x: cx + (alongX ? 0 : off), z: cz + (alongX ? off : 0),
          y: TOP + r + l * r * 1.9, alongX,
          len: len * (0.9 + 0.1 * ((i + l) % 2)), r,
        });
      }
    }
  };
  addPyre(61, ACZ, 4.4, 0.24, 3);     // מערכה גדולה — center-east
  addPyre(45.2, 6, 2.4, 0.17, 2);     // מערכה שנייה — גחלי קטורת (SW)
  addPyre(45.2, -11, 2.4, 0.17, 2);   // אש התמיד
  {
    const geo = new THREE.CylinderGeometry(1, 1, 1, 8);
    const inst = new THREE.InstancedMesh(geo, M.cedar, logs.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const p = new THREE.Vector3(), s = new THREE.Vector3();
    logs.forEach((L, i) => {
      e.set(L.alongX ? 0 : Math.PI / 2, 0, L.alongX ? Math.PI / 2 : 0);
      q.setFromEuler(e);
      p.set(L.x, L.y, L.z); s.set(L.r, L.len, L.r);
      m4.compose(p, q, s);
      inst.setMatrixAt(i, m4);
    });
    inst.castShadow = inst.receiveShadow = true;
    g.add(inst);
  }

  // flames — basic-material cones anchored at their base for flicker scaling
  const flames = [];
  const addFlame = (x, y, z, r, h, color, op) => {
    const geo = new THREE.ConeGeometry(r, h, 10);
    geo.translate(0, h / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: op, depthWrite: false,
    }));
    m.position.set(x, y, z);
    m.castShadow = false;
    m.renderOrder = 2;
    m.userData.op = op;
    g.add(m);
    flames.push(m);
  };
  addFlame(61.0, 26.10, ACZ, 1.5, 3.6, 0xff7a1e, 0.75);
  addFlame(61.4, 26.15, -3.2, 0.95, 2.5, 0xffb830, 0.85);
  addFlame(60.7, 26.20, -3.8, 0.55, 1.7, 0xffe08a, 0.90);
  addFlame(45.2, 25.55, 6, 0.65, 1.5, 0xffb830, 0.80);
  addFlame(45.2, 25.55, -11, 0.60, 1.3, 0xff7a1e, 0.80);

  const fireLight = new THREE.PointLight(0xff9a3d, 24, 60, 1.8);
  fireLight.position.set(61, 28.2, ACZ);
  g.add(fireLight);
  const emberLight = new THREE.PointLight(0xff8a30, 6, 22, 1.8);
  emberLight.position.set(45.2, 26.6, -11);
  g.add(emberLight);

  // עמוד עשן — rising smoke column above the big fire
  const smokeTexture = (() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d');
    const grad = c.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(140,140,140,0.5)');
    grad.addColorStop(0.55, 'rgba(140,140,140,0.22)');
    grad.addColorStop(1, 'rgba(140,140,140,0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  })();
  const smoke = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: smokeTexture, color: 0x8a8a8a, transparent: true,
      opacity: 0.15, depthWrite: false,
    }));
    sp.renderOrder = 3;
    g.add(sp);
    smoke.push(sp);
  }

  // תפוח — low ash mound at the center of the top
  {
    const ashMat = M.altarStone.clone();
    ashMat.color.set(0x555049);
    const geo = new THREE.SphereGeometry(2.3, 20, 14);
    geo.scale(1, 0.42, 1);
    const m = new THREE.Mesh(geo, ashMat);
    m.position.set(ACX, TOP + 0.05, ACZ);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  /* ================= 4. KIYOR + MUCHNI (Middot 3:6) ================= */
  const KX = 28, KZ = 17;
  H.box(g, 6, 0.5, 6, M.stoneSmooth, KX, F, KZ);   // stone step
  H.lathe(g, [
    [0.01, 0], [1.5, 0], [1.55, 0.14], [1.05, 0.3], [0.6, 0.55], [0.52, 1.3],
    [0.85, 1.6], [1.9, 2.05], [2.9, 2.6], [3.42, 3.1], [3.5, 3.5], [3.42, 3.62],
    [3.15, 3.45], [3.05, 3.0], [2.2, 2.45], [0.9, 2.2], [0.01, 2.15],
  ], M.bronze, KX, F + 0.48, KZ, 32);
  {
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(2.95, 28),
      new THREE.MeshStandardMaterial({ color: 0x2f6069, roughness: 0.15, metalness: 0.1 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(KX, F + 3.46, KZ);
    water.receiveShadow = true;
    g.add(water);
  }
  {
    // 12 spigots of Ben Katin, ringing the lower bowl, angled slightly down-out
    const geo = new THREE.CylinderGeometry(0.055, 0.08, 0.75, 8);
    geo.rotateX(Math.PI / 2); // axis → +Z (outward before yaw)
    const inst = new THREE.InstancedMesh(geo, M.bronze, 12);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      e.set(0.35, a, 0, 'YXZ');
      q.setFromEuler(e);
      p.set(KX + Math.sin(a) * 1.7, F + 2.15, KZ + Math.cos(a) * 1.7);
      m4.compose(p, q, s);
      inst.setMatrixAt(i, m4);
    }
    inst.castShadow = true;
    g.add(inst);
  }
  // MUCHNI hint — wooden wheel + drum that lowered the laver into water overnight
  {
    const MX = 28, MZ = 22.5, WY = F + 1.6;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.17, 8, 22), M.cedar);
    wheel.geometry.rotateY(Math.PI / 2);           // wheel plane YZ, axle along X
    wheel.position.set(MX, WY, MZ);
    wheel.castShadow = wheel.receiveShadow = true;
    g.add(wheel);
    for (const rot of [0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75]) {
      const geo = H.uvWorldBox(new THREE.BoxGeometry(0.14, 2.5, 0.14), 0.14, 2.5, 0.14);
      geo.rotateX(rot);
      const spoke = new THREE.Mesh(geo, M.cedar);
      spoke.position.set(MX, WY, MZ);
      spoke.castShadow = true;
      g.add(spoke);
    }
    const axle = H.cyl(g, 0.09, 0.09, 2.6, M.cedar, MX, WY - 1.3, MZ);
    axle.rotation.z = Math.PI / 2;
    const drum = H.cyl(g, 0.38, 0.38, 0.8, M.cedar, MX + 0.85, WY - 0.4, MZ);
    drum.rotation.z = Math.PI / 2;
    H.box(g, 0.35, 1.6, 0.35, M.cedar, MX - 1.15, F, MZ);
    H.box(g, 0.35, 1.6, 0.35, M.cedar, MX + 1.15, F, MZ);
  }

  /* ============ 5. BEIT HAMITBACHAYIM — north of the altar (Middot 3:5, 5:2) ============ */
  // 24 rings set in the floor — 6 columns × 4 rows
  {
    const geo = new THREE.TorusGeometry(0.5, 0.09, 8, 24);
    geo.rotateX(Math.PI / 2);
    const inst = new THREE.InstancedMesh(geo, M.bronze, 24);
    const m4 = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      m4.makeTranslation(42 + i * 4, F + 0.1, -24 - j * 5.2);
      inst.setMatrixAt(k++, m4);
    }
    inst.castShadow = inst.receiveShadow = true;
    g.add(inst);
  }
  // 8 marble tables — two rows of 4 (instanced slabs + legs)
  const colXs = [43.5, 49, 54.5, 60];
  {
    const slab = H.uvWorldBox(new THREE.BoxGeometry(2, 0.25, 1.5), 2, 0.25, 1.5);
    slab.translate(0, 0.875, 0);
    const leg = H.uvWorldBox(new THREE.BoxGeometry(0.18, 0.75, 0.18), 0.18, 0.75, 0.18);
    leg.translate(0, 0.375, 0);
    const slabs = new THREE.InstancedMesh(slab, M.marble, 8);
    const legs = new THREE.InstancedMesh(leg, M.marble, 32);
    const m4 = new THREE.Matrix4();
    let a = 0, b = 0;
    for (const tz of [-45.5, -48.5]) for (const tx of colXs) {
      m4.makeTranslation(tx, F, tz);
      slabs.setMatrixAt(a++, m4);
      for (const sx of [-0.8, 0.8]) for (const sz of [-0.55, 0.55]) {
        m4.makeTranslation(tx + sx, F, tz + sz);
        legs.setMatrixAt(b++, m4);
      }
    }
    slabs.castShadow = slabs.receiveShadow = true;
    legs.castShadow = legs.receiveShadow = true;
    g.add(slabs); g.add(legs);
  }
  // 8 nanasin (dwarf pillars) in two rows, cedar beams across their tops
  const nanZs = [-52.5, -55.5];
  {
    const geo = H.uvWorld(new THREE.CylinderGeometry(0.35, 0.42, 4, 12), 2.5, 4);
    geo.translate(0, 2, 0);
    const inst = new THREE.InstancedMesh(geo, M.stoneSmooth, 8);
    const m4 = new THREE.Matrix4();
    let k = 0;
    for (const nz of nanZs) for (const nx of colXs)
      { m4.makeTranslation(nx, F, nz); inst.setMatrixAt(k++, m4); }
    inst.castShadow = inst.receiveShadow = true;
    g.add(inst);
  }
  H.box(g, 19, 0.45, 0.5, M.cedar, 51.75, F + 4, -52.5);   // רביעין של ארז
  H.box(g, 19, 0.45, 0.5, M.cedar, 51.75, F + 4, -55.5);
  // 24 iron hooks (אונקליות) — three rows: on each beam + on the pillars
  {
    const iron = M.bronze.clone();
    iron.color.set(0x4a4a4a); iron.roughness = 0.55; iron.metalness = 0.8;
    const geo = new THREE.TorusGeometry(0.17, 0.045, 6, 10, Math.PI * 1.3);
    geo.rotateZ(Math.PI / 2);
    geo.translate(0, -0.17, 0);                   // hang from origin
    const inst = new THREE.InstancedMesh(geo, iron, 24);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    let k = 0;
    for (const nz of nanZs) for (let i = 0; i < 8; i++) {   // rows 1–2: under the beams
      e.set(0, (i % 2) * 0.5 - 0.25, 0);
      q.setFromEuler(e);
      p.set(44 + i * 2.2, F + 4.08, nz);
      m4.compose(p, q, s);
      inst.setMatrixAt(k++, m4);
    }
    e.set(0, 0, 0); q.setFromEuler(e);
    for (const nx of colXs) for (const nz of nanZs) {       // row 3: on the pillar faces
      p.set(nx, F + 2.8, nz - 0.42);
      m4.compose(p, q, s);
      inst.setMatrixAt(k++, m4);
    }
    inst.castShadow = true;
    g.add(inst);
  }

  /* ================= labels + fly point ================= */
  ctx.labels.push(
    { text: 'המזבח', x: ACX, y: F + 18, z: ACZ, size: 5 },
    { text: 'הכבש', x: ACX, y: F + 11, z: 28, size: 3 },
    { text: 'הכיור', x: KX, y: F + 7, z: KZ, size: 2.5 },
    { text: 'בית המטבחיים', x: 52, y: F + 10, z: -49, size: 3.5 },
    { text: 'הטבעות', x: 52, y: F + 4.5, z: -31.5, size: 2.5 },
  );
  ctx.shared.flyPoints = ctx.shared.flyPoints || {};
  ctx.shared.flyPoints.mizbeach = { pos: [110, 45, 55], target: [55, 24, -3] };

  /* ================= animation — fire flicker + rising smoke ================= */
  ctx.animated.push((t) => {
    const s = t * 0.001;
    for (let i = 0; i < flames.length; i++) {
      const f = flames[i];
      const n = Math.sin(s * 9.1 + i * 2.3) * 0.6 + Math.sin(s * 15.7 + i * 4.1) * 0.4;
      f.scale.y = 1 + 0.15 * n;
      f.scale.x = f.scale.z = 1 + 0.06 * Math.sin(s * 12.3 + i * 3.1);
      f.material.opacity = f.userData.op * (0.85 + 0.15 * n);
    }
    fireLight.intensity = 23 + 4.5 * Math.sin(s * 9.7) + 2.5 * Math.sin(s * 22.3 + 1.3);
    emberLight.intensity = 5.5 + 1.4 * Math.sin(s * 7.3);
    for (let i = 0; i < smoke.length; i++) {
      const sp = smoke[i];
      const p = (s * 0.045 + i / smoke.length) % 1;
      sp.position.set(
        61 + Math.sin(s * 0.55 + i * 1.9 + p * 5) * (0.3 + p * 1.7),
        26.6 + p * 40,
        ACZ + Math.cos(s * 0.5 + i * 2.7 + p * 4) * (0.25 + p * 1.3));
      const sc = 2.2 + p * 6.5;
      sp.scale.set(sc, sc, 1);
      sp.material.opacity = 0.17 * (p < 0.12 ? p / 0.12 : 1 - (p - 0.12) / 0.88);
    }
  });
}
