// courts.js — raised platform, Ezrat Nashim + corner chambers + gallery,
// 15 semicircular steps + Nikanor gate, Azarah walls/gates, outer chambers, duchan.
import * as THREE from 'three';
import { LV, CO } from './core.js';

export default async function build(ctx) {
  const { H, M } = ctx;
  const HP = Math.PI / 2;
  const g = new THREE.Group();
  g.name = 'courts';
  ctx.root.add(g);
  const lbl = (text, x, y, z, size = 3) => ctx.labels.push({ text, x, y, z, size });

  // tinted materials
  const water = M.marble.clone(); water.color = new THREE.Color(0x3f6d8e); water.roughness = 0.25;
  const clay = M.plaster.clone(); clay.color = new THREE.Color(0xb08968);
  const goldDoor = M.gold.clone();
  const ember = new THREE.MeshStandardMaterial({ color: 0x241006, emissive: 0xff5a18, emissiveIntensity: 1.6, roughness: 0.9 });

  /* ============ 1. PLATFORM (podium masses + paved margin strips) ============ */
  H.box(g, 197, LV.AZ - .15, 155, M.stone, (CO.azW - 10 + CO.azE) / 2, 0, 0); // under Azarah (x -103.5..93.5)
  H.box(g, 145, LV.EZN - .15, 155, M.stone, (CO.eznW + CO.eznE + 10) / 2, 0, 0); // under Ezrat Nashim (x 93.5..238.5)
  // Azarah margin walkways (cheil strip), top exactly at LV.AZ = 13.5
  H.box(g, 197, .15, 10, M.pave, -5, 13.35, -72.5);
  H.box(g, 197, .15, 10, M.pave, -5, 13.35, 72.5);
  H.box(g, 10, .15, 135, M.pave, -98.5, 13.35, 0);
  // Ezrat Nashim margins, top exactly at LV.EZN = 6
  H.box(g, 10, .15, 155, M.paveFine, 233.5, 5.85, 0);
  H.box(g, 135, .15, 10, M.paveFine, 161, 5.85, -72.5);
  H.box(g, 135, .15, 10, M.paveFine, 161, 5.85, 72.5);

  /* ============ 2. FLOORS ============ */
  H.box(g, 135, .15, 135, M.paveFine, 161, 5.85, 0);       // Ezrat Nashim court, top 6
  H.box(g, 11, .15, 135, M.paveFine, 88, 13.35, 0);        // Ezrat Yisrael strip, top 13.5
  H.box(g, 176, 2.65, 135, M.pave, -5.5, 13.35, 0);        // Kohanim slab, top 16 (x -93.5..82.5)

  /* ---- perimeter stair flights up to the courts ---- */
  H.stairs(g, { width: 14, totalRise: 6, steps: 12, dir: 'W', x: 247.5, y: 0, z: 0 });   // east gate of EZN
  H.stairs(g, { width: 14, totalRise: 6, steps: 12, dir: 'S', x: 161, y: 0, z: -86.5 }); // EZN north gate
  H.stairs(g, { width: 14, totalRise: 6, steps: 12, dir: 'N', x: 161, y: 0, z: 86.5 });  // EZN south gate
  // six Azarah side gates: 12-step flight (rise 6) + landing + 15-step flight (rise 7.5)
  for (const gx of [-40, 0, 40]) for (const s of [-1, 1]) {
    const dir = s < 0 ? 'S' : 'N';
    H.stairs(g, { width: 12, totalRise: 6, steps: 12, dir, x: gx, y: 0, z: 100.75 * s });
    H.box(g, 12, 6, 3, M.stoneSmooth, gx, 0, 90.25 * s);                     // landing
    H.stairs(g, { width: 12, totalRise: 7.5, steps: 15, dir, x: gx, y: 6, z: 88.75 * s });
    H.stairs(g, { width: 10, totalRise: 2.5, steps: 4, dir, x: gx, y: 13.5, z: 70.5 * s }); // in-gate steps 13.5→16
  }

  /* ---- duchan (Middot 2:6): 1-amah step, then 3 half-amah steps, 13.5 → 16 ---- */
  H.stairs(g, { width: 60, totalRise: 1, steps: 1, dir: 'W', x: 88, y: 13.5, z: 0, tread: 1 });
  H.stairs(g, { width: 60, totalRise: 1.5, steps: 3, dir: 'W', x: 87, y: 14.5, z: 0, tread: 1.5 });
  lbl('דוכן הלויים', 85, 19.5, 0, 2.5);

  /* ============ 3. EZRAT NASHIM walls, chambers, gallery ============ */
  H.wall(g, { axis: 'z', length: 135, height: 22, thickness: 4, mat: M.stone, cx: 228.5, cz: 0, y: 6,
    openings: [{ center: 0, width: 10, height: 20, arched: true }] });
  for (const s of [-1, 1])
    H.wall(g, { axis: 'x', length: 139.5, height: 22, thickness: 4, mat: M.stone, cx: 160.75, cz: 67.5 * s, y: 6,
      openings: [{ center: .25, width: 10, height: 20, arched: true }] });
  H.box(g, 5.4, .9, 137, M.stoneLight, 228.5, 28, 0);      // cornices
  H.box(g, 141, .9, 5.4, M.stoneLight, 160.75, 28, -67.5);
  H.box(g, 141, .9, 5.4, M.stoneLight, 160.75, 28, 67.5);
  H.crenellate(g, { x1: 228.5, z1: -64, x2: 228.5, z2: 64, y: 28.9, mat: M.stoneLight });
  H.crenellate(g, { x1: 95, z1: -67.5, x2: 229, z2: -67.5, y: 28.9, mat: M.stoneLight });
  H.crenellate(g, { x1: 95, z1: 67.5, x2: 229, z2: 67.5, y: 28.9, mat: M.stoneLight });
  lbl('השער העליון', 233, 29.5, 0, 3.5);
  lbl('עזרת נשים', 161, 9, 40, 4);

  /* ---- 4 corner chambers 40×40 (Middot 2:5), unroofed ---- */
  const chambers = [
    { x0: 188.5, z0: 27.5, xw: 188.5, name: 'לשכת הנזירים', prop: 'fire' },
    { x0: 188.5, z0: -67.5, xw: 188.5, name: 'לשכת העצים', prop: 'wood' },
    { x0: 93.5, z0: -67.5, xw: 133.5, name: 'לשכת המצורעים', prop: 'mikveh' },
    { x0: 93.5, z0: 27.5, xw: 133.5, name: 'לשכת שמנים', prop: 'jars' },
  ];
  for (const c of chambers) {
    const cx = c.x0 + 20, cz = c.z0 + 20, zPlain = c.z0 > 0 ? 27.5 : -27.5;
    H.wall(g, { axis: 'z', length: 40, height: 12, thickness: 2.5, mat: M.stoneLight, cx: c.xw, cz, y: 6,
      openings: [{ center: 0, width: 6, height: 9, arched: true }] });
    H.box(g, 40, 12, 2.5, M.stoneLight, cx, 6, zPlain);
    lbl(c.name, cx, 20, cz, 3);
    if (c.prop === 'fire') {
      H.lathe(g, [[0, 0], [1.1, .12], [1.55, .6], [1.65, 1.05], [1.45, 1.2]], M.bronze, cx, 6, cz);
      H.cyl(g, 1.05, 1.15, .35, ember, cx, 6.55, cz);
      const fl = new THREE.PointLight(0xff9040, 9, 24, 2);
      fl.position.set(cx, 8.2, cz); g.add(fl);
      ctx.animated.push(t => { fl.intensity = 8.5 + Math.sin(t * .011) * 2 + Math.sin(t * .043) * 1.1; });
    } else if (c.prop === 'wood') {
      const logGeo = new THREE.CylinderGeometry(.38, .38, 6.5, 9);
      logGeo.rotateZ(HP);
      const logs = new THREE.InstancedMesh(logGeo, M.cedar, 8);
      const lp = [[-2.2, 6.38], [-1.1, 6.38], [0, 6.38], [1.1, 6.38], [-1.65, 7.04], [-.55, 7.04], [.55, 7.04], [-1.1, 7.7]];
      const m4 = new THREE.Matrix4();
      lp.forEach((p, i) => { m4.makeTranslation(cx - 3, p[1], cz + p[0]); logs.setMatrixAt(i, m4); });
      logs.instanceMatrix.needsUpdate = true;
      logs.castShadow = logs.receiveShadow = true;
      g.add(logs);
    } else if (c.prop === 'mikveh') {
      H.box(g, 6.4, 1.2, .7, M.stoneSmooth, cx, 6, cz - 2.85);   // stone rim
      H.box(g, 6.4, 1.2, .7, M.stoneSmooth, cx, 6, cz + 2.85);
      H.box(g, .7, 1.2, 5, M.stoneSmooth, cx - 2.85, 6, cz);
      H.box(g, .7, 1.2, 5, M.stoneSmooth, cx + 2.85, 6, cz);
      H.box(g, 5, .08, 5, water, cx, 5.98, cz);                  // water, sunken inside rim
      H.stairs(g, { width: 2.6, totalRise: 1.2, steps: 3, dir: 'N', x: cx, y: 6, z: cz + 5.5 });
    } else if (c.prop === 'jars') {
      const jarGeo = new THREE.LatheGeometry(
        [[0, 0], [.72, .08], [1.02, .75], [1.02, 1.35], [.66, 2], [.4, 2.25], [.5, 2.55]]
          .map(p => new THREE.Vector2(p[0], p[1])), 18);
      for (const [dx, dz] of [[-3, -2], [-1, -3.4], [2.4, -1.2], [.8, 2.6]]) {
        const j = new THREE.Mesh(jarGeo, clay);
        j.position.set(cx + dx, 6, cz + dz);
        j.castShadow = j.receiveShadow = true;
        g.add(j);
      }
    }
  }

  /* ---- gzuztra: women's gallery on corbels along N/E/S walls, broken at the gates ---- */
  for (const zs of [-1, 1]) for (const [wx, w] of [[144.5, 19], [177.75, 19.5]]) {
    H.box(g, w, .35, 3, M.cedar, wx, 13.65, zs * 64);            // walkway
    H.box(g, w, 2.2, .25, M.lattice, wx, 14, zs * 62.6);         // railing
  }
  for (const czs of [-16.5, 16.5]) {
    H.box(g, 3, .35, 19, M.cedar, 225, 13.65, czs);
    H.box(g, .25, 2.2, 19, M.lattice, 223.6, 14, czs);
  }
  const corbGeo = H.uvWorldBox(new THREE.BoxGeometry(1.1, 1.2, 1.6), 1.1, 1.2, 1.6);
  const corbs = [];
  for (const x of [138, 146, 152, 170, 178, 186]) { corbs.push([x, -64.9, 0]); corbs.push([x, 64.9, 0]); }
  for (const z of [-23, -16, -9, 9, 16, 23]) corbs.push([225.9, z, HP]);
  const ci = new THREE.InstancedMesh(corbGeo, M.stoneLight, corbs.length);
  corbs.forEach((c, i) => { const m = new THREE.Matrix4().makeRotationY(c[2]); m.setPosition(c[0], 13.05, c[1]); ci.setMatrixAt(i, m); });
  ci.instanceMatrix.needsUpdate = true;
  ci.castShadow = ci.receiveShadow = true;
  g.add(ci);

  /* ============ 4. AZARAH WALLS (top y=40) + gates ============ */
  const gN = [['שער בית המוקד', -40], ['שער הקרבן', 0], ['שער הניצוץ', 40]];
  const gS = [['שער הדלק', -40], ['שער הבכורות', 0], ['שער המים', 40]];
  const ops = xs => xs.map(([, x]) => ({ center: x, width: 10, height: 20, arched: true }));
  H.wall(g, { axis: 'x', length: 192, height: 26.5, thickness: 5, mat: M.stone, cx: 0, cz: -67.5, y: 13.5, openings: ops(gN) });
  H.wall(g, { axis: 'x', length: 192, height: 26.5, thickness: 5, mat: M.stone, cx: 0, cz: 67.5, y: 13.5, openings: ops(gS) });
  H.wall(g, { axis: 'z', length: 135, height: 26.5, thickness: 5, mat: M.stone, cx: -93.5, cz: 0, y: 13.5 }); // west: no gate
  H.box(g, 5, 7.5, 135, M.stone, 93.5, 6, 0);              // east wall base course, seen from Ezrat Nashim
  H.wall(g, { axis: 'z', length: 135, height: 26.5, thickness: 5, mat: M.stone, cx: 93.5, cz: 0, y: 13.5, openings: [
    { center: 0, width: 10, height: 20, arched: true },     // Nikanor
    { center: -12, width: 4, height: 8, arched: true },     // pishpeshin
    { center: 12, width: 4, height: 8, arched: true }] });
  gN.forEach(([n, x]) => lbl(n, x, 35.5, -70.5, 3.2));
  gS.forEach(([n, x]) => lbl(n, x, 35.5, 70.5, 3.2));
  // cornices + battlements
  H.box(g, 194, .9, 6.5, M.stoneLight, 0, 40, -67.5);
  H.box(g, 194, .9, 6.5, M.stoneLight, 0, 40, 67.5);
  H.box(g, 6.5, .9, 137, M.stoneLight, -93.5, 40, 0);
  H.box(g, 6.5, .9, 137, M.stoneLight, 93.5, 40, 0);
  H.crenellate(g, { x1: -94, z1: -67.5, x2: 94, z2: -67.5, y: 40.9, mat: M.stoneLight });
  H.crenellate(g, { x1: -94, z1: 67.5, x2: 94, z2: 67.5, y: 40.9, mat: M.stoneLight });
  H.crenellate(g, { x1: -93.5, z1: -64, x2: -93.5, z2: 64, y: 40.9, mat: M.stoneLight });
  H.crenellate(g, { x1: 93.5, z1: -64, x2: 93.5, z2: 64, y: 40.9, mat: M.stoneLight });

  /* ---- Nikanor gate: rich frame + 15 semicircular steps (Middot 2:3, 2:5) ---- */
  H.box(g, 2.4, 22, 2.4, M.stoneLight, 96.4, 13.5, -6.8);  // pilasters
  H.box(g, 2.4, 22, 2.4, M.stoneLight, 96.4, 13.5, 6.8);
  H.box(g, 4.6, 2.8, 19, M.stoneLight, 95.6, 34.2, 0);     // lintel
  H.box(g, 5.6, 1, 21.5, M.stoneLight, 95.6, 37, 0);       // cornice
  lbl('שער ניקנור', 100, 39.5, 0, 4);
  for (let i = 0; i < 15; i++) {                            // "כחצי גורן עגולה"
    const geo = new THREE.CylinderGeometry(24 - i, 24 - i, .5, 48, 1, false, 0, Math.PI);
    const st = new THREE.Mesh(geo, M.stoneSmooth);
    st.position.set(93.5, 6.25 + i * .5, 0);
    st.castShadow = st.receiveShadow = true;
    g.add(st);
  }

  /* ---- door leaves: gold everywhere (Middot 2:3), Corinthian bronze at Nikanor ---- */
  const leafGeo = H.uvWorldBox(new THREE.BoxGeometry(.35, 19, 4.9), .35, 19, 4.9);
  leafGeo.translate(0, 9.5, 2.45);                          // hinge along local y at z=0
  const Lm = [];
  const leaf = (x, y, z, a) => { const m = new THREE.Matrix4().makeRotationY(a); m.setPosition(x, y, z); Lm.push(m); };
  [[-40, .48], [0, .3], [40, .42]].forEach(([gx, d]) => {
    leaf(gx - 5, 13.5, -67.5, HP - d); leaf(gx + 5, 13.5, -67.5, -HP + d);   // north gates
    leaf(gx - 5, 13.5, 67.5, HP + d); leaf(gx + 5, 13.5, 67.5, -HP - d);     // south gates
  });
  leaf(156, 6, -67.5, HP - .35); leaf(166, 6, -67.5, -HP + .35);             // EZN north gate
  leaf(156, 6, 67.5, HP + .35); leaf(166, 6, 67.5, -HP - .35);               // EZN south gate
  leaf(228.5, 6, -5, -.3); leaf(228.5, 6, 5, Math.PI + .3);                  // EZN east gate
  const goldLeaves = new THREE.InstancedMesh(leafGeo, goldDoor, Lm.length);
  Lm.forEach((m, i) => goldLeaves.setMatrixAt(i, m));
  goldLeaves.instanceMatrix.needsUpdate = true;
  goldLeaves.castShadow = goldLeaves.receiveShadow = true;
  g.add(goldLeaves);
  const bz = (geo, x, z, a) => {
    const m = new THREE.Mesh(geo, M.bronze);
    m.position.set(x, 13.5, z); m.rotation.y = a;
    m.castShadow = m.receiveShadow = true; g.add(m);
  };
  bz(leafGeo, 94.8, -5, .38); bz(leafGeo, 94.8, 5, Math.PI - .38);           // Nikanor, ajar eastward
  const pishGeo = H.uvWorldBox(new THREE.BoxGeometry(.3, 7.6, 3.8), .3, 7.6, 3.8);
  pishGeo.translate(0, 3.8, 1.9);
  bz(pishGeo, 94.8, 10, .22); bz(pishGeo, 94.8, -10, Math.PI - .22);         // pishpeshin

  /* ============ 5. CHAMBERS outside the Azarah walls ============ */
  const annex = (x, side, w, d, h, name, ly) => {
    const cz = 67.5 * side;
    H.box(g, w, h, d, M.stoneLight, x, 13.5, cz);
    const roof = H.box(g, w + 1.4, .7, d + 1.4, M.stoneSmooth, x, 13.5 + h, cz);
    ctx.cutaway.push(roof);
    H.box(g, 3.6, 7, .35, M.cedar, x, 16, cz - side * (d / 2 + .1));  // door toward the court
    lbl(name, x, ly || 16.5 + h, cz, 3);
    return roof;
  };
  // north row
  annex(-60, -1, 24, 20, 15, 'בית המוקד', 37);
  const drum = H.cyl(g, 8.2, 8.6, 1.3, M.stoneLight, -60, 29.2, -67.5);
  const dome = H.lathe(g, [[8.1, 0], [7.7, 1.7], [6.4, 3.1], [4.4, 4.2], [2.2, 4.9], [0, 5.15]],
    M.stoneLight, -60, 30.5, -67.5, 28);
  ctx.cutaway.push(drum, dome);
  for (const sx of [-1, 1]) for (const sz of [-1, 1])                 // 4 corner sub-chambers (Middot 1:6)
    H.box(g, 5, 11, 5, M.stoneLight, -60 + sx * 11, 13.5, -67.5 + sz * 7.5);
  annex(20, -1, 14, 18, 13.5, 'לשכת הגולה ובור הגולה');
  H.cyl(g, 1.85, 2, 1, M.stoneSmooth, 32, 13.5, -74);                 // wellhead
  H.ring(g, 1.7, .45, M.stoneSmooth, 32, 14.6, -74);
  H.cyl(g, 1.3, 1.3, .06, water, 32, 14.5, -74);
  H.ring(g, 1.5, .17, M.cedar, 32, 16.4, -74, 0);                     // wooden wheel
  H.box(g, .4, 3.1, .4, M.cedar, 30.4, 13.5, -74);
  H.box(g, .4, 3.1, .4, M.cedar, 33.6, 13.5, -74);
  H.box(g, 3.6, .28, .28, M.cedar, 32, 16.26, -74);                   // axle
  // Lishkat HaGazit — basilica-like seat of the Sanhedrin
  H.box(g, 26, 16, 20, M.stoneLight, 60, 13.5, -67.5);
  H.box(g, 27.6, .9, 21.6, M.marble, 60, 29.5, -67.5);
  const tri = new THREE.Shape();
  tri.moveTo(-10.8, 0); tri.lineTo(10.8, 0); tri.lineTo(0, 4.4); tri.closePath();
  const gg = new THREE.ExtrudeGeometry(tri, { depth: 27, bevelEnabled: false });
  gg.translate(0, 0, -13.5);
  const gable = new THREE.Mesh(gg, M.stoneLight);
  gable.rotation.y = HP; gable.position.set(60, 30.4, -67.5);
  gable.castShadow = gable.receiveShadow = true;
  g.add(gable); ctx.cutaway.push(gable);
  const pilA = new THREE.InstancedMesh(H.uvWorldBox(new THREE.BoxGeometry(1, 11.5, 1), 1, 11.5, 1), M.marble, 7);
  [49, 52.7, 56.4, 60, 63.6, 67.3, 71].forEach((x, i) => {
    const m = new THREE.Matrix4(); m.makeTranslation(x, 21.75, -57.2); pilA.setMatrixAt(i, m);
  });
  const pilB = new THREE.InstancedMesh(H.uvWorldBox(new THREE.BoxGeometry(1, 14.5, 1), 1, 14.5, 1), M.marble, 6);
  let bi = 0;
  for (const x of [46.8, 73.2]) for (const z of [-74.5, -67.5, -60.5]) {
    const m = new THREE.Matrix4(); m.makeTranslation(x, 20.75, z); pilB.setMatrixAt(bi++, m);
  }
  for (const p of [pilA, pilB]) { p.instanceMatrix.needsUpdate = true; p.castShadow = p.receiveShadow = true; g.add(p); }
  H.box(g, 3.8, 7.5, .35, M.cedar, 60, 16, -57.35);
  lbl('לשכת הגזית — מושב הסנהדרין', 60, 33.5, -67.5, 3);
  // south row
  annex(-60, 1, 14, 18, 13.5, 'לשכת המלח');
  annex(-20, 1, 14, 18, 14, 'לשכת הפרוה');
  H.ring(g, 2.1, .5, M.stoneSmooth, -20, 28.5, 67.5);                 // rooftop mikveh of the Kohen Gadol
  H.cyl(g, 1.6, 1.6, .12, water, -20, 28.32, 67.5);
  annex(20, 1, 14, 18, 13.5, 'לשכת המדיחין');

  /* ============ 6. fly points ============ */
  ctx.shared.flyPoints = ctx.shared.flyPoints || {};
  Object.assign(ctx.shared.flyPoints, {
    ezratNashim: { pos: [300, 55, 90], target: [160, 10, 0] },
    nikanor: { pos: [190, 35, 40], target: [93, 22, 0] },
    azarah: { pos: [150, 80, 120], target: [0, 20, 0] },
  });
}
