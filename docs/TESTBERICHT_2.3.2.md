# Testbericht und Qualitätsbewertung – PokerTrainer 2.3.2

Stand: 28.11.2026, Zweig `entwicklung-2.3`. Ausgangsstand: Sicherung `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` (= `a3d5a16`).
Eingefrorene Engine für die finalen Läufe: `6f4b42b` (Arbeitsbaum `wt-fin25`). Danach nur Oberfläche (`app.js`, Befund N-1), Tests, Werkzeuge, Doku.
Kriterien vorab: [ABNAHMEKRITERIEN_2.3.2.md](ABNAHMEKRITERIEN_2.3.2.md). Tabellen aus Rohdaten: `node tools/report-232.js` → `tests/results/report-232.json`.

## 1. Ausgangsprüfung und Sicherung

| Prüfung | Ergebnis |
|---|---|
| Gemeldeter Stand 2.3.1 | bestätigt: `entwicklung-2.3` = `a3d5a16`, Build reproduzierbar, Version 2.3.1, 140/140 Node-Tests |
| Sicherung | Zweig `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` auf GitHub (= `a3d5a16`), Offline-Datei `archiv/PokerTrainer_2.3.1.html`. Tag nur lokal (Tag-Push aus dieser Umgebung nicht möglich) |
| Wiederherstellung geprüft | frischer Klon des Sicherungszweigs: `check-build` OK, Version 2.3.1, 140/140 Schnelltests |
| Artefakt „PokerTrainer_Entwurf“ | vor jeder Änderung gesichert: Inhalt = `git show 601df61:dist/PokerTrainer_2.3.html` (SHA-256 identisch, 2.3.0), aus Git wiederherstellbar |

## 2. Tests am finalen Stand

Code-Stand der Tests: `3be1def`; danach nur ein Hilfetext (`views.js`, Aussage zu F3) und Doku, mit anschließend wiederholten Build-, Node- und Browsertests. Alle Läufe in dieser Sitzung ausgeführt.

| Prüfung | Ergebnis |
|---|---|
| `node tools/check-build.js` | zweimal gebaut, identisch, eingecheckt aktuell |
| `node tools/check-version.js` | einheitlich 2.3.2 |
| `node tests/run.js` (voll, mit Mathe-Referenz) | **143 bestanden, 0 fehlgeschlagen** (2.3.1: 140; neu: Browsertest-Seed, B23-9, Siegel F25) |
| `tests/e2e.js` (Chromium) | **53 bestanden, 0 fehlgeschlagen** (neu: N-1); Tipp im Browser höchstens 230 ms über alle Läufe |
| `tests/e2e-gedaechtnis.js` | 3 bestanden |
| `tests/pai-integration.mjs` | 18/18 gegen PAI `37ef67a` und gegen den während der Runde erschienenen Stand `528abf1` (0.5.0-dev) |
| PAI-eigener Test `compat-pokertrainer.mjs` gegen Trainer `3be1def` | 18 bestanden, 1 beschreibend, 0 Fehler, beide PAI-Stände (`tests/results/pai-compat-E232.json`, `…-pai528abf1.json`) |
| Langläufer Teil `coach` (`node tests/long.js coach`) | Budget höchstens 5.000 Simulationen, längste Analyse 486 ms, Mittel 23–27 ms |
| Langläufer 1 Mio. Hände, 7-Karten-Enumeration, evalref, mccov | **nicht wiederholt**: Regeln, Handbewertung, Equity-Engine (`equity.js`) und Gegner-KI seit 2.3.0 unverändert (Diff `a3d5a16..HEAD` in `engine/`: nur `coach.js` MC-Aufteilung, `ev.js` inaktiver Schalter, Version). Der betroffene Teil `coach` wurde ausgeführt |

**Stabilität der Browsertests (Aufgabe G).** Die drei Tests, die auf eine eigene Entscheidung in der ersten Hand angewiesen waren, nutzen einen festen
Seed (Held UTG handelt zuerst; durch einen Node-Test mit Negativtest abgesichert) statt Wiederholungen. Zwei weitere Ursachen wurden im Lauf gefunden
und behoben, statt sie durch Wiederholen zu überdecken:
- Der PWA-Update-Test zählte nach der Umstellung die Hand vor dem neuen Tisch nicht mit (Fehler der Testumstellung, kein Produktfehler).
- **N-1 (Produktfehler, gering):** Im Modus „nachher“ blieb „Das Urteil erscheint, nachdem du gehandelt hast“ stehen, wenn das Urteil erst eintraf,
  als der Held schon wieder am Zug war (schnelle Gegner, Analyse noch nicht fertig). Ursache: `gradeDecision` zeichnete in diesem Fall nicht neu.
  Nachweis per Diagnose im Test (Zustand: Urteil vorhanden, Anzeige veraltet), Reproduktion mit künstlich verzögerter Analyse (rot vor, grün nach der
  Korrektur, viermal wiederholt). Korrektur: eine Zeile in `app.js`, das Urteil wird angezeigt (als „Urteil zur vorigen Entscheidung“), aber nicht
  gesprochen – gesprochen wird weiter nur der jüngste Tipp. Bestand schon in 2.3.1.
