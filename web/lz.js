/* LZ-Kompression für Spielstände (Algorithmus nach lz-string, MIT, kompakt neu geschrieben) */
(function (root) {
'use strict';
const f = String.fromCharCode;
function compress(src, bpc, out) {
  if (src == null) return '';
  const dict = new Map(), toCreate = new Set(); let w = '', enlarge = 2, size = 3, nb = 2; const data = []; let val = 0, pos = 0;
  const put = (v, n) => { for (let i = 0; i < n; i++) { val = (val << 1) | (v & 1); if (pos === bpc - 1) { pos = 0; data.push(out(val)); val = 0; } else pos++; v >>= 1; } };
  const emit = (word) => {
    if (toCreate.has(word)) { const cc = word.charCodeAt(0); if (cc < 256) { put(0, nb); put(cc, 8); } else { put(1, nb); put(cc, 16); }
      if (--enlarge === 0) { enlarge = Math.pow(2, nb); nb++; } toCreate.delete(word); }
    else put(dict.get(word), nb);
    if (--enlarge === 0) { enlarge = Math.pow(2, nb); nb++; } };
  for (let i = 0; i < src.length; i++) { const c = src.charAt(i); if (!dict.has(c)) { dict.set(c, size++); toCreate.add(c); }
    const wc = w + c; if (dict.has(wc)) w = wc; else { emit(w); dict.set(wc, size++); w = c; } }
  if (w !== '') emit(w);
  put(2, nb);
  while (true) { val = val << 1; if (pos === bpc - 1) { data.push(out(val)); break; } else pos++; }
  return data.join('');
}
function decompress(length, reset, next) {
  const dict = [0, 1, 2]; let enlarge = 4, size = 4, nb = 3, w, c; const res = []; const d = { val: next(0), pos: reset, idx: 1 };
  const get = (n) => { let bits = 0, p = 1; const max = Math.pow(2, n); while (p !== max) { const r = d.val & d.pos; d.pos >>= 1; if (d.pos === 0) { d.pos = reset; d.val = next(d.idx++); } bits |= (r > 0 ? 1 : 0) * p; p <<= 1; } return bits; };
  switch (get(2)) { case 0: c = f(get(8)); break; case 1: c = f(get(16)); break; default: return ''; }
  dict[3] = c; w = c; res.push(c);
  while (true) {
    if (d.idx > length) return '';
    let k = get(nb);
    if (k === 0) { dict[size++] = f(get(8)); k = size - 1; enlarge--; }
    else if (k === 1) { dict[size++] = f(get(16)); k = size - 1; enlarge--; }
    else if (k === 2) return res.join('');
    if (enlarge === 0) { enlarge = Math.pow(2, nb); nb++; }
    let entry; if (dict[k]) entry = dict[k]; else if (k === size) entry = w + w.charAt(0); else return null;
    res.push(entry); dict[size++] = w + entry.charAt(0); enlarge--; w = entry;
    if (enlarge === 0) { enlarge = Math.pow(2, nb); nb++; }
  }
}
root.LZ = {
  pack(s) { return compress(s, 15, (a) => f(a + 32)) + ' '; },
  unpack(s) { if (s == null) return ''; if (s === '') return null; return decompress(s.length, 16384, (i) => s.charCodeAt(i) - 32); },
};
})(typeof window !== 'undefined' ? window : globalThis);
