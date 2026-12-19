/* NEON/SYNDIKAT – prozedurale Porträts, Wappen und Canvas-Icons */
(function () {
'use strict';
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const SKIN = ['#f3d2b3', '#e6b48c', '#cf9566', '#a86f45', '#7d5134', '#5a3a25'];
const HAIR = ['#121014', '#2a1a10', '#4b2e17', '#8a5a2b', '#c9a15b', '#d9d6cf', '#ff3ea5', '#22d3ee', '#a855f7'];
let uid = 0;
/* c: Charakter, col: Gangfarbe */
/* v0.6: gemalte Porträts je Gang (img/por/g<i><m|w><nn>.webp, Manifest in por.js) */
function hstr(t) { let h = 2166136261; t = String(t); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function porSrc(c, opt) {
  const P = window.POR; if (!P) return null; const keys = Object.keys(P).filter(k => typeof P[k][0] === 'number'); if (!keys.length) return null; // Polizei/VIP nur explizit über c.pg
  let k = c.pg || (opt && opt.pg); if (!P[k]) k = keys[hstr(k || c.look || c.id || 1) % keys.length];
  const e = P[k]; const w = c.sex === 'w'; let n = w ? e[2] : e[1], sx = w ? 'w' : 'm'; if (!n) { n = w ? e[1] : e[2]; sx = w ? 'm' : 'w'; }
  const i = ((c.pn != null ? c.pn : hstr(c.look || c.id || 1)) % n + n) % n;
  return 'img/por/g' + e[0] + sx + String(i).padStart(2, '0') + '.webp';
}
/* v0.9 t43u: eindeutige Rahmen – Polizei Blau/Rot mit dezentem Blaulicht, Promis Gold/Glamour */
function frameOf(c, opt) { if (opt && opt.frame) return opt.frame; if (!c) return null; const pg = String(c.pg || ''); if (c.bribes && c.integ != null) return 'cop'; if (pg.indexOf('VIP:') === 0) return 'vip'; return null; }
function porFrame(c, opt, id) { const f = frameOf(c, opt); if (!f) return '';
  if (f === 'cop') return '<defs><linearGradient id="' + id + 'cf" x1="0" y1="0" x2="1" y2="0"><stop offset=".48" stop-color="#2f7bff"/><stop offset=".52" stop-color="#ff2e3d"/></linearGradient></defs><rect class="frcop" x="1.6" y="1.6" width="96.8" height="106.8" rx="3" fill="none" stroke="url(#' + id + 'cf)" stroke-width="3.2"/>' +
    '<rect x="1.6" y="1.6" width="48" height="5" fill="#2f7bff" opacity="0"><animate attributeName="opacity" values="0;.85;0;0" dur="1.6s" repeatCount="indefinite"/></rect><rect x="50.4" y="1.6" width="48" height="5" fill="#ff2e3d" opacity="0"><animate attributeName="opacity" values="0;0;.85;0" dur="1.6s" repeatCount="indefinite"/></rect>';
  return '<defs><linearGradient id="' + id + 'vf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffc23d"/><stop offset=".6" stop-color="#b8860b"/><stop offset="1" stop-color="#ffe27a"/></linearGradient></defs><rect class="frvip" x="1.6" y="1.6" width="96.8" height="106.8" rx="3" fill="none" stroke="url(#' + id + 'vf)" stroke-width="3.2"/><path d="M84 9 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff3b0" opacity=".9"/>'; }
function portraitImg(c, col, opt, src) {
  const id = 'p' + (++uid); const dead = c.st === 'tot', jail = c.st === 'knast', hurt = c.st === 'verletzt';
  let s = '<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"' + (opt.cls ? ' class="' + opt.cls + '"' : '') + '><defs><linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#05040a" stop-opacity="0"/><stop offset="1" stop-color="#05040a" stop-opacity=".75"/></linearGradient>' +
    (dead ? '<filter id="' + id + 'g"><feColorMatrix type="saturate" values="0"/></filter>' : '') + '</defs>';
  s += '<rect width="100" height="110" fill="#0b0a12"/><image href="' + src + '" x="-5" y="0" width="110" height="110" preserveAspectRatio="xMidYMid slice"' + (dead ? ' filter="url(#' + id + 'g)"' : '') + '/>';
  s += '<rect width="100" height="110" fill="url(#' + id + 'v)"/><rect x=".8" y=".8" width="98.4" height="108.4" fill="none" stroke="' + col + '" stroke-opacity=".55" stroke-width="1.6"/>';
  if (hurt) s += '<path d="M14 30 L86 22" stroke="#f4f1ea" stroke-width="5" opacity=".85"/><circle cx="78" cy="24" r="2" fill="#ff2e55"/>';
  if (jail) { for (let x = 10; x < 100; x += 14) s += '<rect x="' + x + '" y="0" width="3.4" height="110" fill="#2b2f3a" stroke="#000" stroke-opacity=".5"/>'; s += '<rect x="0" y="0" width="100" height="110" fill="#3b82f6" opacity=".1"/>'; }
  if (dead) s += '<rect width="100" height="110" fill="#000" opacity=".35"/><path d="M18 18 L82 92 M82 18 L18 92" stroke="#ff2e55" stroke-width="3" opacity=".75"/>';
  return s + porFrame(c, opt, id) + '</svg>';
}
function portrait(c, col, opt) {
  opt = opt || {}; { const src = porSrc(c, opt); if (src && !opt.svg) return portraitImg(c, col, opt, src); } const r = rng(c.look || c.id || 1); const id = 'p' + (++uid);
  const w = c.sex === 'w'; const skin = SKIN[Math.floor(r() * SKIN.length)];
  const hairC = r() < 0.12 ? HAIR[6 + Math.floor(r() * 3)] : HAIR[Math.floor(r() * 6)];
  const fw = 15.5 + r() * 4, fh = 19 + r() * 3, cy = 47;
  const tr = c.tr || {}; const angry = (tr.grausam || 50) / 100, smile = (tr.charisma || 50) / 100;
  const items = c.items || []; const dead = c.st === 'tot', jail = c.st === 'knast', hurt = c.st === 'verletzt';
  let s = '<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg"' + (opt.cls ? ' class="' + opt.cls + '"' : '') + '><defs><radialGradient id="' + id + 'bg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="' + col + '" stop-opacity=".32"/><stop offset=".55" stop-color="#120f1d"/><stop offset="1" stop-color="#07060c"/></radialGradient>' +
    '<linearGradient id="' + id + 'rim" x1="0" x2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".0"/><stop offset=".8" stop-color="' + col + '" stop-opacity=".0"/><stop offset="1" stop-color="' + col + '" stop-opacity=".55"/></linearGradient>' +
    (dead ? '<filter id="' + id + 'g"><feColorMatrix type="saturate" values="0"/></filter>' : '') + '</defs>';
  s += '<rect width="100" height="110" fill="url(#' + id + 'bg)"/>';
  // Skyline im Hintergrund
  let sk = ''; for (let x = 0; x < 100; x += 8) { const hh = 14 + r() * 26; sk += '<rect x="' + x + '" y="' + (110 - hh - 30) + '" width="7" height="' + (hh + 30) + '" fill="#0c0a16"/>'; if (r() < 0.6) sk += '<rect x="' + (x + 2) + '" y="' + (110 - hh - 24 + r() * 10) + '" width="1.6" height="1.6" fill="' + col + '" opacity=".5"/>'; }
  s += '<g opacity=".9">' + sk + '</g><g' + (dead ? ' filter="url(#' + id + 'g)"' : '') + '>';
  // Körper / Jacke
  const jack = r() < 0.5 ? '#14121c' : '#1d1a28'; const hood = r() < 0.18;
  s += '<path d="M8 110 C10 86 28 76 50 76 C72 76 90 86 92 110 Z" fill="' + jack + '" stroke="' + col + '" stroke-width="1.4" stroke-opacity=".8"/>';
  s += '<path d="M38 78 L50 96 L62 78" fill="none" stroke="' + col + '" stroke-width="2.2" opacity=".9"/>';
  if (hood) s += '<path d="M24 86 C22 50 34 24 50 24 C66 24 78 50 76 86 C70 72 62 66 50 66 C38 66 30 72 24 86Z" fill="' + jack + '" stroke="' + col + '" stroke-opacity=".5"/>';
  // Hals
  s += '<rect x="' + (50 - 6.5) + '" y="62" width="13" height="16" rx="5" fill="' + skin + '"/><rect x="43.5" y="70" width="13" height="5" fill="#000" opacity=".18"/>';
  // Ketten
  if (items.includes('gold') || items.includes('ring')) s += '<path d="M39 80 Q50 94 61 80" fill="none" stroke="#ffc23d" stroke-width="2.2"/><circle cx="50" cy="90" r="2.6" fill="#ffc23d"/>';
  else if (items.includes('silber')) s += '<path d="M40 80 Q50 92 60 80" fill="none" stroke="#cbd5e1" stroke-width="1.6"/>';
  // Ohren + Kopf
  s += '<ellipse cx="' + (50 - fw) + '" cy="' + (cy + 2) + '" rx="3.4" ry="5" fill="' + skin + '"/><ellipse cx="' + (50 + fw) + '" cy="' + (cy + 2) + '" rx="3.4" ry="5" fill="' + skin + '"/>';
  if (r() < 0.35) s += '<circle cx="' + (50 + fw + 0.5) + '" cy="' + (cy + 6.5) + '" r="1.3" fill="#ffc23d"/>';
  s += '<path d="M' + (50 - fw) + ' ' + (cy - 4) + ' C' + (50 - fw) + ' ' + (cy - fh - 4) + ' ' + (50 + fw) + ' ' + (cy - fh - 4) + ' ' + (50 + fw) + ' ' + (cy - 4) + ' C' + (50 + fw) + ' ' + (cy + 12) + ' ' + (50 + fw * 0.55) + ' ' + (cy + fh) + ' 50 ' + (cy + fh) + ' C' + (50 - fw * 0.55) + ' ' + (cy + fh) + ' ' + (50 - fw) + ' ' + (cy + 12) + ' ' + (50 - fw) + ' ' + (cy - 4) + 'Z" fill="' + skin + '"/>';
  s += '<path d="M' + (50 + fw * 0.2) + ' ' + (cy - fh + 2) + ' C' + (50 + fw) + ' ' + (cy - fh + 6) + ' ' + (50 + fw + 1) + ' ' + (cy + 8) + ' ' + (50 + fw * 0.45) + ' ' + (cy + fh - 2) + '" fill="none" stroke="url(#' + id + 'rim)" stroke-width="3"/>';
  // Augen
  const ey = cy + 1, ex = fw * 0.42; const eyeC = r() < 0.3 ? '#3b7a57' : r() < 0.5 ? '#3a5f8f' : '#2a1a10';
  const glasses = r() < 0.16;
  [-1, 1].forEach(k => { s += '<ellipse cx="' + (50 + k * ex) + '" cy="' + ey + '" rx="3.3" ry="' + (2.1 - angry * 0.6) + '" fill="#f4f1ea"/><circle cx="' + (50 + k * ex) + '" cy="' + ey + '" r="1.5" fill="' + eyeC + '"/><circle cx="' + (50 + k * ex + 0.5) + '" cy="' + (ey - 0.5) + '" r=".45" fill="#fff"/>';
    const bi = (angry - 0.4) * 5; s += '<path d="M' + (50 + k * (ex - 4)) + ' ' + (ey - 4.5 + (k * 0 + bi * 0.6)) + ' L' + (50 + k * (ex + 4)) + ' ' + (ey - 5.5 - bi * 0.4) + '" stroke="' + (hairC === '#d9d6cf' ? '#9a958c' : hairC) + '" stroke-width="' + (w ? 1.4 : 2.2) + '" stroke-linecap="round"/>';
    if (w) s += '<path d="M' + (50 + k * (ex - 3.5)) + ' ' + (ey - 1.6) + ' L' + (50 + k * (ex + 3.8)) + ' ' + (ey - 2.4) + '" stroke="#111" stroke-width=".9"/>'; });
  if (glasses) s += '<g fill="rgba(20,20,30,.75)" stroke="' + col + '" stroke-width="1"><rect x="' + (50 - ex - 5) + '" y="' + (ey - 3.6) + '" width="10" height="6.5" rx="2"/><rect x="' + (50 + ex - 5) + '" y="' + (ey - 3.6) + '" width="10" height="6.5" rx="2"/></g><path d="M' + (50 - ex + 5) + ' ' + ey + ' H' + (50 + ex - 5) + '" stroke="' + col + '"/>';
  // Nase, Mund
  s += '<path d="M50 ' + (ey + 2) + ' L' + (48.3) + ' ' + (ey + 8.5) + ' Q50 ' + (ey + 9.8) + ' 51.8 ' + (ey + 8.6) + '" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.1"/>';
  const my = cy + fh * 0.62; const sm = (smile - 0.45) * 5;
  if (items.includes('grill')) s += '<path d="M44.5 ' + my + ' Q50 ' + (my + 3 + sm * 0.4) + ' 55.5 ' + my + ' Q50 ' + (my + 1) + ' 44.5 ' + my + 'Z" fill="#ffc23d" stroke="#7a5a10" stroke-width=".5"/>';
  else s += '<path d="M44.5 ' + my + ' Q50 ' + (my + sm) + ' 55.5 ' + (my - sm * 0.3) + '" fill="none" stroke="' + (w ? '#a0384c' : '#5a2a24') + '" stroke-width="' + (w ? 2 : 1.4) + '" stroke-linecap="round"/>';
  // Bart
  if (!w && r() < 0.42) { const bc = hairC === '#ff3ea5' || hairC === '#22d3ee' || hairC === '#a855f7' ? '#2a1a10' : hairC; s += r() < 0.5 ? '<path d="M' + (50 - fw + 2) + ' ' + (cy + 4) + ' C' + (50 - fw + 3) + ' ' + (cy + fh + 4) + ' ' + (50 + fw - 3) + ' ' + (cy + fh + 4) + ' ' + (50 + fw - 2) + ' ' + (cy + 4) + ' C' + (50 + fw - 6) + ' ' + (cy + 13) + ' ' + (50 - fw + 6) + ' ' + (cy + 13) + ' ' + (50 - fw + 2) + ' ' + (cy + 4) + 'Z" fill="' + bc + '" opacity=".85"/><path d="M44.5 ' + my + ' Q50 ' + (my + sm) + ' 55.5 ' + (my - sm * 0.3) + '" fill="none" stroke="#3a1a14" stroke-width="1.4"/>' : '<path d="M45 ' + (my - 2.2) + ' Q50 ' + (my - 4) + ' 55 ' + (my - 2.2) + '" stroke="' + bc + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M47 ' + (my + 4) + ' Q50 ' + (my + 7) + ' 53 ' + (my + 4) + '" stroke="' + bc + '" stroke-width="2.4" fill="none"/>'; }
  // Narbe / Tattoo
  if ((c.wounds || 0) > 0 || r() < 0.12) s += '<path d="M' + (50 + ex + 1) + ' ' + (ey - 8) + ' L' + (50 + ex + 4) + ' ' + (ey + 6) + '" stroke="#7a2c2c" stroke-width="1.2" opacity=".85"/>';
  if ((c.kills || 0) >= 5) s += '<path d="M' + (50 - ex) + ' ' + (ey + 4) + ' q-1 2.5 0 3.5 q1 -1 0 -3.5z" fill="' + col + '"/>';
  // Haare
  const hs = hood ? -1 : Math.floor(r() * (w ? 7 : 8)); const top = cy - fh - 3;
  const H = (d) => '<path d="' + d + '" fill="' + hairC + '"/>';
  if (hs === 0) s += H('M' + (50 - fw - 1) + ' ' + (cy - 2) + ' C' + (50 - fw - 2) + ' ' + (top - 2) + ' ' + (50 + fw + 2) + ' ' + (top - 2) + ' ' + (50 + fw + 1) + ' ' + (cy - 2) + ' C' + (50 + fw - 3) + ' ' + (cy - 12) + ' ' + (50 - fw + 3) + ' ' + (cy - 12) + ' ' + (50 - fw - 1) + ' ' + (cy - 2) + 'Z');
  else if (hs === 1) s += H('M' + (50 - fw - 1) + ' ' + (cy - 1) + ' C' + (50 - fw - 4) + ' ' + (top - 8) + ' ' + (50 + fw + 6) + ' ' + (top - 10) + ' ' + (50 + fw + 1) + ' ' + (cy - 1) + ' L' + (50 + fw - 2) + ' ' + (cy - 9) + ' Q50 ' + (cy - 15) + ' ' + (50 - fw + 4) + ' ' + (cy - 8) + 'Z');
  else if (hs === 2) s += H('M' + (50 - fw - 3) + ' ' + (cy + 22) + ' C' + (50 - fw - 8) + ' ' + (top - 6) + ' ' + (50 + fw + 8) + ' ' + (top - 6) + ' ' + (50 + fw + 3) + ' ' + (cy + 22) + ' L' + (50 + fw - 1) + ' ' + (cy - 4) + ' Q50 ' + (cy - 16) + ' ' + (50 - fw + 1) + ' ' + (cy - 4) + 'Z');
  else if (hs === 3) s += H('M46 ' + (cy - 6) + ' L44 ' + (top - 9) + ' L50 ' + (top - 13) + ' L56 ' + (top - 9) + ' L54 ' + (cy - 6) + 'Z') + '<path d="M' + (50 - fw) + ' ' + (cy - 4) + ' Q50 ' + (top - 4) + ' ' + (50 + fw) + ' ' + (cy - 4) + '" fill="none" stroke="' + hairC + '" stroke-width="1.2" opacity=".4"/>';
  else if (hs === 4) s += H('M' + (50 - fw - 1) + ' ' + (cy - 1) + ' C' + (50 - fw - 3) + ' ' + (top - 3) + ' ' + (50 + fw + 3) + ' ' + (top - 3) + ' ' + (50 + fw + 1) + ' ' + (cy - 1) + ' Q50 ' + (cy - 13) + ' ' + (50 - fw - 1) + ' ' + (cy - 1) + 'Z') + '<circle cx="50" cy="' + (top - 4) + '" r="6.5" fill="' + hairC + '"/>';
  else if (hs === 5) s += w ? H('M' + (50 - fw - 2) + ' ' + (cy + 30) + ' C' + (50 - fw - 10) + ' ' + (top) + ' ' + (50 + fw + 10) + ' ' + (top) + ' ' + (50 + fw + 2) + ' ' + (cy + 30) + ' L' + (50 + fw - 2) + ' ' + (cy - 2) + ' Q50 ' + (cy - 18) + ' ' + (50 - fw + 2) + ' ' + (cy - 2) + 'Z') : '<path d="M' + (50 - fw + 2) + ' ' + (cy - 12) + ' Q50 ' + (top - 2) + ' ' + (50 + fw - 2) + ' ' + (cy - 12) + '" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>';
  else if (hs === 6) { s += '<path d="M' + (50 - fw - 2) + ' ' + (cy - 3) + ' C' + (50 - fw - 2) + ' ' + (top - 6) + ' ' + (50 + fw + 2) + ' ' + (top - 6) + ' ' + (50 + fw + 2) + ' ' + (cy - 3) + ' L' + (50 + fw + 2) + ' ' + (cy - 7) + ' L' + (50 - fw - 2) + ' ' + (cy - 7) + 'Z" fill="' + col + '"/><path d="M' + (50 - fw - 3) + ' ' + (cy - 6) + ' H' + (50 + fw + 12) + '" stroke="' + col + '" stroke-width="3.5" stroke-linecap="round"/>'; }
  else if (hs === 7) { s += '<path d="M' + (50 - fw - 1) + ' ' + (cy - 5) + ' C' + (50 - fw) + ' ' + (top - 7) + ' ' + (50 + fw) + ' ' + (top - 7) + ' ' + (50 + fw + 1) + ' ' + (cy - 5) + 'Z" fill="#15131d" stroke="' + col + '" stroke-width="1.2"/><path d="M' + (50 - fw - 2) + ' ' + (cy - 5) + ' L' + (50 + fw + 14) + ' ' + (cy - 3) + '" stroke="#15131d" stroke-width="4" stroke-linecap="round"/><text x="50" y="' + (cy - 10) + '" text-anchor="middle" font-family="Bebas Neue" font-size="9" fill="' + col + '">' + (c.gangShort || '') + '</text>'; }
  // Status
  if (hurt) s += '<path d="M' + (50 - fw) + ' ' + (cy - 9) + ' L' + (50 + fw) + ' ' + (cy - 12) + '" stroke="#f4f1ea" stroke-width="5" opacity=".92"/><circle cx="' + (50 + fw - 5) + '" cy="' + (cy - 11) + '" r="1.6" fill="#ff2e55"/>';
  s += '</g>';
  if (jail) { for (let x = 10; x < 100; x += 14) s += '<rect x="' + x + '" y="0" width="3.4" height="110" fill="#2b2f3a" stroke="#000" stroke-opacity=".5"/>'; s += '<rect x="0" y="0" width="100" height="110" fill="#3b82f6" opacity=".08"/>'; }
  if (dead) s += '<rect width="100" height="110" fill="#000" opacity=".35"/><path d="M18 18 L82 92 M82 18 L18 92" stroke="#ff2e55" stroke-width="3" opacity=".75"/>';
  return s + porFrame(c, opt, id) + '</svg>';
}
const EMBLEM = { 'Holzfäller': 'tree-pine', Kojoten: 'moon', 'Block 404': 'worm', Kings: 'crown', 'Bluthände': 'hand', 'VIP Syndicate': 'gem', Docker: 'anchor', Drachen: 'flame', 'Schatten Bande': 'ghost', 'Capital Crime': 'briefcase', 'Gleiswölfe': 'train-front', Saints: 'sparkles', Turncoats: 'axe', 'Chrom-Brüder': 'hexagon', Glasbrecher: 'diamond', Schakale: 'dog', 'Hyänen': 'bone', Skorpione: 'biohazard', 'Rote Hand': 'hand', 'Docks-Crew': 'anchor', 'Abtrünnige': 'axe', Zaren: 'star', Oni: 'venetian-mask', Cuervos: 'bird' };
const CREST_IMG = { 'Block 404': 0, Kings: 1, 'Bluthände': 2, 'VIP Syndicate': 3, Docker: 4, Drachen: 5, 'Schatten Bande': 6, 'Capital Crime': 7, 'Gleiswölfe': 8, Saints: 9, Zaren: 10, Oni: 11, Cuervos: 12, 'Holzfäller': 16, Kojoten: 17 };
function crest(g, size) {
  { const base = g.name.replace(/ (II|III|IV)$/, ''); const ci = CREST_IMG[base]; if (ci != null) { const id = 'c' + (++uid); const sz = size || 40; const ring = g.glow || g.color;
    return '<svg viewBox="0 0 60 68" width="' + sz + '" height="' + Math.round(sz * 68 / 60) + '"><defs><clipPath id="' + id + '"><path d="M30 4 L54 11.5 V33 C54 49.5 42.5 59 30 64 C17.5 59 6 49.5 6 33 V11.5 Z"/></clipPath></defs>' +
      '<path d="M30 3 L55 11 V33 C55 50 43 60 30 65 C17 60 5 50 5 33 V11 Z" fill="#050409" stroke="' + ring + '" stroke-width="2.4"/>' +
      '<image href="img/crest/c' + ci + '.webp" x="4" y="7" width="52" height="52" clip-path="url(#' + id + ')" preserveAspectRatio="xMidYMid slice"/>' +
      (sz >= 30 ? '<text x="30" y="61" text-anchor="middle" font-family="Bebas Neue" font-size="8" fill="' + ring + '" letter-spacing="1">' + g.short + '</text>' : '') + '</svg>'; } }
  const base = g.name.replace(/ (II|III|IV)$/, ''); const icon = EMBLEM[base] || 'skull'; const id = 'c' + (++uid);
  return '<svg viewBox="0 0 60 68" width="' + (size || 40) + '" height="' + Math.round((size || 40) * 68 / 60) + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g.color + '" stop-opacity=".35"/><stop offset="1" stop-color="#0b0a12"/></linearGradient></defs>' +
    '<path d="M30 3 L55 11 V33 C55 50 43 60 30 65 C17 60 5 50 5 33 V11 Z" fill="url(#' + id + ')" stroke="' + g.color + '" stroke-width="2.4"/>' +
    '<path d="M30 9 L49 15 V33 C49 46 40 54 30 58 C20 54 11 46 11 33 V15 Z" fill="none" stroke="' + g.color + '" stroke-opacity=".35"/>' +
    '<g transform="translate(17 17) scale(1.08)" fill="none" stroke="' + g.color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (window.ICONS[icon] || '') + '</g>' +
    '<text x="30" y="56" text-anchor="middle" font-family="Bebas Neue" font-size="9" fill="' + g.color + '" letter-spacing="1">' + g.short + '</text></svg>';
}
/* Lucide-Icons als Path2D für das Canvas */
const P2 = {};
function iconPath(name) {
  if (P2[name]) return P2[name];
  const src = (window.ICONS[name] || ''); const p = new Path2D();
  const re = /<(\w+)([^>]*)\/?>/g; let m;
  const at = (a, k) => { const r = new RegExp('\\b' + k + '="([^"]*)"').exec(a); return r ? r[1] : null; };
  while ((m = re.exec(src))) { const tag = m[1], a = m[2];
    if (tag === 'path') p.addPath(new Path2D(at(a, 'd')));
    else if (tag === 'circle') { const cx = +at(a, 'cx'), cy = +at(a, 'cy'), rr = +at(a, 'r'); p.moveTo(cx + rr, cy); p.arc(cx, cy, rr, 0, Math.PI * 2); }
    else if (tag === 'rect') { const x = +at(a, 'x') || 0, y = +at(a, 'y') || 0; p.rect(x, y, +at(a, 'width'), +at(a, 'height')); }
    else if (tag === 'line') { p.moveTo(+at(a, 'x1'), +at(a, 'y1')); p.lineTo(+at(a, 'x2'), +at(a, 'y2')); }
    else if (tag === 'polyline' || tag === 'polygon') { const pts = at(a, 'points').trim().split(/[\s,]+/).map(Number); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); if (tag === 'polygon') p.closePath(); }
    else if (tag === 'ellipse') { const cx = +at(a, 'cx'), cy = +at(a, 'cy'); p.moveTo(cx + +at(a, 'rx'), cy); p.ellipse(cx, cy, +at(a, 'rx'), +at(a, 'ry'), 0, 0, Math.PI * 2); } }
  return (P2[name] = p);
}
function crestImg(g) { const ci = CREST_IMG[g.name.replace(/ (II|III|IV)$/, '')]; return ci != null ? 'img/crest/c' + ci + '.webp' : null; }
window.ART = { portrait, crest, crestImg, iconPath, rng };
})();
