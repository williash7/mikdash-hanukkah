// ui.js — DOM overlay: label sprites, Hebrew control panel, compass.
// The ONLY module allowed to touch the DOM. Runs last, after all builders.
import * as THREE from 'three';

/* ---------------- label sprite from canvas ---------------- */
function makeLabelSprite(text, size) {
  const font = '600 48px "Segoe UI", Arial';
  const pad = 26;
  const cv = document.createElement('canvas');
  let c = cv.getContext('2d');
  c.font = font;
  const tw = Math.max(8, Math.ceil(c.measureText(text).width));
  cv.width = tw + pad * 2;
  cv.height = 48 + pad * 2;
  c = cv.getContext('2d'); // resizing resets state
  c.font = font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const cx = cv.width / 2, cy = cv.height / 2;
  c.fillStyle = 'rgba(0,0,0,.85)';
  for (const o of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) c.fillText(text, cx + o[0], cy + o[1]);
  c.fillStyle = '#f3dc9a';
  c.fillText(text, cx, cy);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthTest: true, depthWrite: false,
  }));
  const hAmot = (size || 4) * cv.height / 48; // 48px of text ≈ `size` amot
  spr.scale.set(hAmot * cv.width / cv.height, hAmot, 1);
  return spr;
}

/* ---------------- viewpoint + info data ---------------- */
const GENERAL = { pos: [430, 190, 240], target: [0, 30, 0] };
const VIEWS = [
  { key: '__general', label: 'מבט כללי' },
  { key: 'harHabayit', label: 'הר הבית' },
  { key: 'shushanGate', label: 'שער שושן' },
  { key: 'royalStoa', label: 'הסטיו המלכותי' },
  { key: 'ezratNashim', label: 'עזרת נשים' },
  { key: 'nikanor', label: 'שער ניקנור' },
  { key: 'azarah', label: 'העזרה' },
  { key: 'mizbeach', label: 'המזבח' },
  { key: 'heichalFront', label: 'ההיכל' },
  { key: 'ulam', label: 'האולם', interior: true },
  { key: 'kodesh', label: 'הקודש', interior: true },
  { key: 'kodeshHakodashim', label: 'קודש הקדשים', interior: true },
];
const INFO = {
  __general: 'מודל בית המקדש השני על פי מסכת מידות, יוסף בן מתתיהו ומחקר ארכיאולוגי.',
  harHabayit: 'הר הבית — חמש מאות אמה על חמש מאות אמה (מידות ב, א). רוב השטח הפתוח מן הדרום.',
  shushanGate: 'השער המזרחי של הר הבית, שעליו צורת שושן הבירה (מידות א, ג).',
  royalStoa: 'הסטיו המלכותי שבנה הורדוס בדרום ההר — בזיליקה בת ארבע שורות של עמודים (קדמוניות טו).',
  ezratNashim: 'מאה שלושים וחמש על מאה שלושים וחמש, וארבע לשכות בארבע מקצועותיה (מידות ב, ה).',
  nikanor: 'שערי נחושת קלל שהביא ניקנור מאלכסנדריה, ונעשו בהם נסים (יומא לח).',
  azarah: 'העזרה — מאה שמונים ושבע על מאה שלושים וחמש אמה (מידות ה, א). בה עזרת ישראל ועזרת הכהנים.',
  mizbeach: 'מזבח העולה — שלושים ושתיים על שלושים ושתיים אמה (מידות ג, א). הקו האדום — חוט הסקרא.',
  heichalFront: 'מאה על מאה על רום מאה (מידות ד, ו). צר מאחוריו ורחב מלפניו — דומה לארי.',
  ulam: 'האולם — רוחבו מאה אמה ורומו מאה (מידות ד, ז). מעל פתחו גפן של זהב.',
  kodesh: 'הקודש — ארבעים אמה אורכו, ובו המנורה בדרום, השולחן בצפון ומזבח הזהב באמצע (יומא לג).',
  kodeshHakodashim: 'לפני ולפנים. בבית שני לא היה בו ארון — אבן השתייה בלבד (יומא ה, ב).',
};

