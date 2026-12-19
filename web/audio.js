/* NEON/SYNDIKAT – prozedurale Musik & Effekte (WebAudio, keine Audiodateien) */
(function () {
'use strict';
const A = { ctx: null, music: true, sfx: true, master: null, mBus: null, sBus: null, timer: null, step: 0, next: 0, rain: null, last: {} };
function init() {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  A.ctx = new AC(); const c = A.ctx;
  A.master = c.createGain(); A.master.gain.value = 0.7; A.master.connect(c.destination);
  A.mBus = c.createGain(); A.mBus.gain.value = A.music ? M.vol : 0; A.mBus.connect(A.master); A.tb = c.createGain(); A.tb.gain.value = 1; A.tb.connect(A.mBus); /* Update 2: Titel-Bus für Überblendungen */
  A.sBus = c.createGain(); A.sBus.gain.value = A.sfx ? M.sfxVol : 0; A.sBus.connect(A.master);
  // Hall
  const len = c.sampleRate * 1.6, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  A.verb = c.createConvolver(); A.verb.buffer = ir; const vg = c.createGain(); vg.gain.value = 0.35; A.verb.connect(vg); vg.connect(A.master);
  A.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const nd = A.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  A.next = c.currentTime + 0.1; A.timer = setInterval(schedule, 200);
}
// v0.6: prozedurale Musik – mehrere Titel, jeder Durchlauf variiert (Akkordfolge, Bass, Melodie, Drums)
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
let ST = 60 / 84 / 4;
function tone(t, f, dur, type, gain, bus, cut, verb, det) {
  const c = A.ctx, o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
  o.type = type; o.frequency.value = f; if (det) o.detune.value = det; fl.type = 'lowpass'; fl.frequency.value = cut || 1800;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(fl); fl.connect(g); g.connect(bus); if (verb) g.connect(A.verb); o.start(t); o.stop(t + dur + 0.05); return o;
}
function pluck(t, f, dur, gain, bus, cut) { const c = A.ctx, o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut || 3200, t); fl.frequency.exponentialRampToValueAtTime(300, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(fl); fl.connect(g); g.connect(bus); g.connect(A.verb); o.start(t); o.stop(t + dur + 0.05); }
function noise(t, dur, gain, bus, f, q, type) {
  const c = A.ctx, s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
  s.buffer = A.noise; fl.type = type || 'highpass'; fl.frequency.value = f || 6000; fl.Q.value = q || 0.7;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.05);
}
function kick(t, g) { const c = A.ctx, o = c.createOscillator(), v = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(v); v.connect(A.tb); o.start(t); o.stop(t + 0.32); }
function tom(t, f, g) { const c = A.ctx, o = c.createOscillator(), v = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); o.connect(v); v.connect(A.tb); v.connect(A.verb); o.start(t); o.stop(t + 0.5); }
// Skalen (Halbtonschritte) und Titel
const SC = { moll: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], penta: [0, 3, 5, 7, 10], harm: [0, 2, 3, 5, 7, 8, 11], phryg: [0, 1, 3, 5, 7, 8, 10], blues: [0, 3, 5, 6, 7, 10], dur: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10] };
const TRACKS = [
  { id: 'drive', lage: ['nacht'], name: 'Neon Drive', bpm: 84, root: 57, sc: 'moll', progs: [[0, 5, 6, 4], [0, 3, 5, 6], [0, 6, 5, 4], [5, 6, 0, 0]], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '.x.x.x.x.x.x.x.x', bass: 'x.xx.x.xx.xx.x.x', pad: 'saw', lead: 'square', leadP: 0.35 },
  { id: 'schicht', lage: ['spannung'], name: 'Nachtschicht', bpm: 118, root: 50, sc: 'phryg', progs: [[0, 0, 1, 0], [0, 6, 5, 6], [0, 1, 6, 0]], kick: 'x...x...x...x...', snare: '........x.......', hat: '..x...x...x...x.', bass: '.x.x.x.x.x.x.x.x', pad: 'sq', lead: 'pluck', leadP: 0.45 },
  { id: 'jazz', lage: ['nacht', 'ruhe'], name: 'Rauch & Saxofon', bpm: 72, swing: 0.33, root: 53, sc: 'dor', sev: 1, progs: [[1, 4, 0, 0], [0, 3, 1, 4], [5, 1, 4, 0]], kick: 'x.........x.....', snare: '....x.......x...', hat: 'x..xx..xx..xx..x', bass: 'x...x...x...x...', walk: 1, pad: 'rhodes', lead: 'sax', leadP: 0.3, brush: 1 },
  { id: 'drachen', lage: ['ruhe'], name: 'Nebel über Chinatown', bpm: 90, root: 54, sc: 'penta', progs: [[0, 3, 4, 0], [0, 2, 3, 4], [4, 3, 0, 0]], kick: 'x.....x...x.....', snare: '....x.......x..x', hat: '.x.x.x.x.x.x.x.x', bass: 'x.....x.x.......', pad: 'tri', lead: 'pluck', leadP: 0.55, gong: 1 },
  { id: 'bratwa', lage: ['ruhe'], name: 'Wodka im Hinterhof', bpm: 100, root: 52, sc: 'harm', progs: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4]], kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x...x...x...x...', oompah: 1, pad: 'acc', lead: 'acc', leadP: 0.4 },
  { id: 'dub', lage: ['ruhe', 'nacht'], name: 'Hafen-Dub', bpm: 70, root: 55, sc: 'moll', progs: [[0, 0, 3, 3], [0, 6, 5, 4], [0, 3, 6, 4]], kick: 'x.......x.......', snare: '........x.......', hat: '..x...x...x...x.', bass: 'x..x..x...x.x...', skank: 1, pad: 'tri', lead: 'sine', leadP: 0.2, echo: 1 },
  { id: 'krieg', lage: ['krieg'], name: 'Kriegstrommeln', bpm: 104, root: 52, sc: 'phryg', war: 1, progs: [[0, 1, 0, 6], [0, 0, 1, 1], [0, 6, 5, 1]], kick: 'x..x..x.x..x..x.', snare: '....x.......x.xx', hat: 'x.x.x.x.x.x.x.x.', bass: 'xx.xx.xxxx.xx.xx', toms: 1, pad: 'saw', lead: 'square', leadP: 0.25 },
  { id: 'regen', lage: ['nacht', 'ruhe'], name: 'Leere Straßen', bpm: 64, root: 57, sc: 'moll', ambient: 1, progs: [[0, 5, 3, 6], [0, 3, 5, 4]], kick: '................', snare: '................', hat: '....x.......x...', bass: 'x...............', pad: 'saw', lead: 'sine', leadP: 0.18 },
  // v2.3: sieben neue Titel – eigener, datengetriebener Pfad (x: 1 → schedX), die acht alten Titel laufen unverändert über den alten Pfad
  { x: 1, id: 'havana', lage: ['ruhe'], name: 'Mitternacht in Havanna', bpm: 98, root: 55, sc: 'harm', progs: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4]], kick: 'x.......x.......', kickV: 'soft', snare: '................', hat: 'x.x.x.x.x.x.x.x.', hatV: 'shaker', perc: 'x..x..x...x.x...', percV: 'clave', perc2: '..x...xx..x...xx', perc2V: 'conga', bass: '...x......x...x.', bassV: 'tumbao', comp: 'x.xx.x.xx.xx.x.x', compV: 'montuno', padV: 'none', leadV: 'tpt', leadP: 0.3 },
  { x: 1, id: 'western', lage: ['spannung'], name: 'Staub & Blei', bpm: 68, swing: 0.2, root: 52, sc: 'moll', progs: [[0, 5, 6, 0], [0, 3, 6, 4], [0, 6, 5, 4]], kick: 'x.......x.......', kickV: 'soft', snare: '....x.......x...', snV: 'rim', hat: '..x...x...x...x.', hatV: 'shaker', bass: 'x...x...x...x...', bassV: 'boom', comp: 'x...............', compV: 'strum', padV: 'organ', leadV: 'twang', leadP: 0.3 },
  { x: 1, id: 'tokio', lage: ['nacht'], name: 'Shibuya Nachtfahrt', bpm: 112, root: 60, sc: 'dur', sev: 1, progs: [[3, 4, 2, 5], [0, 5, 3, 4], [3, 4, 5, 5], [5, 3, 4, 0]], kick: 'x...x...x...x...', snare: '....x.......x...', snV: 'clap', hat: '..x...x...x...x.', hatV: 'open', bass: 'x.xxx.xxx.xxx.xx', bassV: 'octave', comp: 'xxxxxxxxxxxxxxxx', compV: 'arp', padV: 'brite', leadV: 'bell', leadP: 0.35 },
  { x: 1, id: 'block', lage: ['spannung'], name: 'Block 404', bpm: 140, root: 49, sc: 'harm', progs: [[0, 0, 5, 4], [0, 5, 0, 6], [0, 3, 5, 4]], kick: 'x......x..x.....', kickV: '808', snare: '........x.......', snV: 'clap', hat: 'x.x.x.x.x.x.x.x.', hatV: 'closed', hatRoll: 1, bassV: '808', padV: 'choir', leadV: 'bell', leadP: 0.28, leadOct: 0 },
  { x: 1, id: 'zinsen', lage: ['nacht'], name: 'Kalte Zinsen', bpm: 76, swing: 0.3, root: 50, sc: 'dor', sev: 1, progs: [[1, 4, 0, 0], [0, 5, 1, 4], [3, 2, 1, 4]], kick: 'x.........x.....', kickV: 'soft', snare: '....x.......x...', snV: 'brush', hat: 'x..xx..xx..xx..x', hatV: 'ride', bass: 'x...x...x...x...', bassV: 'upright', padV: 'rhodes', leadV: 'vib', leadP: 0.3 },
  { x: 1, id: 'jagd', lage: ['krieg'], name: 'Verfolgungsjagd', bpm: 148, root: 50, sc: 'harm', war: 1, progs: [[0, 0, 5, 4], [0, 6, 5, 4], [0, 1, 0, 4]], kick: 'x...x...x...x...', snare: '....x.......x...', snV: 'std', hat: 'xxxxxxxxxxxxxxxx', hatV: 'closed', bass: 'xxxxxxxxxxxxxxxx', bassV: 'pulse', comp: 'x..x..x.........', compV: 'stab', padV: 'choir', leadV: 'saw', leadP: 0.4, riser: 1 },
  { x: 1, id: 'harz', lage: ['ruhe'], name: 'Harz & Asche', bpm: 60, root: 45, sc: 'dor', progs: [[0, 0, 6, 0], [0, 3, 0, 6], [0, 5, 6, 0]], kick: '................', snare: '................', hat: '................', perc: 'x.........x.....', percV: 'frame', perc2: 'x...............', perc2V: 'crackle', bassV: 'drone', padV: 'bow', leadV: 'fid', leadP: 0.22 }
  // Update 2 (Punkt 4): 17 neue Titel in vielen Stilen; lage = wann sie im Automatik-Modus laufen (ruhe | nacht | spannung | krieg)
  ,{ x: 1, id: 'neonkueste', name: 'Neonküste', lage: ['nacht', 'ruhe'], bpm: 100, root: 57, sc: 'moll', progs: [[0, 5, 2, 6], [0, 3, 5, 4], [5, 3, 0, 4]], kick: 'x...x...x...x...', snare: '....x.......x...', snV: 'clap', hat: '..x...x...x...x.', hatV: 'open', bass: 'x.x.x.x.x.x.x.x.', bassV: 'octave', comp: 'xxxxxxxxxxxxxxxx', compV: 'arp', padV: 'brite', leadV: 'saw', leadP: 0.3 }
  ,{ x: 1, id: 'hinterhoftrap', name: 'Hinterhof-Trap', lage: ['spannung', 'nacht'], bpm: 136, root: 48, sc: 'phryg', progs: [[0, 1, 0, 6], [0, 0, 5, 1]], kick: 'x.....x...x.....', kickV: '808', snare: '........x.......', snV: 'clap', hat: 'x.x.x.x.x.x.x.x.', hatV: 'closed', hatRoll: 1, bassV: '808', padV: 'glass', leadV: 'bell', leadP: 0.22, leadOct: 1 }
  ,{ x: 1, id: 'blech', name: 'Regen auf Blech', lage: ['nacht', 'ruhe'], bpm: 66, swing: 0.34, root: 51, sc: 'dor', sev: 1, progs: [[1, 4, 0, 0], [3, 6, 2, 5], [0, 5, 1, 4]], kick: 'x.........x.....', kickV: 'soft', snare: '....x.......x...', snV: 'brush', hat: 'x..xx..xx..xx..x', hatV: 'ride', bass: 'x...x...x...x...', bassV: 'upright', comp: '...x.......x....', compV: 'pianoc', padV: 'none', leadV: 'vib', leadP: 0.26 }
  ,{ x: 1, id: 'halle6', name: 'Lagerhalle 6', lage: ['spannung', 'krieg'], war: 1, bpm: 128, root: 45, sc: 'moll', progs: [[0, 0, 0, 5], [0, 0, 6, 6], [0, 3, 0, 6]], kick: 'x...x...x...x...', snare: '....x.......x...', snV: 'clap', hat: '..x...x...x...x.', hatV: 'open', bass: '..x...x...x...x.', bassV: 'reese', comp: 'x..x..x...x..x..', compV: 'stab', padV: 'none', leadV: 'saw', leadP: 0.12 }
  ,{ x: 1, id: 'kaffee', name: 'Kaffee um vier', lage: ['ruhe'], bpm: 78, swing: 0.22, root: 53, sc: 'dur', sev: 1, progs: [[1, 4, 0, 5], [3, 2, 1, 4], [0, 5, 3, 4]], kick: 'x......x..x.....', kickV: 'soft', snare: '....x.......x...', snV: 'rim', hat: 'x.x.x.x.x.x.x.x.', hatV: 'shaker', perc: 'x...............', percV: 'crackle', bass: 'x......x..x.....', bassV: 'sub', padV: 'rhodes', leadV: 'bell', leadP: 0.24 }
  ,{ x: 1, id: 'tango', name: 'Messer & Tango', lage: ['spannung'], bpm: 112, root: 50, sc: 'harm', progs: [[0, 3, 4, 0], [0, 5, 4, 4], [3, 4, 0, 0]], kick: 'x..x..x.x.......', kickV: 'soft', snare: '........x.......', snV: 'rim', hat: '................', bass: 'x..x..x.x.......', bassV: 'boom', comp: 'x..x..x.x.......', compV: 'pianoc', padV: 'bow', leadV: 'fid', leadP: 0.38 }
  ,{ x: 1, id: 'stahlwerk', name: 'Stahlwerk', lage: ['krieg'], war: 1, bpm: 96, root: 47, sc: 'phryg', progs: [[0, 1, 0, 0], [0, 6, 5, 1]], kick: 'x..x....x..x....', kickV: '808', snare: '....x.......x...', snV: 'std', hat: 'x.x.x.x.x.x.x.x.', hatV: 'closed', perc: 'x.....x...x.....', percV: 'frame', bassV: 'drone', padV: 'choir', leadV: 'saw', leadP: 0.2, leadOct: 0 }
  ,{ x: 1, id: 'fluchtwagen', name: 'Fluchtwagen', lage: ['krieg', 'spannung'], war: 1, bpm: 170, root: 50, sc: 'moll', progs: [[0, 5, 6, 4], [0, 0, 6, 5]], kick: 'x.........x.....', snare: '....x.......x..x', snV: 'std', hat: 'x.xxx.xxx.xxx.xx', hatV: 'closed', bass: 'x.........x.....', bassV: 'reese', padV: 'choir', leadV: 'saw', leadP: 0.18, riser: 1 }
  ,{ x: 1, id: 'nebelhafen', name: 'Nebelhafen', lage: ['ruhe', 'nacht'], bpm: 56, root: 45, sc: 'moll', progs: [[0, 5, 3, 0], [0, 3, 6, 5]], kick: '................', snare: '................', hat: '................', perc: '........x.......', percV: 'crackle', bassV: 'drone', padV: 'glass', leadV: 'flute', leadP: 0.14 }
  ,{ x: 1, id: 'goldkette', name: 'Goldkettchen-Funk', lage: ['ruhe'], bpm: 104, root: 52, sc: 'dor', sev: 1, progs: [[0, 3, 0, 3], [0, 4, 3, 0], [1, 4, 0, 0]], kick: 'x..x..x...x.....', snare: '....x.......x...', snV: 'clap', hat: 'xxxxxxxxxxxxxxxx', hatV: 'closed', bass: 'x..x.xx...x.x.x.', bassV: 'octave', comp: '..x...x...x...x.', compV: 'skank', padV: 'organ', leadV: 'tpt', leadP: 0.3 }
  ,{ x: 1, id: 'promenade', name: 'Strandpromenade', lage: ['ruhe', 'nacht'], bpm: 94, root: 56, sc: 'moll', progs: [[0, 5, 2, 6], [0, 3, 5, 4]], kick: 'x...x...x...x...', kickV: 'soft', snare: '...x..x....x..x.', snV: 'rim', hat: 'x.x.x.x.x.x.x.x.', hatV: 'shaker', perc2: '..x...xx..x...xx', perc2V: 'conga', bass: 'x..x..x.x..x..x.', bassV: 'sub', comp: '...x..x....x..x.', compV: 'pianoc', padV: 'none', leadV: 'pluck', leadP: 0.34 }
  ,{ x: 1, id: 'basar', name: 'Basar der Schatten', lage: ['spannung', 'nacht'], bpm: 92, root: 50, sc: 'phryg', progs: [[0, 1, 0, 0], [0, 6, 1, 0], [0, 1, 6, 5]], kick: 'x.....x...x.....', kickV: 'soft', snare: '................', hat: '..x...x...x...x.', hatV: 'shaker', perc: 'x..x..x.x..x....', percV: 'frame', perc2: '..x.....x.x.....', perc2V: 'conga', bassV: 'drone', padV: 'none', leadV: 'fid', leadP: 0.42 }
  ,{ x: 1, id: 'kapelle', name: 'Glocken der Kapelle', lage: ['ruhe'], bpm: 70, root: 55, sc: 'dur', sev: 1, progs: [[0, 3, 4, 0], [0, 5, 3, 4], [3, 0, 4, 0]], kick: '................', snare: '....x.......x...', snV: 'brush', hat: '................', bass: 'x.......x.......', bassV: 'upright', padV: 'organ', leadV: 'vib', leadP: 0.22 }
  ,{ x: 1, id: 'brandung', name: 'Brandung', lage: ['ruhe', 'spannung'], bpm: 150, root: 52, sc: 'harm', progs: [[0, 3, 4, 0], [0, 5, 4, 0]], kick: 'x.......x.......', snare: '....x.......x...', snV: 'std', hat: 'x.x.x.x.x.x.x.x.', hatV: 'ride', bass: 'x.x.x.x.x.x.x.x.', bassV: 'boom', comp: 'x.......x.......', compV: 'strum', padV: 'none', leadV: 'twang', leadP: 0.36 }
  ,{ x: 1, id: 'marsch', name: 'Parade der Gangs', lage: ['krieg'], war: 1, bpm: 112, root: 50, sc: 'moll', progs: [[0, 3, 4, 0], [0, 5, 3, 4]], kick: 'x.......x.......', snare: '..x.x.x...x.xxxx', snV: 'std', hat: '................', bass: 'x...x...x...x...', bassV: 'boom', padV: 'choir', leadV: 'tpt', leadP: 0.3 }
  ,{ x: 1, id: 'kaeltekammer', name: 'Kältekammer', lage: ['nacht', 'spannung'], bpm: 108, root: 49, sc: 'moll', progs: [[0, 5, 6, 4], [0, 3, 6, 5]], kick: 'x...x...x...x...', snare: '....x.......x...', snV: 'clap', hat: '..x...x...x...x.', hatV: 'open', bass: 'x.x.x.x.x.x.x.x.', bassV: 'octave', padV: 'choir', leadV: 'saw', leadP: 0.26 }
  ,{ x: 1, id: 'uhrwerk', name: 'Uhrwerk', lage: ['spannung'], bpm: 120, root: 52, sc: 'moll', progs: [[0, 0, 5, 5], [0, 6, 5, 6]], kick: 'x.......x.......', kickV: 'soft', snare: '....x.......x...', snV: 'rim', hat: 'x.x.x.x.x.x.x.x.', hatV: 'closed', perc: 'x..x..x...x..x..', percV: 'clave', bass: 'x.x.x.x.x.x.x.x.', bassV: 'pulse', padV: 'glass', leadV: 'bell', leadP: 0.16 }

];
const M = { tr: null, bar: 0, prog: null, seedMel: [], fade: 1, want: null, mood: 'normal', bars: 0, chosen: 'auto', vol: 0.32, sfxVol: 0.55 };
function deg(T, d, oct) { const sc = SC[T.sc]; const n = sc.length; const o = Math.floor(d / n); return T.root + sc[((d % n) + n) % n] + 12 * (o + (oct || 0)); }
function chordOf(T, d) { const n = [deg(T, d), deg(T, d + 2), deg(T, d + 4)]; if (T.sev) n.push(deg(T, d + 6)); return n; }
function fits(t, m) { if (m === 'krieg') return !!(t.war || (t.lage || []).includes('krieg')); if (!m || m === 'normal') return !t.war; return (t.lage || []).includes(m) && !(t.war && m !== 'spannung'); }
/* Update 2 (Punkt 4): weicher Titelwechsel – der alte Titel blendet über ~3,5 s aus und spielt dabei weiter, der neue blendet ein */
function switchTrack(force, fade) { if (!A.ctx || !M.tr) { pickTrack(force); return; } if (M.sw) { M.sw.force = force; return; } const f = fade || 3.5; const t0 = Math.max(A.ctx.currentTime, A.next); const g = A.tb.gain; g.cancelScheduledValues(t0); g.setValueAtTime(Math.max(0.0001, g.value || 1), t0); g.exponentialRampToValueAtTime(0.0001, t0 + f); M.sw = { force, end: t0 + f, fin: Math.min(f, 2.5) }; }
function swDone() { const old = A.tb, sw = M.sw; M.sw = null; const c = A.ctx; A.tb = c.createGain(); A.tb.gain.setValueAtTime(0.15, A.next); A.tb.gain.linearRampToValueAtTime(1, A.next + (sw.fin || 2)); A.tb.connect(A.mBus); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 4000); pickTrack(sw.force); }
function pickTrack(force) { let pool = TRACKS.filter(t => fits(t, M.mood)); if (pool.length < 2) pool = M.mood === 'krieg' ? TRACKS.filter(t => t.war || t.id === 'schicht' || t.id === 'drive') : TRACKS.filter(t => !t.war); if (M.chosen !== 'auto') pool = TRACKS.filter(t => t.id === M.chosen); if (force) pool = TRACKS.filter(t => t.id === force);
  let t = pool[Math.floor(Math.random() * pool.length)]; if (pool.length > 1) while (M.tr && t.id === M.tr.id) t = pool[Math.floor(Math.random() * pool.length)];
  M.tr = t; ST = 60 / t.bpm / 4; M.bar = 0; M.bars = 48 + Math.floor(Math.random() * 32); newSection(); A.step = 0; if (A.onTrack) A.onTrack(t.name); }
