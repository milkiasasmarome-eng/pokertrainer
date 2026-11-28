/* 2.3.2 (Aufgabe B): neue synthetische Gegnerfamilie „synth25“ für Generalisierungstests. Strukturell anders als synth23:
   Postflop entscheidet jedes Profil mit gemischten Strategien – Wahrscheinlichkeiten je Aktionsfamilie als logistische Funktion der Handstärke
   mit eigener Lage und Steigung je Straße –, dazu positionsabhängige Preflop-Ranges mit Limps und Cold Calls, polare oder lineare 3-Bets,
   Donk-Leads, Check-Raises, River-Overbets, zufällige Größenwahl mit Stärkebezug und Verhaltenswechsel über die Hände (Drift oder Phasen).
   Entworfen vor jeder Messung mit synth25; Parameterbereiche sind breit und nicht an der Engine ausgerichtet.
   Gruppen (Verwendung: docs/ABNAHMEKRITERIEN_2.3.2.md):
     D25  Entwicklung  (12 Profile) – Ursachenanalyse, Varianten, Abstimmung
     V25  Validierung  (10 Profile) – Variantenwahl
     F25  Finale Prüfung (12 Profile) – versiegelt: Die Parameter hängen vom Commit-Hash des eingefrorenen Stands ab (FREEZE.txt) und sind
          vor dem Einfrieren unbekannt. Ohne passende FREEZE-Datei und PT_F25_FREEZE=<Commit> lehnt der Lader F25 ab.
   Alle Profile sehen nur die öffentliche Sicht ihres Platzes (PT.bots.publicView). */
'use strict';
const fs = require('fs'), path = require('path');
const GROUPS = { D25: 12, V25: 10, F25: 12 };
const SIZES = [0.25, 0.33, 0.5, 0.66, 0.75, 1, 1.25, 1.5, 2];
const POS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

function freezeSalt(group) {
  if (group !== 'F25') return 'synth25|' + group;
  const want = process.env.PT_F25_FREEZE, f = path.join(__dirname, 'synth25-FREEZE.txt');
  if (!want || !fs.existsSync(f)) return null;
  const m = /^commit: ([0-9a-f]{40})$/m.exec(fs.readFileSync(f, 'utf8'));
  if (!m || m[1] !== want) return null;
  return 'synth25|F25|' + m[1];
}

