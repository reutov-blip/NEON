// Seitenteil für uiaudit3.js (läuft im Browser)
window.__A = (() => {
  const vis = e => { if (!e || !e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const path = e => { const a = []; while (e && e !== document.body && a.length < 4) { a.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '')); e = e.parentElement; } return a.join('>'); };
  const txt = e => (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70);
  const clickable = r => [...r.querySelectorAll('button,a,[data-close],[role=button],[data-char],[data-gang],[data-cell],[data-vk],[data-dk],button.chip,.ochip')].filter(vis).filter(e => !(getComputedStyle(e).display === 'inline' && e.closest('p,td,li,small,span,div') && !e.matches('button'))); /* Update 3: Inline-Textlinks zählen nicht als Tippfläche */
  function scrollAnc(e) { for (let x = e.parentElement; x; x = x.parentElement) { const s = getComputedStyle(x); if (/(auto|scroll)/.test(s.overflowY + s.overflowX)) return x; } return null; }
  function chk(root, main) {
    const R = { clip: [], small: [], overlap: [], pct: [], upper: [], konzern: [], off: [], tiny: 0, fonts: {}, sizes: {}, empty: [], eng: [], tinyL: [] };
    const all = [...root.querySelectorAll('*')].filter(vis); const IW = innerWidth, IH = innerHeight; const SC = (() => { const m = getComputedStyle(document.getElementById('app')).transform.match(/matrix\(([^,]+)/); return m ? +m[1] : 1; })(); /* Update 3: Größen in App-Pixeln (das Spiel skaliert #app) */
    const gangs = (window.__game() ? window.__game().gangs : []).map(g => g.name).filter(Boolean);
    for (const e of all) {
      const s = getComputedStyle(e); const leaf = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (leaf) { const f = s.fontFamily.split(',')[0].replace(/"/g, ''); R.fonts[f] = (R.fonts[f] || 0) + 1; const fs = Math.round(parseFloat(s.fontSize)); R.sizes[fs] = (R.sizes[fs] || 0) + 1; if (parseFloat(s.fontSize) < 10.95) { R.tiny++; R.tinyL.push(path(e) + ' ' + s.fontSize + ' „' + txt(e).slice(0, 25) + '“'); }
        if ((s.overflow.includes('hidden') || s.textOverflow === 'ellipsis' || s.whiteSpace === 'nowrap') && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3) && e.clientWidth > 0) R.clip.push(path(e) + ' „' + txt(e) + '“');
        const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
        if (/\d\s?%|%\s?\d/.test(t)) R.pct.push(path(e) + ' „' + txt(e) + '“');
        if (/Konzern/i.test(t)) R.konzern.push(path(e) + ' „' + txt(e) + '“');
        const UP = s.textTransform === 'uppercase' || /Bebas/.test(s.fontFamily); if (UP || t !== t.toLowerCase()) { const it = (UP ? t.toUpperCase() : t); gangs.forEach(g => { if (g.length > 3 && g !== g.toUpperCase() && it.includes(g.toUpperCase())) R.upper.push(path(e) + ' „' + g.toUpperCase() + '“'); }); }
        if (/\b(Loading|Close|Back|Settings|Cancel|Error|undefined|NaN|null|\[object)\b/.test(t)) R.eng.push(path(e) + ' „' + txt(e) + '“'); }
    }
    const C = clickable(root); const rs = C.map(e => e.getBoundingClientRect());
    C.forEach((e, i) => { const r = rs[i]; if (r.width < 1) return; const w = r.width / SC, h = r.height / SC; if ((w < 39.5 || h < 39.5) && !(e.closest('.mkrow,.lt') && r.width > 100)) R.small.push(path(e) + ' ' + Math.round(w) + '×' + Math.round(h) + ' „' + txt(e).slice(0, 30) + '“');
      if (!scrollAnc(e) && (r.right > IW + 1 || r.bottom > IH + 1 || r.left < -1 || r.top < -1)) R.off.push(path(e) + ' „' + txt(e).slice(0, 30) + '“');
      for (let j = i + 1; j < C.length; j++) { const q = rs[j]; if (C[j].contains(e) || e.contains(C[j])) continue; const ix = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)), iy = Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)); const a = ix * iy; if (a > 0.25 * Math.min(r.width * r.height, q.width * q.height) && a > 60) { const h1 = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (h1 && (h1 === e || e.contains(h1) || h1 === C[j] || C[j].contains(h1))) R.overlap.push(path(e) + ' ⟷ ' + path(C[j]) + ' „' + txt(e).slice(0, 20) + '“/„' + txt(C[j]).slice(0, 20) + '“'); } } });
    root.querySelectorAll('.panel,.scroll,.sect + div,.vown,.vmgrid,.chips').forEach(e => { if (vis(e) && e.children.length === 0 && !txt(e)) R.empty.push(path(e)); });
    for (const k of Object.keys(R)) if (Array.isArray(R[k])) R[k] = [...new Set(R[k])].slice(0, 25);
    R.nClick = C.length; return R; }
  function items() { const L = []; (window.__DOCK || []).forEach(() => 0);
    document.querySelectorAll('#side .sq.area').forEach(a => { window.__ui.dock(a.dataset.area); const pop = document.querySelector('#dockPop'); const ids = pop && !pop.classList.contains('hidden') ? [...pop.querySelectorAll('[data-dk]')].map(x => x.dataset.dk) : []; window.__ui.dock(a.dataset.area); ids.forEach(id => L.push({ n: a.dataset.area + '_' + id, area: a.dataset.area, dk: id, list: 1 })); });
    const add = (n, js) => L.push({ n, js }); add('pate', "document.querySelector('#btnPate').click()"); add('menu', "document.querySelector('#btnMenu').click()");
    add('char', "{const S=__game();const c=SIM.chars(S).filter(c=>c.gang>=0&&c.st!=='tot').sort((a,b)=>(b.rank||0)-(a.rank||0))[0];__u2.openChar(c.id)}");
    add('gang', "{const S=__game();__u2.openGang(SIM.alive(S)[0].id)}");
    add('dec', "{const S=__game();const d=(S.decisions||[]).filter(x=>!x.done);if(d.length)__u2.openDec(d[d.length-1].id)}");
    add('kurier', "{const S=__game();const n=S.news.slice().reverse().find(x=>x.bild);if(n)__u2.showEvent(n.id)}");
    return L; }
  function open(it) { if (it.list) { window.__ui.dock(it.area); const pop = document.querySelector('#dockPop'); const e = pop && pop.querySelector('[data-dk="' + it.dk + '"]'); if (e) e.click(); return !!e; } try { (0, eval)(it.js); return 1; } catch (e) { return String(e); } }
  const top = () => { const o = [...document.querySelectorAll('.overlay:not(.hidden)')].pop(); return o ? o.id : (document.querySelector('#dockPop:not(.hidden)') ? 'dockPop' : null); };
  const topEl = () => [...document.querySelectorAll('.overlay:not(.hidden)')].pop() || document.querySelector('#dockPop:not(.hidden)');
  function tabs() { const o = topEl(); if (!o) return []; const T = []; o.querySelectorAll('*').forEach(e => { if (!vis(e)) return; for (const a of e.attributes) if (/^data-[a-z0-9]*tab0?$|^data-dk$|^data-vcat$|^data-mkv$/.test(a.name) && !/^(mod|cat):/.test(a.value)) { T.push({ n: a.name.replace('data-', '') + '=' + a.value, a: a.name, v: a.value }); break; } }); return T.filter((t, i) => T.findIndex(x => x.n === t.n) === i); }
  function clickTab(t) { const o = topEl(); const e = o && o.querySelector('[' + t.a + '="' + CSS.escape(t.v) + '"]'); if (!e || !vis(e)) return false; e.click(); return true; }
  function closeTest() { const o = topEl(); if (!o) return 'kein Fenster'; if (o.id === 'dockPop') { window.__ui.dock(window.__ui.dockOpenK || ''); return 'dock'; } const x = [...o.querySelectorAll('[data-close],.closeb')].find(vis); if (!x) return 'KEIN X'; const r = x.getBoundingClientRect(); const SC = (() => { const m = getComputedStyle(document.getElementById('app')).transform.match(/matrix\(([^,]+)/); return m ? +m[1] : 1; })(); x.click(); return (o.classList.contains('hidden') ? 'ok' : 'BLEIBT OFFEN') + ' ' + Math.round(r.width / SC) + '×' + Math.round(r.height / SC); }
  function backTest(it) { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); try { open(it); } catch (e) { } const o = topEl(); if (!o || o.id === 'dockPop') return '-'; window.onAndroidBack(); const st = o.classList.contains('hidden') ? 'ok' : 'BLEIBT OFFEN'; const m = document.querySelector('#ovMenu'); const extra = m && !m.classList.contains('hidden') && o.id !== 'ovMenu' ? ' (Menü ging auf)' : ''; document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); return st + extra; }
  return { chk, items, open, top, topEl, tabs, clickTab, closeTest, backTest };
})();
