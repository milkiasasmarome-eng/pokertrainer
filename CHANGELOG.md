# Änderungsprotokoll

Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionen nach [Semantic Versioning](https://semver.org/lang/de/).

## [2.3.2] – 2026-11-28

Fehlerbehebungen, neue versiegelte Gegnergruppe, deterministische Browsertests. Datenformat unverändert 3. Nicht freigegeben, solange der Final
Acceptance Test aussteht. Kriterien: `docs/ABNAHMEKRITERIEN_2.3.2.md`, Bericht: `docs/TESTBERICHT_2.3.2.md`.

### Korrekturen
- B23-9: Der gleichgewichtsnahe Modus hing über das Monte-Carlo-Rauschen von VPIP/PFR der Gegner ab (Equity je Kombination wurde für die
  Vereinigung beider Ranges berechnet). Jetzt eigener Zufallsstrom und fester Budgetanteil; Empfehlungen des Modus sind unabhängig von Gegnerwerten.
- E23-12: Im Modus „nachher“ ist das stehende Urteil beim eigenen Zug als „Urteil zur vorigen Entscheidung“ gekennzeichnet.
- Browsertests: feste Ausgangslage (Seed, bei dem der Held in Hand 1 als Erster handelt) statt Wiederholung über mehrere Hände.
- N-1: Im Modus „nachher“ erschien ein Urteil nicht, wenn es erst eintraf, als du schon wieder am Zug warst; jetzt angezeigt (nicht gesprochen).
- Hilfe → Strategiemodi: Aussage zum gleichgewichtsnahen Modus gegen fremde Spielweisen nach F3 präzisiert.

### Prüfung
- Neue synthetische Gegnerfamilie `synth25` (D25, V25, F25); F25 ist technisch versiegelt (Parameter aus dem Commit des eingefrorenen Stands).
- River-Equity: Ursachenhypothesen H-C2 und Kandidat C1 widerlegt, keine Änderung am Coach (Kriterien §2).
- Gleichgewichtsnaher Modus: Varianten D1/D2 ohne Vorteil auf D25, Produktstand bleibt.
- Finale Prüfung auf F25: Coach gegen 2.1.0 nicht unterlegen (F1, −0,7 [−3,1; 1,7]), gleichgewichtsnah gegen 2.0.1 nicht unterlegen
  (F3, +1,3 [−5,3; 8,1]); gegen 2.3.1 keine Regression (E1, G1). Equity-Unterschätzung gegen fremde Strategien unverändert (−0,085).

## [2.3.1] – 2026-11-28

Übernahme in Claude Code, Reproduzierbarkeit, offene Prüfbefunde, PAI-Schnittstelle, Untersuchung von P4. Keine Änderung an Strategie, Gegner-KI
oder Datenformat (weiter 3). Nicht freigegeben, solange der Final Acceptance Test aussteht. Kriterien: `docs/ABNAHMEKRITERIEN_2.4.md`,
Bericht: `docs/TESTBERICHT_2.3.1.md`.

### Korrekturen
- E23-10: Erklärtext nennt bei Raises „Der Raise gewinnt …“, bei All-ins „Der Einsatz …“ statt immer „Die Bet …“.
- E23-14: Kürzung langer Aktionsfolgen in aufgedeckten Blättern endet die Straße mit „…“ statt eine Aktion aus der Mitte auszulassen.
- C23-10: `tests/long.js calib` meldet die tatsächliche Händezahl.

### Gleichgewichtsnaher Modus (P4)
- Ursache des hohen Raise-Anteils (8 % statt 2,6 % bei 2.0.1) gefunden: Seit 2.1 fehlten im Modus die Fold-Korrekturen für Raises.
  Raises und Jams gegen einen Einsatz bekommen sie wieder; Bets bleiben bei reiner MDF-Annahme (Prüfer B 7). Rückschalter `gtoRaise23`.
- P4R auf neuen Seeds: +7,7 [3,8; 11,4] BB/100 gegen 2.0.1 (bestanden), +11,5 gegen den Stand 2.3; gegen unbekannte Strategien (Va23) +43 gegen 2.3,
  aber weiter −25 gegen 2.0.1. Der Modus bleibt „experimentell“ und nicht voreingestellt. Der exploitative Modus ist unverändert.

### PAI
- Integrationstest gegen PAI 0.4.0-dev (Commit f4990fe) 18/18: PAI liest Format 3 selbst, lässt Trainingshände aus, lehnt Version 4 ab.
  Test prüft die Punkte des Änderungsauftrags direkt am Original, sobald PAI Format 3 liest; der Commit von PAI steht im Ergebnis.

### Dauerhafte Einrichtung
- `CLAUDE.md`, `docs/UEBERGABE.md`; Projektstand und Lernprotokoll ins Repository übernommen (`docs/PROJEKTSTAND.md`, `docs/LERNPROTOKOLL.md`).

## [2.3.0] – 2026-11-27

Generalisierung, Ursachenanalyse der Regression 2.2 und unabhängige Validierung. Nicht freigegeben, solange der Final Acceptance Test aussteht.
Ergebnisse: `docs/ERGEBNISSE_2.3.md` (automatisch), Bewertung: `docs/TESTBERICHT_2.3.md`, Ursachen: `docs/URSACHENANALYSE_2.3.md`.

### Ergebnisse (Plan v23, 820.000 Hände)
- P1 neue versiegelte Testgruppe: gegen 2.1.0 −1,3 [−3,4; 0,8], nicht unterlegen (Grenze 5). P2 Gegner-KI: +19,3 [16,0; 22,5]. P3 Testgruppe T: +28,6.
- P4 nicht bestanden: gleichgewichtsnaher Modus gegen 2.0.1 −6,3 [−12,5; −0,1]; Modus jetzt „experimentell“ gekennzeichnet.
- Gegen 2.2.0 auf der Gegner-KI −8,5 [−16,0; −1,0], auf F23 +12,1 [0,8; 22,5]. Short Stack 15/25 BB gegen 2.1.0 +2,5 [1,0; 3,8].
- Qualitätsbewertung 9,48 (2.1.0: 9,47, 2.2.0: 9,42), Ziel 9,5 nicht erreicht (`docs/TESTBERICHT_2.3.md`).

### Strategie
- Ablationsstudie: Hauptursache der Regression 2.2 ist das Reaktionsmodell aus der Aktionstabelle, zweite Ursache die Range-Tabelle (`docs/URSACHENANALYSE_2.3.md`).
- Hybrides Modell: Range und Reaktion mischen Populationstabelle und robustes Modell 2.1 je Gegner nach der Belastbarkeit der Tabelle
  (Log-Likelihood der aufgedeckten Blätter unter der Tabelle, getrennt nach aggressiven und passiven Aktionen, mit Lage und Einsatzgröße, gepoolt
  über den Tisch); Größensignale nur zur Hälfte vertraut.
- Gegnergedächtnis: aufgedeckte Blätter speichern Bets mit Größe relativ zum Pot („Bet 3,00 (0,5 Pot)“), Datenformat unverändert 3.
- Push/Fold-Hinweis: Handauswahl des Push/Fold-Modellspiels ausdrücklich als vereinfachtes Spiel gekennzeichnet, keine vollständige Strategie.
- Varianten robust (A), adaptiv (B) und hybrid (C) mit Schaltern für Vergleichsläufe (`PT.ranges.ABL`); Modellwahl auf eigenen Validierungsgegnern.

### Gegnergruppen und Validierung
- Parametrische synthetische Gegner mit Gruppen Entwicklung, Training, Validierung, Kalibrierung (`tests/strategy/synth23.js`);
  abschließende Testgruppe F23 von einem unabhängigen Prüfagenten (versiegelt, `tests/strategy/final23/`).
- Abnahmekriterien mit Nichtunterlegenheitsgrenzen und Holm-Korrektur vor den Läufen (`docs/ABNAHMEKRITERIEN_2.3.md`).

### Prüfbefunde aus 2.2
- C-7 (Reparatur der Lerndaten), C-12 (Format-1-Gegner), D-2 (Export im Worker), D-5 (Spielerzahl der Zelle), D-6 (Tabellengewicht 0),
  D-11 (Beschriftung All-in unter Nenngröße), A-15 (Mehrgegnerzelle mit All-in-Spielern); je ein Regressionstest (`tests/unit/pruefung-23.js`).

### Unabhängige Prüfung
- Fünf Prüfagenten vor den Hauptläufen (`docs/audit-2.3/`), Korrekturen mit Regressionstests (`tests/unit/pruefung-23.js`).

### PAI
- Zusätzliche Integrationstests (Reproduzierbarkeit, Fehlerbehandlung, Datenintegrität, Leckage) und Änderungsauftrag für PAI
  (`docs/PAI_AENDERUNGSAUFTRAG.md`): PAI 0.1.0 liest Format 3 nach einer einzeiligen Änderung; geprüft an einer Kopie.

## [2.2.0] – 2026-11-27

Strategische Überarbeitung mit Folgeaudit, getrennten Gegnergruppen, vor den Tests festgelegten Kriterien und Berichten aus Rohdaten.
Ergebnisse: `docs/ERGEBNISSE_2.2.md` (automatisch), Bewertung: `docs/TESTBERICHT_2.2.md`, Folgeaudit: `docs/audit-2.2/FOLGEAUDIT.md`.

### Folgeaudit
- Status des zwölften Befunds von Prüfer B (B10, Dokumentation) geklärt; Aufschlüsselung der 602.500 Hände (241 Läufe, 162.500 unabhängige Kartenfolgen);
  identische Gegnerbedingungen innerhalb des 2.1-Vergleichs bestätigt, berichtsübergreifende Zahlen als nicht vergleichbar gekennzeichnet;
  Unabhängigkeit der 500er-Blöcke geprüft (Autokorrelation Lag 5 ≈ −0,03); gleichgewichtsnahe „Regression“ und 15 BB als nicht belegt (zu wenig Blöcke) eingeordnet.

### Strategie
- **Range-Schätzung:** datenbasierte Aktions-Likelihoods nach absoluter Stärke, Lage, Einsatzgröße, Draw und Mehrgegner (angepasst an Gegnergruppe E),
  dynamisch angepasst an die beobachteten Werte des Gegners (Bet-Anteil, Fold gegen Einsätze, C-Bet, WTSD). Ursache der River-Abweichung 2.1:
  Likelihood relativ zur bereits verengten Range.
- **Reaktionsmodell:** Fold/Call/Raise je Kombination aus derselben Tabelle, gemittelt mit dem 2.1-Modell; Fold-Raten je Größe auf Validierungs- und
  Testgruppe kalibriert. Keine erzwungenen Größenhäufigkeiten.
- **Short Stack:** gelöstes Push/Fold-Modellspiel (3–25 BB, Exploitability ≤ 0,0031 BB je Hand) für Push-Charts, Jam-Ranges der Gegner und Calls gegen Jams.
- **Datenlage nach Gelegenheiten** statt nach Händen in der Unsicherheit des Coaches.

### Gegner-KI
- Feste Eigenheiten je Gegner: Größenempfindlichkeit (Calling Stations kaum, andere stark), Positionsspiel, Phasenwechsel der Spielweise, seltene Linien
  (River-Overbet-Bluff, Check-Raise-Bluff am Turn); Push-Charts aus dem Modellspiel. Gegnergruppen für Entwicklung, Validierung und Test;
  sechs abschließend unbekannte Teststrategien. Unveränderte Gegner-KI 2.1 als Referenzumgebung für getrennte Vergleiche.

### Gegnergedächtnis und Lernen
- Belastbarkeit je Wert nach Gelegenheiten, Verhaltenshypothesen („gestützt“/„Vermutung“) getrennt von Beobachtungen.
- Fehlerfelder, wiederkehrende Fehler mit gezielter Übung, Verbesserung in zuvor schwachen Situationen, Vorher-Nachher-Test mit vergleichbaren
  Situationen (Lerndaten-Feld `pp`, geprüft und reparierbar). Messmöglichkeit, kein Nachweis von Lernwirkung.

### Integration
- Ereignisstrom „PokerTrainer-Ereignisse“ (Schema 1) mit getrennten Empfehlungskanälen für PokerTrainer-Coach und PAI, Prüfung auf Beobachtbarkeit;
  gemeinsame Integrationstests mit PAI 0.1.0 (Hand-Datensätze, Kennzahlen, Equity übereinstimmend; Sicherungsversion 3 von PAI noch nicht unterstützt).

### Ergebnisse und bekannte Einschränkungen
- Coach 2.2 gegen 2.1.0: +25,5 BB/100 [21,2; 29,9] (100.000 Hände), in der unveränderten Gegner-KI 2.1 +37,2 [26,0; 48,6].
- **Regression:** gegen sechs abschließend unbekannte Strategien belegt schlechter als 2.1.0 (−16,8 [−30,4; −4,7]) und 2.0.1 (−21,8 [−35,8; −7,1]).
- Gleichgewichtsnaher Modus nicht belegt schlechter als 2.0.1 (−0,9 [−13,6; 10,9]); Name bleibt „Gleichgewichtsnah“.
- Qualitätsbewertung 9,42 (2.1.0: 9,47), Ziel 9,5 nicht erreicht (`docs/TESTBERICHT_2.2.md`).

### Vergleiche und Berichte
- Plan `v22` (154 Läufe, Hauptvergleich 100.000 Hände je Held), Referenzumgebung, Testgruppe, unbekannte Strategien, Stacktiefen, gleichgewichtsnaher Modus.
- Kalibrierungsstudien `range-calib.js`, `equity-calib.js`, `calib-report.js`; Berichtsgenerator `tools/report-22.js`; Folgeaudit-Daten `tools/folgeaudit-2.1.js`.

## [2.1.0] – 2026-11-27

Folgeaudit mit Überprüfung der externen Befunde A1–A6, vier unabhängigen Prüfagenten (A Mathematik, B Strategie, C Architektur/Sicherheit/Datenbank, D Oberfläche/Barrierefreiheit/PWA), statistisch abgesicherten Strategievergleichen und neuem Gegnergedächtnis. Details: `docs/AUDIT.md`, `docs/TESTBERICHT.md`, `docs/VALIDIERUNG_MATHE.md`, `docs/STRATEGIE.md`, `docs/audit-2.1/`.

### Mathematik (Befunde A2–A5, Prüfer A)
- **A2** Leere oder unvereinbare Ranges in Side-Pot- und Equity-Rechnungen: gekennzeichneter Fehlschlag statt stiller 0 oder NaN, bis in EV-Engine und Coach verfolgt.
- **A3/A5** Equity-Cache berücksichtigt Methode, erreichte Genauigkeit, Zufallsstrom und Umfang; Range-Kennung ohne Informationsverlust (exakte Gewichte statt Rundung auf 1/1000).
- **A4** Zeitgrenze überall: exakte Enumeration, Side-Pot-Simulation, Equity je Kombination und River-Modellspiel brechen ab und kennzeichnen das Ergebnis; ein abgebrochenes exaktes Ergebnis gilt nie als exakt.
- **Monte Carlo:** Stoppregel ohne Verzerrung, Intervall passend zu Equity-Werten mit geteilten Pots; Abdeckung je Analysestufe gegen exakte Enumeration geprüft.
- **Handbewertung:** unabhängige Best-of-Five-Referenz, individuelle Prüfung jeder Fünf-Karten-Hand, Kicker, Gleichstände, Board spielt, Permutations- und Farbinvarianz; Häufigkeits- und Individualprüfung im Bericht getrennt.

### Coach und Strategie (Befunde A1, A6, Prüfer B)
- **A1** Beide Analysemodi teilen gemeinsame Zwischenergebnisse und erhalten gleiche Budget- und Zeitanteile mit eigenen Zufallsströmen; Ergebnis unabhängig von Reihenfolge und Cache-Zustand.
- **A6** Exploits nur mit Bayes-Beleg auf der tatsächlich verwendeten Fold-Rate und mindestens einer eigenen Beobachtung statt starrer 20 Beobachtungen; Kurz- und Langzeitwerte auf gemeinsamer Zeitskala.
- Postflop-Reaktionsmodell an der Gegnerpopulation kalibriert (Log-Loss auf Prüfdaten 0,771 gegen 0,894 in 2.0.1); Callrange mit scharfem Schnitt; Leads nach absoluter Stärke eingegrenzt.
- Preflop: Fold wird wie jede Aktion am Chart gemessen; Short Stack ohne Nicht-All-in-Raises ab einem Drittel des Stacks.
- Bewertung frei gewählter Größen mit begrenzter Modellunsicherheit; reine Bluffs im gleichgewichtsnahen Modus EV-neutral statt systematisch negativ.
- Gegner-KI: Calls hängen von Einsatzgröße und Stil ab (vorher callten starke Hände jede Größe).

### Gegnergedächtnis
- Datenformat 3 mit Langzeit- und Kurzzeitwerten, Showdowns getrennt von Schätzungen, Erkennung von Stilwechseln; Migration aus Format 2 mit Sicherung.

### Neu
- **Startüberwachung und Wiederherstellung** (`assets/js/recovery.js`): Zeitlimits für alle Startschritte (IndexedDB, Tab-Sperre, Daten lesen, Migrationssuche), Hinweis nach 4 s, Fehleranzeige spätestens nach 20 s oder sofort bei fehlender Programmdatei. Wiederherstellung: „Neu laden“, abgesicherter Start (`?start=sicher`, gespeicherte Daten bleiben unberührt), Rohsicherung aller lokalen Daten und erst danach „Lokale Daten zurücksetzen“. Rohsicherungen lassen sich importieren; gültige Einträge werden übernommen.
- **Benchmark-Export** je Entscheidung (Handhistorie → „Export Benchmark“, Schema-Version 1, `docs/BENCHMARK_EXPORT.md`): Spielzustand zum Entscheidungszeitpunkt getrennt von späteren Informationen, Coach-Empfehlung, Alternativen mit EV und Unsicherheit, Equity, Modus, Stufe, Modell- und Softwareversion, Rechenaufwand, Seeds; ohne persönliche Daten, byteweise reproduzierbar, nachrechenbar.
- **Mehrere Fenster:** Browser-Tab und installierte App teilen die Daten; das zweite Fenster ist schreibgeschützt (auch Import, Löschen, neue Session) und bietet „Hier weiterspielen“ an, sobald das erste geschlossen ist.
- Einstellung „Tastenkürzel aus einem Zeichen“ (abschaltbar, WCAG 2.1.4); Einstellungen → Daten → „Rohsicherung exportieren“.
- **CI:** Build-Reproduzierbarkeit (`tools/check-build.js`), Versionsgleichheit (`tools/check-version.js`), vollständige Suite, Browsertests mit Chromium und axe-core in GitHub Actions als Pflicht vor der Veröffentlichung, Live-Smoke-Test danach (`tests/smoke-live.js`), Testartefakte, Langläufer getrennt (`langlauf.yml`).

### Behoben
- Trainer blieb dauerhaft bei „Lade …“, wenn IndexedDB nicht antwortete oder blockiert war.
- Import einer vollständigen Sicherung mit Lerndaten brach mit einem Skriptfehler ab (Dialog blieb bei „Sichere aktuelle Daten …“).
- Die Markierung „Migration aus Entwurf 2 erledigt“ ging beim ersten Speichern verloren; die alte Datenbank wurde bei jedem Start erneut gesichert.
- Beschädigte Einträge im lokalen Speicher (Einstellungen außerhalb des Wertebereichs, laufende Hand, Hände) konnten Folgefehler auslösen oder ungeprüft angezeigt werden; Handdatensätze werden jetzt vor jeder Anzeige, Sicherung und jedem Export streng geprüft (endliche Zahlen, Wertebereiche, bekannte Felder).
- Barrierefreiheit (axe-core, WCAG 2.2 AA, hell und dunkel: 0 Verstöße, Bericht `docs/BARRIEREFREIHEIT.md`): Range-Matrix ohne ungültige Grid-Rollen und mit Pfeiltasten, Kontraste (gefoldete Plätze, Abzeichen, Dunkelmodus), Namen von Schaltern und Plätzen, Fokusfalle und inerter Hintergrund in Dialogen, nicht abgeschnittener Fokus, sparsame Live-Ansagen statt Ansage bei jeder Bot-Aktion, Zielgrößen ≥ 24 px, reduzierte Bewegung auch beim Scrollen.

### Behoben (unabhängige Prüfung 2.1, Prüfer C und D – `docs/audit-2.1/PRUEFUNG_C_D.md`)
- Daten: Import lehnt nicht endliche Zahlen (1e999) und die Gegner-ID `__proto__` ab; Rohsicherung ohne lesbare IndexedDB gilt als unvollständig (Zurücksetzen nur nach Bestätigung des Verlusts); beschädigte lokale Einträge werden vor dem ersten Überschreiben roh gesichert (Start, Import); Importgrenze 256 MB statt 60 MB, damit jede eigene vollständige Sicherung wieder einlesbar ist; Archivfassung 2.0.1 wird nicht mehr im selben Ursprung veröffentlicht.
- Performance: Handende liest die Handhistorie nicht mehr vollständig (bei 3.000 Händen 1,8 s Blockade).
- Mehrere Tabs: ohne Web Locks kein zweiter schreibender Tab mehr; nach einem Update schreibt der neu geladene Tab weiter; ein Tab mit altem Programmstand startet keine Worker des neuen Stands.
- Barrierefreiheit: Fokus bleibt beim Neuzeichnen erhalten (Plätze, Hinweise, Replayer, Gegnerliste, eigene Aktion, Quiz), Sprunglink ohne Bereichswechsel, Kürzel nicht auf Knöpfen außerhalb der Aktionsleiste, Zug-Ansage nur einmal, wichtige Hinweise werden angesagt, Handverlauf per Tastatur scrollbar, Hinweis ohne JavaScript, Fokus nach „Weiter warten“.
- Darstellung: keine Überdeckungen am Tisch von 320 bis 1366 px (eigene Karten, Pot, Board, Einsätze, Marker); HUD-Werte umbrechen bei größeren Textabständen.

### Geändert
- Importdateien werden im Web Worker geprüft (23 MB in 1,3 s, längste Blockade der Oberfläche 0,3 s); Dateien über 60 MB werden vor dem Lesen abgelehnt.
- Antwortet IndexedDB nicht oder ist sie fehlerhaft, arbeitet der Trainer nur im Arbeitsspeicher (statt in einem zweiten, abweichenden Speicher im localStorage); „Jetzt aktualisieren“ schließt vorher alle Schreibvorgänge ab.

## [2.0.1] – 2026-11-26

Korrekturen nach zwei unabhängigen Prüfungen (Details: `docs/AUDIT.md`).

### Behoben
- **Coach preflop:** keine 3-Bets, 4-Bets und Opens mehr mit beliebigen Händen, keine Open-Limps; Fold-Raten hängen von Raise-Größe und Position ab; Spielbarkeit der Starthand in der Equity Realization; Faustregel-Chart als Anker, Abweichung nur bei belegtem Exploit.
- **Coach postflop:** konservative Fold-Schätzung, keine Bluffs in mehrere Gegner ohne Rückhalt, Overbets nur auf Turn/River heads-up, Call-Zweig der Bet-EV nur gegen die Callrange, Dead Money je Spieler im richtigen Pot, Jam-Raise-Zweig korrigiert.
- **Sicherheit und Daten:** XSS über manipulierte Sicherung geschlossen; strenge Prüfung von Lerndaten, Handdatensätzen und Momentaufnahmen; „Sicherung vor Import“ enthält die bisherigen Daten; Check-Raise-Zähler werden beim Laden und Import nicht mehr verworfen; Replayer mit Rake.
- **Bedienung:** Enter auf Links startet keine Hand; Karten mit Farbe für Screenreader; Kurz-Tipp über den Aktionen auf dem Smartphone; Einsatzchips und Marker verdecken nichts; Handliste scrollbar; Kontrast verbessert; Texte korrigiert.
- **Offline:** Service-Worker-Cache je Inhaltsstand (Updates kommen auch ohne Versionssprung an), nur die App-Seite aus dem Cache.
- **Projektvorgabe:** automatischer Tipp immer höchstens 5.000 Simulationen; Hinweis „Faustregel, kein Solver-Ergebnis“ im Tippfeld.

## [2.0.0] – 2026-11-26

Erste öffentliche Version als Website (GitHub Pages), installierbare Web-App und portable Offline-Datei.

### Neu
- **Engine:** vollständige No-Limit-Regeln inklusive unvollständiger All-in-Raises, kumulierter Short All-ins (Cash-Game-Regel), Rückgabe nicht gecallter Einsätze je Setzrunde, mehrerer Side Pots, Split Pots mit Odd Chip, Heads-up-Händen, kurzem Big Blind und optionalem Rake („No Flop, No Drop“, gedeckelt, standardmäßig aus).
- **Getrennte Zufallsströme** für Kartenverteilung, Bots, Tisch und Coach: Coach an/aus verändert den Spielverlauf nicht; optionaler Seed macht Sessions reproduzierbar.
- **Handbewertung** mit unabhängiger Referenzimplementierung, geprüft an allen 2.598.960 Fünf-Karten- und 133.784.560 Sieben-Karten-Kombinationen.
- **Equity-Engine:** exakte Enumeration (Heads-up gegen Range auf Flop/Turn/River), Monte-Carlo mit gewichteten Ranges, Kartenentfernung, Mehrgegner-Rejection-Sampling, adaptive Stoppregel, Standardfehler und 95-%-Intervall, Preflop-Tabelle 169 × 169, Zwischenspeicher; vier Genauigkeitsstufen.
- **Range-Engine:** 1.326 Kombinationen je Gegner, Faustregel-Charts (Open, Verteidigung, 3-/4-Bet, Push/Fold), Bayes-Aktualisierung nach jeder Aktion, Boardanalyse (nass/trocken, statisch/dynamisch, gepaart, monoton).
- **EV-Engine:** EV aller legalen Aktionen und mehrerer Einsatzgrößen mit Fold-/Call-/Raise-Wahrscheinlichkeiten je Gegner, Multiway über alle Caller-Teilmengen, Side-Pot-Berechtigung, Pot Odds aus dem tatsächlich zahlbaren Betrag, Equity Realization, implizite Odds, Unsicherheit getrennt nach Simulation und Modell.
- **Gleichgewichtsnaher Modus** mit vereinfachtem River-Modellspiel (CFR+, Exploitability-Angabe) und **exploitativer Modus** mit geglätteten Gegnerwerten; Erklärung bei abweichenden Empfehlungen.
- **Coach:** Empfehlung, Größe, Alternativen, Equity, benötigte Equity, Pot Odds, effektiver Stack, SPR, geschätzte Range, EV-Tabelle, Klassifikation (eindeutig bis hohe Unsicherheit), drei Erklärtiefen, Glossar zum Nachschlagen, persönliche Hinweise; Bewertung in sieben Stufen nur nach Entscheidungsinformationen.
- **Gegner-KI:** 100 persistente Gegner (20 loose-passiv, 15 sehr loose, 15 Nit, 25 TAG, 15 LAG, 10 ausgeglichen) mit individuellen Parametern, Können und begrenzter Anpassung an beobachtbare Werte des Spielers; Schwierigkeitsstufen über die Tischzusammensetzung; statistisch kalibriert.
- **Gegnerdatenbank** mit 17 Werten je Gelegenheit, Aggressionszählern und Positionswerten, Wilson-Intervallen und Beta-Glättung; Migration aus Entwurf 2 (Format Version 1).
- **Lernsystem:** Handhistorie mit Suche, Filter und Export, Hand-Replayer (vor/zurück, damals vs. später bekannt, Entscheidung erneut treffen), Fehlerdatenbank, Kompetenzprofil, 14 Trainingskategorien, Spaced Repetition, Wissensquiz, Lernziele, Statistik-Dashboard getrennt vom Spielgeld-Ergebnis.
- **Oberfläche:** Bereiche Tisch, Training, Handhistorie, Ranges (13 × 13 Matrix), Gegner, Fortschritt, Einstellungen, Hilfe; Hell/Dunkel, einfache und erweiterte Ansicht, Tastatursteuerung, responsive bis 360 px, Sprachausgabe mit Abbruch älterer Tipps.
- **Web-App:** Manifest, Icons, Service Worker mit versioniertem Cache und kontrolliertem Update, Offline-Betrieb; Web Worker für Analysen; Schutz bei mehreren Tabs; exakte Wiederaufnahme einer beim Neuladen laufenden Hand.
- **Qualitätssicherung:** Node-Testsuite, Langläufer (1.000.000 Hände, Kalibrierung, Coach-Vergleich), Browser-Tests, GitHub Actions für Tests und Veröffentlichung.

### Geändert gegenüber Entwurf 2
- Ein gemeinsamer Zufallsgenerator für Karten, Bots und Tipps wurde durch getrennte Ströme ersetzt.
- Pot Odds nutzen den zahlbaren Betrag und den erreichbaren Pot statt des offenen Einsatzes.
- Die Bewertung „gut/vertretbar/Fehler“ mit pauschalen Größenintervallen wurde durch eine EV-basierte Bewertung der tatsächlich gewählten Größe ersetzt (die drei alten Stufen werden weiter mit angezeigt).
- Speicherbereich `pokertrainer2` (IndexedDB); Daten aus `pokertrainer-v2` werden nach automatischer Sicherung übernommen.
