#!/usr/bin/env node
/* Headless CPU-vs-CPU soak test for the match engine (LOF-7).
 *
 *   node tools/soak.js                 # 50 seeded matches
 *   node tools/soak.js --seeds 200     # more seeds
 *   node tools/soak.js --seed 17       # one seed
 *   node tools/soak.js --src tools/engine.src.js   # test the engine source instead of the page
 *
 * Loads the game script from index.html (the shipped code) in a Node vm with a
 * stubbed DOM, makes both teams CPU, skips the entrances and runs every match
 * to the end at max speed. Each frame it checks:
 *   - no exception in step()
 *   - no NaN / non-finite x, y, z, vx, vy on any fighter or the referee
 *   - the legal fighters stay in the ring floor (x 34..350, y 112..198)
 *     unless they are climbing a corner (Lahav's splash) or on the apron
 *   - no legal fighter stays in a frozen/down state longer than its limit
 *   - lock-ups and pins finish, and the match reaches the result screen
 * Exits 1 on any violation and prints seed, frame and fighter state.
 * Runs locally only; nothing here ships in index.html.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d };
const ROOT = path.join(__dirname, '..');
const NSEEDS = +opt('--seeds', 50), ONE = opt('--seed', null), SRC = opt('--src', null);
const VERBOSE = args.includes('-v') || args.includes('--verbose');
const STATS = args.includes('--stats');   // print the longest time seen in each state
const MAXSEEN = {};

// ring floor, mirrors the engine constants
const XL = 34, XR = 350, GY0 = 112, GY1 = 198;
// longest legit time (frames) a legal fighter may spend in one state
const LIMIT = { sub: 440, subbed: 440, stepin: 30, climb: 30, perch: 80, dive: 30, lock: 90, hold: 90, held: 200, lifted: 200, mv: 200, pin: 330, pinned: 330, down: 400, fall: 150, dropkick: 150, whipped: 200, run: 260, hit: 150, twhiff: 30, taunt: 60, jab: 40, kick: 40, stomp: 40, shock: 50 };
const MATCH_MAX = 330 * 60;   // 5:00 clock + intro + result banner, with slack

/* ---------- build the script to run ---------- */
function gameScript() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const m = html.match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error('no <script> in index.html');
  let js = m[1];
  if (SRC) {   // swap the engine block for the given source file
    const src = fs.readFileSync(path.resolve(SRC), 'utf8').replace(/\n$/, '');
    const a = js.indexOf('/* ================= match engine ================= */');
    const b = js.indexOf('window.__G=G;');
    if (a < 0 || b < 0) throw new Error('engine block not found in index.html');
    js = js.slice(0, a) + src + js.slice(b + 'window.__G=G;'.length);
  }
  // the page keeps everything in one block; hand the harness the functions it needs
  const hook = 'window.__G=G;';
  const at = js.lastIndexOf(hook);
  if (at < 0) throw new Error('window.__G hook not found');
  return js.slice(0, at + hook.length) +
    '\nwindow.__T={G,step,startMatch,stepEnt,legal,partner,STANDING,FROZEN};\n' + js.slice(at + hook.length);
}

/* ---------- a DOM that does nothing ---------- */
function stubCtx() {
  const noop = () => {};
  return new Proxy({}, { get: (o, k) => (k in o ? o[k] : (k === 'measureText' ? () => ({ width: 0 }) : noop)), set: (o, k, v) => (o[k] = v, true) });
}
function stubEl() {
  return { getContext: () => stubCtx(), addEventListener() {}, focus() {}, setPointerCapture() {}, dataset: {}, width: 0, height: 0, closest: () => null };
}
function makeContext(seed) {
  let s = seed >>> 0 || 1;
  const rand = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
  class Img { constructor() { this.complete = false; this.width = 0; this.height = 0 } }
  const doc = { getElementById: stubEl, createElement: stubEl, querySelectorAll: () => [], addEventListener() {}, fonts: undefined };
  const win = { addEventListener() {}, AudioContext: undefined };
  const ctx = { document: doc, Image: Img, performance: { now: () => 0 }, requestAnimationFrame() {}, setTimeout() { return 0 }, clearTimeout() {}, addEventListener() {}, console };
  ctx.window = Object.assign(win, ctx);
  vm.createContext(ctx);
  vm.runInContext('Math.random=' + '(' + function (r) { return r } + ')(__rand);', Object.assign(ctx, { __rand: rand }));
  return ctx;
}

/* ---------- one match ---------- */
const SCRIPT = new vm.Script(gameScript(), { filename: 'index.html' });

function desc(F, T) {
  if (!F) return 'null';
  const r = n => (typeof n === 'number' ? Math.round(n * 100) / 100 : n);
  return `${F.k}(team ${F.team}${T && T.f[T.legal] === F ? ', legal' : ', partner'}) st=${F.st} t=${F.t} dur=${F.dur} x=${r(F.x)} y=${r(F.y)} z=${r(F.z)} vx=${r(F.vx)} vy=${r(F.vy)} hp=${r(F.hp)} mt=${F.mt || '-'} pose=${F.pose || '-'}`;
}

