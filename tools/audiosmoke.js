// Update 2: Rauchtest für audio.js – alle Titel mit einer Attrappe des AudioContext durchspielen (fängt Tippfehler in Stimmen/Mustern)
const P = () => new Proxy(function () {}, { get: (t, k) => k === 'value' ? 1 : k === 'gain' || k === 'frequency' || k === 'detune' || k === 'Q' ? P() : P(), set: () => true, apply: () => P() });
let now = 0; let nodes = 0;
class AC { constructor() { this.sampleRate = 8000; this.destination = {}; } get currentTime() { return now; }
  createGain() { nodes++; return P(); } createOscillator() { nodes++; return P(); } createBiquadFilter() { return P(); } createBufferSource() { nodes++; return P(); } createConvolver() { return P(); }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; } resume() { } suspend() { } }
global.window = { AudioContext: AC }; global.setInterval = () => 0; global.setTimeout = () => 0;
require('../web/audio.js'); const AU = window.AUDIO; AU.init(); const sched = () => { for (let i = 0; i < 400; i++) { now += 0.2; AU.state.timer; } };
let fail = 0; const sch = AU.state; // schedule ist intern – über chooseTrack + Zeitfortschritt treiben
const tick = () => { now += 0.2; /* interner Scheduler läuft über setInterval → manuell aufrufen */ };
const src = require('fs').readFileSync(__dirname + '/../web/audio.js', 'utf8');
for (const T of AU.TRACKS) { try { AU.chooseTrack(T.id); for (const lite of [false, true]) { AU.setLite(lite); for (let i = 0; i < 300; i++) { now += 0.2; AU._sched(); } } if (!AU.cur()) throw new Error('kein Titel'); } catch (e) { fail++; console.log('FEHLER', T.id, e.message); } }
for (const m of ['krieg', 'ruhe', 'nacht', 'spannung', 'normal']) { AU.chooseTrack('auto'); AU.mood(m); for (let i = 0; i < 2000; i++) { now += 0.2; AU._sched(); } }
console.log(fail ? 'audiotest: ' + fail + ' Fehler' : 'audiotest OK – ' + AU.TRACKS.length + ' Titel, ' + nodes + ' Knoten'); process.exit(fail ? 1 : 0);