function make(PT) {
  const H = PT.hands, R = PT.ranges;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const sig = z => 1 / (1 + Math.exp(-z));
  const top = v => H.classTop(H.classIdx(v.cards[0], v.cards[1]));
  const me = v => v.players[v.seat];
  const strength = v => PT.bots.percentile(v.cards, v.board).p;
  const drawStrong = v => v.board.length >= 3 && v.board.length < 5 && R.drawInfo(v.cards[0], v.cards[1], v.board).strong;
  const preRaises = v => v.actions.filter(a => a.st === 0 && (a.t === 'raise' || a.t === 'bet')).length;
  const order = (v, q) => (q.seat - v.button - 1 + v.players.length) % v.players.length;
  const ipOf = v => v.players.filter(q => !q.folded).every(q => q.seat === v.seat || order(v, q) < order(v, me(v)));
  const iActed = (v, t) => v.actions.some(a => a.st === v.street && a.s === v.seat && a.t === t);
  const lastAggr = v => { for (let i = v.actions.length - 1; i >= 0; i--) { const a = v.actions[i]; if (a.t === 'bet' || a.t === 'raise') return a; } return null; };
  function raiseTo(v, to) { const L = v.legal; if (!L.canRaise) return L.canCall ? { type: 'call' } : { type: 'check' }; return { type: L.isBet ? 'bet' : 'raise', amount: Math.round(clamp(to, L.minTo, L.maxTo)) }; }
  const potBet = (v, f) => me(v).bet + Math.max(v.bb, f * v.pot);

  /** Parametervektor eines Profils; null, wenn die Gruppe versiegelt und nicht freigegeben ist */
  function params(group, i) {
    const salt = freezeSalt(group); if (!salt) return null;
    const r = PT.makeRng(salt + '|' + i), u = (a, b) => a + (b - a) * r(), pick = arr => arr[Math.floor(r() * arr.length) % arr.length];
    const width = u(0.08, 0.55), posSlope = u(-0.02, 0.12);
    const p = {
      /* Preflop */
      openPos: POS.map((_, k) => clamp(width + posSlope * (k - 2), 0.04, 0.8)), limp: r() < 0.4 ? u(0.1, 0.6) : 0, coldCall: u(0.02, 0.3),
      threeBet: u(0.02, 0.16), threeBetPolar: r() < 0.4, fourBet: u(0.01, 0.06),
      /* Postflop: logistische Wahrscheinlichkeiten je Straße (Flop, Turn, River) für Bet ohne Einsatz, Weiterspielen und Raise mit Einsatz */
      bet: [0, 1, 2].map(() => ({ a: u(-2.5, 0.5), b: u(1, 9) })), cont: [0, 1, 2].map(() => ({ a: u(-2, 1.5), b: u(1, 8) })),
      raise: [0, 1, 2].map(() => ({ a: u(-6, -2.5), b: u(2, 7) })),
      bluffAir: u(0, 0.35), drawAggr: u(0, 0.7), priceSens: u(0, 3), trap: r() < 0.3 ? u(0.2, 0.7) : u(0, 0.1), donk: r() < 0.35 ? u(0.1, 0.45) : u(0, 0.05),
      checkRaise: u(0, 0.2), riverOver: r() < 0.3 ? u(0.2, 0.6) : 0, ipBoost: u(-0.5, 0.8),
      sizing: pick(['linear', 'invers', 'polar', 'zufall', 'fest']), base: pick(SIZES), noise: u(0, 0.4),
      change: pick(['keine', 'keine', 'drift', 'phase']), period: Math.round(u(80, 400)), shiftA: u(-1.5, 1.5)
    };
    return p;
  }
  /** Verhaltenswechsel: Drift (gleitend über die Hände) oder Phasen (Vorzeichenwechsel); verschiebt die Lage der Aggression */
  function aggShift(p, info) {
    if (!info || info.handNo == null || p.change === 'keine') return 0;
    if (p.change === 'drift') return p.shiftA * Math.sin(2 * Math.PI * info.handNo / (p.period * 6));
    return Math.floor(info.handNo / p.period) % 2 === 1 ? p.shiftA : 0;
  }
  function sizeFor(p, x, bluff, rng, street) {
    if (street === 3 && p.riverOver > 0 && (x > 0.9 || bluff) && rng() < p.riverOver) return 1.5 + rng();
    const k0 = SIZES.indexOf(p.base); let k = k0;
    if (p.sizing === 'linear') k = k0 + Math.round((x - 0.6) * 4);
    else if (p.sizing === 'invers') k = k0 - Math.round((x - 0.6) * 4);
    else if (p.sizing === 'polar') k = (x > 0.85 || bluff) ? SIZES.length - 2 : 1;
    else if (p.sizing === 'zufall') k = Math.floor(rng() * SIZES.length);
    if (rng() < p.noise) k += rng() < 0.5 ? -1 : 1;
    return SIZES[clamp(k, 0, SIZES.length - 1)];
  }
  function decide(p, v, rng, info) {
    const L = v.legal, ip = ipOf(v), pos = POS.indexOf(me(v).pos);
    if (v.street === 0) {
      const t = top(v), rc = preRaises(v), w = p.openPos[pos < 0 ? 2 : pos];
      if (rc === 0) {
        if (t <= w) return raiseTo(v, Math.max((2 + rng()) * v.bb, v.cur * 2.5));
        if (t <= w * 1.6 && rng() < p.limp && L.canCall) return { type: 'call' };
        return L.canCheck ? { type: 'check' } : { type: 'fold' };
      }
      const tb = p.threeBet / rc, valueT = p.threeBetPolar ? tb * 0.5 : tb;
      if (rc >= 2 && t <= p.fourBet) return raiseTo(v, v.cur * 2.3);
      if (t <= valueT || (p.threeBetPolar && rc === 1 && t > w && t <= w + tb * 0.5)) return raiseTo(v, v.cur * 3);
      if (t <= w * 0.7 + p.coldCall / rc) return L.canCall ? { type: 'call' } : { type: 'check' };
      return L.canCheck ? { type: 'check' } : { type: 'fold' };
    }
    const st = v.street - 1, x = strength(v), dr = drawStrong(v), sh = aggShift(p, info) + (ip ? p.ipBoost : 0);
    if (L.toCall <= 0) {
      const la = lastAggr(v), led = la && la.st < v.street && la.s !== v.seat;   /* Aggressor der Vorstraße ist ein anderer: Donk-Lead möglich */
      if (x > 0.85 && rng() < p.trap && !(v.street === 3 && iActed(v, 'check'))) return { type: 'check' };
      let pb = sig(p.bet[st].a + sh + p.bet[st].b * (x - 0.6));
      if (x < 0.35) pb = Math.max(pb, p.bluffAir * (v.street === 3 ? 1.2 : 1));
      if (dr) pb = Math.max(pb, p.drawAggr);
      if (led && !ip) pb = Math.min(pb, p.donk + (x > 0.8 ? 0.4 : 0));
      if (rng() < pb) return raiseTo(v, potBet(v, sizeFor(p, x, x < 0.5, rng, v.street)));
      return { type: 'check' };
    }
    const price = L.toCall / Math.max(1, v.pot + L.toCall);
    const pr = sig(p.raise[st].a + sh * 0.5 + p.raise[st].b * (x - 0.6)) + (iActed(v, 'check') ? p.checkRaise * (x > 0.8 || x < 0.25 ? 1 : 0.3) : 0);
    if (rng() < pr) return raiseTo(v, v.cur * (2.5 + rng()) + v.pot * 0.2);
    const pc = sig(p.cont[st].a + p.cont[st].b * (x - 0.5) - p.priceSens * (price - 0.25) * 4) + (dr && v.street < 3 ? 0.3 : 0);
    if (rng() < pc) return L.canCall ? { type: 'call' } : { type: 'check' };
    return L.canCheck ? { type: 'check' } : { type: 'fold' };
  }
  const PROFILES = {};
  Object.keys(GROUPS).forEach(g => { for (let i = 0; i < GROUPS[g]; i++) { const p = params(g, i); if (!p) continue;
    const key = 'p25:' + g + ':' + String(i).padStart(2, '0'); PROFILES[key] = { group: g, params: p, fn: (v, rng, info) => decide(p, v, rng, info) }; } });
  const keysOf = g => Object.keys(PROFILES).filter(k => PROFILES[k].group === g);
  function forSeat(id, comp) {
    const parts = comp.split(':'); if (parts.length === 3) return PROFILES[comp] ? comp : null;
    const ks = keysOf(parts[1]); if (!ks.length) throw new Error('synth25: Gruppe ' + parts[1] + ' nicht verfügbar (F25 nur mit FREEZE-Datei und PT_F25_FREEZE)');
    return ks[PT.rng.hashStr(id + '|p25') % ks.length];
  }
  return { PROFILES, GROUPS, keysOf, forSeat, get: k => PROFILES[k] && PROFILES[k].fn };
}
module.exports = { make, GROUPS };
