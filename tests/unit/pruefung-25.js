/* 2.3.2: Regressionstests der Runde nach 2.3.1 (docs/ABNAHMEKRITERIEN_2.3.2.md). */
'use strict';
module.exports = function (T) {
  const { PT, test, ok } = T;
  test('Browsertest-Seed: Mit Seed 2 sitzt der Held in Hand 1 UTG und handelt als Erster (deterministische Ausgangslage der Browsertests)', () => {
    const SEED = +/const HERO_FIRST_SEED = (\d+);/.exec(require('fs').readFileSync(require('path').join(__dirname, '..', 'e2e.js'), 'utf8'))[1];
    const first = (seed, db) => { const t = PT.session.newTable(PT.session.defaultConfig(), db, seed); const h = PT.session.startHand(t, 0); return { pos: h.p[0].pos, toAct: h.toAct }; };
    const a = first(SEED, PT.stats.newDb());
    ok(a.pos === 'UTG' && a.toAct === 0, 'Seed ' + SEED + ': ' + JSON.stringify(a));
    /* unabhängig von gespeicherten Gegnerdaten: gleiche Lage mit gefüllter Datenbank */
    const db = PT.stats.newDb(); require('../app-sim.js')(PT, 5, 77).forEach(() => {}); const b = first(SEED, db);
    ok(b.pos === 'UTG' && b.toAct === 0, 'mit Datenbank: ' + JSON.stringify(b));
    /* Negativtest: ein anderer Seed liefert nicht immer diese Lage */
    let other = 0; for (let s = 3; s < 20; s++) { const c = first(s, PT.stats.newDb()); if (!(c.pos === 'UTG' && c.toAct === 0)) other++; }
    ok(other > 0, 'Prüfung unterscheidet Seeds (' + other + ' von 17 anders)');
  });
  test('Prüfbefund B23-9: gleichgewichtsnaher Modus unabhängig von VPIP/PFR der Gegner (Equity je Kombination mit eigenem Zufallsstrom); exploitativ weiter abhängig', () => {
    const h = T.spot('BTN', 'JsTs', '9h8c2d5s5d', [['CO', 'raise', 2.5], ['H', 'call'], ['BB', 'call'], ['BB', 'bet', 5], ['CO', 'call']]), v = PT.bots.publicView(h, 0);
    const mk = (vp, pf) => { const o = {}; h.p.forEach(q => { if (q.isHero) return; const r = PT.stats.newRecord(q.id, q.name); r.hands = 300; r.stats.vpip = [Math.round(vp * 300), 300]; r.stats.pfr = [Math.round(pf * 300), 300]; o[q.id] = r; }); return o; };
    const sig = (mode, opps) => { PT.equity.cacheClear(); const a = PT.coach.analyze({ view: v, opps, settings: { mode, level: 'standard' }, seed: 7, live: true, skipModel: true }); return a.actions.map(x => x.label + ':' + x.ev.toFixed(2)).join('|'); };
    const g0 = sig('gto', {}), g1 = sig('gto', mk(0.15, 0.12)), g2 = sig('gto', mk(0.30, 0.20));
    ok(g0 === g1 && g0 === g2, 'gleichgewichtsnah gleich: ' + [g0, g2].map(x => x.slice(0, 80)).join(' / '));
    const e0 = sig('exploit', {}), e2 = sig('exploit', mk(0.30, 0.20));
    ok(e0 !== e2, 'Negativtest: exploitativer Modus nutzt die Gegnerwerte');
  });
  test('Siegel F25: versiegelte Gruppe ohne passende FREEZE-Datei nicht ladbar; D25/V25 verfügbar; Negativtest mit falschem Commit', () => {
    const path = require('path'), fs = require('fs'), mod = path.join(__dirname, '..', 'strategy', 'synth25.js'), fz = path.join(__dirname, '..', 'strategy', 'synth25-FREEZE.txt');
    const load = env => { const old = process.env.PT_F25_FREEZE; if (env == null) delete process.env.PT_F25_FREEZE; else process.env.PT_F25_FREEZE = env; delete require.cache[mod];
      const S = require(mod).make(PT); if (old == null) delete process.env.PT_F25_FREEZE; else process.env.PT_F25_FREEZE = old; return S; };
    const a = load(null); ok(a.keysOf('D25').length === 12 && a.keysOf('V25').length === 10, 'D25/V25 vorhanden');
    ok(a.keysOf('F25').length === 0, 'F25 ohne Freigabe leer');
    let thrown = false; try { a.forSeat('g001', 'p25:F25'); } catch (e) { thrown = /nicht verfügbar/.test(e.message); } ok(thrown, 'Zugriff auf F25 wird abgelehnt');
    const b = load('0'.repeat(40)); ok(b.keysOf('F25').length === 0, 'falscher Commit: F25 leer' + (fs.existsSync(fz) ? ' (FREEZE-Datei vorhanden)' : ''));
  });
};
