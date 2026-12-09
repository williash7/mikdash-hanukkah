// hanukkah.js — מסע אחרי האור: הליכה בגוף ראשון, כדי שמן, דמויות כהנים, שלוש שפות, Firebase ומסך מנהל.
// נטען אחרון, אחרי שכל המודל נבנה. לא משנה את המבנים — רק מוסיף.
import * as THREE from 'three';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getDatabase, ref, onValue, update, set, get, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { LANGS, PARTS, ITEMS, UI, LEVELS, LEVEL_SRC, LOC_EZN, IMPURE_EZN, P_EZN } from './content.js?v=5';

const firebaseConfig = {
  apiKey: 'AIzaSyDzoEQ11XU-2_ehOj9KyxixfyvIK8bNSgM',
  authDomain: 'mikdash-hanukkah.firebaseapp.com',
  databaseURL: 'https://mikdash-hanukkah-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'mikdash-hanukkah',
  storageBucket: 'mikdash-hanukkah.firebasestorage.app',
  messagingSenderId: '1021360076322',
  appId: '1:1021360076322:web:a6b12c35e5f9ff5ca47c7b',
};
const N = ITEMS.length;
const IMPURE = [[140, 6, -20], [175, 6, 30], [160, 6, 52], [215, 6, 40], [113, 6, -40], [-60, 16, 40], [-80, 16, -50], [20, 16, -40], [260, 0, 60], [300, 0, -90], [0, 0, 150], [118, 6, 50], [30, 16, -14],
  [190, 6, -10], [130, 6, 10], [75, 16, -30], [-60, 16, -20], [100, 0, -120], [-120, 0, 100], [200, 0, 250], [330, 0, -140], [200, 6, 60], [100, 6, -35]];

const CSS = `
#hk *{box-sizing:border-box}
#hk{font-family:'Segoe UI',Arial,sans-serif}
#hk .hud{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:32;display:none;background:rgba(12,16,24,.82);border:1.5px solid rgba(201,168,76,.6);
  border-radius:999px;padding:6px 16px;color:#f3dc9a;font-weight:700;font-size:15px;white-space:nowrap;backdrop-filter:blur(6px);max-width:96vw;overflow:hidden;text-overflow:ellipsis}
#hk .side{position:fixed;top:56px;left:10px;z-index:32;display:none;flex-direction:column;gap:8px}
#hk .btn{font:700 15px 'Segoe UI',Arial,sans-serif;color:#f3dc9a;background:rgba(12,16,24,.85);border:1.5px solid rgba(201,168,76,.6);border-radius:12px;padding:9px 12px;cursor:pointer;min-height:44px;text-align:start}
#hk .btn.on{background:rgba(201,168,76,.45);color:#fff}
#hk .card{position:fixed;top:56px;right:10px;z-index:32;display:none;width:min(300px,56vw);background:rgba(12,16,24,.82);border:1.5px solid rgba(201,168,76,.5);
  border-radius:14px;padding:9px 12px;color:#e8dcae;font-size:14px;line-height:1.45;backdrop-filter:blur(6px);text-align:start}
#hk .card b{display:block;color:#f3dc9a;font-size:16px}
#hk .banner{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:33;display:none;width:min(460px,70vw);text-align:center;
  background:linear-gradient(180deg,#ffe27a,#ffb340);color:#3a2500;font-weight:800;font-size:16px;border-radius:14px;padding:8px 12px;box-shadow:0 6px 22px rgba(0,0,0,.4)}
#hk .toast{position:fixed;top:30%;left:50%;transform:translateX(-50%);z-index:70;background:rgba(12,16,24,.92);color:#ffe9a8;border:1.5px solid rgba(201,168,76,.6);
  padding:10px 18px;border-radius:14px;font-weight:700;font-size:17px;opacity:0;transition:opacity .3s;pointer-events:none;text-align:center;max-width:90vw}
#hk .toast.on{opacity:1}
#hk .act{position:fixed;bottom:170px;left:50%;transform:translateX(-50%);z-index:34;display:none;font:900 20px 'Segoe UI',Arial,sans-serif;color:#3a2500;
  background:linear-gradient(180deg,#ffe27a,#ffb340);border:2px solid #fff3c4;border-radius:999px;padding:13px 28px;cursor:pointer;box-shadow:0 6px 22px rgba(255,180,60,.55)}
#hk .joy{position:fixed;bottom:22px;left:22px;z-index:33;display:none;width:130px;height:130px;border-radius:50%;touch-action:none;
  background:radial-gradient(circle,rgba(24,32,58,.55),rgba(14,18,36,.75));border:2px solid rgba(201,168,76,.6)}
#hk .knob{position:absolute;top:50%;left:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:linear-gradient(180deg,#ffe27a,#ffb340);border:2px solid #fff3c4;pointer-events:none}
#hk .joy span{position:absolute;bottom:-22px;left:0;right:0;text-align:center;color:#f3dc9a;font-size:12px;font-weight:700;text-shadow:0 1px 3px #000}
#hk .help{position:fixed;bottom:14px;right:14px;z-index:32;display:none;color:#eee;background:rgba(12,16,24,.6);border-radius:10px;padding:6px 10px;font-size:13px;max-width:46vw}
#hk .start{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:14px;
  background:linear-gradient(180deg,rgba(8,10,22,.82) 0%,rgba(8,10,22,0) 26%,rgba(8,10,22,0) 45%,rgba(8,10,22,.9) 100%);pointer-events:none;text-align:center;overflow:auto}
#hk .start h1{margin:0;font-size:clamp(28px,7vw,50px);color:#ffe9a8;text-shadow:0 0 30px rgba(255,200,80,.7),0 2px 8px #000}
#hk .start .sub{color:#cfe0ff;font-size:clamp(15px,3vw,19px);margin-top:6px;text-shadow:0 1px 6px #000}
#hk .start .cr{color:#ffd76e;font-size:13px;margin-top:6px;font-weight:700;text-shadow:0 1px 6px #000}
#hk .form{pointer-events:auto;background:rgba(10,14,30,.88);border:1.5px solid rgba(201,168,76,.6);border-radius:18px;padding:12px 16px;width:min(440px,94vw);text-align:start}
#hk .langs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px}
#hk .langs button{font:800 16px 'Segoe UI',Arial,sans-serif;min-height:44px;border-radius:12px;border:1.5px solid rgba(201,168,76,.5);background:rgba(255,255,255,.06);color:#f3dc9a;cursor:pointer}
#hk .langs button.on{background:linear-gradient(180deg,#ffe27a,#ffb340);color:#3a2500}
#hk #hkModes{grid-template-columns:repeat(2,minmax(0,1fr));margin-top:4px}
#hk .form label{display:block;color:#ffe9a8;font-weight:800;font-size:17px;margin-top:6px}
#hk .form input{width:100%;font:20px 'Segoe UI',Arial,sans-serif;min-height:50px;border-radius:12px;border:1.5px solid rgba(201,168,76,.55);background:rgba(255,255,255,.08);color:#fff;padding:8px 12px;margin-top:4px}
#hk .form p{color:#cfe0ff;font-size:14px;margin:6px 0 0;line-height:1.5}
#hk .big{display:block;width:100%;font:900 21px 'Segoe UI',Arial,sans-serif;color:#3a2500;background:linear-gradient(180deg,#ffe27a,#ffb340);border:2px solid #fff3c4;border-radius:999px;padding:12px;margin-top:12px;cursor:pointer;box-shadow:0 6px 24px rgba(255,180,60,.5)}
#hk .ghost{display:block;width:100%;font:800 16px 'Segoe UI',Arial,sans-serif;color:#ffe9a8;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,215,100,.55);border-radius:999px;padding:10px;margin-top:10px;cursor:pointer;min-height:46px}
#hk .ov{position:fixed;inset:0;z-index:65;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(5,8,20,.7)}
#hk .ov.on{display:flex}
#hk .sheet{width:min(600px,100%);max-height:calc(100% - 12px);overflow:auto;background:linear-gradient(160deg,rgba(30,26,12,.98),rgba(18,15,7,.98));border:2px solid #d9a93f;border-radius:18px;padding:18px;color:#f4e8c8;font-size:19px;line-height:1.6;text-align:start}
#hk .sheet h2{color:#ffe9a8;font-size:clamp(21px,5.5vw,27px);line-height:1.3;margin:6px 0 4px}
#hk .sheet p{margin:.45em 0}
#hk .tag{display:inline-block;background:linear-gradient(180deg,#ffe27a,#ffb340);color:#3a2500;font-weight:800;font-size:15px;border-radius:999px;padding:3px 14px}
#hk .say{font-weight:800;color:#ffd76e;text-align:center}
#hk .seal{width:80px;height:80px;margin:0 auto 6px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#ffe9a8,#ffc23a 55%,#d07a10);color:#4a2c00;font-size:30px;font-weight:900;box-shadow:0 0 0 4px #ffe2a0,0 0 30px rgba(255,190,70,.6)}
#hk .read{font-size:20px;line-height:1.7;background:rgba(255,255,255,.06);border-radius:14px;padding:12px 16px;margin:10px 0;border-inline-start:5px solid #ffb340}
#hk .read b{color:#ffd76e}
#hk .rebbe{background:rgba(120,170,255,.1);border:1.5px solid rgba(159,208,255,.45);border-radius:12px;padding:10px 12px;margin:10px 0}
#hk .rebbe>i{display:block;font-style:normal;font-weight:800;color:#9fd0ff;margin-bottom:2px}
#hk .src{display:block;font-size:15px;color:#cbbf9f;margin-top:6px;direction:rtl;text-align:start}
#hk .soft{color:#cbbf9f;font-size:16px}
#hk .opts{display:grid;gap:8px;margin-top:10px}
#hk .ans{font:700 18px 'Segoe UI',Arial,sans-serif;text-align:start;color:#f4e8c8;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,215,100,.4);border-radius:12px;padding:12px 14px;cursor:pointer;min-height:52px}
#hk .ans.ok{background:rgba(40,160,90,.45);border-color:#5fd68f}#hk .ans.no{background:rgba(160,40,40,.5);border-color:#c05050}
#hk .res{margin-top:10px;font-weight:800;text-align:center;font-size:20px}
#hk details{margin-top:8px}#hk summary{cursor:pointer;min-height:40px}
#hk .row2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#hk .cats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
#hk .cat{border:1.5px solid rgba(255,215,100,.4);border-radius:14px;padding:8px 10px;text-align:center;background:rgba(255,255,255,.04)}
#hk .cat small{display:block;color:#cbbf9f;font-size:14px}#hk .cat b{display:block;color:#ffe9a8;font-size:20px;overflow-wrap:anywhere}
#hk .cat.big{grid-column:1/-1;border-color:#ffb340;background:rgba(255,190,70,.12)}
#hk table{width:100%;border-collapse:collapse;margin-top:10px;font-size:16px}
#hk th,#hk td{padding:7px 5px;border-bottom:1px solid rgba(255,215,100,.2);text-align:center}
#hk th:first-child,#hk td:first-child{text-align:start}
#hk tr.me td{background:rgba(255,190,70,.15);font-weight:800}
#hk .lvl{display:flex;gap:12px;align-items:center;background:rgba(255,190,70,.12);border:1.5px solid #ffb340;border-radius:14px;padding:10px 12px;margin:10px 0}
#hk .lvl .n{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#ffe27a,#ffb340);color:#3a2500;font-size:24px;font-weight:900}
#hk .ranks{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:3px;font-size:16px}
#hk .ranks li{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed rgba(255,215,100,.2);padding:2px 0}
#hk button:focus-visible,#hk input:focus-visible{outline:3px solid #ffd76e;outline-offset:2px}
/* host screen */
#hk .hostPanel{position:fixed;top:0;bottom:0;right:0;z-index:40;display:none;width:min(520px,42vw);overflow:auto;background:linear-gradient(160deg,rgba(18,22,36,.94),rgba(10,12,22,.94));
  border-inline-start:2px solid rgba(201,168,76,.6);color:#f4e8c8;padding:16px;font-size:18px;line-height:1.55;text-align:start}
#hk .hostPanel h2{color:#ffe9a8;margin:4px 0 6px;font-size:26px}
#hk .hostPanel h3{color:#9fd0ff;margin:14px 0 6px;font-size:19px}
#hk .join{background:linear-gradient(180deg,#ffe27a,#ffb340);color:#3a2500;border-radius:14px;padding:10px 12px;font-weight:900;font-size:22px;text-align:center}
#hk .join small{display:block;font-size:14px;font-weight:700;direction:ltr;overflow-wrap:anywhere}
#hk .feed{background:rgba(255,255,255,.05);border:1.5px solid rgba(255,215,100,.35);border-radius:14px;padding:10px 12px}
#hk .who{display:flex;justify-content:space-between;gap:8px;font-size:16px;border-bottom:1px solid rgba(255,215,100,.15);padding:3px 0}
#hk .ok{color:#7be0a0}#hk .bad{color:#ff9d8f}
#hk .share{display:flex;gap:12px;align-items:center;margin-top:10px}
#hk .qr{flex:none;width:150px;height:150px;background:#fff;border-radius:12px;padding:6px}#hk .qr svg{width:100%;height:100%;display:block}
#hk .sbtns{flex:1;display:grid;gap:6px}#hk .sbtns .ghost{margin:0;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center}
@media (max-width:620px){#hk .card{display:none!important}#hk .help{display:none!important}#hk .hud{font-size:13px;top:8px}#hk .banner{top:52px;width:92vw}
  #hk .hostPanel{width:100vw;top:auto;height:52vh;border-inline-start:0;border-top:2px solid rgba(201,168,76,.6)}}
`;