function newSection() { const T = M.tr; M.prog = T.progs[Math.floor(Math.random() * T.progs.length)].slice(); if (Math.random() < 0.3) M.prog.reverse();
  // Melodie-Motiv (16 Schritte), wird pro Abschnitt neu gewürfelt und variiert
  M.seedMel = []; let d = Math.floor(Math.random() * 5); for (let i = 0; i < 16; i++) { if (Math.random() < T.leadP) { d += Math.floor(Math.random() * 5) - 2; d = Math.max(-2, Math.min(9, d)); M.seedMel.push(d); } else M.seedMel.push(null); }
  M.fillBar = 3 + 4 * Math.floor(Math.random() * 2); M.drop = Math.random() < 0.25; }
function schedule() {
  const c = A.ctx; if (!c || !A.music || A.paused) { if (c) A.next = Math.max(A.next, c.currentTime + 0.05); return; }
  if (!M.tr) pickTrack();
  while (A.next < c.currentTime + 0.6) {
    const T = M.tr; const s = A.step % 16; let t = A.next; if (T.swing && s % 2 === 1) t += ST * T.swing;
    if (M.sw && A.next >= M.sw.end) { swDone(); continue; }
    if (s === 0) { M.bar++; if (M.bar % 8 === 1 && M.bar > 1) newSection(); if (M.bar > M.bars && !M.sw) switchTrack(null); }
    const bi = (M.bar - 1) % 4; const chord = chordOf(T, M.prog[bi]); const root = chord[0]; const dropOut = M.drop && (M.bar % 8 === 1 || M.bar % 8 === 2);
    const on = (pat) => pat[s] === 'x'; const fill = (M.bar % 8 === M.fillBar) && s >= 12;
    if (T.x) { schedX(T, s, t, chord, bi, dropOut, fill); A.next += ST; A.step++; continue; }
    // Drums
    if (!dropOut && on(T.kick)) kick(t, T.ambient ? 0.18 : 0.42);
    if (on(T.snare) || (fill && s % 2 === 0 && !T.ambient)) { if (T.brush) noise(t, 0.18, 0.06, A.tb, 2500, 0.6, 'bandpass'); else noise(t, 0.14, 0.13, A.tb, 1800, 0.8, 'bandpass'); }
    if (on(T.hat)) noise(t, T.brush ? 0.09 : 0.04, T.brush ? 0.025 : 0.035, A.tb, 8000);
    if (T.toms && (s === 14 || s === 15 || (fill && s % 2 === 1))) tom(t, 90 + (s % 3) * 25, 0.3);
    if (T.gong && M.bar % 8 === 1 && s === 0) { tone(t, mtof(root - 24), 4, 'sine', 0.12, A.tb, 600, true); tone(t, mtof(root - 24) * 2.76, 3, 'sine', 0.03, A.tb, 2000, true); }
    // Bass
    if (T.walk) { if (s % 4 === 0) { const step = [0, 2, 4, 5][s / 4]; tone(t, mtof(deg(T, M.prog[bi] + step) - 24), ST * 3.6, 'triangle', 0.26, A.tb, 500); } }
    else if (T.oompah) { if (s % 4 === 0) tone(t, mtof(root - (s % 8 === 0 ? 24 : 17)), ST * 2, 'triangle', 0.26, A.tb, 600); if (s % 4 === 2) chord.forEach(m => tone(t, mtof(m), ST * 1.2, 'sawtooth', 0.018, A.tb, 1600)); }
    else if (on(T.bass) && !dropOut) tone(t, mtof(root - 24 + (s === 14 && Math.random() < 0.3 ? 7 : 0)), ST * (T.id === 'dub' ? 3 : 1.6), T.id === 'dub' ? 'sine' : 'sawtooth', T.id === 'dub' ? 0.42 : 0.2, A.tb, T.id === 'schicht' ? 700 : 420);
    // Flächen
    if (s === 0) { const L = ST * 15; chord.forEach((m, i) => { if (T.pad === 'rhodes') { tone(t, mtof(m), L * 0.7, 'sine', 0.045, A.tb, 2400, true); tone(t, mtof(m) * 2, L * 0.25, 'sine', 0.012, A.tb, 3000); }
      else if (T.pad === 'acc') { tone(t, mtof(m), L, 'sawtooth', 0.014, A.tb, 1300, true, 8); tone(t, mtof(m), L, 'sawtooth', 0.014, A.tb, 1300, false, -8); }
      else if (T.pad === 'sq') tone(t, mtof(m), L * 0.5, 'square', 0.012, A.tb, 900, true);
      else { tone(t, mtof(m), L, 'triangle', T.ambient ? 0.06 : 0.045, A.tb, 1400, true); tone(t, mtof(m) * 1.005, L, 'sawtooth', 0.016, A.tb, 900, true); } }); }
    if (T.skank && (s === 4 || s === 12)) chord.forEach(m => tone(t, mtof(m + 12), ST * 0.8, 'square', 0.02, A.tb, 2200, true));
    // Melodie (Motiv mit Variation, nicht in jedem Takt)
    const md = M.seedMel[s]; if (md != null && (M.bar % 4 !== 0 || s < 8) && !dropOut) { const dd = md + (M.bar % 8 >= 4 && Math.random() < 0.3 ? 2 : 0); const f = mtof(deg(T, M.prog[bi] + dd, 1));
      if (T.lead === 'pluck') pluck(t, f, ST * 3, 0.06, A.tb); else if (T.lead === 'sax') { tone(t, f, ST * 3.5, 'sawtooth', 0.03, A.tb, 1500, true, 6); tone(t, f * 1.002, ST * 3.5, 'square', 0.012, A.tb, 1200); }
      else if (T.lead === 'acc') { tone(t, f, ST * 2, 'sawtooth', 0.022, A.tb, 2000, true, 10); tone(t, f, ST * 2, 'sawtooth', 0.022, A.tb, 2000, false, -10); }
      else tone(t, f, ST * (T.lead === 'sine' ? 6 : 3), T.lead, T.lead === 'sine' ? 0.05 : 0.026, A.tb, 2400, true);
      if (T.echo) { tone(t + ST * 3, f, ST * 3, 'sine', 0.02, A.tb, 1600, true); tone(t + ST * 6, f, ST * 3, 'sine', 0.01, A.tb, 1400, true); } }
    A.next += ST; A.step++;
  }
}
// ===== v2.3: Stimmen und Scheduler der neuen Titel (alte Titel nutzen diesen Pfad nicht) =====
// Akku-Modus (A.lite): keine Doppel-Oszillatoren, keine Hi-Hat-Wirbel, halbe Begleitdichte, kein Knistern
function env(t, g, a, dur, peak, sus) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); if (sus) { g.gain.linearRampToValueAtTime(peak * 0.75, t + dur - 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); } else g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function voice(t, f, dur, type, peak, cut, o) { o = o || {}; const c = A.ctx, os = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); os.type = type; os.frequency.value = f; if (o.det) os.detune.value = o.det;
  if (o.glideFrom) { os.frequency.setValueAtTime(o.glideFrom, t); os.frequency.exponentialRampToValueAtTime(f, t + (o.glideT || 0.06)); }
  if (o.bend) { os.frequency.setValueAtTime(f * o.bend, t); os.frequency.exponentialRampToValueAtTime(f, t + 0.07); }
  fl.type = 'lowpass'; fl.Q.value = o.q || 0.7; if (o.sweep) { fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(o.sweep, t + dur); } else fl.frequency.value = cut;
  env(t, g, o.a || 0.012, dur, peak, o.sus); os.connect(fl); fl.connect(g); g.connect(A.tb); if (o.verb && !A.lite) g.connect(A.verb); os.start(t); os.stop(t + dur + 0.05); }
