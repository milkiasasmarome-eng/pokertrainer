/* 2.3.2: Bericht aus Rohdaten für die finale Prüfung auf F25 und die Regressionsprüfungen (docs/ABNAHMEKRITERIEN_2.3.2.md §4, §6).
   Liest die Einzelläufe aus tests/results/strategy-runs/ (Plan fin25), paart nach Seed, Block-Bootstrap 500 Hände, all-in-bereinigt,
   Nichtunterlegenheit = konservativeres von geschichtetem und zweistufigem Verfahren; Holm über F1 und F3 (m = 2, Familienniveau 2,5 %).
   Aufruf: node tools/report-232.js  → tests/results/report-232.json und Tabelle auf der Konsole */
'use strict';
const fs = require('fs'), path = require('path');
const { blockBootstrap, pairRuns } = require('../tests/strategy/bootstrap.js');
const RUNS = path.join(__dirname, '..', 'tests', 'results', 'strategy-runs'), L = 500;
const range = (a, n) => Array.from({ length: n }, (_, i) => a + i);
const load = (g, h, sd, comp) => { const f = path.join(RUNS, [g, h, comp, 'gemischt', '100BB', 's' + sd, 2500].join('_') + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const metric = r => ({ blocks: r.blocksAdj, hands: r.hands, partialLast: r.partialLast });
function evaluate(id, title, g, a, b, seeds, comp, delta, crit) {
  const ps = []; seeds.forEach(sd => { const x = load(g, a, sd, comp), y = load(g, b, sd, comp); if (x && y) ps.push([x, y]); });
  const res = { id, title, seedsPlanned: seeds.length, seeds: ps.length };
  if (!ps.length) return Object.assign(res, { missing: true });
  const pr = ps.map(([x, y]) => pairRuns(metric(x), metric(y))), bs = blockBootstrap(pr, L, 2000, 7);
  Object.assign(res, { hands: bs.hands, blocks: bs.nBlocks, diff: +bs.bb100.toFixed(2), lo: +bs.lo.toFixed(2), hi: +bs.hi.toFixed(2),
    verdict: bs.nBlocks < 20 ? 'zu wenig Blöcke' : bs.lo > 0 ? 'belegt besser' : bs.hi < 0 ? 'belegt schlechter' : 'nicht belegt',
    invalid: ps.reduce((s, [x, y]) => s + x.invalid + y.invalid, 0) });
  if (delta != null) { const s1 = blockBootstrap(pr, L, 10000, 11, [-delta]), s2 = blockBootstrap(pr, L, 10000, 13, [-delta], true);
    res.ni = { delta, lo: +Math.min(s1.lo, s2.lo).toFixed(2), loStrat: +s1.lo.toFixed(2), loHier: +s2.lo.toFixed(2), p: +Math.max(s1.pLE[-delta], s2.pLE[-delta]).toFixed(4) }; }
  if (crit) res.criterion = crit;
  return res;
}
const out = { date: new Date().toISOString(), method: 'all-in-bereinigt, gepaart nach Seed, Block-Bootstrap 500 Hände; Nichtunterlegenheit: konservativeres Verfahren (geschichtet/zweistufig), einseitig; Holm über F1, F3', results: [] };
const F1 = evaluate('F1', 'F1: Coach 2.3.2 gegen 2.1.0, F25', 'fF1', 'c232', 'coach210', range(25501, 40), 'p25-F25', 5, 'nicht unterlegen, δ = 5');
const F3 = evaluate('F3', 'F3: gleichgewichtsnah 2.3.2 gegen 2.0.1, F25', 'fF3', 'gR', 'coach201-gto', range(25541, 24), 'p25-F25', 8, 'nicht unterlegen, δ = 8');
/* Holm, m = 2, Familienniveau 0,025: kleinster p-Wert ≤ 0,0125, der zweite ≤ 0,025; zusätzlich mindestens 20 Blöcke */
const fam = [F1, F3].filter(r => r.ni).sort((x, y) => x.ni.p - y.ni.p); let stop = false;
fam.forEach((r, i) => { const lvl = 0.025 / (fam.length - i); r.ni.holmLevel = lvl; const pass = !stop && r.blocks >= 20 && r.ni.p <= lvl && r.ni.lo > -r.ni.delta; if (!pass) stop = true; r.ni.verdict = pass ? 'nicht unterlegen (Holm)' : 'Nichtunterlegenheit nicht belegt'; });
out.results.push(F1, F3);
out.results.push(evaluate('F2', 'F2: Coach 2.3.2 gegen 2.2.0, F25 (beschreibend)', 'fF1', 'c232', 'coach220', range(25501, 6), 'p25-F25', null, 'beschreibend'));
[['E1', 'E1: Coach 2.3.2 gegen 2.3.1, Gegner-KI', 'c232', 'c231'], ['G1', 'G1: gleichgewichtsnah 2.3.2 gegen 2.3.1, Gegner-KI', 'gR', 'g231']].forEach(([id, t, a, b]) => {
  const r = evaluate(id, t, 'fReg', a, b, range(25651, 20), 'bots', null, 'untere Grenze > −5'); r.regression = r.lo > -5 ? 'keine wesentliche Regression' : 'Regression nicht ausgeschlossen'; out.results.push(r); });
fs.writeFileSync(path.join(__dirname, '..', 'tests', 'results', 'report-232.json'), JSON.stringify(out, null, 1));
const f = x => String(x).replace('.', ',');
out.results.forEach(r => console.log(r.missing ? r.id + ': fehlt' : `${r.title}: ${f(r.diff)} [${f(r.lo)}; ${f(r.hi)}] BB/100, ${r.hands} Hände, ${r.blocks} Blöcke, ${r.verdict}` +
  (r.ni ? ` | NI δ=${r.ni.delta}: untere Grenze ${f(r.ni.lo)} (geschichtet ${f(r.ni.loStrat)}, zweistufig ${f(r.ni.loHier)}), p=${r.ni.p}, Holm-Niveau ${r.ni.holmLevel} → ${r.ni.verdict}` : '') + (r.regression ? ' | ' + r.regression : '')));
