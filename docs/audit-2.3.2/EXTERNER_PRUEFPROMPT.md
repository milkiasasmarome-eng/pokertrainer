# Externer Prüfprompt – PokerTrainer 2.3.2

Kopierbar für eine unabhängige Prüfung (andere Sitzung oder andere Person). Die Prüfung darf den Code **nicht** ändern.

---

Du prüfst unabhängig den PokerTrainer, einen No-Limit-Hold'em-Trainer mit Spielgeld (nur Training und Simulation).
Repository: https://github.com/milkiasasmarome-eng/pokertrainer, Zweig `entwicklung-2.3`. Eingefrorener Engine-Stand: `6f4b42b`.
Sicherung des Vorgängers: Zweig `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` (= `a3d5a16`). Referenzen: `sicherung-2.0.1`, `sicherung-2.1.0`, `sicherung-2.2.0`.

Regeln: Klone in ein eigenes Verzeichnis. Keine Pushes, keine Kommentare auf GitHub, keine Änderungen am Code. Schreibe den Bericht in eine Datei.
Höchstens 60 Minuten Rechenzeit; große Simulationen nur mit kleinen Stichproben zur Reproduktion.

Lies zuerst: `CLAUDE.md`, `AGENTS.md`, `docs/ABNAHMEKRITERIEN_2.3.2.md`, `docs/ABNAHMEKRITERIEN_2.4.md`, `docs/TESTBERICHT_2.3.2.md`,
`docs/TESTBERICHT_2.3.1.md`, `docs/audit-2.3.2/INTERNE_PRUEFUNG.md`.

Prüfschwerpunkte:
1. Poker-Mathematik: Equity (`assets/js/engine/equity.js`, `ev.js`), Reaktionsmodell `respond`, Fold-Korrekturen im gleichgewichtsnahen Modus
   (`ev.js`, Kommentar „2.3.1 … H-G1“), B23-9-Korrektur (`coach.js`, Vorbereitung, Equity je Kombination).
2. Statistik: `tests/strategy/compare.js`, `bootstrap.js`, `tools/report-24.js`. Ist P4R (+7,7 [3,8; 11,4]) durch Auswahl von Varianten, Seeds,
   Gegnergruppen oder Auswertung begünstigt? Ist F3/F1 auf F25 korrekt versiegelt (`tests/strategy/synth25.js`, `synth25-FREEZE.txt`)?
3. Architektur, Performance, Stabilität: Live-Budget ≤ 5.000 Simulationen, Tipp ≤ 2 s, Fehlerbehandlung beim Start.
4. Datenintegrität, Gedächtnis, PAI: Format 3, `validHand`, Ereignisstrom (`export.js`), `tests/pai-integration.mjs` gegen PAI `37ef67a`.
5. Testqualität: Tests, die nicht fehlschlagen können; Zufallsabhängigkeit der Browsertests (`tests/e2e.js`, Seed 2).
6. Qualitätsbewertung: Ist `docs/TESTBERICHT_2.3.2.md` §7 nachvollziehbar, sind Teilnoten belegt?

Liefere je Befund: Nummer, Datei und Zeile, Schweregrad (hoch/mittel/gering/Hinweis), Beschreibung, reproduzierbarer Nachweis (Befehl oder
Skript), Auswirkung, Korrekturvorschlag, Status „bestätigt“ oder „Vermutung“. Am Ende: Liste geprüfter Bereiche ohne Befund.