const VX = {
  // Schlagwerk
  kick: { soft: (t) => { const c = A.ctx, o = c.createOscillator(), v = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); v.gain.setValueAtTime(0.3, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(v); v.connect(A.tb); o.start(t); o.stop(t + 0.27); },
    '808': (t, f) => { const c = A.ctx, o = c.createOscillator(), v = c.createGain(), fl = c.createBiquadFilter(); o.type = 'sine'; if (M.x808 && M.x808 !== f && Math.random() < 0.6) { o.frequency.setValueAtTime(M.x808, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); } else { o.frequency.setValueAtTime(f * 3, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); } fl.type = 'lowpass'; fl.frequency.value = 260; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.5, t + 0.005); v.gain.setValueAtTime(0.5, t + 0.04); v.gain.exponentialRampToValueAtTime(0.0001, t + ST * 5.5); o.connect(fl); fl.connect(v); v.connect(A.tb); o.start(t); o.stop(t + ST * 5.5 + 0.05); M.x808 = f; } },
  sn: { std: (t) => noise(t, 0.13, 0.12, A.tb, 1800, 0.8, 'bandpass'), brush: (t) => noise(t, 0.2, 0.05, A.tb, 2500, 0.6, 'bandpass'),
    clap: (t) => { noise(t, 0.03, 0.09, A.tb, 1400, 1.2, 'bandpass'); if (!A.lite) noise(t + 0.012, 0.03, 0.08, A.tb, 1500, 1.2, 'bandpass'); noise(t + 0.024, 0.16, 0.1, A.tb, 1300, 1, 'bandpass'); },
    rim: (t) => { voice(t, 1700, 0.04, 'triangle', 0.05, 4000); noise(t, 0.03, 0.04, A.tb, 3000, 2, 'bandpass'); } },
  hat: { closed: (t, a) => noise(t, 0.035, 0.03 * (a || 1), A.tb, 8500), open: (t) => noise(t, 0.16, 0.022, A.tb, 7500), shaker: (t, a) => noise(t, 0.06, 0.018 * (a || 1), A.tb, 6000, 1.2, 'bandpass'),
    ride: (t) => { noise(t, 0.3, 0.012, A.tb, 9000); if (!A.lite) voice(t, 5100, 0.25, 'sine', 0.004, 9000); } },
  perc: { clave: (t) => voice(t, 2500, 0.06, 'sine', 0.06, 6000),
    conga: (t, s) => { const hi = s % 4 === 2; const c = A.ctx, o = c.createOscillator(), v = c.createGain(); const f = hi ? 330 : 220; o.frequency.setValueAtTime(f * 1.3, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04); v.gain.setValueAtTime(hi ? 0.1 : 0.13, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(v); v.connect(A.tb); o.start(t); o.stop(t + 0.25); },
    frame: (t, s) => { tom(t, s === 0 ? 62 : 78, s === 0 ? 0.2 : 0.11); noise(t, 0.12, 0.02, A.tb, 900, 0.7, 'lowpass'); },
    crackle: (t) => { if (A.lite) return; for (let i = 0; i < 3; i++) if (Math.random() < 0.5) noise(t + Math.random() * ST * 14, 0.012, 0.012 + Math.random() * 0.015, A.tb, 3500); } }
};
function schedX(T, s, t, chord, bi, dropOut, fill) {
  const on = (pat) => pat && pat[s] === 'x', root = chord[0], L = ST * 16, deg0 = M.prog[bi], lite = A.lite;
  // Schlagwerk
  if (!dropOut && on(T.kick)) { if (T.kickV === '808') VX.kick['808'](t, mtof(root - 24 + (s === 10 && M.bar % 2 === 0 ? 7 : 0))); else if (T.kickV === 'soft') VX.kick.soft(t); else kick(t, 0.4); }
  if (on(T.snare) || (fill && s % 2 === 0 && T.snV && T.snV !== 'brush' && T.snV !== 'rim')) (VX.sn[T.snV] || VX.sn.std)(t);
  if (on(T.hat) && !(lite && s % 2 && T.hat === 'xxxxxxxxxxxxxxxx')) { const acc = s % 4 === 0 ? 1 : 0.6; (VX.hat[T.hatV] || VX.hat.closed)(t, acc);
    if (T.hatRoll && !lite && s >= 12 && M.roll && (s === 12 || s === 14)) { const n = M.roll; for (let i = 1; i < n; i++) VX.hat.closed(t + ST * 2 * i / n, 0.5 + 0.4 * i / n); } }
  if (on(T.perc)) VX.perc[T.percV](t, s); if (on(T.perc2)) VX.perc[T.perc2V](t, s);
  if (T.riser && fill && s === 12) noise(t, ST * 4, 0.05, A.tb, 1200, 3, 'bandpass');
  // Bass
  const b = mtof(root - 24);
  if (T.bassV === 'drone') { if (s === 0) { voice(t, b, L + 0.6, 'sawtooth', 0.09, 380, { a: 0.6, sus: 1 }); if (!lite) voice(t, b * 1.5, L + 0.6, 'sawtooth', 0.04, 420, { a: 0.8, det: 4, sus: 1 }); } }
  else if (on(T.bass) && !dropOut) {
    if (T.bassV === 'tumbao') { const f = s === 3 ? mtof(deg(T, deg0 + 4) - 24) : b; voice(t, f, ST * 3, 'triangle', 0.3, 700); }
    else if (T.bassV === 'boom') { const f = s % 8 === 0 ? b : mtof(deg(T, deg0 + 4) - 24); voice(t, f, ST * 3.2, 'triangle', 0.28, 600); }
    else if (T.bassV === 'octave') { voice(t, s % 2 ? b * 2 : b, ST * 0.9, 'sawtooth', 0.13, 900, { sweep: 300, q: 4 }); }
    else if (T.bassV === 'upright') { const step = [0, 2, 4, 5][s / 4] || 0; const f = mtof(deg(T, deg0 + step) - 24); voice(t, f, ST * 3.4, 'triangle', 0.3, 520, { a: 0.006 }); if (!lite) voice(t, f * 2, ST * 0.6, 'sine', 0.05, 1200, { a: 0.003 }); }
    else if (T.bassV === 'sub') { voice(t, b, ST * 3.5, 'sine', 0.34, 300, { a: 0.008 }); }
    else if (T.bassV === 'reese') { voice(t, b, ST * 3.6, 'sawtooth', 0.09, 520, { det: 12, sweep: 260 }); if (!lite) voice(t, b, ST * 3.6, 'sawtooth', 0.09, 520, { det: -12, sweep: 260 }); }
    else if (T.bassV === 'pulse') { if (!lite || s % 2 === 0) voice(t, s % 4 === 2 ? b * 2 : b, ST * 0.8, 'sawtooth', 0.12, 1100, { sweep: 250, q: 3 }); } }
  // Begleitung
  if (on(T.comp)) { // Breakdown (dropOut): nur Kick und Bass setzen aus, Begleitung trägt weiter

    if (T.compV === 'montuno') { if (!lite || s % 2 === 0) { const i = (s * 3 + (s >> 2)) % chord.length; const f = mtof(chord[i] + 12); voice(t, f, ST * 1.8, 'triangle', 0.09, 2600, { a: 0.004 }); if (!lite && s % 4 === 0) voice(t, f * 2, ST * 1.2, 'sine', 0.025, 4000, { a: 0.004 }); } }
    else if (T.compV === 'strum') { chord.concat([root + 12]).forEach((m, i) => pluck(t + i * 0.03, mtof(m), ST * 10, 0.022, A.tb, 2400)); }
    else if (T.compV === 'arp') { if (!lite || s % 2 === 0) { const seq = [0, 1, 2, 3, 2, 1]; const m = chord[seq[s % 6] % chord.length] + 12 + (s >= 8 ? 12 : 0); voice(t, mtof(m), ST * 1.1, 'square', 0.02, 3200, { sweep: 900, verb: 1 }); } }
    else if (T.compV === 'skank') { chord.forEach(m => voice(t, mtof(m + 12), ST * 0.7, 'square', 0.016, 2400, { verb: 1 })); }
    else if (T.compV === 'pianoc') { chord.forEach((m, i) => { if (!lite || i < 2) voice(t, mtof(m + 12), ST * 2.2, 'triangle', 0.05, 3000, { a: 0.003, verb: 1 }); }); }
    else if (T.compV === 'stab') { chord.forEach(m => voice(t, mtof(m), ST * 1.5, 'sawtooth', 0.03, 2400, { sweep: 600 })); } }
  // Flächen
  if (s === 0 && T.padV !== 'none') chord.forEach((m, i) => {
    if (T.padV === 'rhodes') { voice(t, mtof(m), L * 0.7, 'sine', 0.04, 2400, { verb: 1 }); if (!lite) voice(t, mtof(m) * 2, L * 0.2, 'sine', 0.01, 3000); }
    else if (T.padV === 'organ') { if (i === 0) voice(t, mtof(m - 12), L + 0.3, 'sine', 0.05, 800, { a: 0.4, verb: 1, sus: 1 }); }
    else if (T.padV === 'brite') { voice(t, mtof(m), L + 0.3, 'sawtooth', 0.014, 2600, { a: 0.15, det: 7, verb: 1, sus: 1 }); if (!lite) voice(t, mtof(m), L + 0.3, 'sawtooth', 0.014, 2600, { a: 0.15, det: -7, sus: 1 }); }
    else if (T.padV === 'choir') { voice(t, mtof(m), L + 0.3, 'triangle', 0.03, 900, { a: 0.5, verb: 1, sus: 1 }); }
    else if (T.padV === 'glass') { voice(t, mtof(m + 12), L + 0.4, 'sine', 0.022, 5000, { a: 0.9, verb: 1, sus: 1 }); }
    else if (T.padV === 'bow') { voice(t, mtof(m), L + 0.6, 'sawtooth', 0.026, 1000, { a: 1.2, verb: 1, det: i * 3, sus: 1 }); } });
  // Melodie
  const md = M.seedMel[s]; if (md != null && (M.bar % 4 !== 0 || s < 8)) { const dd = md + (M.bar % 8 >= 4 && Math.random() < 0.3 ? 2 : 0); const f = mtof(deg(T, deg0 + dd, T.leadOct != null ? T.leadOct : 1));
    if (T.leadV === 'tpt') { voice(t, f, ST * 2.6, 'sawtooth', 0.055, 2600, { a: 0.03, sweep: 900, verb: 1, bend: 0.97 }); if (!lite) voice(t, f, ST * 2.6, 'square', 0.01, 1800, { a: 0.03 }); }
    else if (T.leadV === 'twang') { voice(t, f, ST * 5, 'sawtooth', 0.05, 3600, { a: 0.003, sweep: 500, verb: 1, bend: 0.94 }); if (!lite) { voice(t + ST * 3, f, ST * 4, 'sawtooth', 0.018, 2000, { a: 0.003, sweep: 400, verb: 1 }); } }
    else if (T.leadV === 'bell') { voice(t, f, ST * 4, 'sine', 0.05, 6000, { a: 0.003, verb: 1 }); if (!lite) voice(t, f * 3.5, ST * 1.2, 'sine', 0.012, 8000, { a: 0.002 }); }
    else if (T.leadV === 'vib') { voice(t, f, ST * 6, 'sine', 0.045, 5000, { a: 0.004, verb: 1 }); if (!lite) voice(t, f + 5, ST * 6, 'sine', 0.03, 5000, { a: 0.004 }); }
    else if (T.leadV === 'saw') { voice(t, f, ST * 1.8, 'sawtooth', 0.03, 3000, { sweep: 1200, verb: 1 }); if (!lite) voice(t, f * 1.004, ST * 1.8, 'square', 0.012, 2200); }
    else if (T.leadV === 'flute') { voice(t, f, ST * 5, 'triangle', 0.05, 2600, { a: 0.08, verb: 1, bend: 0.985 }); if (!lite) voice(t, f * 2, ST * 4, 'sine', 0.008, 4000, { a: 0.1 }); }
    else if (T.leadV === 'pluck') { pluck(t, f, ST * 3, 0.06, A.tb, 3600); }
    else if (T.leadV === 'fid') { voice(t, f, ST * 7, 'sawtooth', 0.05, 1500, { a: 0.25, verb: 1, det: 5 }); } }
  // Takt-Ende: Wirbel für den nächsten Abschnitt würfeln
  if (s === 15 && T.hatRoll) M.roll = Math.random() < 0.45 ? [3, 4, 6][Math.floor(Math.random() * 3)] : 0;
}
function setLite(on) { A.lite = !!on; }
function mood(m) { if (m === M.mood) return; M.mood = m; if (M.chosen === 'auto' && A.ctx && M.tr && !fits(M.tr, m)) { M.bars = Math.min(M.bars, M.bar + (m === 'krieg' ? 2 : 6)); } }
function setVolume(mv, sv) { if (mv != null) M.vol = mv; if (sv != null) M.sfxVol = sv; if (A.mBus) A.mBus.gain.value = A.music ? M.vol : 0; if (A.sBus) A.sBus.gain.value = A.sfx ? M.sfxVol : 0; }
function chooseTrack(id) { M.chosen = id || 'auto'; if (A.ctx) switchTrack(id && id !== 'auto' ? id : null, 0.9); }
function nextTrack() { if (A.ctx) switchTrack(M.chosen !== 'auto' ? M.chosen : null, 0.9); }
const SFX = {
  shot: (t) => { noise(t, 0.25, 0.9, A.sBus, 900, 0.6, 'lowpass'); tone(t, 90, 0.2, 'square', 0.25, A.sBus, 600); noise(t + 0.09, 0.2, 0.4, A.sBus, 700, 0.6, 'lowpass'); },
  siren: (t) => { const c = A.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(700, t); for (let i = 0; i < 4; i++) { o.frequency.linearRampToValueAtTime(1100, t + i * 0.45 + 0.22); o.frequency.linearRampToValueAtTime(700, t + i * 0.45 + 0.45); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); o.connect(g); g.connect(A.sBus); g.connect(A.verb); o.start(t); o.stop(t + 1.9); },
  news: (t) => { [76, 79, 84].forEach((m, i) => tone(t + i * 0.11, mtof(m), 0.5, 'square', 0.08, A.sBus, 3000, true)); noise(t, 0.6, 0.15, A.sBus, 3000, 0.5); },
  boom: (t) => { tone(t, 60, 0.9, 'sine', 0.6, A.sBus, 300); noise(t, 0.8, 0.6, A.sBus, 400, 0.6, 'lowpass'); },
  coin: (t) => { tone(t, mtof(88), 0.12, 'square', 0.07, A.sBus, 5000); tone(t + 0.07, mtof(93), 0.25, 'square', 0.07, A.sBus, 5000, true); },
  whoosh: (t) => { noise(t, 0.5, 0.25, A.sBus, 1200, 1.5, 'bandpass'); tone(t, mtof(64), 0.4, 'sine', 0.06, A.sBus, 2000, true); },
  click: (t) => tone(t, 1800, 0.04, 'square', 0.04, A.sBus, 4000),
  ach: (t) => { [72, 76, 79, 84].forEach((m, i) => tone(t + i * 0.09, mtof(m), 0.4, 'triangle', 0.09, A.sBus, 4000, true)); },
  thunder: (t) => { noise(t, 2.2, 0.5, A.sBus, 220, 0.5, 'lowpass'); },
};
function sfx(name) { if (!A.ctx || !A.sfx || !SFX[name]) return; const now = A.ctx.currentTime; if (A.last[name] && now - A.last[name] < 0.35) return; A.last[name] = now; SFX[name](now + 0.01); }
function weather(k) {
  if (!A.ctx) return; const c = A.ctx;
  if (false && !A.rain) { const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = A.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 0.4; g.gain.value = A.sfx ? 0.05 : 0; s.connect(f); f.connect(g); g.connect(A.master); s.start(); A.rain = { s, g }; }
  else if (A.rain) { A.rain.s.stop(); A.rain = null; }
}
function setMusic(on) { A.music = on; if (A.mBus) A.mBus.gain.value = on ? M.vol : 0; }
function setSfx(on) { A.sfx = on; if (A.sBus) A.sBus.gain.value = on ? M.sfxVol : 0; if (A.rain) A.rain.g.gain.value = on ? 0.05 : 0; }
function pause(p) { A.paused = p; if (A.ctx) { if (p) A.ctx.suspend(); else A.ctx.resume(); } }
window.AUDIO = { _sched: () => schedule(), init, sfx, weather, setMusic, setSfx, pause, mood, setVolume, chooseTrack, nextTrack, setLite, TRACKS, cur: () => M.tr ? M.tr.name : '', state: A, M };
})();
