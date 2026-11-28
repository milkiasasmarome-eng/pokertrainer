# Abschluss PokerTrainer – Release-Kandidat 2.3.2

Stand: 28.11.2026. Wiederverwendbare Abschlussdokumentation der Entwicklungsrunde „Qualitätssteigerung und abschließende Release-Vorbereitung“.
Details: `docs/TESTBERICHT_2.3.2.md` (Zahlen), `docs/ABNAHMEKRITERIEN_2.3.2.md` (vorab festgelegte Kriterien und Ergebnis), `docs/UEBERGABE.md`.

## A. Entwicklungsstand

| Punkt | Stand |
|---|---|
| Finale Version | **2.3.2** (Release-Kandidat, nicht veröffentlicht), Datenformat 3 unverändert |
| Branch | `entwicklung-2.3` (PR #3 nur für das CI, nicht gemergt) |
| Commit | Code-Stand `3be1def` (getestet), Engine eingefroren `6f4b42b`; danach Hilfetext und Doku. Letzter Commit: siehe `git log` auf `entwicklung-2.3` |
| CI-Status | **grün** zu `597c578` (letzter Code-/Teststand; danach nur dieser Bericht). Drei frühere Läufe dieser Runde (`c593225`, `62f2709`, `d27c11e`) waren rot (Testfehler, behoben, Testbericht §2). Veröffentlichung läuft nur von `main` und wurde in allen Läufen übersprungen |
| Öffentliche Seite | unverändert **2.1.0** (`main` = `sicherung-2.1.0`, `gh-pages` unverändert) |
| Sicherung | Zweig `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` (= `a3d5a16`), `archiv/PokerTrainer_2.3.1.html`; Referenzen `sicherung-2.0.1/2.1.0/2.2.0` unverändert |
| Wiederherstellungsweg | Entwicklungsstand: `git checkout Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` (geprüft: frischer Klon, check-build OK, 140/140). Nach einem Go-live: Merge mit `git revert` zurücknehmen → CI veröffentlicht 2.1.0 |
| Claude-Artefakt „PokerTrainer_Entwurf“ | aktualisiert auf **2.3.2** (Artefakt-Version 1795888423-b202), Inhalt nachgeprüft identisch mit `dist/PokerTrainer_2.3.html` (bis auf den Rahmen der Plattform). Vorheriger Inhalt (2.3.0, Version 1795863503-431a) gesichert und aus Git (`601df61`) wiederherstellbar. Das Artefakt war schon vorher per Link teilbar; Link-Betrachter sehen jetzt 2.3.2 |

## B. Verbesserungen

| Fehler | Ursache | Wirkung / Nachweis |
|---|---|---|
| B23-9 | Gleichgewichtsnaher Modus: Equity je Kombination wurde für die Vereinigung beider Ranges berechnet; Monte-Carlo-Rauschen hing so von VPIP/PFR der Gegner ab | eigener Zufallsstrom, fester Budgetanteil 75 %; Regressionstest (rot auf altem Code); E1/G1 ohne Regression |
| E23-12 | Modus „nachher“: stehendes Urteil beim eigenen Zug nicht als vorige Entscheidung erkennbar | Kennzeichnung „Urteil zur vorigen Entscheidung“, Browsertest |
| N-1 (neu) | Modus „nachher“: Urteil, das erst beim nächsten eigenen Zug eintraf, wurde nicht angezeigt (fehlendes Neuzeichnen in `gradeDecision`) | eine Zeile in `app.js`; angezeigt, nicht gesprochen; Browsertest mit verzögerter Analyse, rot vor der Korrektur |
| Testqualität | Tautologie und stille Übersprünge in Prüftests; Browsertests abhängig vom Zufall der ersten Hand; Folgefehler nach Testabbruch | echte Prüfungen, fester Seed (mit Node-Test), Modus-Rückstellung in `finally` |
| Hilfetext | Aussage „gegen fremde Spielweisen schwächer“ nach F3 zu pauschal | präzisiert (uneinheitlich: F25 nicht schlechter, Va23 schwächer) |

**Vergleich zu 2.3.1:** Coach gegen 2.3.1 −0,07 [−1,43; 1,31], gleichgewichtsnah +0,33 [−0,73; 1,33] (je 50.000 Hände, Gegner-KI) – keine
messbare Änderung der Spielstärke, wie erwartet. **Auswirkungen auf andere Funktionen:** Die B23-9-Korrektur ändert die Zufallsströme beider Modi
(exploitativ nicht mehr bitgleich mit 2.3.1, Wirkung in E1 ohne Regression). Datenformat, Gegner-KI, Regeln, Handbewertung, PAI-Schnittstelle unverändert.
**Verworfen:** Kalibrierungskandidat C1 (verschlechterte Bias und Brier), Varianten D1/D2 des gleichgewichtsnahen Modus (kein Vorteil auf D25).

## C. Qualitätsnachweis

- **Qualitätsbewertung (Matrix):** 2.1.0 9,47 · 2.3.1 9,50 · **2.3.2 9,53** (rechnerisch 9,535). Ziel ≥ 9,50 erreicht, Zielwert 9,70 nicht erreicht.
  Messbasierte Bewertung: **10 von 16** objektiven Zielen erfüllt (Testbericht §7.2).
- **Unbekannte Gegnerstrategien** (neue Familie synth25, F25 technisch versiegelt, einmal ausgewertet):

| Kennung | Vergleich | Hände | Differenz BB/100 [95 %] | Ergebnis |
|---|---|---:|---|---|
| F1 | Coach gegen 2.1.0 | 100.000 | −0,68 [−3,07; 1,70] | nicht unterlegen (δ = 5, Holm) |
| F3 | gleichgewichtsnah gegen 2.0.1 | 60.000 | +1,28 [−5,27; 8,11] | nicht unterlegen (δ = 8, Holm) |
| F2 | Coach gegen 2.2.0 | 15.000 | +13,63 [1,71; 25,67] | besser (beschreibend) |

- **P4 (gleichgewichtsnah gegen 2.0.1):** P4R aus 2.3.1 +7,66 [3,81; 11,43] gegen die Gegner-KI; jetzt zusätzlich F3 auf unbekannten Strategien
  nicht unterlegen. Auf Va23 (synth23) bleibt −25,3 [−43,3; −7,7]. Der Modus bleibt **experimentell** und nicht voreingestellt.
- **River-/Equity-Kalibrierung:** nicht verbessert. Gegen F25 Bias −0,085 [−0,100; −0,070] (2.1.0: −0,083), auf allen Straßen, Rechenfehler ≈ 0,
  Fehler in der angenommenen Range (größte bei großen Bets und Leads). Ursachenhypothese H-C2 und Kandidat C1 widerlegt.
- **Nachgewiesen:** Nichtunterlegenheit beider Modi auf einer neuen unberührten Familie; keine Regression gegen 2.3.1; drei Fehler behoben.
  **Verbleibende Schwächen:** Equity-Unterschätzung gegen fremde Strategien; gleichgewichtsnaher Modus familienabhängig; B-6, C23-5 offen; synthetische
  Gegner sind sehr ausnutzbar, Aussagen gelten nicht für starke Spieler.

## D. Tests

| Test | Ergebnis |
|---|---|
| Build reproduzierbar, Version einheitlich | **bestanden** |
| Node-Tests `tests/run.js` (voll) | **bestanden** 143/143 |
| Browsertests `tests/e2e.js` | **bestanden** 53/53 (ein Lauf zuvor mit Fehlern → Ursachen N-1 und Testfehler gefunden und behoben, danach wiederholt grün) |
| Gedächtnis-Browsertests | **bestanden** 3/3 |
| PAI-Integration gegen `37ef67a` und `528abf1` | **bestanden** 18/18 je Stand |
| PAI-eigener Kompatibilitätstest | **bestanden** 18 + 1 beschreibend, 0 Fehler, je Stand |
| Langläufer Teil `coach` (Budget, Laufzeit) | **bestanden** (≤ 5.000 Simulationen, ≤ 486 ms) |
| Strategievergleiche F1, F3, E1, G1 | **bestanden**; F2, K beschreibend |
| CI auf PR #3 | **bestanden** zu `597c578` (Lauf 22: Schnelltests, volle Suite, Browser-, Gedächtnistests; Veröffentlichung übersprungen). Rot waren die Läufe zu `c593225`, `62f2709`, `d27c11e` (drei Testfehler, behoben) |
| Langläufer 1 Mio. Hände, 7-Karten-Enumeration, evalref, mccov | **nicht durchgeführt** (begründet: betroffener Code unverändert seit 2.3.0, Ergebnisse 2.3.0 gelten) |
| Unabhängige KI-Prüfung | **nicht durchgeführt** (Verbrauchsschutz); interne Prüfung, gekennzeichnet nicht unabhängig; externer Prüfprompt liegt bereit |
| Screenreader, deutsche Systemstimme, echtes Smartphone, Lernwirkung | **technisch nicht durchführbar** in dieser Umgebung → FAT Teil B |
| Live-Seite (Smoke-Test, Update aus 2.1.0) | **nicht durchführbar** vor Go-live → FAT Teil C |

## E. Offene Punkte

- **Verbleibende Fehler und Risiken:** B-6 (Folds gegen River-Overbets unterschätzt, konservativ), C23-5 (Alter der Blätter im hybriden Gewicht,
  mittel), Equity-Unterschätzung gegen fremde Strategien, Browsertests mit Suche über 6–12 Hände (Restrisiko gering). Begründung für das Offenlassen:
  jede Korrektur ändert die Strategie und braucht eine neue unberührte Prüfgruppe (F23, F25 verbraucht).
- **Erforderliche PAI-Änderungen:** Punkt 6 (Dokumentation der Importquelle in `docs/DATENBANKSCHEMA.md`), Punkt 8 nur nach Entscheidung
  (`docs/PAI_AENDERUNGSAUFTRAG.md`, Entwurf `docs/PAI_KANAL_SCHEMA_ENTWURF.md`). PAI wurde nicht verändert.
- **Nicht durchführbare Prüfungen:** siehe D (manuell, Live-Seite, unabhängige Prüfung).
- **Abweichungen vom Auftrag:** keine unabhängige Prüfung (Verbrauchsschutz); Aufgabe C ohne Verbesserung (keine nachweisbar bessere Korrektur);
  Zielwert 9,70 nicht erreicht; Sicherung als Zweig statt Tag (Tag-Push nicht möglich); Oberflächenänderungen (N-1, Hilfetext) nach dem Einfrieren
  der Engine (Strategieläufe laden diese Dateien nicht).
- **Eigenständige Detailentscheidungen:** Versionsnummer 2.3.2; Siegel von F25 über den Commit-Hash; F25-Stichproben (100.000/60.000 Hände) vorab;
  zusätzliche Regressionsprüfungen E1/G1 vor dem Einfrieren; Verzicht auf den 1-Mio.-Langläufer mit Ausführung des betroffenen Teils; N-1 ohne
  Sprachausgabe (nur jüngster Tipp wird gesprochen).
- **Notwendige Nutzerentscheidungen:** FAT, Go-live-Freigabe, Lizenz, Anbieterkennzeichnung, PAI-Kanal, Echtzeitschnittstelle (PR #1).
- **Externer Verbrauch:** keine kostenpflichtigen Dienste genutzt. GitHub Actions: je Push ein CI-Lauf auf PR #3 (etwa 6 min)
  (Verbrauch und Kontingent von hier nicht messbar: [OFFEN: Actions-Kontingent des Kontos]). Claude-Nutzungskontingent: [OFFEN: von hier nicht
  messbar]. Rechenzeit lokal: fin25 ≈ 98 min, übrige Läufe ≈ 30 min.

## F. Abnahme

- **Finale Testversion:** `https://github.com/milkiasasmarome-eng/pokertrainer/raw/entwicklung-2.3/dist/PokerTrainer_2.3.html` (Fußzeile 2.3.2),
  alternativ Claude-Artefakt „PokerTrainer_Entwurf“ (Version 2.3.2).
- **Manueller FAT:** `docs/FINAL_ACCEPTANCE_TEST.md` (Teil B: 13 Fälle, ca. 45 min; Teil C nach Go-live).
- **Release-Empfehlung:** 2.3.2 ist als Nachfolger der öffentlichen 2.1.0 **vertretbar, sobald der FAT bestanden ist**: nicht schlechter als 2.1.0
  auf unbekannten Strategien (F1), besser als 2.2.0, alle automatischen Prüfungen grün, Datenformat kompatibel, Rückweg vorhanden. Kein Gewinn an
  Spielstärke gegenüber 2.1.0 belegt; der gleichgewichtsnahe Modus bleibt experimentell.
- **Lizenz – Entscheidungsgrundlage:** (1) keine Lizenz (Status quo: alle Rechte vorbehalten, Ansehen auf GitHub erlaubt); (2) MIT (kurz, freie
  Nutzung mit Namensnennung); (3) Apache-2.0 (wie MIT, mit Patentklausel); (4) GPL-3.0 (Ableitungen müssen offen bleiben). Empfehlung ohne
  Rechtsberatung: Für ein privates Trainingsprojekt ohne Weiterverwendungsabsicht ist (1) unkritisch; wer Mitarbeit oder Weiterverwendung will, wählt (2).
- **Anbieterkennzeichnung – Entscheidungsgrundlage** (`docs/RECHTLICHES.md`, keine Rechtsberatung): Für die öffentliche Seite spricht viel für eine
  Pflicht nach § 18 Abs. 1 MStV (Name und ladungsfähige Anschrift). Wege: (a) Angaben ergänzen, (b) Seite nicht öffentlich anbieten (nur Offline-Datei),
  (c) Anschriftdienst (umstritten, prüfen lassen). Ohne Entscheidung bleibt der Hinweis in `PRIVACY.md` stehen.
- **Deine noch erforderlichen Handlungen:**
  1. FAT Teil B durchführen, je Bündel „passt“ oder Fehler mit Nummer melden.
  2. Lizenz wählen (oder „keine“ bestätigen).
  3. Anbieterkennzeichnung entscheiden (a/b/c) und ggf. Angaben liefern.
  4. Ausdrückliche **Go-live-Freigabe** erteilen (dann Merge PR #3 nach `main`, CI veröffentlicht, FAT Teil C).
  5. Optional: unabhängige Prüfung mit `docs/audit-2.3.2/EXTERNER_PRUEFPROMPT.md` beauftragen.
  6. Optional: PAI-Punkt 6 an die PAI-Entwicklung geben; Entscheidung zum Kanal „pai“ und zu PR #1.