function runMatch(seed) {
  const ctx = makeContext(seed);
  SCRIPT.runInContext(ctx);
  const X = ctx.window.__T, G = X.G;
  G.mode = 2; X.startMatch(); X.stepEnt(true);          // skip entrances
  G.T[0].human = false; G.T[1].human = false;           // CPU vs CPU
  const inState = new Map();                            // fighter -> [st, frames]
  const fail = (frame, why, extra) => {
    const lines = [`seed ${seed}  frame ${frame}  ${why}`];
    for (const T of G.T || []) for (const F of T.f) lines.push('  ' + desc(F, T));
    if (G.lk) lines.push(`  lock-up: ${G.lk.a.k} vs ${G.lk.b.k} t=${G.lk.t}`);
    if (G.pin) lines.push(`  pin: ${G.pin.a.k} on ${G.pin.b.k} t=${G.pin.t} n=${G.pin.n} m=${G.pin.m}/${G.pin.need}`);
    if (G.over) lines.push(`  over: team ${G.over.team} t=${G.over.t}`);
    lines.push(`  scene=${G.scene} time=${G.time} hs=${G.hs} intro=${G.intro}`);
    if (extra) lines.push('  ' + extra);
    return { seed, frame, why, text: lines.join('\n') };
  };
  let lkT = 0, pinT = 0;
  for (let fr = 1; fr <= MATCH_MAX; fr++) {
    try { X.step() } catch (e) { return fail(fr, 'exception in step(): ' + e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')) }
    if (G.scene === 'over') return { seed, frame: fr, ok: true, winner: G.over && G.over.team };
    if (G.scene !== 'fight') return fail(fr, 'left the fight scene unexpectedly: ' + G.scene);
    // NaN anywhere
    for (const T of G.T) for (const F of T.f) for (const k of ['x', 'y', 'z', 'vx', 'vy', 'hp', 'meter'])
      if (!Number.isFinite(F[k])) return fail(fr, `non-finite ${k} on ${F.k}`);
    for (const k of ['x', 'y']) if (!Number.isFinite(G.ref[k])) return fail(fr, `non-finite referee ${k}`);
    if (G.over) continue;                               // win poses and the loser staying down are fine
    for (const i of [0, 1]) {
      const T = G.T[i], F = T.f[T.legal], P = T.f[1 - T.legal];
      if (!['apron', 'stepout', 'savein', 'save', 'savehit', 'saveback'].includes(P.st)) return fail(fr, `partner ${P.k} is not on the apron (st=${P.st})`);
      // a partner breaking up a pin must get back to the apron
      { const pv = inState.get(P), m = pv && ['savein', 'save', 'savehit', 'saveback'].includes(P.st) ? pv[1] + 1 : 0; inState.set(P, [P.st, m]); if (m > 260) return fail(fr, `partner ${P.k} never got back from a save (st=${P.st})`) }
      if (P.st !== 'apron' && P.st !== 'stepout' && (P.x < XL - 0.01 || P.x > XR + 0.01 || P.y < GY0 - 0.01 || P.y > GY1 + 0.01) && P.st !== 'savein') return fail(fr, `partner ${P.k} outside the ring floor during a save`);
      // ring floor; corner climbs (Lahav's splash, top-rope moves) stay inside these bounds, height is z
      if (F.st === 'apron') return fail(fr, `legal fighter ${F.k} is on the apron`);
      if (F.st === 'stepin') continue;                    // ducking through the ropes from the apron after a tag
      if (F.x < XL - 0.01 || F.x > XR + 0.01 || F.y < GY0 - 0.01 || F.y > GY1 + 0.01) return fail(fr, `${F.k} outside the ring floor`);
      // time in one state
      const prev = inState.get(F);
      const n = prev && prev[0] === F.st ? prev[1] + 1 : 1;
      inState.set(F, [F.st, n]);
      if (!MAXSEEN[F.st] || n > MAXSEEN[F.st][0]) MAXSEEN[F.st] = [n, seed];
      const lim = LIMIT[F.st];
      if (lim && n > lim) return fail(fr, `${F.k} stuck in '${F.st}' for ${n} frames (limit ${lim})`);
    }
    if (G.sub && (G.sub.a.st !== 'sub' || G.sub.b.st !== 'subbed') && G.sub.t > 1) return fail(fr, 'submission lost its owner');
    lkT = G.lk ? lkT + 1 : 0; if (lkT > 90) return fail(fr, 'lock-up never resolved');
    pinT = G.pin ? pinT + 1 : 0; if (pinT > 330) return fail(fr, 'pin never finished');
    if (G.hs > 30) return fail(fr, 'hit-stop stuck at ' + G.hs);
  }
  return fail(MATCH_MAX, 'match never ended');
}

/* ---------- run ---------- */
// index.html must carry the same engine as tools/engine.src.js
{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const eng = fs.readFileSync(path.join(__dirname, 'engine.src.js'), 'utf8').replace(/\n+$/, '');
  if (!html.includes(eng)) { console.log('FAIL index.html engine block differs from tools/engine.src.js (run python3 tools/sync_engine.py)'); if (!SRC) process.exitCode = 1 }
}
const seeds = ONE !== null ? [+ONE] : Array.from({ length: NSEEDS }, (_, i) => i + 1);
const t0 = Date.now(); let bad = 0, frames = 0; const wins = [0, 0];
for (const s of seeds) {
  const r = runMatch(s);
  frames += r.frame;
  if (r.ok) { wins[r.winner]++; if (VERBOSE) console.log(`seed ${s}: ok, ${(r.frame / 3600).toFixed(2)} min, team ${r.winner} wins`) }
  else { bad++; console.log('FAIL ' + r.text) }
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`\n${seeds.length - bad}/${seeds.length} matches passed in ${secs}s (${frames} frames, avg match ${(frames / seeds.length / 3600).toFixed(2)} min, wins ${wins[0]}-${wins[1]})`);
if (STATS) for (const k of Object.keys(MAXSEEN).sort()) console.log(`  ${k.padEnd(9)} longest ${String(MAXSEEN[k][0]).padStart(4)} frames (seed ${MAXSEEN[k][1]})${LIMIT[k] ? ', limit ' + LIMIT[k] : ''}`);
process.exit(bad || process.exitCode ? 1 : 0);