const CSS = `
#tm-burger{position:fixed;top:12px;right:12px;z-index:31;width:38px;height:38px;border-radius:50%;
  background:rgba(12,16,24,.82);border:1px solid rgba(201,168,76,.45);color:#e8c96a;font-size:18px;
  cursor:pointer;backdrop-filter:blur(6px);line-height:1;display:flex;align-items:center;justify-content:center}
#tm-burger:hover{background:rgba(30,36,48,.9)}
#tm-panel{position:fixed;top:58px;right:12px;z-index:30;width:230px;max-height:86vh;overflow-y:auto;
  direction:rtl;text-align:right;background:rgba(12,16,24,.82);border:1px solid rgba(201,168,76,.45);
  border-radius:12px;backdrop-filter:blur(8px);color:#e8dcae;
  font:13px 'Segoe UI',Arial,sans-serif;padding:12px 14px;box-sizing:border-box}
#tm-panel .t{font-size:17px;font-weight:600;color:#f3dc9a}
#tm-panel .s{font-size:11px;color:#b9ac82;margin-bottom:8px}
#tm-panel .sec{font-size:12px;font-weight:600;color:#c9a84c;margin:10px 0 5px;
  border-bottom:1px solid rgba(201,168,76,.25);padding-bottom:2px}
#tm-views{display:grid;grid-template-columns:1fr 1fr;gap:5px}
#tm-views button{background:rgba(201,168,76,.10);border:1px solid rgba(201,168,76,.32);color:#e8dcae;
  border-radius:6px;padding:5px 3px;font:12px 'Segoe UI',Arial,sans-serif;cursor:pointer}
#tm-views button:hover{background:rgba(201,168,76,.28)}
#tm-views button.on{background:rgba(201,168,76,.42);color:#fff2c8;border-color:rgba(201,168,76,.7)}
#tm-panel label.row{display:flex;align-items:center;gap:7px;margin:5px 0;cursor:pointer;user-select:none}
#tm-panel label.row input{accent-color:#c9a84c;margin:0}
#tm-info{margin-top:10px;padding:8px;background:rgba(201,168,76,.08);border:1px solid rgba(201,168,76,.2);
  border-radius:8px;font-size:12px;line-height:1.55;color:#ddd2a8;min-height:44px}
#tm-foot{margin-top:8px;font-size:10px;color:#9a8f6c;text-align:center}
#tm-compass{position:fixed;bottom:14px;left:14px;z-index:30;width:46px;height:46px;border-radius:50%;
  background:rgba(12,16,24,.75);border:1px solid rgba(201,168,76,.45);backdrop-filter:blur(6px);
  display:flex;align-items:center;justify-content:center;pointer-events:none}
#tm-rotor{display:flex;flex-direction:column;align-items:center;line-height:1;will-change:transform}
#tm-rotor .a{color:#e2544a;font-size:14px}
#tm-rotor .n{color:#e8dcae;font-size:11px;font-weight:600;margin-top:1px}
`;

