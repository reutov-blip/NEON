// v1.0 Ticker-Audit: Warenrouten & Coups im Ticker – nur Wichtiges, keine Spoiler, keine kaputten Texte, Reihenfolge stimmt.
// v1.6: Im Live-Ticker bleiben nur Konvoi-Schießereien und Beschlagnahmungen; Abfahrt, Ankunft, Wegezoll usw. nicht mehr. Der Konvoi-Verlauf (Gang-Fenster/Routen) bleibt.
// node tools/tickeraudit10.js [Spiele=4] [Tage=250]
const SIM = require('../web/sim.js'); const N = +(process.argv[2] || 4), D = +(process.argv[3] || 250);
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const vis0 = (S, e) => e.type !== 'abwaegung' && (!e.secret || (e.gangs || []).some(gi => S.player.thoughts[gi]));
const vis = (S, e) => vis0(S, e) && !SIM.cvTick(e); /* wie der Live-Ticker (ui.js renderFeed) */
let cvKeep = 0, cvBadKeep = 0, cvRaw = 0, cvHist = 0, cvN = 0, all = 0, rt = 0, cp = 0, rtLive = 0, rtDayMax = 0, bad = [], dup = 0, order = 0, coupsDone = 0, coupEvLow = 0, secretLeak = 0, days = 0;
for (let s = 1; s <= N; s++) { const S = SIM.newGame(500 + s * 31); let seen = 0;
  for (let d = 0; d < D; d++) { SIM.tick(S); days++;
    const raw = S.events.filter(e => e.day === S.day && vis0(S, e)); cvRaw += raw.filter(e => SIM.cvTick(e)).length;
    raw.filter(e => e.type === 'route' || e.cv != null).forEach(e => { if (/undefined|NaN|\[object|(^|[^A-Za-zÄÖÜäöüß])null\b/.test(e.text || '')) bad.push(e.text.slice(0, 100)); });
    const today = S.events.filter(e => e.day === S.day && vis(S, e)); all += today.length; const r = today.filter(e => e.type === 'route' || (e.cv != null && e.hs == null)); cvKeep += r.filter(e => e.cvK).length; cvBadKeep += r.filter(e => !e.cvK).length; rt += r.length; rtLive += r.filter(e => e.live).length; rtDayMax = Math.max(rtDayMax, r.length);
    const c = today.filter(e => e.type === 'coup' || e.hs != null); cp += c.length;
    today.filter(e => e.type === 'route' || e.type === 'coup' || e.hs != null || e.cv != null).forEach(e => { if (/undefined|NaN|\[object|(^|[^A-Za-zÄÖÜäöüß])null\b/.test(e.text || '') /* Ortsname „Datenturm Nullnull“ ist kein Fehler */) bad.push(e.text.slice(0, 100)); });
    const tx = {}; today.filter(e => e.type === 'route' || e.type === 'coup').forEach(e => { const k = e.text; if (tx[k]) dup++; tx[k] = 1; });
    S.events.filter(e => e.day === S.day && e.type === 'coup' && e.secret && !vis(S, e)).forEach(e => { if (S.events.some(o => o.day === S.day && !o.secret && o !== e && o.text === e.text)) secretLeak++; });
    (S.hs ? S.hs.list.concat(S.hs.arch) : []).filter(h => h.endD === S.day && ['voll', 'teil', 'fest', 'blut'].includes(h.res)).forEach(h => { coupsDone++; const ev = S.events.filter(e => e.hs === h.id && e.day === h.endD && e.live); if (ev.length < 2) coupEvLow++;
    const st = ev.find(e => /^Coup läuft/.test(e.text)), en = ev.find(e => !/^Coup läuft/.test(e.text)); if (st && en && SIM.minOf(st.time) > SIM.minOf(en.time)) order++; });
  } cvN += (S.stats.cv && S.stats.cv.n) || 0; cvHist += (S.cv && S.cv.hist || []).length;
}
const sh = x => (100 * x / Math.max(1, all)).toFixed(1) + ' %';
console.log('Meldungen sichtbar: ' + all + ' in ' + days + ' Tagen (' + (all / days).toFixed(1) + '/Tag) · Konvoi ' + rt + ' (' + sh(rt) + ', davon live ' + rtLive + ') · Coup ' + cp + ' (' + sh(cp) + ')');
ok(cvBadKeep === 0, 'Live-Ticker: keine Abfahrts-/Ankunfts-/Wegezoll-Meldungen mehr (' + cvBadKeep + ' sichtbar, ' + cvRaw + ' nur intern protokolliert)');
ok(cvKeep > 0 && rt / days <= 1.5, 'Konvoi-Schießereien und Beschlagnahmungen bleiben im Ticker (' + cvKeep + ', Ø ' + (rt / days).toFixed(2) + '/Tag)');
ok(cvHist > 0, 'Konvoi-Verlauf für Gang-Fenster/Routen bleibt erhalten (' + cvHist + ' Einträge bei ' + cvN + ' Konvois)');
ok(cp / all <= 0.06, 'Coup-Meldungen ≤ 6 % des Tickers (' + sh(cp) + ')');
ok(!bad.length, 'Keine kaputten Texte (undefined/NaN/null)' + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : ''));
ok(dup === 0, 'Keine doppelten Konvoi-/Coup-Meldungen am selben Tag (' + dup + ')');
ok(secretLeak === 0, 'Geheime Coup-Gerüchte nur mit Handy-Hack/Spitzel sichtbar (Lecks: ' + secretLeak + ')');
ok(coupsDone > 0 && coupEvLow === 0, coupsDone + ' Coups: jeder mit „Coup läuft“ + Ergebnis live im Ticker (fehlend: ' + coupEvLow + ')');
ok(order === 0, 'Coup-Start steht zeitlich vor dem Ergebnis (Verstöße: ' + order + ')');
console.log(fail ? 'TICKERAUDIT: ' + fail + ' FEHLER' : 'TICKERAUDIT: alles OK'); process.exit(fail ? 1 : 0);
