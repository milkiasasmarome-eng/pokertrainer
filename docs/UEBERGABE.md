# Übergabe – laufende Arbeit

Stand: 28.11.2026, nach der Entwicklungsrunde 2.3.2. Diese Datei beschreibt nur den aktuellen Arbeitsstand und den nächsten Schritt;
Geschichte und Regeln: `docs/PROJEKTSTAND.md`, `docs/LERNPROTOKOLL.md`, `CLAUDE.md`. Abschluss der Runde: `docs/ABSCHLUSS_POKERTRAINER.md`.

## Versionen

| Stand | Ort | Status |
|---|---|---|
| 2.0.1 | Zweig `sicherung-2.0.1`, `archiv/PokerTrainer_2.0.1.html` | Referenz (gleichgewichtsnaher Modus) |
| 2.1.0 | `main` = `sicherung-2.1.0`, `gh-pages` | **öffentlich** |
| 2.2.0 | Zweig `sicherung-2.2.0`, `archiv/PokerTrainer_2.2.0.html`, PR #2 | nicht freigegeben, Referenz |
| 2.3.0 | Commit `601df61` auf `entwicklung-2.3` | nicht freigegeben |
| 2.3.1 | Zweig `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` (= `a3d5a16`), `archiv/PokerTrainer_2.3.1.html` | Sicherung des vorigen Release-Kandidaten |
| 2.3.2 | Zweig `entwicklung-2.3`, Engine eingefroren `6f4b42b`, danach Oberfläche (N-1, Hilfetext), Tests, Doku | **Release-Kandidat**, Final Acceptance Test vorbereitet |

## Offen beim Auftraggeber

1. Final Acceptance Test Teil B (`docs/FINAL_ACCEPTANCE_TEST.md`), dann „passt“ je Bündel und **Go-live-Freigabe** oder Fehlerliste.
2. Lizenz und Anbieterkennzeichnung (`docs/ABSCHLUSS_POKERTRAINER.md` §F, `docs/RECHTLICHES.md`).
3. Optional: unabhängige Prüfung mit `docs/audit-2.3.2/EXTERNER_PRUEFPROMPT.md`.
4. Entscheidung zum PAI-Kanal (`docs/PAI_KANAL_SCHEMA_ENTWURF.md`) und zur Echtzeitschnittstelle (PR #1, eigener Auftrag).

## Go-live (erst nach Freigabe)

Merge `entwicklung-2.3` → `main` (PR #3), CI veröffentlicht auf `gh-pages`, `tests/smoke-live.js` prüft die Seite, danach FAT Teil C.
Rückweg: Merge mit `git revert` zurücknehmen → CI veröffentlicht wieder 2.1.0.

## Nächste sinnvolle technische Schritte (je eigener Auftrag)

1. **Equity gegen fremde Strategien** (F25 −0,085 auf allen Straßen, größte Fehler bei großen Bets/Leads; F23 am River): Modell, das die
   Größenwahl je Gegner aus gezeigten Händen lernt (Showdown-Kalibrierung je Größenklasse). Entwicklung auf D25/Tr23, Wahl auf V25/Va23,
   Abschluss auf einer **neuen** versiegelten Familie (F23 und F25 sind verbraucht). Werkzeug: `tests/strategy/equity-calib.js` mit `PT_ALT`.
2. **B-6** (Fold gegen River-Overbets unterschätzt) und **C23-5** (Alter der Blätter im hybriden Gewicht, Alter ist gespeichert) im selben Zyklus.
3. Gleichgewichtsnaher Modus: F3 bestanden, Va23 −25; nächster Ansatz Mischstrategien statt Einzelempfehlung.

## Umgebung

- Referenz-Arbeitsbäume: `git worktree add ../wt-v201 origin/sicherung-2.0.1` (ebenso `wt-v210`, `wt-v220`; 2.3.1: `../wt-v231rc` aus
  `origin/Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` oder `PT_V231`).
- F25 nur mit `PT_F25_FREEZE=<Commit aus tests/strategy/synth25-FREEZE.txt>` ladbar; F25 ist ausgewertet und nur noch Entwicklungsdatum.
- PAI-Klon (nur lesen): `git clone https://github.com/milkiasasmarome-eng/assist ../milkiasasmarome-eng/assist`, `git -C … fetch origin entwicklung/0.4.0`,
  `npm ci` im Klon. Stand zuletzt geprüft: `528abf1` (0.5.0-dev).
- Browsertests: `npm ci --prefix tests`; Chromium aus Playwright (`CHROME=`). Bei sporadischen Fehlern die Zustandsdiagnose im Test lesen statt wiederholen.