/* ---------------- main ---------------- */
export default async function build(ctx) {
  try {
    /* ---- 1. label sprites ---- */
    const labelGroup = new THREE.Group();
    labelGroup.name = 'labels';
    for (const l of (Array.isArray(ctx.labels) ? ctx.labels : [])) {
      try {
        if (!l || !l.text) continue;
        const spr = makeLabelSprite(String(l.text), l.size);
        spr.position.set(l.x || 0, l.y || 0, l.z || 0);
        labelGroup.add(spr);
      } catch (_) { /* skip bad label */ }
    }
    if (ctx.root && ctx.root.add) ctx.root.add(labelGroup);

    /* ---- cutaway state ---- */
    let cutOn = false;
    let cutBox = null;
    function setCutaway(on) {
      cutOn = !!on;
      for (const m of (Array.isArray(ctx.cutaway) ? ctx.cutaway : [])) {
        if (m) m.visible = !cutOn;
      }
      for (const m of (Array.isArray(ctx.interiorOnly) ? ctx.interiorOnly : [])) {
        if (m) m.visible = cutOn;
      }
      if (cutBox) cutBox.checked = cutOn;
    }
    setCutaway(false); // hide interiorOnly meshes on load

    /* ---- 2. DOM: style + panel + burger + compass ---- */
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const burger = document.createElement('button');
    burger.id = 'tm-burger';
    burger.textContent = '✕';
    burger.title = 'הצג/הסתר לוח בקרה';
    document.body.appendChild(burger);

    const panel = document.createElement('div');
    panel.id = 'tm-panel';
    document.body.appendChild(panel);

    const title = document.createElement('div');
    title.className = 't';
    title.textContent = 'בית המקדש השני';
    const sub = document.createElement('div');
    sub.className = 's';
    sub.textContent = 'על פי מסכת מידות';
    panel.appendChild(title);
    panel.appendChild(sub);

    burger.addEventListener('click', () => {
      const hidden = panel.style.display === 'none';
      panel.style.display = hidden ? '' : 'none';
      burger.textContent = hidden ? '✕' : '☰';
    });
    // start collapsed on narrow screens
    if (window.innerWidth < 640) {
      panel.style.display = 'none';
      burger.textContent = '☰';
    }

    /* ---- info box (created early so view buttons can update it) ---- */
    const infoBox = document.createElement('div');
    infoBox.id = 'tm-info';
    infoBox.textContent = INFO.__general;

    /* ---- 2a. viewpoint buttons ---- */
    const secViews = document.createElement('div');
    secViews.className = 'sec';
    secViews.textContent = 'מבטים';
    panel.appendChild(secViews);
    const grid = document.createElement('div');
    grid.id = 'tm-views';
    panel.appendChild(grid);

    const fly = (typeof ctx.flyTo === 'function') ? ctx.flyTo : function () {};
    const fps = (ctx.shared && ctx.shared.flyPoints) ? ctx.shared.flyPoints : {};
    const btns = [];
    for (const v of VIEWS) {
      const fp = (v.key === '__general') ? GENERAL : fps[v.key];
      if (!fp || !Array.isArray(fp.pos) || !Array.isArray(fp.target)) continue; // skip missing
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = v.label;
      b.addEventListener('click', () => {
        try {
          if (v.interior && !cutOn) setCutaway(true);
          fly(fp.pos, fp.target);
        } catch (_) {}
        infoBox.textContent = INFO[v.key] || INFO.__general;
        for (const o of btns) o.classList.remove('on');
        b.classList.add('on');
      });
      grid.appendChild(b);
      btns.push(b);
    }
    if (btns.length) btns[0].classList.add('on');

    /* ---- 2b. toggles ---- */
    const secTog = document.createElement('div');
    secTog.className = 'sec';
    secTog.textContent = 'תצוגה';
    panel.appendChild(secTog);

    function toggleRow(text, checked, onChange) {
      const lab = document.createElement('label');
      lab.className = 'row';
      const inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.checked = !!checked;
      inp.addEventListener('change', () => { try { onChange(inp.checked); } catch (_) {} });
      const span = document.createElement('span');
      span.textContent = text;
      lab.appendChild(inp);
      lab.appendChild(span);
      panel.appendChild(lab);
      return inp;
    }

    cutBox = toggleRow('חתך פנים (הצג את פנים ההיכל)', false, on => setCutaway(on));
    toggleRow('תוויות', true, on => { labelGroup.visible = on; });
    toggleRow('סיבוב איטי', false, on => {
      if (ctx.controls) {
        ctx.controls.autoRotate = on;
        ctx.controls.autoRotateSpeed = 0.4;
      }
    });

    /* ---- 2c. info box + footer ---- */
    panel.appendChild(infoBox);
    const foot = document.createElement('div');
    foot.id = 'tm-foot';
    foot.textContent = 'גרור לסיבוב · גלגלת לזום · קליק ימני להזזה';
    panel.appendChild(foot);

    /* ---- 3. compass ---- */
    const compass = document.createElement('div');
    compass.id = 'tm-compass';
    const rotor = document.createElement('div');
    rotor.id = 'tm-rotor';
    const arrow = document.createElement('div');
    arrow.className = 'a';
    arrow.textContent = '▲';
    const north = document.createElement('div');
    north.className = 'n';
    north.textContent = 'צ';
    rotor.appendChild(arrow);
    rotor.appendChild(north);
    compass.appendChild(rotor);
    document.body.appendChild(compass);

    if (Array.isArray(ctx.animated) && ctx.camera && ctx.controls && ctx.controls.target) {
      ctx.animated.push(function () {
        const az = Math.atan2(
          ctx.camera.position.x - ctx.controls.target.x,
          ctx.camera.position.z - ctx.controls.target.z
        );
        rotor.style.transform = 'rotate(' + (az * 180 / Math.PI + 180).toFixed(2) + 'deg)';
      });
    }
  } catch (e) {
    // never throw — UI failure must not break the scene
    if (typeof console !== 'undefined') console.error('[ui.js]', e);
  }
}
