#!/usr/bin/env node
// Any of these tools that plays or checks games without a page, run by another browser's own JavaScript engine (Firefox's SpiderMonkey, WebKit's JavaScriptCore) in place of Node's V8:
//   FIREFOX=<firefox> node tools/in-engine.js firefox tools/test.js 405 --digest
//   DISPLAY=:<an Xvfb> node tools/in-engine.js webkit tools/saves-check.js 24 --only=405
//   ENGINE=webkit node -r ./tools/in-engine.js tools/save-turns.js 301 405        (save-turns starts a program for each game: those go to the browser)
// The tool runs in a worker with a small stand-in for Node (require, fs, path, Buffer, sha1: only what these tools use); its files come from a server in here, on 127.0.0.1, that reads this repo, the private one and the folders the tool
// was given, and writes nothing. WEBKIT=<MiniBrowser> (Ubuntu's webkit2gtk-driver brings it: Safari's engine as WebKitGTK builds it, not Safari).
'use strict';
const ENGINE_WORKER = String.raw`
'use strict';
const J = JSON.parse(decodeURIComponent(location.hash.slice(1))), out = (s) => postMessage({ out: s }), raw = {};
const ask = (op, p) => { const x = new XMLHttpRequest(); x.open('GET', '/' + op + '?' + encodeURIComponent(p), false); x.responseType = 'arraybuffer'; x.send(); return x.status === 200 ? x.response : null; };
const none = (p) => Object.assign(new Error('ENOENT: no such file or directory, ' + p), { code: 'ENOENT' }), latin = (u) => { let s = ''; for (const b of u) s += String.fromCharCode(b); return s; };
class Buffer extends Uint8Array {
  static from(a, b, c) {
    if (typeof a === 'string') { if (b === 'hex') return Buffer.from((a.match(/../g) || []).map(x => parseInt(x, 16))); if (b === 'latin1' || b === 'binary') return Buffer.from([...a].map(x => x.charCodeAt(0))); if (b === 'base64') return Buffer.from(atob(a), 'latin1'); return Buffer.from(new TextEncoder().encode(a)); }
    if (a instanceof ArrayBuffer) return new Buffer(a, b, c); const o = new Buffer(a.length); o.set(a); return o;
  }
  static alloc(n, f) { const o = new Buffer(n); if (f) o.fill(f); return o; }
  static isBuffer(x) { return x instanceof Buffer; }
  static concat(L) { const o = new Buffer(L.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of L) { o.set(x, i); i += x.length; } return o; }
  slice(a, b) { return this.subarray(a, b); }
  toString(enc, a, b) { const u = this.subarray(a || 0, b === undefined ? this.length : b); if (enc === 'hex') return Array.from(u, x => x.toString(16).padStart(2, '0')).join(''); if (enc === 'latin1' || enc === 'binary') return latin(u); if (enc === 'base64') return btoa(latin(u)); return new TextDecoder().decode(u); }
  equals(o) { return this.length === o.length && this.every((x, i) => x === o[i]); }
  copy(to, at = 0, a = 0, b = this.length) { to.set(this.subarray(a, b), at); return b - a; }
  readUInt8(o = 0) { return this[o]; } readInt8(o = 0) { return this[o] << 24 >> 24; } writeUInt8(v, o = 0) { this[o] = v; return o + 1; } writeInt8(v, o = 0) { this[o] = v; return o + 1; }
}
for (const [n, m, k] of [['Int16', 'Int16', 2], ['UInt16', 'Uint16', 2], ['Int32', 'Int32', 4], ['UInt32', 'Uint32', 4], ['Double', 'Float64', 8], ['Float', 'Float32', 4]]) for (const [e, L] of [['LE', true], ['BE', false]]) {
  const V = (b, o) => { if (o + k > b.length || o < 0) throw new RangeError('The value of "offset" is out of range'); return new DataView(b.buffer, b.byteOffset, b.length); };
  Buffer.prototype['read' + n + e] = function (o = 0) { return V(this, o)['get' + m](o, L); }; Buffer.prototype['write' + n + e] = function (v, o = 0) { V(this, o)['set' + m](o, v, L); return o + k; };
}
const path = { sep: '/', normalize(p) { const o = []; for (const x of p.split('/')) if (x === '..') o.pop(); else if (x && x !== '.') o.push(x); return (p[0] === '/' ? '/' : '') + o.join('/'); }, join: (...a) => path.normalize(a.filter(Boolean).join('/')), dirname: (p) => p.replace(/\/[^/]*$/, '') || '/',
  resolve: (...a) => { let r = ''; for (const x of a) r = x[0] === '/' ? x : r + '/' + x; return path.normalize(r[0] === '/' && a.some(x => x[0] === '/') ? r : J.cwd + '/' + r); }, extname: (p) => (/\.[^./]*$/.exec(p.replace(/^.*\//, '').slice(1)) || [''])[0],
  basename: (p, e) => { const b = p.replace(/\/+$/, '').replace(/^.*\//, ''); return e && b.endsWith(e) ? b.slice(0, -e.length) : b; }, relative: (a, b) => (b.startsWith(a + '/') ? b.slice(a.length + 1) : b) };
const fs = { readFileSync(p, enc) { p = path.resolve(String(p)); const r = ask('read', p); if (!r) throw none(p); const b = new Buffer(r); enc = enc && enc.encoding || enc; return typeof enc === 'string' ? b.toString(enc) : b; },
  readdirSync(p) { const r = ask('list', path.resolve(p)); if (!r) throw none(p); return JSON.parse(new TextDecoder().decode(r)); }, statSync(p) { const r = ask('stat', path.resolve(p)); if (!r) throw none(p); const s = JSON.parse(new TextDecoder().decode(r)); return { size: s.size, isDirectory: () => s.dir, isFile: () => !s.dir }; },
  existsSync: (p) => !!ask('stat', path.resolve(p)) };
class Exit extends Error {}
let over = false; const end = (code) => { if (!over) { over = true; postMessage({ end: code === undefined ? process.exitCode || 0 : code }); } };
const process = { argv: J.argv, env: J.env, cwd: () => J.cwd, execPath: 'node', exitCode: 0, platform: 'linux', versions: {}, on() { }, exit(c) { end(c); throw new Exit('exit'); }, stdout: { write: (s) => out(String(s)) }, stderr: { write: (s) => out(String(s)) }, memoryUsage: () => ({ heapUsed: 0 }), hrtime: { bigint: () => BigInt(Math.round(performance.now() * 1e6)) } };
const show = (x) => typeof x === 'string' ? x : x instanceof Error ? x.name + ': ' + x.message + '\n' + x.stack : x && typeof x === 'object' ? JSON.stringify(x) : String(x);
for (const k of ['log', 'error', 'warn', 'info']) console[k] = (...a) => out(a.map(show).join(' ') + '\n');
const sha1 = (u) => { const n = u.length, L = ((n + 8 >> 6) + 1) * 64, b = new Uint8Array(L), d = new DataView(b.buffer); b.set(u); b[n] = 128; d.setUint32(L - 8, Math.floor(n / 0x20000000)); d.setUint32(L - 4, n << 3 >>> 0); const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0], w = new Int32Array(80), R = (x, k) => x << k | x >>> 32 - k;
  for (let o = 0; o < L; o += 64) { for (let i = 0; i < 80; i++) w[i] = i < 16 ? d.getInt32(o + 4 * i) : R(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1); let [a, B, c, e, f] = h; for (let i = 0; i < 80; i++) { const t = R(a, 5) + f + w[i] + (i < 20 ? (B & c | ~B & e) + 0x5a827999 : i < 40 ? (B ^ c ^ e) + 0x6ed9eba1 : i < 60 ? (B & c | B & e | c & e) + 0x8f1bbcdc : (B ^ c ^ e) + 0xca62c1d6) | 0; f = e; e = c; c = R(B, 30); B = a; a = t; } [a, B, c, e, f].forEach((x, i) => { h[i] = h[i] + x | 0; }); }
  return Buffer.from(h.flatMap(x => [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255])); };
const crypto1 = { createHash() { const L = []; const o = { update(x) { L.push(typeof x === 'string' ? Buffer.from(x) : x); return o; }, digest: (enc) => { const r = sha1(Buffer.concat(L)); return enc ? r.toString(enc) : r; } }; return o; } };
globalThis.global = globalThis; globalThis.Buffer = Buffer; globalThis.process = process; globalThis.setImmediate = (f, ...a) => setTimeout(f, 0, ...a);
class Module { constructor(id) { this.id = this.filename = id; this.exports = {}; this.loaded = false; }
  _compile(src, file) { const dir = path.dirname(file), req = (n) => Module._load(n, dir); req.main = Module.main; req.cache = Module._cache; req.resolve = (n) => Module._find(n, dir); (0, eval)('(function (exports, require, module, __filename, __dirname) {' + src.replace(/^#!.*/, '') + '\n})\n//# sourceURL=' + file).call(this.exports, this.exports, req, this, file, dir); }
  static _find(n, dir) { const p = n[0] === '/' ? path.normalize(n) : path.join(dir, n); for (const x of [p, p + '.js', p + '.json']) if (Module._cache[x] || fs.existsSync(x) && !fs.statSync(x).isDirectory()) return x; throw new Error("Cannot find module '" + n + "'"); }
  static _load(n, dir) { n = n.replace(/^node:/, ''); if (n in own) return own[n]; if (!/^[./]/.test(n)) throw new Error('in-engine: no stand-in for ' + n); const f = Module._find(n, dir); if (Module._cache[f]) return Module._cache[f].exports; const m = new Module(f); Module._cache[f] = m; Module.main = Module.main || m; Module._extensions[path.extname(f)] ? Module._extensions[path.extname(f)](m, f) : Module._extensions['.js'](m, f); m.loaded = true; return m.exports; } }
Module._cache = {}; Module._extensions = { '.js': (m, f) => m._compile(fs.readFileSync(f, 'utf8'), f), '.json': (m, f) => { m.exports = JSON.parse(fs.readFileSync(f, 'utf8')); } }; Module.Module = Module;
const own = { fs, path, module: Module, crypto: crypto1, os: { tmpdir: () => '/tmp', cpus: () => [] } };
const wrong = (e) => { if (e instanceof Exit) return; out(show(e) + '\n'); end(1); };
self.addEventListener('unhandledrejection', (e) => { e.preventDefault(); wrong(e.reason); }); self.addEventListener('error', (e) => { e.preventDefault(); wrong(e.error || new Error(e.message)); });
try { Module._load(J.argv[1], '/'); } catch (e) { wrong(e); }
// (a worker isn't told that nothing is left to do: it is over when nothing has held it up for a second and a half)
let quiet = 0, last = performance.now(); const beat = () => { const t = performance.now(); quiet = t - last < 120 ? quiet + 1 : 0; last = t; if (quiet > 30) end(); else if (!over) setTimeout(beat, 50); }; setTimeout(beat, 50);
`;
const PAGE = `<!DOCTYPE html><meta charset="utf-8"><title>in-engine</title><script>
const say = (id, m) => fetch('/said?' + id, { method: 'POST', body: JSON.stringify(m) });
(async () => { await say(0, { ua: navigator.userAgent }); for (;;) { const j = await (await fetch('/job')).json(); if (!j.id) continue; const w = new Worker('/worker#' + encodeURIComponent(JSON.stringify(j))); let q = Promise.resolve();
  w.onmessage = (e) => { q = q.then(() => say(j.id, e.data)); if ('end' in e.data) w.terminate(); }; w.onerror = (e) => { q = q.then(() => say(j.id, { out: 'worker: ' + e.message + '\\n', end: 1 })); }; } })();
</script>`;
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), CP = require('child_process'), { EventEmitter } = require('events'), spawn = CP.spawn;
const REPO = path.resolve(__dirname, '..'), ROOTS = [REPO, path.resolve(process.env.SOURCES || path.join(REPO, '..', 'nostalgia-ho-sources')), path.join(os.tmpdir(), 'ho-turns-')];
let engine = null;
function open(kind) { // the browser, started once: { run(argv) -> a child process's likeness }
  const jobs = [], waits = [], kids = new Map(); let n = 0, ua; const known = new Promise(r => { ua = r; });
  const give = () => { while (jobs.length && waits.length) waits.shift().end(JSON.stringify(jobs.shift())); };
  const sv = http.createServer((q, r) => {
    const [op, arg] = [q.url.split('?')[0], decodeURIComponent(q.url.split('?')[1] || '')], bad = () => { r.writeHead(404); r.end(); };
    if (op === '/') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(PAGE); } if (op === '/worker') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(ENGINE_WORKER); }
    if (op === '/job') { waits.push(r); q.on('close', () => { const i = waits.indexOf(r); if (i >= 0 && r.destroyed) waits.splice(i, 1); }); return give(); }
    if (op === '/said') { let b = ''; q.setEncoding('utf8'); q.on('data', x => { b += x; }); q.on('end', () => { r.end('{}'); const m = JSON.parse(b), k = kids.get(+arg); if (m.ua) return ua(m.ua); if (!k) return; if (m.out) k.stdout.emit('data', m.out); if ('end' in m) { kids.delete(+arg); k.emit('close', m.end); } }); return; }
    const p = path.resolve(arg); if (!ROOTS.some(x => p === x || p.startsWith(x.endsWith('-') ? x : x + path.sep))) return bad();
    try { const s = fs.statSync(p); if (op === '/stat') return r.end(JSON.stringify({ size: s.size, dir: s.isDirectory() })); if (op === '/list') return r.end(JSON.stringify(fs.readdirSync(p))); if (op === '/read' && !s.isDirectory()) return r.end(fs.readFileSync(p)); } catch (e) { } bad();
  });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ho-engine-')); let kid;
  sv.listen(0, '127.0.0.1', () => { const url = `http://127.0.0.1:${sv.address().port}/`; if (kind === 'firefox') fs.writeFileSync(path.join(prof, 'user.js'), 'user_pref("browser.shell.checkDefaultBrowser", false); user_pref("datareporting.policy.dataSubmissionEnabled", false); user_pref("app.update.enabled", false); user_pref("dom.workers.maxPerDomain", 64); user_pref("browser.aboutwelcome.enabled", false);\n');
    kid = kind === 'firefox' ? spawn(process.env.FIREFOX || 'firefox', ['-headless', '-no-remote', '-profile', prof, url], { stdio: 'ignore' }) : spawn(process.env.WEBKIT || '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', ['--private', url], { stdio: 'ignore', env: Object.assign({}, process.env, { XDG_DATA_HOME: prof, XDG_CACHE_HOME: prof }) }); kid.on('error', (e) => { console.error(`${kind} doesn't start: ${e.message}`); process.exit(2); }); kid.unref(); });
  sv.on('connection', (c) => c.unref()); sv.unref(); const close = () => { if (kid) kid.kill(); }; process.on('exit', () => { close(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } });
  for (const k of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(k, () => process.exit(1));
  const t = setTimeout(() => { console.error(`${kind} never opened the page`); process.exit(2); }, 60000); known.then((u) => { clearTimeout(t); if (process.env.SAY !== '0') console.error('(' + (/Firefox\/\S+/.exec(u) || /AppleWebKit\/\S+.*Version\/\S+/.exec(u) || [u])[0] + ')'); });
  return { close, run(argv) { const k = new EventEmitter(); k.stdout = new EventEmitter(); k.stderr = new EventEmitter(); const env = {}; for (const e of ['REPO', 'HOOK', 'NOOUT', 'SOURCES']) if (process.env[e]) env[e] = process.env[e]; const id = ++n, live = setInterval(() => { }, 1000); k.on('close', () => clearInterval(live)); kids.set(id, k); jobs.push({ id, argv, env, cwd: process.cwd() }); give(); return k; } };
}
if (require.main === module) {
  const [kind, tool, ...rest] = process.argv.slice(2); if (!['firefox', 'webkit'].includes(kind) || !tool) { console.error('Usage: node tools/in-engine.js firefox|webkit <tool.js> [its arguments]'); process.exit(2); }
  const k = open(kind).run(['node', path.resolve(tool), ...rest]); k.stdout.on('data', x => process.stdout.write(x)); k.on('close', (c) => process.exit(c));
} else if (process.env.ENGINE) CP.spawn = (cmd, args, o) => (cmd === process.execPath ? (engine = engine || open(process.env.ENGINE)).run(['node', ...args]) : spawn(cmd, args, o));
