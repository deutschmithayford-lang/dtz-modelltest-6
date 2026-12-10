// Rendert die Folien aus slides.json als PNG (1920x1080) in den YAPA-Farben.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const slides = JSON.parse(fs.readFileSync(path.join(dir, 'slides.json'), 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css = `
*{box-sizing:border-box;margin:0}
body{width:1920px;height:1080px;font-family:Inter,'DejaVu Sans',sans-serif;background:#f4f7fb;color:#12355b;overflow:hidden;position:relative}
.top{height:120px;background:#12355b;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 80px}
.brand{font-size:40px;font-weight:800;letter-spacing:.5px}.brand span{color:#f28c28}
.area{font-size:28px;opacity:.9;max-width:1150px;text-align:right;line-height:1.25}
.stripe{height:10px;background:#f28c28}
.main{position:absolute;top:130px;bottom:80px;left:110px;right:110px;display:flex;flex-direction:column;justify-content:center}
.scene{font-size:28px;font-weight:700;color:#f28c28;text-transform:uppercase;letter-spacing:2px}
h1{font-size:70px;line-height:1.12;margin:14px 0 40px;font-weight:800}
.card{background:#fff;border-left:16px solid #f28c28;border-radius:18px;box-shadow:0 10px 30px rgba(18,53,91,.12);padding:46px 56px;font-size:62px;line-height:1.34;color:#1b2b3c;min-height:380px;display:flex;align-items:center}
.card.long{font-size:52px}.card.xlong{font-size:44px}
.hl{display:flex;gap:22px;flex-wrap:wrap;margin-top:38px}
.chip{background:#12355b;color:#fff;border-radius:999px;padding:14px 30px;font-size:32px;font-weight:600}
.chip b{color:#f28c28}
.foot{position:absolute;left:0;right:0;bottom:0;height:70px;background:#12355b;color:#cfe0f2;display:flex;align-items:center;justify-content:space-between;padding:0 80px;font-size:24px}
.bar{position:absolute;left:0;bottom:70px;height:10px;background:#f28c28}`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const s of slides) {
    const len = s.text.length, cls = len > 260 ? 'card xlong' : len > 170 ? 'card long' : 'card';
    const hl = s.hl.map(h => `<div class="chip"><b>!</b> ${esc(h)}</div>`).join('');
    const done = ((s.scene - 1) + s.progress) / s.scenes * 100;
    await p.setContent(`<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${css}</style></head><body>
      <div class="top"><div class="brand">YAPA <span>Sachkunde-Trainer</span> § 34a</div><div class="area">${esc(s.areaTitle.replace(/ einfach erklärt$/,''))}</div></div>
      <div class="stripe"></div>
      <div class="main"><div class="scene">Teil ${s.scene} von ${s.scenes}</div><h1>${esc(s.title)}</h1>
      <div class="${cls}">${esc(s.text)}</div><div class="hl">${hl}</div></div>
      <div class="bar" style="width:${done.toFixed(2)}%"></div>
      <div class="foot"><span>YAPA Germany e.V. · Lernvideo zur Sachkundeprüfung nach § 34a GewO</span><span>Kein offizielles IHK-Material</span></div>
    </body></html>`);
    await p.screenshot({ path: path.join(dir, s.file) });
  }
  await b.close();
})();
