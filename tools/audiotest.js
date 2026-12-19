// Prüft alle Musiktitel im Browser (WebAudio) auf Laufzeitfehler und misst Signal
const puppeteer = require('puppeteer-core');
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=1&pause=1&demo=5'); await new Promise(r => setTimeout(r, 1500));
  const res = await p.evaluate(async () => { AUDIO.init(); AUDIO.setMusic(true); const A = AUDIO.state; const an = A.ctx.createAnalyser(); A.mBus.connect(an); const buf = new Float32Array(2048); const out = [];
    for (const t of AUDIO.TRACKS) { AUDIO.chooseTrack(t.id); let peak = 0; for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 150)); an.getFloatTimeDomainData(buf); for (const v of buf) peak = Math.max(peak, Math.abs(v)); } out.push(t.name + ' ' + (AUDIO.cur() === t.name ? 'ok' : 'FALSCH') + ' Pegel ' + peak.toFixed(2)); }
    AUDIO.chooseTrack('auto'); AUDIO.mood('krieg'); AUDIO.setVolume(0.1, 0.2); AUDIO.nextTrack(); await new Promise(r => setTimeout(r, 300)); out.push('auto/krieg: ' + AUDIO.cur() + ', Bus ' + A.mBus.gain.value.toFixed(2)); AUDIO.setMusic(false); out.push('aus: Bus ' + A.mBus.gain.value); return out; });
  console.log(res.join('\n')); console.log('Fehler:', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); })();