- Der Test für Modus „nachher“ stellt den Modus jetzt auch im Fehlerfall zurück; vorher erzeugte ein Fehler fünf Folgefehler.
- Im CI waren die Läufe zu `c593225` und `62f2709` rot (PWA-Update-Test, s. o., und „Neuladen während einer laufenden Hand“: Neuladen, bevor der
  Handstart gespeichert war – durch den festen Seed lag der Handstart unmittelbar vor dem Neuladen). Der Test wartet jetzt auf ausstehende
  Schreibvorgänge wie der Neuladen-Knopf der App. Restrisiko im Produkt: Lädt man in den wenigen Millisekunden nach einer Aktion neu, bevor der
  Browser gespeichert hat, wird die Hand nicht fortgesetzt (Browsergrenze, unverändert seit 2.0).
- Im CI zu `d27c11e` war „Taste F in der Aktionsleiste: Fold“ rot: Der Test nahm an, dass Fold wählbar ist; als Big Blind ohne Raise ist er es nicht
  (Projektvorgabe). Jetzt fester Seed (Held UTG) und ausdrückliche Prüfung „Fold wählbar“.
Übrige Browsertests suchen über 6–12 Hände eine Lage (IP-9), Restrisiko gering.

## 3. Strategische Prüfung (Aufgaben B, D, finale Nachweise)

Neue Gegnerfamilie `synth25` (gemischte Strategien), F25 technisch versiegelt (Parameter aus dem Commit `6f4b42b`, Lader lehnt F25 ohne passendes Siegel ab).
F25 wurde **einmal** ausgewertet und gilt jetzt als verbraucht.

| Kennung | Vergleich | Gegner | Hände | Differenz BB/100 [95 %] | Kriterium | Ergebnis |
|---|---|---|---:|---|---|---|
| **F1** | Coach 2.3.2 gegen 2.1.0 | F25 | 100.000 | −0,68 [−3,07; 1,70] | nicht unterlegen, δ = 5 | **bestanden**: untere Grenze −4,09 (konservativ, zweistufig), p = 0,0065 ≤ 0,0125 (Holm) |
| **F3** | gleichgewichtsnah 2.3.2 gegen 2.0.1 | F25 | 60.000 | +1,28 [−5,27; 8,11] | nicht unterlegen, δ = 8 | **bestanden**: untere Grenze −7,46, p = 0,0194 ≤ 0,025 (Holm) |
| F2 | Coach 2.3.2 gegen 2.2.0 | F25 | 15.000 | +13,63 [1,71; 25,67] | beschreibend | 2.3.2 besser |
| E1 | Coach 2.3.2 gegen 2.3.1 | Gegner-KI | 50.000 | −0,07 [−1,43; 1,31] | untere Grenze > −5 | keine wesentliche Regression |
| G1 | gleichgewichtsnah 2.3.2 gegen 2.3.1 | Gegner-KI | 50.000 | +0,33 [−0,73; 1,33] | untere Grenze > −5 | keine wesentliche Regression |

Entwicklung (dev25, D25 und Gegner-KI E): Varianten D1 und D2 des gleichgewichtsnahen Modus ohne Vorteil (D1 − R auf D25 −1,30 [−7,23; 4,61],
D2 − R −5,63 [−12,10; 1,38]); nach der vorab festgelegten Regel kein Kandidat, Wahlzyklus entfallen, Produktstand R bleibt.

**Einordnung.** F1 ist der erste abschließende Nachweis auf einer unberührten Gegnerfamilie seit F23: Der Coach ist gegen unbekannte gemischte
Strategien nicht schlechter als die öffentliche Version 2.1.0, aber auch nicht belegt besser. F3 zeigt auf F25 keinen Rückstand des
gleichgewichtsnahen Modus gegen 2.0.1 (der Rückstand −25 auf Va23 hängt von der Gegnerfamilie ab). Der Modus bleibt trotzdem „experimentell“ und
nicht voreingestellt: Die Grenze −7,46 liegt knapp an δ = 8, und Va23 zeigte einen belegten Rückstand. Grenze aller Generalisierungstests:
Die synthetischen Gegner sind sehr ausnutzbar (alle Helden +80 bis +180 BB/100); gemessen wird Robustheit gegen ausnutzbare unbekannte
Strategien, nicht gegen starke Spieler (IP-4).

