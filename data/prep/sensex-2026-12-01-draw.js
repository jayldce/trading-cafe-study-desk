const P = {"date":"2026-12-01","instrument":"sensex","symbol":"BSE-6:BSE SENSEX","name":"Sensex","ref":85021.0234375,"open":null,"last_session":"2026-11-30","pdh":85074.90625,"pdl":83770.5703125,"pdc":85021.0234375,"trends":{"D":"up","1H":"up","15m":"up"},"lines":[{"p":83770.57,"text":"\u200bPDL 83,770.57 (Mon low)","color":"#089981","w":2,"style":0,"valign":"top","halign":"left"},{"p":84656.72,"text":"\u200bPrev week high 84,656.72","color":"#f23645","w":2,"style":0,"valign":"top","halign":"left"},{"p":85000.0,"text":"\u200b85,000 round","color":"#9598a1","w":1,"style":2,"valign":"top","halign":"left"},{"p":85021.02,"text":"\u200bPDC 85,021.02 (Mon close)","color":"#2962ff","w":1,"style":2,"valign":"bottom","halign":"left"},{"p":85074.91,"text":"\u200bPDH 85,074.91 (Mon high)","color":"#f23645","w":2,"style":0,"valign":"bottom","halign":"left"},{"p":85500.0,"text":"\u200b85,500 round","color":"#9598a1","w":1,"style":2,"valign":"bottom","halign":"left"},{"p":85883.5,"text":"\u200b2026 high 85,883.50 (5-Jan)","color":"#f23645","w":2,"style":0,"valign":"bottom","halign":"left"}],"zones":[{"t0":1796022900,"t1":1796032740,"hi":84520.83,"lo":84439.56,"text":"\u200bS1 DEMAND: 15m FVG + 15m OB + 84,500 (Mon)","color":"#089981","alpha":0.18},{"t0":1796017500,"t1":1796032740,"hi":84347.82,"lo":84240.91,"text":"\u200bS2 DEMAND: 1H FVG + 15m FVG + OTE (Mon)","color":"#089981","alpha":0.25},{"t0":1796010300,"t1":1796032740,"hi":83944.6,"lo":83360.01,"text":"\u200bS3 DEMAND: 1H FVG + 83,500 (Mon)","color":"#089981","alpha":0.25}],"daily_source":"cached Dhan daily","layout":"Lemonn Layout - Nifty 50"};
const w = window.__tvWidget;
const sleep = ms => new Promise(r => setTimeout(r, ms));
if (w.layoutName() !== P.layout) {           // always the user's main layout, never whichever one is open
  const charts = await new Promise(r => w.getSavedCharts(r));
  const main = charts.find(x => x.name === P.layout);
  if (!main) throw new Error('layout not found: ' + P.layout + ' (have: ' + charts.map(x => x.name).join(', ') + ')');
  w.loadChartFromServer(main);
  for (let i = 0; i < 30 && w.layoutName() !== P.layout; i++) await sleep(500);
  await sleep(3000);
}
const c = w.activeChart();
if (c.symbol() !== P.symbol) { await new Promise(r => { c.setSymbol(P.symbol, () => r()); setTimeout(r, 8000); }); await sleep(1500); }
if (c.symbol() !== P.symbol) throw new Error('symbol switch failed: ' + c.symbol());
await new Promise(r => c.setResolution('1D', r)); await sleep(2500);
let removed = 0;
for (const s of c.getAllShapes()) { const t = c.getShapeById(s.id).getProperties().text || ''; if (t.startsWith('​')) { c.removeEntity(s.id); removed++; } }
const rgba = (h, a) => `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
for (const l of P.lines) await c.createShape({price: l.p}, {shape: 'horizontal_line', overrides: {linecolor: l.color, linewidth: l.w, linestyle: l.style, showLabel: true, text: l.text, textcolor: l.color, fontsize: 11, bold: l.w > 1, horzLabelsAlign: l.halign, vertLabelsAlign: l.valign}});
for (const z of P.zones) await c.createMultipointShape([{time: z.t0, price: z.hi}, {time: z.t1, price: z.lo}], {shape: 'rectangle', overrides: {color: z.color, backgroundColor: rgba(z.color, z.alpha), fillBackground: true, transparency: 0, linewidth: 1, extendRight: true, text: z.text, textColor: z.color, fontSize: 11, bold: true, horzLabelsAlign: 'right', vertLabelsAlign: 'top'}});
await new Promise(r => c.setResolution('15', r)); await sleep(2000);
const saved = await new Promise(res => { try { w.saveChartToServer(() => res('saved'), () => res('fail'), {}); } catch (e) { res('err ' + e.message); } setTimeout(() => res('timeout'), 8000); });
const ours = c.getAllShapes().map(s => c.getShapeById(s.id)).filter(sh => (sh.getProperties().text || '').startsWith('​'));
const got = ours.map(sh => sh.getPoints().map(p => p.price.toFixed(2)).join('-')).sort();
const want = P.lines.map(l => l.p.toFixed(2)).concat(P.zones.map(z => z.hi.toFixed(2) + '-' + z.lo.toFixed(2))).sort();
JSON.stringify({layout: w.layoutName(), symbol: c.symbol(), removed, drawn: ours.length, expected: want.length, exact: JSON.stringify(got) === JSON.stringify(want), saved, resolution: c.resolution(), title: document.title});