export default async function build(ctx) {
  const { scene, camera, controls, root } = ctx;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const params = new URLSearchParams(location.search);
  let L = localStorage.getItem('hk-lang') || params.get('lang') || 'he'; if (!UI[L]) L = 'he';
  const T = () => UI[L], IT = k => ITEMS[k][L];
  let MODE = (() => { try { return localStorage.getItem('hk-mode') === 'ezn' ? 'ezn' : 'full'; } catch (e) { return 'full'; } })();                                      // 'full' | 'ezn' (Women's Court only), comes from the game meta
  const pOf = k => (MODE === 'ezn' && P_EZN[k]) ? P_EZN[k][L] : IT(k).p;
  const whereOf = k => MODE === 'ezn' ? LOC_EZN[k].w[L] : IT(k).w;
  const START = () => MODE === 'ezn' ? { x: 220, y: 6, z: 0 } : { x: 268, y: 0, z: 0 };

  /* ================= DOM ================= */
  const st0 = document.createElement('style'); st0.textContent = CSS; document.head.appendChild(st0);
  const hk = document.createElement('div'); hk.id = 'hk'; document.body.appendChild(hk);
  hk.innerHTML = `
  <div class="start" id="hkStart"><div><h1 id="sTitle"></h1><div class="sub" id="sSub"></div><div class="cr" id="sCr"></div></div>
    <div class="form"><div class="langs" id="hkLangs"></div>
      <label for="hkName" id="lName"></label><input id="hkName" maxlength="24" autocomplete="given-name">
      <label for="hkCode" id="lCode"></label><input id="hkCode" inputmode="numeric" maxlength="10">
      <p id="sNote"></p><button class="big" id="hkGo"></button><label id="lMode"></label><div class="langs" id="hkModes"></div><button class="ghost" id="hkSolo"></button><button class="ghost" id="hkHostBtn"></button></div></div>
  <div class="hud" id="hkHud"></div>
  <div class="side" id="hkSide"><button class="btn" id="hkMap"></button><button class="btn" id="hkHint"></button><button class="btn" id="hkBoard"></button><button class="btn" id="hkHow"></button><button class="btn" id="hkStuck"></button></div>
  <div class="card" id="hkCard"></div>
  <div class="banner" id="hkBanner" role="status"></div>
  <button class="act" id="hkAct"></button>
  <div class="joy" id="hkJoy"><div class="knob" id="hkKnob"></div><span id="hkJoyT"></span></div>
  <div class="help" id="hkHelp"></div>
  <div class="hostPanel" id="hkHost"></div>
  <div class="toast" id="hkToast" role="status"></div>
  <div class="ov" id="hkOv" role="dialog" aria-modal="true"><div class="sheet" id="hkSheet"></div></div>`;
  const $ = id => document.getElementById(id);
  const hideOrig = on => { for (const id of ['tm-burger', 'tm-panel', 'tm-compass']) { const e = $(id); if (e) e.style.display = on ? 'none' : ''; } };
  hideOrig(true);
  controls.autoRotate = true; controls.autoRotateSpeed = 0.35;

  function applyLang() {
    const t = T(); hk.dir = LANGS[L].dir; hk.lang = L;
    $('sTitle').textContent = '🕎 ' + t.title; $('sSub').textContent = t.sub; $('sCr').textContent = t.credit;
    $('lName').textContent = t.name; $('hkName').placeholder = t.namePh; $('lCode').textContent = t.code; $('hkCode').placeholder = t.codePh;
    $('sNote').textContent = t.formNote; $('hkGo').textContent = t.go; $('hkHostBtn').textContent = t.host; $('hkSolo').textContent = t.solo; $('lMode').textContent = t.modeLbl;
    $('hkModes').innerHTML = [['full', t.modeFull], ['ezn', t.modeEzn]].map(([k, v]) => `<button data-m="${k}" class="${k === MODE ? 'on' : ''}">${v}</button>`).join('');
    $('hkModes').querySelectorAll('button').forEach(b => b.onclick = () => { MODE = b.dataset.m; try { localStorage.setItem('hk-mode', MODE); } catch (e) {} applyLang(); });
    $('hkLangs').innerHTML = Object.entries(LANGS).map(([k, v]) => `<button data-l="${k}" class="${k === L ? 'on' : ''}">${v.name}</button>`).join('');
    $('hkLangs').querySelectorAll('button').forEach(b => b.onclick = () => { L = b.dataset.l; try { localStorage.setItem('hk-lang', L); } catch (e) {} applyLang(); });
    $('hkMap').textContent = mapMode ? t.walk : t.map; $('hkHint').textContent = t.hint; $('hkBoard').textContent = t.board; $('hkHow').textContent = t.how; $('hkStuck').textContent = t.stuck;
    $('hkCard').innerHTML = t.card; $('hkAct').textContent = t.pick; $('hkJoyT').textContent = t.joy; $('hkHelp').textContent = t.help;
    for (const b of blockers) b.userData.msg = t[b.userData.key];
  }

  let toastT; const toast = m => { const el = $('hkToast'); el.textContent = m; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800); };
  let AC = null; const tone = (f, d, type = 'triangle', v = .16, w = 0) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t0 = AC.currentTime + w, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .05); } catch (e) {} };
  const ding = () => { tone(659, .5); tone(880, .6, 'triangle', .14, .1); tone(1319, .9, 'triangle', .12, .2); };

  /* ================= colliders from the model ================= */
  root.updateMatrixWorld(true);
  const COLL = [], sz = new THREE.Vector3();
  root.traverse(o => {
    if (!o.isMesh) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!mat || mat.transparent || mat.isMeshBasicMaterial) return;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    g.boundingBox.getSize(sz);
    if (Math.min(sz.x, sz.y, sz.z) < 0.5 && sz.y >= 7) return;          // door leaves, curtains, chains: passable
    COLL.push({ o, b: new THREE.Box3().setFromObject(o) });
  });
  const blockers = [];
  const addBlocker = (x1, x2, y1, y2, z1, z2, key = 'khk') => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.updateMatrixWorld(true); m.userData.key = key; m.userData.msg = UI[L][key];
    scene.add(m); COLL.push({ o: m, b: new THREE.Box3().setFromObject(m) }); blockers.push(m);
  };
  addBlocker(-46.4, -43.6, 22, 62, -10, 10);
  function eznBounds() {                                  // Women's Court only: close the gates and the fifteen steps
    addBlocker(224.5, 232, 6, 30, -6.5, 6.5, 'eznOnly');   // eastern gate
    addBlocker(154, 168, 6, 30, -70, -64.5, 'eznOnly');    // northern gate
    addBlocker(154, 168, 6, 30, 64.5, 70, 'eznOnly');      // southern gate
    addBlocker(93.5, 118, 6, 14, -24.5, 24.5, 'eznOnly');  // the fifteen steps up to Nikanor
  }
  let mapMode = false; applyLang();

  const near = (x, y, z, r) => { const out = []; for (const c of COLL) { const b = c.b; if (x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r && y + 6 > b.min.y && y - 4 < b.max.y) out.push(c.o); } return out; };
  const ray = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(), D = new THREE.Vector3();
  const floorAt = (x, y, z) => { ray.set(V.set(x, y + 1.4, z), DOWN); ray.far = 60; const h = ray.intersectObjects(near(x, y, z, .3), false)[0]; return h ? h.point.y : -28; };
  let lastMsg = 0;
  const blockedMove = (x, y, z, dx, dz) => {
    const Ln = Math.hypot(dx, dz); if (!Ln) return false; D.set(dx / Ln, 0, dz / Ln);
    const objs = near(x, y, z, Ln + 2);
    for (const hh of [1.5, 3.3]) { ray.set(V.set(x, y + hh, z), D); ray.far = Ln + 0.7; const h = ray.intersectObjects(objs, false)[0];
      if (h) { if (h.object.userData.msg && performance.now() - lastMsg > 3500) { lastMsg = performance.now(); toast(h.object.userData.msg); } return true; } }
    return false;
  };

  /* ================= jugs ================= */
  const jugHits = [], jugObj = {}, hitOf = {}, marks = {};
  function placeJugs() {
    const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const grain = (g, w, h, a) => { const d = g.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - .5) * a; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); };
    const clayT = cvs(256, 256, g => { g.fillStyle = '#c8864a'; g.fillRect(0, 0, 256, 256); for (let y = 30; y < 256; y += 34) { g.fillStyle = 'rgba(120,60,20,.35)'; g.fillRect(0, y, 256, 4); } grain(g, 256, 256, 26); });
    const crackT = cvs(256, 256, g => { g.fillStyle = '#8f8a74'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 30); g.strokeStyle = '#2b2418'; g.lineWidth = 4;
      for (let i = 0; i < 4; i++) { g.beginPath(); let x = 40 + Math.random() * 180, y = 30 + Math.random() * 90; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - .5) * 44; y += 10 + Math.random() * 16; g.lineTo(x, y); } g.stroke(); } });
    const sealT = cvs(128, 128, g => { const gr = g.createRadialGradient(50, 44, 8, 64, 64, 62); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(.6, '#f2b630'); gr.addColorStop(1, '#a8660c');
      g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#7a4708'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke();
      g.fillStyle = '#6a3a04'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('כ״ג', 64, 68); });
    const prof = [[0, 0], [.42, 0], [.62, .25], [.8, .75], [.78, 1.2], [.55, 1.6], [.28, 1.85], [.24, 2.3], [.34, 2.42], [.3, 2.5], [0, 2.5]].map(p => new THREE.Vector2(p[0], p[1]));
    const jg = new THREE.LatheGeometry(prof, 24), hG = new THREE.TorusGeometry(.32, .08, 8, 14, Math.PI);
    const clay = new THREE.MeshStandardMaterial({ map: clayT, roughness: .75 }), bad = new THREE.MeshStandardMaterial({ map: crackT, roughness: 1 });
    const sealM = new THREE.MeshStandardMaterial({ map: sealT, metalness: .5, roughness: .35 });
    const capM = new THREE.MeshStandardMaterial({ color: 0xf0c964, metalness: .8, roughness: .3 });
    const hitG = new THREE.SphereGeometry(1.5, 8, 6), hitM = new THREE.MeshBasicMaterial({ visible: false });
    const add = ([x, y, z], sealed, k) => {
      const fy = floorAt(x, y + 1, z); const gy = Math.abs(fy - y) < 2.5 ? fy : y;
      const g = new THREE.Group(); g.add(new THREE.Mesh(jg, sealed ? clay : bad));
      for (const s of [-1, 1]) { const h = new THREE.Mesh(hG, sealed ? clay : bad); h.position.set(s * .5, 1.95, 0); h.rotation.set(0, 0, s * -1.2); g.add(h); }
      if (sealed) {
        for (const s2 of [1, -1]) { const s = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), sealM); s.position.set(0, 1.05, s2 * .82); if (s2 < 0) s.rotation.y = Math.PI; g.add(s); }
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .18, 16), capM); cap.position.y = 2.58; g.add(cap);
      }
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.scale.setScalar(.65); g.position.set(x, gy, z); g.rotation.y = (Math.abs(k) * 2.3) % 6.28;
      if (!sealed && k % 3 === 0) { g.rotation.z = 1.5; g.position.y += .5; }
      scene.add(g);
      const h = new THREE.Mesh(hitG, hitM); h.position.set(x, gy + .9, z); h.userData = { k, sealed }; scene.add(h); jugHits.push(h);
      if (sealed) { jugObj[k] = g; hitOf[k] = h; }
    };
    ITEMS.forEach((it, k) => add(MODE === 'ezn' ? LOC_EZN[k].p : it.loc, true, k));
    (MODE === 'ezn' ? IMPURE_EZN : IMPURE).forEach((p, i) => add(p, false, -1 - i));
  }
  const markFound = k => { if (marks[k]) return; marks[k] = 1; jugObj[k].visible = false; const i = jugHits.indexOf(hitOf[k]); if (i >= 0) jugHits.splice(i, 1); if (nearJug && nearJug.k === k) { nearJug = null; $('hkAct').style.display = 'none'; } };
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 140, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd76e, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
  beacon.visible = false; scene.add(beacon);

  /* ================= kohen figures ================= */
  const KM = {
    white: new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: .85 }), skin: new THREE.MeshStandardMaterial({ color: 0xe0b089, roughness: .8 }),
    beard: new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 }), avnet: new THREE.MeshStandardMaterial({ color: 0x8e2f4a, roughness: .8 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xf0c964, metalness: .8, roughness: .3 }), blue: new THREE.MeshStandardMaterial({ color: 0x2b4bb5, roughness: .7 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: .9 }), leather: new THREE.MeshStandardMaterial({ color: 0x6b431f, roughness: .9 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0xa2702e, metalness: .9, roughness: .4 }), parch: new THREE.MeshStandardMaterial({ color: 0xead9b0, roughness: .9 }),
  };
  const P3 = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; return m; };
  function makeKohen(lv) {
    const g = new THREE.Group(), prop = LEVELS[lv].prop, gadol = prop === 'gadol';
    g.add(P3(new THREE.CylinderGeometry(.42, .62, 2.2, 14), KM.white, 0, 1.1, 0));          // kutonet
    g.add(P3(new THREE.CylinderGeometry(.36, .42, .7, 14), KM.white, 0, 2.5, 0));            // chest
    g.add(P3(new THREE.CylinderGeometry(.46, .46, .22, 14), KM.avnet, 0, 2.0, 0));          // avnet
    g.add(P3(new THREE.SphereGeometry(.3, 14, 10), KM.skin, 0, 3.12, 0));                   // head
    g.add(P3(new THREE.ConeGeometry(.2, .45, 8), KM.beard, 0, 2.86, .16, Math.PI));         // beard
    if (gadol) {
      g.add(P3(new THREE.CylinderGeometry(.46, .66, 1.9, 14), KM.blue, 0, 1.35, 0));        // me'il
      g.add(P3(new THREE.BoxGeometry(.7, .8, .1), KM.gold, 0, 2.45, .38));                 // ephod front
      const ch = P3(new THREE.BoxGeometry(.36, .36, .06), KM.gold, 0, 2.55, .45); g.add(ch); // choshen
      const cols = [0xb03030, 0x3aa05a, 0xd8c93a, 0x3a6ad8, 0x8a5a2b, 0xd87a3a, 0x9a3ad8, 0x3ad8c9, 0xd83a8a, 0xf5f0e6, 0x22224a, 0xc9c9d8];
      cols.forEach((c, i) => g.add(P3(new THREE.BoxGeometry(.07, .07, .03), new THREE.MeshStandardMaterial({ color: c, roughness: .3 }), -.08 + (i % 3) * .08, 2.68 - Math.floor(i / 3) * .08, .49)));
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(P3(new THREE.SphereGeometry(.05, 6, 6), i % 2 ? KM.gold : KM.blue, Math.cos(a) * .66, .45, Math.sin(a) * .66)); }
      g.add(P3(new THREE.CylinderGeometry(.3, .33, .38, 14), KM.white, 0, 3.45, 0));      // mitznefet
      g.add(P3(new THREE.BoxGeometry(.32, .08, .04), KM.gold, 0, 3.35, .3));              // tzitz
    } else {
      g.add(P3(new THREE.CylinderGeometry(.24, .32, .32, 12), KM.white, 0, 3.42, 0));      // migba'at
      g.add(P3(new THREE.TorusGeometry(.3, .07, 8, 16), KM.white, 0, 3.3, 0, Math.PI / 2));
    }
    if (prop === 'scroll') g.add(P3(new THREE.CylinderGeometry(.07, .07, .5, 8), KM.parch, .5, 1.9, .2, 0, 0, Math.PI / 2));
    if (prop === 'staff' || prop === 'keys2') g.add(P3(new THREE.CylinderGeometry(.05, .05, 3.2, 8), KM.wood, .62, 1.6, .1));
    if (prop === 'pouch') g.add(P3(new THREE.SphereGeometry(.2, 10, 8), KM.leather, .5, 1.7, .2));
    if (prop === 'keys' || prop === 'keys2') { const r = P3(new THREE.TorusGeometry(.16, .03, 6, 14), KM.bronze, -.5, 1.8, .15); g.add(r); g.add(P3(new THREE.BoxGeometry(.05, .3, .03), KM.bronze, -.5, 1.62, .15)); g.add(P3(new THREE.BoxGeometry(.05, .26, .03), KM.bronze, -.42, 1.64, .17)); }
    if (prop === 'sash') g.add(P3(new THREE.TorusGeometry(.42, .05, 8, 20, Math.PI), KM.gold, 0, 2.62, .05, -.3));
    return g;
  }
  const tagTex = (name, lvName, big) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = 'rgba(11,16,30,.82)'; const r = 30; g.beginPath(); g.moveTo(r, 4); g.arcTo(508, 4, 508, 156, r); g.arcTo(508, 156, 4, 156, r); g.arcTo(4, 156, 4, 4, r); g.arcTo(4, 4, 508, 4, r); g.fill();
    g.strokeStyle = big ? '#ffb340' : 'rgba(201,168,76,.8)'; g.lineWidth = 5; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9a8'; g.font = 'bold 58px Segoe UI, Arial'; g.fillText(name, 256, 62, 480);
    g.fillStyle = '#9fd0ff'; g.font = 'bold 34px Segoe UI, Arial'; g.fillText(lvName, 256, 122, 480);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const avatars = {}; // pid -> {g, body, tag, lv, n, tx, tz, ty, tyaw}
  function setAvatar(pid, p, isHost) {
    let a = avatars[pid]; const lv = levelOf(p.pts || 0);
    if (!a) { a = avatars[pid] = { g: new THREE.Group(), lv: -1, n: '' }; scene.add(a.g); a.g.position.set(+p.x || 0, +p.y || 0, +p.z || 0); }
    if (a.lv !== lv) { if (a.body) a.g.remove(a.body); a.body = makeKohen(lv); a.g.add(a.body); a.lv = lv; a.n = ''; }
    const nm = String(p.n || '').slice(0, 24);
    if (a.n !== nm + '|' + L) { if (a.tag) a.g.remove(a.tag); a.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(nm, LEVELS[lv].name[L], lv === 7), transparent: true, depthWrite: false, depthTest: !isHost, sizeAttenuation: !isHost })); a.tag.position.y = 4.6; a.g.add(a.tag); a.n = nm + '|' + L; }
    if (isHost) a.tag.scale.set(.2, .0625, 1); else a.tag.scale.set(3.4, 1.06, 1); a.body.scale.setScalar(isHost ? 4 : 1); a.tag.position.y = isHost ? 16 : 4.6;
    a.tx = +p.x || 0; a.ty = +p.y || 0; a.tz = +p.z || 0; a.tyaw = +p.yaw || 0; a.seen = performance.now();
  }
  function dropAvatar(pid) { const a = avatars[pid]; if (a) { scene.remove(a.g); delete avatars[pid]; } }
  const levelOf = pts => { let l = 0; LEVELS.forEach((x, i) => { if (pts >= x.min) l = i; }); return l; };

  /* ================= Firebase ================= */
  let db = null; try { db = getDatabase(initializeApp(firebaseConfig)); } catch (e) { console.error(e); }
  let code = '', pid = '', meRef = null, players = {}, unsub = null, isHost = false, playing = false, solo = false;
  const fresh = () => ({ n: '', c: {}, r: {}, a: {}, h: 0 });
  let st = fresh();
  const gPath = () => `games/${code}`;
  function listen() {
    if (!db) return; if (unsub) unsub();
    unsub = onValue(ref(db, gPath() + '/players'), snap => { players = snap.val() || {}; if (!isHost && players[pid]) mergeMe(players[pid]); tick(); syncAvatars(); });
  }
  function mergeMe(p) { // server state of me wins for claims/answers made on other devices; keep local otherwise
    for (const k of ['c', 'r', 'a']) st[k] = Object.assign({}, p[k] || {}, st[k]);
    st.h = Math.max(+p.h || 0, st.h);
  }
  const W = patch => { if (db && meRef) update(meRef, patch).catch(e => console.error(e)); };
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  function everyone() {
    const out = [];
    for (const [id, p] of Object.entries(players)) {
      if (!isHost && id === pid) continue;
      if (!p || typeof p.n !== 'string' || !p.n.trim()) continue;
      out.push({ id, n: p.n.slice(0, 24), c: obj(p.c), r: obj(p.r), a: obj(p.a), h: +p.h || 0, on: p.on !== false, me: false });
    }
    if (!isHost) out.push({ id: pid, n: st.n, c: st.c, r: st.r, a: st.a, h: st.h, on: true, me: true });
    return out;
  }
  const claimT = v => typeof v === 'number' ? v : (v ? Date.now() + 1e6 : 0);
  function owner(k, Lst) { let b = null; for (const p of Lst) { const t = claimT(p.c[k]); if (t && (!b || t < b.t || (t === b.t && p.id < b.p.id))) b = { t, p }; } return b && b.p; }
  function scores() {
    const Lst = everyone(), R = Lst.map(p => ({ ...p, jugs: 0, cor: 0, first: 0, tt: 0 }));
    for (let k = 0; k < N; k++) {
      const o = owner(k, Lst); if (o) R.find(x => x.id === o.id).jugs++;
      let f = null;
      for (const x of R) { const v = x.a[k]; if (Array.isArray(v) && +v[0] === ITEMS[k].a) { x.cor++; x.tt += +v[1] || 0; if (!f || +v[1] < +f.a[k][1]) f = x; } }
      if (f) f.first++;
    }
    R.forEach(x => { x.avg = x.cor ? x.tt / x.cor / 1000 : null; x.tot = Math.max(0, x.jugs * 10 + x.cor * 10 + x.first * 5 - x.h * 2); x.lv = levelOf(x.tot); });
    return R.sort((a, b) => b.tot - a.tot);
  }
  const foundCount = Lst => [...Array(N).keys()].filter(k => owner(k, Lst)).length;
  function syncAvatars() {
    const now = Date.now(), sc = scores(), ptsOf = {}; sc.forEach(x => { ptsOf[x.id] = x.tot; });
    const keep = new Set();
    for (const [id, p] of Object.entries(players)) {
      if (!isHost && id === pid) continue;
      if (!p || !p.n || p.on === false || (typeof p.t === 'number' && now - p.t > 120000)) continue;
      keep.add(id); setAvatar(id, { ...p, pts: ptsOf[id] || 0 }, isHost);
    }
    for (const id of Object.keys(avatars)) if (!keep.has(id)) dropAvatar(id);
  }

  /* ================= windows ================= */
  let modal = null, nearJug = null, myLv = 0, lastPts = -1;
  const ov = $('hkOv'), sheet = $('hkSheet');
  function show(kind, html) { modal = kind; sheet.innerHTML = html; sheet.dir = LANGS[L].dir; ov.classList.add('on'); sheet.scrollTop = 0; $('hkAct').style.display = 'none'; nearJug = null; }
  function hide() { modal = null; ov.classList.remove('on'); try { speechSynthesis.cancel(); } catch (e) {} tick(); }
  const rel = (p, k) => !!(p.r && p.r[k]);
  function tick() {
    if (isHost) return renderHost();
    const Lst = everyone(), sc = scores(), mine = sc.find(x => x.me), fc = foundCount(Lst), t = T();
    const pts = mine ? mine.tot : 0, lv = levelOf(pts);
    $('hkHud').textContent = `✨ ${pts} ${t.pts} · 🏺 ${fc}/${N} ${t.jugs} · 👳 ${LEVELS[lv].name[L]}` + (Lst.length > 1 ? ` · ${Lst.length} ${t.players}` : '');
    if (pts !== lastPts) { lastPts = pts; W({ pts, lv }); }
    for (let k = 0; k < N; k++) if (owner(k, Lst)) markFound(k);
    const reading = []; for (let k = 0; k < N; k++) { const o = owner(k, Lst); if (o && !o.me && !rel(o, k)) reading.push(t.reading(o.n, IT(k).t)); }
    const bn = $('hkBanner'); bn.textContent = reading[0] || ''; bn.style.display = reading.length && playing ? 'block' : 'none';
    if (!playing) return;
    // someone else found a jug and is reading: the game pauses for everyone until the question is released
    let pend = null; for (let k = 0; k < N; k++) { const o = owner(k, Lst); if (o && !o.me && !rel(o, k) && !st.a[k]) { pend = { k, o }; break; } }
    if (modal === 'pause' && (!pend || pend.k !== pauseK)) { modal = null; ov.classList.remove('on'); }
    if (pend && (!modal || modal === 'hint' || modal === 'how' || modal === 'board')) return pauseFor(pend.k, pend.o);
    if (modal === 'pause') return;
    if (lv > myLv && !modal) { myLv = lv; return levelUp(lv); } if (lv > myLv) return; myLv = Math.max(myLv, lv);
    if (modal) return;
    for (let k = 0; k < N; k++) { const o = owner(k, Lst); if (o && rel(o, k) && !st.a[k]) return question(k, o); }
    if (fc === N && !st.done) { st.done = 1; ding(); return board(true); }
  }
  setInterval(() => { if (playing || isHost) tick(); }, 1500);
  const say = html => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(html.replace(/<[^>]+>/g, '')); u.lang = LANGS[L].tts; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} };
  const passageHTML = (k, withSrc = true) => { const j = IT(k), t = T(); return `<div class="read"><p><b>${t.what}</b> ${pOf(k)}</p><div class="rebbe"><i>${t.lesson}</i>${j.r}</div>${withSrc ? `<span class="src">${t.sources} ${esc(ITEMS[k].src)}</span>` : ''}</div>`; };

  let pauseK = -1;
  function pauseFor(k, o) {
    const t = T(); pauseK = k; keysClear();
    show('pause', `<span class="tag">⏸ ${t.paused}</span><h2>${esc(t.pauseH(o.n))}</h2><p class="soft">${t.pauseNote}</p>
      <span class="tag">${k + 1}. ${esc(IT(k).t)}</span> <span class="soft">${PARTS[L][ITEMS[k].part]}</span>${passageHTML(k)}
      <p class="say">⏳ ${esc(t.pauseWait(o.n))}</p>`);
  }
  function levelUp(lv) {
    const t = T(), Lv = LEVELS[lv]; ding();
    show('lvl', `<span class="tag">👳 ${t.level} ${lv + 1}/8</span><h2>${esc(t.levelUp(lv + 1, Lv.name[L]))}</h2>
      <div class="lvl"><div class="n">${lv + 1}</div><div>${esc(Lv.desc[L])}</div></div>
      <span class="src">${esc(LEVEL_SRC)}</span><button class="big" id="hkX">${t.back}</button>`);
    $('hkX').onclick = hide;
  }
  function found(k) {
    const t = T();
    if (!st.c[k]) { st.c[k] = Date.now(); W({ ['c/' + k]: serverTimestamp() }); ding(); }
    show('read', `<div class="seal">${k + 1}</div><p class="say">${t.found}</p>
     <span class="tag">${k + 1}. ${esc(IT(k).t)}</span> <span class="soft">${PARTS[L][ITEMS[k].part]}</span>
     <p class="say" style="color:#9fd0ff">${t.readAloud}</p>${passageHTML(k)}
     <button class="ghost" id="hkSay">${t.say}</button><button class="big" id="hkRel">${t.release}</button>`);
    $('hkSay').onclick = () => say(t.what + ' ' + pOf(k) + ' ' + t.lesson + '. ' + IT(k).r);
    $('hkRel').onclick = () => { st.r[k] = true; W({ ['r/' + k]: true }); hide(); };
  }
  function question(k, o) {
    const j = IT(k), t = T(), t0 = performance.now();
    show('q', `<span class="tag">${t.qn(Object.keys(st.a).length + 1)} · ${esc(j.t)}</span>
     <p class="soft">${t.foundBy(o.me ? t.you : esc(o.n))}</p><h2>${j.q}</h2>
     <div class="opts">${j.o.map((x, i) => `<button class="ans" data-i="${i}">${x}</button>`).join('')}</div>
     <div class="res" id="hkRes" aria-live="polite"></div>
     <details><summary class="soft">${t.showText}</summary>${passageHTML(k, false)}</details>
     <button class="big" id="hkNx" hidden>${t.next}</button>`);
    sheet.querySelectorAll('.ans').forEach(b => b.onclick = () => {
      if (st.a[k]) return; const i = +b.dataset.i, ms = Math.round(performance.now() - t0); st.a[k] = [i, ms]; W({ ['a/' + k]: [i, ms] });
      sheet.querySelectorAll('.ans').forEach(x => { x.disabled = true; if (+x.dataset.i === ITEMS[k].a) x.classList.add('ok'); });
      if (i !== ITEMS[k].a) { b.classList.add('no'); tone(196, .35, 'sawtooth', .08); } else tone(880, .4);
      $('hkRes').innerHTML = i === ITEMS[k].a ? `<span class="ok">${t.right((ms / 1000).toFixed(1))}</span>` : `<span class="bad">${t.wrong}</span>`;
      $('hkNx').hidden = false; $('hkNx').onclick = hide;
    });
  }
  function boardHTML(final) {
    const R = scores(), Lst = everyone(), t = T();
    const best = (f, cmp) => { const c = R.filter(f); return c.length ? c.slice().sort(cmp)[0] : null; };
    const champ = R[0], jug = best(x => x.jugs > 0, (a, b) => b.jugs - a.jugs), cor = best(x => x.cor > 0, (a, b) => b.cor - a.cor),
      fast = best(x => x.avg != null, (a, b) => a.avg - b.avg), fst = best(x => x.first > 0, (a, b) => b.first - a.first);
    const cat = (lbl, p, val, big) => `<div class="cat${big ? ' big' : ''}"><small>${lbl}</small><b>${p ? esc(p.n) + (p.me ? t.meMark : '') : t.none}</b>${p ? `<small>${val(p)}</small>` : ''}</div>`;
    return `<div class="cats">${cat(final ? t.champ : t.first1, champ && champ.tot > 0 ? champ : null, p => t.ptsN(p.tot), true)}
      ${cat(t.mostJ, jug, p => t.jugsN(p.jugs))}${cat(t.mostC, cor, p => t.corN(p.cor))}
      ${cat(t.fast, fast, p => t.secAvg(p.avg.toFixed(1)))}${cat(t.firstC, fst, p => t.times(p.first))}</div>
     <table><thead><tr>${t.th.map(h => `<th>${h}</th>`).join('')}</tr></thead>
     <tbody>${R.map(p => `<tr class="${p.me ? 'me' : ''}"><td>${esc(p.n)}${p.me ? t.meMark : ''}</td><td>${esc(LEVELS[p.lv].name[L])}</td><td>${p.jugs}</td><td>${p.cor}</td><td>${p.first}</td><td>${p.tot}</td></tr>`).join('')}</tbody></table>
     <p class="soft">${t.foundOf(foundCount(Lst), N)}</p>`;
  }
  function board(final) {
    const t = T();
    show('board', `<span class="tag">${final ? t.allFound : t.boardTag}</span><h2>${final ? t.finalH(N) : t.leadH}</h2>
     ${final ? `<p>${t.finalP}</p>` : ''}${boardHTML(final)}${everyone().length < 2 && !solo ? `<p class="soft">${t.alone}</p>` : ''}
     <div class="row2"><button class="ghost" id="hkX">${final ? t.close : t.back}</button><button class="ghost" id="hkNew">${t.newRound}</button></div>`);
    $('hkX').onclick = hide;
    $('hkNew').onclick = () => { try { if (solo) localStorage.removeItem('hk-solo-' + MODE); else sessionStorage.removeItem('hk-pid-' + code); } catch (e) {} location.href = location.pathname; };
  }
  function how() {
    const t = T();
    show('how', `<span class="tag">${t.how}</span><h2>${t.howH}</h2>${t.howBody}
     <ul class="ranks">${LEVELS.map((l, i) => `<li><span>${i + 1}. ${esc(l.name[L])}</span><span>${l.min}+</span></li>`).join('')}</ul><span class="src">${esc(LEVEL_SRC)}</span>
     <table><tr><th>${t.tblWhat}</th><th>${t.tblPts}</th></tr>${t.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
     <p class="soft">${t.credit}</p><button class="big" id="hkX">${t.back}</button>`); $('hkX').onclick = hide;
  }

  /* ================= host screen ================= */
  function renderHost() {
    const Lst = everyone(), t = T(), url = location.origin + location.pathname + '?code=' + encodeURIComponent(code);
    const online = Lst.filter(p => p.on);
    let feed = `<p class="soft">${t.hostWait}</p>`;
    // newest event: a claim not yet released (reading), else the latest released question
    let latest = null;
    for (let k = 0; k < N; k++) { const o = owner(k, Lst); if (!o) continue; const ts = claimT(o.c[k]); if (!latest || ts > latest.ts) latest = { k, o, ts }; }
    if (latest) {
      const { k, o } = latest;
      if (!rel(o, k)) feed = `<h3>${esc(t.hostReading(o.n))}</h3><span class="tag">${k + 1}. ${esc(IT(k).t)}</span> <span class="soft">${PARTS[L][ITEMS[k].part]}</span>${passageHTML(k)}`;
      else {
        const j = IT(k), ans = Lst.filter(p => Array.isArray(p.a[k])).sort((a, b) => a.a[k][1] - b.a[k][1]);
        feed = `<span class="tag">${k + 1}. ${esc(j.t)}</span><h3>${t.hostQ}</h3><p><b>${j.q}</b></p>
          <ol>${j.o.map((x, i) => `<li class="${i === ITEMS[k].a ? 'ok' : ''}">${x}</li>`).join('')}</ol>
          <h3>${t.hostAns} (${ans.length}/${Lst.length})</h3>${ans.map(p => { const okA = +p.a[k][0] === ITEMS[k].a; return `<div class="who"><span>${esc(p.n)}</span><span class="${okA ? 'ok' : 'bad'}">${okA ? '✓' : '✗'} ${(p.a[k][1] / 1000).toFixed(1)}s</span></div>`; }).join('')}`;
      }
    }
    $('hkHost').innerHTML = `<h2>🕎 ${t.title}</h2><div class="join">${esc(t.hostJoin(code))}<small>${esc(url)}</small></div>
      <div class="share"><div class="qr" id="hkQR"></div><div class="sbtns">
        <button class="ghost" id="hkShare">${t.share}</button>
        <a class="ghost" id="hkWa" href="https://wa.me/?text=${encodeURIComponent(t.shareMsg(code, url))}" target="_blank" rel="noopener">${t.whatsapp}</a>
        <button class="ghost" id="hkCopy">${t.copy}</button></div></div>
      <p class="soft">👳 ${online.length} ${t.players} · 🏺 ${foundCount(Lst)}/${N} ${t.jugs}</p>
      <h3>${t.hostFeed}</h3><div class="feed">${feed}</div><h3>${t.boardTag}</h3>${boardHTML(foundCount(Lst) === N)}
      <button class="ghost" id="hkReset">${t.hostNew}</button>`;
    $('hkReset').onclick = () => { if (confirmReset()) startHost(true, MODE); };
    drawQR(url);
    $('hkCopy').onclick = async () => { try { await navigator.clipboard.writeText(url); toast(t.copied); } catch (e) { prompt('', url); } };
    $('hkShare').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: t.title, text: t.shareMsg(code, ''), url }); } catch (e) {} } else $('hkWa').click(); };
  }
  let qrLib = null, qrSvg = '', qrUrl = '';
  function drawQR(url) {
    const el = $('hkQR'); if (!el) return;
    if (qrUrl === url && qrSvg) { el.innerHTML = qrSvg; return; }
    const make = () => { try { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); qrSvg = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); qrUrl = url; const e2 = $('hkQR'); if (e2) e2.innerHTML = qrSvg; } catch (e) {} };
    if (window.qrcode) return make();
    if (!qrLib) { qrLib = document.createElement('script'); qrLib.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; document.head.appendChild(qrLib); }
    qrLib.addEventListener('load', make, { once: true });
  }
  let resetArm = 0; const confirmReset = () => { if (performance.now() - resetArm < 4000) return true; resetArm = performance.now(); toast(T().hostResetQ); return false; };
  const getMeta = async c => { try { const sn = await get(ref(db, `games/${c}/meta`)); return sn.exists() ? (sn.val() || {}) : null; } catch (e) { console.error(e); return null; } };
  const gameExists = async c => !!(await getMeta(c));
  async function newGameCode(mode) {
    for (let i = 0; i < 8; i++) {
      const c = String(100000 + Math.floor(Math.random() * 900000));
      if (!(await gameExists(c))) { await set(ref(db, `games/${c}/meta`), { created: serverTimestamp(), mode }); return c; }
    }
    throw new Error('no free code');
  }
  async function startHost(fresh, mode) {
    let c = ''; try { c = fresh ? '' : (sessionStorage.getItem('hk-host-code') || ''); } catch (e) {}
    let meta = c ? await getMeta(c) : null;
    if (c && (!meta || (mode && (meta.mode || 'full') !== mode))) { c = ''; meta = null; }
    MODE = (meta && meta.mode) || mode || MODE;
    try { if (!c) c = await newGameCode(MODE); } catch (e) { return toast('Firebase: ' + (e.message || e)); }
    code = c; try { sessionStorage.setItem('hk-host-code', code); } catch (e) {}
    if (isHost) { players = {}; for (const id of Object.keys(avatars)) dropAvatar(id); listen(); renderHost(); return; }
    isHost = true; $('hkStart').style.display = 'none'; $('hkHost').style.display = 'block';
    controls.autoRotate = false; controls.enabled = true; camera.near = .5; camera.updateProjectionMatrix();
    ctx.flyTo(MODE === 'ezn' ? [215, 190, 150] : [190, 330, 190], MODE === 'ezn' ? [160, 0, 0] : [95, 0, 10], 1800); setLabelScale(1.6); listen(); renderHost();
  }

  /* ================= player ================= */
  const P = { x: 268, y: 0, z: 0, yaw: Math.PI / 2, pitch: 0, dest: null }, EYE = 3.4, SPEED = 15;
  const SAFE = { x: 268, y: 0, z: 0 }; let safeT = 0;
  function unstuck() { P.x = SAFE.x; P.y = SAFE.y; P.z = SAFE.z; P.dest = null; if (floorAt(P.x, P.y, P.z) < P.y - 2.5 || P.y < -5) { const s0 = START(); P.x = s0.x; P.z = s0.z; P.y = s0.y; } }
  const lblGroup = root.getObjectByName('labels');
  const lbls = lblGroup ? lblGroup.children.map(sp => ({ sp, s: sp.scale.clone() })) : [];
  const setLabelScale = f => { for (const l of lbls) l.sp.scale.copy(l.s).multiplyScalar(f); };
  const joy = { x: 0, y: 0 }, keys = {};
  function keysClear() { for (const k in keys) keys[k] = 0; P.dest = null; }
  addEventListener('keydown', e => { if (!playing || modal) return; keys[e.code] = 1; if (e.code === 'KeyE' && nearJug) onJug(nearJug.k, nearJug.sealed); });
  addEventListener('keyup', e => { keys[e.code] = 0; });
  {
    const jb = $('hkJoy'), jk = $('hkKnob'); let jid = null;
    const setJ = e => { const r = jb.getBoundingClientRect(); let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const Ln = Math.hypot(dx, dy); if (Ln > 1) { dx /= Ln; dy /= Ln; }
      joy.x = dx; joy.y = dy; jk.style.transform = `translate(${dx * 36}px,${dy * 36}px)`; P.dest = null; };
    jb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); jid = e.pointerId; jb.setPointerCapture(e.pointerId); setJ(e); });
    jb.addEventListener('pointermove', e => { if (e.pointerId === jid) setJ(e); });
    const end = () => { jid = null; joy.x = joy.y = 0; jk.style.transform = ''; }; jb.addEventListener('pointerup', end); jb.addEventListener('pointercancel', end);
  }
  const cv = ctx.renderer ? ctx.renderer.domElement : document.getElementById('c');
  {
    let id = null, lx = 0, ly = 0, moved = 0, t0 = 0;
    cv.addEventListener('pointerdown', e => { if (!playing || mapMode || id !== null) return; id = e.pointerId; lx = e.clientX; ly = e.clientY; moved = 0; t0 = performance.now(); });
    addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) { P.yaw -= dx * .0045; P.pitch = Math.max(-1.2, Math.min(1.1, P.pitch - dy * .0038)); } });
    const up = e => { if (e.pointerId !== id) return; id = null; if (moved < 10 && performance.now() - t0 < 600) tap(e); };
    addEventListener('pointerup', up); addEventListener('pointercancel', e => { if (e.pointerId === id) id = null; });
    const rr = new THREE.Raycaster(), v2 = new THREE.Vector2();
    function tap(e) {
      if (modal) return;
      const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); rr.setFromCamera(v2, camera);
      const h = rr.intersectObjects(jugHits, false)[0];
      const s = rr.intersectObjects(near(P.x, P.y, P.z, 120), false)[0];
      if (h && (!s || h.distance < s.distance + 2)) { if (h.distance < 14) return onJug(h.object.userData.k, h.object.userData.sealed); P.dest = { x: h.point.x, z: h.point.z }; return toast(T().walking); }
      if (s && s.point.y < P.y + 2) P.dest = { x: s.point.x, z: s.point.z };
    }
  }
  function onJug(k, sealed) {
    if (modal || !playing) return; const t = T();
    if (!sealed) { tone(196, .3, 'sawtooth', .07); return toast(t.impure); }
    const o = owner(k, everyone());
    if (o && !o.me) return toast(t.taken(o.n));
    if (beacon.visible && beacon.userData.k === k) beacon.visible = false;
    found(k);
  }
  $('hkAct').onclick = () => { if (nearJug) onJug(nearJug.k, nearJug.sealed); };

  function setMap(on) {
    mapMode = on; $('hkMap').classList.toggle('on', on); $('hkMap').textContent = on ? T().walk : T().map;
    $('hkJoy').style.display = on ? 'none' : 'block'; $('hkAct').style.display = 'none';
    meAvatar.visible = on; setLabelScale(on ? 1 : .2);
    if (on) { controls.enabled = true; controls.autoRotate = false; camera.near = .5; camera.updateProjectionMatrix(); ctx.flyTo([P.x + 60, 260, P.z + 150], [P.x, 0, P.z], 1400); }
    else { controls.enabled = false; camera.near = .2; camera.updateProjectionMatrix(); }
  }
  let meAvatar = new THREE.Group(); scene.add(meAvatar); meAvatar.visible = false;
  $('hkMap').onclick = () => { if (playing && !modal) setMap(!mapMode); };
  $('hkHint').onclick = () => {
    if (!playing || modal) return; const t = T(), Lst = everyone(), left = [...Array(N).keys()].filter(k => !owner(k, Lst));
    if (!left.length) return toast(t.allDone);
    const k = left[Math.floor(Math.random() * left.length)]; st.h++; W({ h: st.h }); tick();
    const p = jugObj[k].position; beacon.position.set(p.x, p.y + 70, p.z); beacon.userData.k = k; beacon.userData.t = performance.now(); beacon.visible = true;
    show('hint', `<span class="tag">${t.hint}</span><h2>${t.hintH}</h2><p>${t.hintP(whereOf(k))}</p><p class="soft">${t.hintNote}</p><button class="big" id="hkX">${t.hintGo}</button>`);
    $('hkX').onclick = hide;
  };
  $('hkBoard').onclick = () => { if (playing && !modal) board(false); };
  $('hkHow').onclick = () => { if (playing && !modal) how(); };
  $('hkStuck').onclick = () => { if (playing && !modal && !mapMode) { unstuck(); toast(T().unstuck); } };

  try { const last = JSON.parse(localStorage.getItem('hk-last') || '{}') || {}; $('hkName').value = last.n || ''; $('hkCode').value = params.get('code') || last.code || ''; } catch (e) {}
  $('hkHostBtn').onclick = () => startHost(false, MODE);
  $('hkGo').onclick = async () => {
    const t = T(), n = $('hkName').value.trim().slice(0, 24); if (!n) { $('hkName').focus(); return toast(t.needName); }
    code = $('hkCode').value.replace(/\D/g, '').slice(0, 10); if (!code) { $('hkCode').focus(); return toast(t.needCode); }
    const meta = db ? await getMeta(code) : {};
    if (!meta) { $('hkCode').focus(); return toast(t.noGame); }
    MODE = meta.mode === 'ezn' ? 'ezn' : 'full';
    startPlaying(n);
  };
  $('hkSolo').onclick = () => {                       // single player: no code, no database, no other players
    const t = T(); solo = true; code = ''; pid = 'me';
    const n = $('hkName').value.trim().slice(0, 24) || t.you;
    try { const saved = JSON.parse(localStorage.getItem('hk-solo-' + MODE) || 'null'); if (saved) st = Object.assign(fresh(), saved); } catch (e) {}
    startPlaying(n);
  };
  function startPlaying(n) {
    const t = T();
    placeJugs(); if (MODE === 'ezn') eznBounds();
    { const s0 = START(); P.x = s0.x; P.y = s0.y; P.z = s0.z; SAFE.x = s0.x; SAFE.y = s0.y; SAFE.z = s0.z; }
    // one player per tab: the id lives in sessionStorage (survives a reload, not shared between tabs)
    if (!solo) try { pid = sessionStorage.getItem('hk-pid-' + code) || ''; if (pid) { const saved = JSON.parse(localStorage.getItem('hk-' + code + '-' + pid) || 'null'); if (saved) st = Object.assign(fresh(), saved); } } catch (e) {}
    if (!pid) pid = 'p' + Math.random().toString(36).slice(2, 10);
    if (!solo) try { sessionStorage.setItem('hk-pid-' + code, pid); } catch (e) {}
    st.n = n;
    const persist = () => { try { localStorage.setItem(solo ? 'hk-solo-' + MODE : 'hk-' + code + '-' + pid, JSON.stringify(st)); if (n !== t.you) localStorage.setItem('hk-last', JSON.stringify({ n, code: solo ? (JSON.parse(localStorage.getItem('hk-last') || '{}').code || '') : code })); } catch (e) {} };
    persist(); setInterval(persist, 3000);
    if (db && !solo) { meRef = ref(db, `games/${code}/players/${pid}`); W({ n, lang: L, on: true, x: P.x, y: P.y, z: P.z, yaw: P.yaw, t: serverTimestamp() }); onDisconnect(ref(db, `games/${code}/players/${pid}/on`)).set(false); }
    $('hkStart').style.display = 'none';
    for (const id of ['hkHud', 'hkJoy', 'hkHelp', 'hkCard']) $(id).style.display = 'block'; $('hkSide').style.display = 'flex';
    controls.autoRotate = false; controls.enabled = false; camera.near = .2; camera.fov = innerWidth < innerHeight ? 72 : 62; camera.updateProjectionMatrix();
    setLabelScale(.2); P.y = floorAt(P.x, P.y + 2, P.z); playing = true; tone(523, .4); if (!solo) listen(); tick();
    toast(t.welcome);
  }

  /* ================= per-frame ================= */
  let last = performance.now(), lastPub = 0, pubKey = '';
  ctx.animated.push(t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (beacon.visible) { beacon.material.opacity = .25 + .12 * Math.sin(t * .005); if (t - beacon.userData.t > 40000) beacon.visible = false; }
    for (const a of Object.values(avatars)) {      // smooth other players
      if (Math.hypot(a.tx - a.g.position.x, a.tz - a.g.position.z) > 25) a.g.position.set(a.tx, a.ty, a.tz);   // far away: jump
      const k = Math.min(1, dt * 6); a.g.position.x += (a.tx - a.g.position.x) * k; a.g.position.y += (a.ty - a.g.position.y) * k; a.g.position.z += (a.tz - a.g.position.z) * k;
      let d = a.tyaw + Math.PI - a.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.g.rotation.y += d * k;
    }
    if (!playing) return;
    if (mapMode) { if (!meAvatar.children.length || meAvatar.userData.lv !== myLv) { meAvatar.clear(); const b = makeKohen(myLv); b.scale.setScalar(2.4); meAvatar.add(b); const ar = new THREE.Mesh(new THREE.ConeGeometry(3, 7, 4), new THREE.MeshBasicMaterial({ color: 0xff4433 })); ar.rotation.x = Math.PI; ar.position.y = 16; meAvatar.add(ar); meAvatar.userData.lv = myLv; }
      meAvatar.position.set(P.x, P.y, P.z); meAvatar.rotation.y = P.yaw + Math.PI; return; }
    if (!modal) {
      let f = 0, s = 0, turn = 0;
      if (keys.ArrowUp || keys.KeyW) f += 1; if (keys.ArrowDown || keys.KeyS) f -= 1; if (keys.KeyA) s -= 1; if (keys.KeyD) s += 1;
      if (keys.ArrowLeft) turn += 1; if (keys.ArrowRight) turn -= 1;
      f -= joy.y; turn -= joy.x * .85; P.yaw += turn * dt * 1.7;
      let mx = 0, mz = 0;
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
      if (P.dest) { const dx = P.dest.x - P.x, dz = P.dest.z - P.z, Ln = Math.hypot(dx, dz);
        if (Ln < 1.5) P.dest = null; else { const want = Math.atan2(-dx, -dz); let d = want - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * 4); const sp = Math.min(SPEED * dt, Ln); mx = dx / Ln * sp; mz = dz / Ln * sp; } }
      else if (f || s) { const k = SPEED * dt; mx = (fx * f + rx * s) * k; mz = (fz * f + rz * s) * k; }
      if (mx || mz) {
        const can = (dx, dz) => !blockedMove(P.x, P.y, P.z, dx, dz) && floorAt(P.x + dx, P.y, P.z + dz) > P.y - 2.5;   // no walking off ledges
        if (can(mx, mz)) { P.x += mx; P.z += mz; }
        else if (mx && can(mx, 0)) P.x += mx;
        else if (mz && can(0, mz)) P.z += mz;
        else P.dest = null;
      }
      if (MODE === 'ezn') { P.x = Math.max(96, Math.min(226.5, P.x)); P.z = Math.max(-65.5, Math.min(65.5, P.z)); }
      if (P.y < -5) unstuck();                              // fell below the Temple Mount: bring back
      else if (P.y > -1 && !blockedMove(P.x, P.y, P.z, .01, 0) && t - safeT > 1000) { safeT = t; SAFE.x = P.x; SAFE.y = P.y; SAFE.z = P.z; }
      const fl = floorAt(P.x, P.y, P.z);
      P.y += (fl - P.y) * Math.min(1, dt * (fl < P.y ? 7 : 16));
      let best = null, bd = 4.2;
      for (const h of jugHits) { const d = Math.hypot(P.x - h.position.x, P.z - h.position.z); if (d < bd && Math.abs(h.position.y - (P.y + 1)) < 3) { bd = d; best = h.userData; } }
      const ab = $('hkAct');
      if (best) { if (!nearJug || nearJug.k !== best.k) { nearJug = best; ab.style.display = 'block'; } } else if (nearJug) { nearJug = null; ab.style.display = 'none'; }
    }
    // publish my position (≈3 times a second, only when it changed)
    const pk = `${P.x.toFixed(1)},${P.z.toFixed(1)},${P.yaw.toFixed(2)}`;
    if (t - lastPub > 330 && pk !== pubKey) { lastPub = t; pubKey = pk; W({ x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(3), t: serverTimestamp(), on: true }); }
    camera.position.set(P.x, P.y + EYE, P.z);
    camera.rotation.set(P.pitch, P.yaw, 0, 'YXZ');
  });
  window.__hk = { P, floorAt, tick, onJug, ITEMS, blockedMove, get players() { return players; }, set players(v) { players = v; tick(); syncAvatars(); }, avatars };
}