## 4. Equity-Kalibrierung (Aufgabe C)

Diagnose vor dem Einfrieren (Kriterien §2): Ursachenhypothese H-C2 und Korrekturkandidat C1 (Tempering) widerlegt, **keine Änderung am Coach**.
Beschreibende Messung K auf F25 (Seeds 25581–25582, je Version 8.000 Hände, `tests/results/calib-2.3.2/K_*`):

| Version | n | Bias Schätzung − tatsächlich [95 %] | Flop | Turn | River | Brier |
|---|---:|---|---:|---:|---:|---:|
| 2.3.2 | 2.708 | −0,085 [−0,100; −0,070] | −0,088 | −0,077 | −0,089 | 0,082 |
| 2.1.0 | 2.722 | −0,083 [−0,098; −0,067] | −0,087 | −0,074 | −0,077 | 0,083 |

Rechenfehler der Equity (Schätzung − exakte Referenz gegen die angenommene Range) ≈ 0; der Fehler liegt ganz in der angenommenen Range
(Unterschätzung am größten bei großen Bets und Leads, z. B. Flop-Lead 71–110 % −0,21). 2.3.2 und 2.1.0 sind gleich. Gegen F25 ist die
Unterschätzung **nicht** auf den River beschränkt (anders als bei F23): Fremde Strategien setzen mit schwächeren Händen groß, als das Modell
annimmt. **Aufgabe C ist nicht gelöst**; eine sachlich begründete Korrektur braucht ein Modell, das die Größenwahl fremder Spieler je Gegner lernt,
und danach eine neue versiegelte Gruppe.

## 5. Prüfbefunde (Aufgabe E) und interne Prüfung (Aufgabe A)

| Befund | Status |
|---|---|
| B23-9 (gleichgewichtsnah hing über MC-Rauschen von Gegnerwerten ab) | **behoben**, Regressionstest „Prüfbefund B23-9“ (rot auf altem Code), Wirkung E1/G1 ohne Regression |
| E23-12 (Urteil im Modus „nachher“ beim eigenen Zug unklar) | **behoben**, Browsertest |
| N-1 (verspätetes Urteil nicht angezeigt, neu gefunden) | **behoben**, Browsertest mit Negativnachweis |
| B-6 (Folds gegen River-Overbets um ≈ 0,15–0,2 unterschätzt) | **offen, begründet:** Richtung konservativ (verschenkt EV, keine falschen Bluffs). Behebung ändert das Reaktionsmodell (`tabBlend` je Größe) und braucht Entwicklung, Wahl und einen unberührten Abschlusstest; F25 ist verbraucht, eine neue Gruppe in dieser Runde wäre Optimierung ohne Prüfmöglichkeit |
| C23-5 (hybrides Gewicht ohne Alter der Blätter, keine Kopplung an Veränderungserkennung) | **offen, begründet:** Alter (`hand`, `ts`) ist gespeichert, also ohne Formatwechsel lösbar; die Änderung wirkt aber auf jede exploitative Empfehlung und braucht dieselbe strategische Validierung wie B-6 |

Interne Prüfung (ausdrücklich **nicht unabhängig**, `docs/audit-2.3.2/INTERNE_PRUEFUNG.md`): 14 Punkte, keiner hoch. Unabhängige KI-Prüfagenten
wurden nicht gestartet (Verbrauchsschutz: Kontingent nicht messbar). Für eine externe Prüfung: `docs/audit-2.3.2/EXTERNER_PRUEFPROMPT.md`.

## 6. PAI (Aufgabe F)

Punkt 6 (Dokumentation der Importquelle in PAI `docs/DATENBANKSCHEMA.md`) ist auch in PAI `528abf1` nicht umgesetzt; Punkt 8 (Kanal „pai“) als
Entwurf `docs/PAI_KANAL_SCHEMA_ENTWURF.md` (beide Seiten konsistent: Kanal reserviert, kein Datenfluss PAI → Trainer). Das PAI-Repository wurde nicht
verändert. Inhaltliche Änderungen in PAI 0.5.0-dev wurden nicht bewertet, nur die Schnittstelle zum Trainer.

## 7. Qualitätsbewertung

### 7.1 Matrix (unverändert seit 2.1)

