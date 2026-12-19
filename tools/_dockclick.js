// v2.3 Schritt 5B: Test-Helfer – klickt einen alten Knopf (#btnRank …) über die 5-Bereiche-Leiste, falls er dort einsortiert ist; sonst direkt.
module.exports = (p, W) => async s => {
  const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e || !e.closest('#uiStash') || !window.__ui.dockArea) return null; return window.__ui.dockArea(e.id).concat(e.id); }, s);
  if (!r) { await p.waitForSelector(s, { visible: true, timeout: 20000 }); await p.click(s); await W(150); return; }
  await p.evaluate(() => { const d = document.querySelector('#dockPop'); if (d && !d.classList.contains('hidden')) window.onAndroidBack(); });
  // v2.5.1: stabiler – Popup bis zu 3× öffnen (Overlays/Toasts können den ersten Tipp schlucken), danach direkter Klick als Rückfall
  const pop = '#dockPop [data-dk="' + r[2] + '"]';
  for (let k = 0; k < 3; k++) {
    await p.waitForSelector('#area_' + r[0], { visible: true, timeout: 20000 }); await p.click('#area_' + r[0]); await W(250);
    if (r[1] <= 1) return;
    try { await p.waitForSelector(pop, { visible: true, timeout: 8000 }); await p.click(pop); await W(150); return; }
    catch (e) { await p.evaluate(() => { const d = document.querySelector('#dockPop'); if (d && !d.classList.contains('hidden')) window.onAndroidBack(); document.querySelectorAll('.overlay:not(.hidden)').forEach(() => window.onAndroidBack()); }); await W(400); } }
  await p.evaluate(id => { const e = document.getElementById(id); if (e) e.click(); }, r[2]); await W(150); };
