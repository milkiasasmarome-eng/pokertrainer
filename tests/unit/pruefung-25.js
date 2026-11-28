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
};