| Bereich | Gewicht | 2.1.0 | 2.3.1 | 2.3.2 | Begründung der Änderung |
|---|---:|---:|---:|---:|---|
| Regelkorrektheit | 15 % | 10 | 10 | 10 | unverändert |
| Mathematische Zuverlässigkeit | 15 % | 9,8 | 9,7 | 9,7 | B23-9 behoben, aber Equity-Unterschätzung gegen fremde Strategien (−0,085 auf F25) unverändert |
| Coach und Strategie | 20 % | 8,9 | 9,1 | **9,2** | F1 und F3 auf neuer versiegelter Familie bestanden (erster abschließender Nachweis seit F23); nicht belegt besser, B-6/C23-5 offen |
| Gegner-KI | 10 % | 9,3 | 9,3 | 9,3 | unverändert |
| Lernsystem | 10 % | 9,3 | 9,3 | 9,3 | unverändert |
| Oberfläche und Barrierefreiheit | 10 % | 9,3 | 9,3 | **9,35** | E23-12 und N-1 behoben (beide gering) |
| Performance | 5 % | 9,8 | 9,8 | 9,8 | unverändert (Tipp höchstens 230 ms im Browser, 486 ms im Langläufer) |
| Sicherheit und Datenschutz | 10 % | 9,6 | 9,6 | 9,6 | unverändert |
| Dokumentation, Tests, Deployment | 5 % | 9,7 | 9,8 | **9,9** | deterministische Browsertests, Tautologien und stille Übersprünge entfernt, technisch versiegelte Prüfgruppe, Berichte aus Rohdaten |
| **Gesamt** | | 9,47 | 9,50 | **9,53** | rechnerisch 9,535 |

Ziel ≥ 9,50 erreicht, Zielwert 9,70 **nicht** erreicht. Die Teilnoten sind Expertenurteile; der Zuwachs (+0,035) beruht auf drei kleinen
Anhebungen, jede an einen Nachweis gebunden. Für 9,70 fehlen vor allem eine gelöste Equity-Kalibrierung (Mathematik, Coach) und eine unabhängige
Prüfung.

### 7.2 Alternative, messbasierte Bewertung

Anteil erfüllter, objektiv prüfbarer Ziele (ja/nein, keine Gewichtung):

| Nr. | Ziel | Erfüllt |
|---|---|---|
| 1 | Regeln: 1 Mio. Hände ohne Fehler (letzter Lauf 2.3.0, Code seitdem unverändert) | ja |
| 2 | Handbewertung: 133.784.560 Sieben-Karten-Hände ohne Abweichung | ja |
| 3 | Node-Tests vollständig grün (143/143) | ja |
| 4 | Browser- und Gedächtnistests grün (53/53, 3/3) | ja |
| 5 | PAI-Schnittstelle grün (18/18, 18 + 1 beschreibend, zwei PAI-Stände) | ja |
| 6 | Live-Tipp ≤ 5.000 Simulationen und ≤ 2 s | ja |
| 7 | Build reproduzierbar, Version einheitlich | ja |
| 8 | F1 nicht unterlegen gegen 2.1.0 auf unberührter Gruppe | ja |
| 9 | F3 nicht unterlegen gegen 2.0.1 auf unberührter Gruppe | ja |
| 10 | Keine Regression gegen 2.3.1 (E1, G1) | ja |
| 11 | Equity-Bias gegen unbekannte Strategien innerhalb ±0,03 | nein (−0,085) |
| 12 | Gleichgewichtsnah auf keiner Familie belegt schlechter als 2.0.1 | nein (Va23 −25,3) |
| 13 | Vorab-Ziele 2.3: S1 (nicht schlechter als 2.2.0 gegen die Gegner-KI) und Fold-Vorhersage auf T | nein (zuletzt verfehlt, seither nicht erneut gemessen) |
| 14 | Keine offenen Prüfbefunde ab „mittel“ | nein (C23-5) |
| 15 | Unabhängige Prüfung durchgeführt | nein |
| 16 | Manuelle Prüfungen (Screenreader, Systemstimme, Mobilgerät, Lernwirkung) | nein (FAT Teil B offen) |

**10 von 16 Zielen erfüllt (62,5 %).** Alle Funktions-, Sicherheits- und Regressionsziele sind erfüllt; offen sind die Strategiequalität gegen
fremde Spielweisen, die Unabhängigkeit der Prüfung und die manuelle Abnahme. Diese Bewertung ist strenger als die Matrix und soll es sein.

## 8. Nicht geprüft

Echter Screenreader, deutsche Systemstimme, echte Mobilgeräte, Lernwirkung bei Nutzern (Final Acceptance Test Teil B), Live-Seite (erst nach Go-live).
Lizenz und Anbieterkennzeichnung: Entscheidung des Auftraggebers (`docs/ABSCHLUSS_POKERTRAINER.md` §F).
