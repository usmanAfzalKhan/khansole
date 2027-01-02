// Older phones and browsers: the few things they are missing, added before the game starts. New ones skip all of it.
(function (g) {
  var at = function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; };
  [Array, String, Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array].forEach(function (T) { if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', { value: at, writable: true, configurable: true }); });
  // unpack a .gz file by hand
  var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  function tree(len) { var M = 15, T = new Uint16Array(1 << M), c = new Uint16Array(16), n = new Uint16Array(16), i, k = 0; for (i = 0; i < len.length; i++) c[len[i]]++; c[0] = 0; for (i = 1; i < 16; i++) { k = (k + c[i - 1]) << 1; n[i] = k; } for (i = 0; i < len.length; i++) { var l = len[i]; if (!l) continue; var v = n[l]++, r = 0; for (var b = 0; b < l; b++) { r = r << 1 | v & 1; v >>= 1; } for (; r < 1 << M; r += 1 << l) T[r] = i << 4 | l; } return T; }
  g.gunzip = function (buf) {
    var s = new Uint8Array(buf), p = 10, f = s[3], n = s.length, size = (s[n - 4] | s[n - 3] << 8 | s[n - 2] << 16 | s[n - 1] << 24) >>> 0, o = new Uint8Array(size), q = 0, h = 0, hb = 0;
    if (s[0] !== 31 || s[1] !== 139) return s; if (f & 4) p += 2 + (s[p] | s[p + 1] << 8); if (f & 8) while (s[p++]); if (f & 16) while (s[p++]); if (f & 2) p += 2;
    function need(k) { while (hb < k) { h |= (s[p++] || 0) << hb; hb += 8; } } function bits(k) { if (!k) return 0; need(k); var v = h & (1 << k) - 1; h >>>= k; hb -= k; return v; } function sym(T) { need(15); var e = T[h & 32767], l = e & 15; h >>>= l; hb -= l; return e >> 4; }
    for (var last = 0; !last;) { last = bits(1); var t = bits(2), i;
      if (t === 0) { h >>>= hb & 7; hb -= hb & 7; var L = bits(16); bits(16); while (hb > 0 && L > 0) { o[q++] = h & 255; h >>>= 8; hb -= 8; L--; } o.set(s.subarray(p, p + L), q); q += L; p += L; continue; }
      var A, B; if (t === 1) { var a = new Uint8Array(288); for (i = 0; i < 288; i++) a[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8; A = tree(a); B = tree(new Uint8Array(30).fill(5)); }
      else { var hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Uint8Array(19); for (i = 0; i < hc; i++) cl[OR[i]] = bits(3); var C = tree(cl), W = new Uint8Array(hl + hd); for (i = 0; i < hl + hd;) { var y = sym(C), r, v = 0; if (y < 16) { W[i++] = y; continue; } if (y === 16) { v = W[i - 1]; r = 3 + bits(2); } else r = y === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) W[i++] = v; } A = tree(W.subarray(0, hl)); B = tree(W.subarray(hl)); }
      for (;;) { var c = sym(A); if (c < 256) o[q++] = c; else if (c === 256) break; else { c -= 257; var l = LB[c] + bits(LX[c]), d = sym(B), D = DB[d] + bits(DX[d]); for (var z = q + l; q < z; q++) o[q] = o[q - D]; } } }
    return o;
  };
  g.unzip = function (r) { return typeof DecompressionStream === 'function' && r.body ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : r.arrayBuffer().then(function (b) { return g.gunzip(b).buffer; }); };
  // no 3D at all: say so in plain words instead of a black screen
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () {
    var ok = 'noModule' in document.createElement('script'), c = null; if (ok) try { c = document.createElement('canvas').getContext('webgl2'); ok = !!c; } catch (e) { ok = false; }
    if (c) { var x = c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return; }
    var d = document.createElement('div'); d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:999;background:#10151b;color:#fff;font:20px/1.5 sans-serif;padding:12vh 8vw'; d.innerHTML = '<b style="font-size:28px">This browser can\'t show 3D games</b><p>Update your browser, or open this page in the newest Chrome, Edge, Firefox or Safari. On a computer, also check that graphics acceleration is switched on in the browser settings.</p>'; document.body.appendChild(d);
  });
})(typeof self !== 'undefined' ? self : this);
