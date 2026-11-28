# Abnahmekriterien 2.3.2 (vor den Läufen festgelegt)

Stand: 28.11.2026, nach den Diagnosen zu Aufgabe C und vor dem ersten Lauf mit `synth25`. Verfahren wie 2.3/2.4 (`ABNAHMEKRITERIEN_2.3.md`,
`ABNAHMEKRITERIEN_2.4.md`): all-in-bereinigte BB/100, gepaarte Seeds, Block-Bootstrap mit 500er-Blöcken, Nichtunterlegenheit mit dem
konservativeren von geschichtetem und zweistufigem Verfahren, mindestens 20 Blöcke, Konfidenzniveau 95 %, Nichtunterlegenheit einseitig 2,5 %.
Ausgangsstand: Sicherung `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` (= `a3d5a16`).

## 1. Neue Gegnerfamilie synth25 (Aufgabe B)

`tests/strategy/synth25.js`, entworfen vor jeder Messung: gemischte Strategien (logistische Wahrscheinlichkeiten je Aktionsfamilie und Straße),
positionsabhängige Preflop-Ranges, Limps, Cold Calls, lineare oder polare 3-Bets, Donk-Leads, Check-Raises, Traps, River-Overbets, fünf
Größenregeln mit Rauschen, Drift oder Phasenwechsel. Strukturell anders als synth23 und F23; keine Parameter wurden nach Engine-Ergebnissen gewählt.

| Gruppe | Profile | Verwendung | Seeds |
|---|---:|---|---|
| D25 | 12 | Entwicklung: Diagnose, Varianten | 25201–25299 |
| V25 | 10 | Validierung: Variantenwahl | 25301–25399 |
| F25 | 12 | **finale Prüfung**, versiegelt | 25501–25599 |

**Technische Trennung von F25:** Die Parameter von F25 werden aus dem Commit-Hash des eingefrorenen Stands abgeleitet
(`tests/strategy/synth25-FREEZE.txt`, Variable `PT_F25_FREEZE`). Vor dem Einfrieren existieren sie nicht und können weder angesehen noch zur
Optimierung genutzt werden. Der Lader lehnt F25 ohne passende Datei ab (Test in `tests/unit/pruefung-25.js`). Prüfsumme des Generators
(SHA-256 von `synth25.js`) steht in der FREEZE-Datei; eine Änderung danach macht F25 ungültig.

## 2. Aufgabe C – River-Equity (Ergebnis vor dieser Festlegung)

Gepaarte Schattenrechnung auf Tr23 und E (je 16.000 Hände, `tests/results/calib-2.3.2/`):
- H-C2 (Ursache Faustregel-Check-Modell) **widerlegt**: Tabelle unterschätzt am River nach Check in Position stärker (+0,194) als die Faustregel (+0,120).
- Die Unterschätzung wächst über die Straßen (Flop +0,06, Turn +0,09, River +0,13 auf Tr23), ist breit über die Gegner verteilt und hängt mit
  keinem Gegnerwert zusammen (|r| < 0,05 für WTSD, VPIP, AFq, Fold gegen C-Bet, w). Auf E (Gegner-KI) ≈ 0.
- Kandidat C1 (Tempering passiver Aktionen nach Passung w) **widerlegt**: Unterschätzung 0,057 → 0,070/0,077, Brier 0,0900 → 0,0939/0,0968.
- Folgerung: Die Fehlspezifikation liegt auf Populationsebene (schwächere Weiterspiel-Ranges auf Turn und River). Eine sachlich begründete
  kleinste Korrektur ist mit den vorhandenen Gegnerdaten nicht ableitbar; ein Schärfungsfaktor wäre ein pauschaler Messwertfaktor.
  **Keine Änderung am Coach in dieser Runde.** Die Kalibrierung wird auf F25 beschreibend gemessen.

## 3. Aufgabe D – gleichgewichtsnaher Modus

Befund (Rohdaten dTr/dVa/vR): 2.0.1 spielt gegen lockere synthetische Gegner mehr Overbets (Va23 4,9 % gegen 3,0 %) und All-ins.
Varianten (Schalter `PT.ranges.ABL`, nur Modus „gto“, Bets ohne Raise-Bezug):

| Kennung | Änderung |
|---|---|
| R | Produktstand 2.3.1 |
| D1 | Größenkorrektur `alpha` (Einsätze über ¾ Pot werden seltener gefoldet) auch für Bets; kein konservativer Abschlag `shrink` |
| D2 | alle Fold-Korrekturen 2.0.1 auch für Bets (= g24-P) |

Ablauf (höchstens zwei Zyklen):
1. Entwicklung: D25 Seeds 25201–25206 und Gegner-KI E Seeds 25211–25214, Helden R, D1, D2, 2.0.1 (je 2.500 Hände).
2. Wahl: V25 Seeds 25301–25306 und Gegner-KI V Seeds 25311–25314, Helden R, gewählter Kandidat, 2.0.1.
   **Regel:** Kandidat = Variante mit der höchsten Differenz zu R auf D25, sofern dort > 0. Übernahme, wenn auf V25 Differenz zu R > 0 mit
   unterer Grenze > −5 **und** auf V unterer Grenze > −5. Sonst bleibt R.
3. Bei Übernahme gilt zusätzlich F4 und P4N (unten).

## 4. Finale Prüfung (nach dem Einfrieren)

| Kennung | Vergleich | Gegner | Seeds / Hände je Held | Kriterium |
|---|---|---|---|---|
| **F1** | Coach (exploitativ, Produkt) gegen 2.1.0 | F25 | 25501–25540 / 100.000 | nicht unterlegen, δ = 5 BB/100 |
| **F3** | gleichgewichtsnah (Produkt) gegen 2.0.1 gleichgewichtsnah | F25 | 25541–25564 / 60.000 | nicht unterlegen, δ = 8 BB/100 |
| F2 | Coach gegen 2.2.0 | F25 | 25501–25506 / 15.000 | beschreibend |
| F4 | gleichgewichtsnah Produkt gegen R (nur bei Übernahme) | F25 | wie F3 | untere Grenze > −5 (nicht schlechter als 2.3.1) |
| P4N | gleichgewichtsnah Produkt gegen 2.0.1 (nur bei Übernahme) | Gegner-KI 2.2 | 25601–25624 / 60.000 | nicht unterlegen, δ = 8 |
| K | Equity-Kalibrierung Coach 2.3.2 und 2.1.0 | F25 | 25581–25582 / 8.000 | beschreibend (Bias je Straße und Lage) |

Holm über F1 und F3 (m = 2, Familienniveau 2,5 %). Begründung der Stichproben: P1 (F23) hatte bei 100.000 Händen eine halbe Intervallbreite von
2,1 BB/100; gegen lockere synthetische Gegner ist die Streuung höher (Va23: halbe Breite 11,4 bei 15.000 Händen, ≈ 4,4 bei 100.000). F1 braucht
deshalb 100.000 Hände, damit δ = 5 bei wahrem Abstand 0 bestehen kann. F3 mit 60.000 Händen (halbe Breite ≈ 5,7) besteht nur bei wahrem
Abstand von etwa +2 oder mehr; das ist gewollt streng, weil der Modus gegen unbekannte Strategien bisher schwächer war.

**Folgen:** F1 bestanden → erster abschließender Generalisierungsnachweis auf einer unberührten Gruppe seit F23. F3 nicht bestanden → Modus bleibt
experimentell (er bleibt es in jedem Fall bis zu einer weiteren unabhängigen Gruppe). Ein nicht bestandenes Kriterium wird nicht durch Änderung der
Kriterien oder erneute Optimierung auf F25 umgedeutet; F25 ist nach der Auswertung verbraucht.

## 5. Rechenzeit, Abbruch, Schleifenschutz

Lauf mit 2.500 Händen ≈ 55–70 s, 3 Prozesse parallel. Entwicklung 40 Läufe (≈ 15 min), Wahl 30 Läufe (≈ 11 min), Finale 80 + 48 (+ 24 + 48)
Läufe (≈ 50–75 min). Fehler im Lauf: drei Versuche, danach entfällt der Seed für alle Helden. Während der finalen Läufe keine Änderung an Engine-
oder Testdateien (eigener Arbeitsbaum des eingefrorenen Commits). Höchstens zwei Entwicklungszyklen für D; bei Abbruch bleibt R.

## 6. Ergebnis der Entwicklung und Ergänzung vor dem Einfrieren (nach dev25)

dev25 (`tests/results/strategy-dev25.json`), Differenzen BB/100:

| Gruppe | D1 − R | D2 − R | R − 2.0.1 |
|---|---|---|---|
| D25 | −1,30 [−7,23; 4,61] | −5,63 [−12,10; 1,38] | +3,23 [−5,83; 12,88] |
| E (Gegner-KI) | −4,50 [−10,31; 0,35] | −8,12 [−15,50; −1,14] | +14,15 [6,52; 22,04] |

Regel aus §3: Keine Variante liegt auf D25 über R → **kein Kandidat, R bleibt**, der Wahlzyklus (sel25) entfällt. Auf der neuen Familie D25 zeigt
R keinen Rückstand gegen 2.0.1; der Rückstand auf Va23 (−25,3) hängt von der Gegnerfamilie ab.

**Prüfbefund B23-9 behoben** (`coach.js`, Equity je Kombination der gleichgewichtsnahen Range mit eigenem Zufallsstrom und festem Budgetanteil
75 %). Die Korrektur ändert die Monte-Carlo-Ströme **beider** Modi; der exploitative Modus ist damit nicht mehr bitgleich mit 2.3.1.
Zusätzliche Prüfungen in fin25 (Gegner-KI 2.2, ganzer Pool, Seeds 25651–25670, je 50.000 Hände, 2.3.1 aus `Sicherung_…_RC_2.3.1`):

| Kennung | Vergleich | Kriterium |
|---|---|---|
| E1 | Coach 2.3.2 gegen Coach 2.3.1 (exploitativ) | keine wesentliche Regression: untere Grenze > −5 BB/100 |
| G1 | gleichgewichtsnah 2.3.2 gegen 2.3.1 | keine wesentliche Regression: untere Grenze > −5 BB/100 |

F4 entfällt (kein neuer Kandidat); F3 prüft den Produktstand. P4N entfällt. Version 2.3.2.

## 7. Ergebnis der finalen Prüfung (nach den Läufen, Kriterien unverändert)

Plan fin25 im Arbeitsbaum des eingefrorenen Commits `6f4b42b`, 214 Läufe, 0 ungültige Entscheidungen, keine Wiederholung nötig. Auswertung aus
Rohdaten: `node tools/report-232.js` → `tests/results/report-232.json`.

| Kennung | Differenz BB/100 [95 %] | Nichtunterlegenheit (konservativ) | Urteil |
|---|---|---|---|
| F1 | −0,68 [−3,07; 1,70], 100.000 Hände | untere Grenze −4,09 > −5, p = 0,0065 ≤ 0,0125 | **bestanden** |
| F3 | +1,28 [−5,27; 8,11], 60.000 Hände | untere Grenze −7,46 > −8, p = 0,0194 ≤ 0,025 | **bestanden** |
| F2 | +13,63 [1,71; 25,67], 15.000 Hände | – | beschreibend: besser als 2.2.0 |
| E1 | −0,07 [−1,43; 1,31], 50.000 Hände | untere Grenze > −5 | keine wesentliche Regression |
| G1 | +0,33 [−0,73; 1,33], 50.000 Hände | untere Grenze > −5 | keine wesentliche Regression |
| K | Bias 2.3.2 −0,085 [−0,100; −0,070], 2.1.0 −0,083 | – | beschreibend: Unterschätzung auf allen Straßen, beide Versionen gleich |

Folgen nach §4: F1 bestanden → erster abschließender Generalisierungsnachweis seit F23 (nicht unterlegen, nicht belegt besser). F3 bestanden →
der Modus bleibt dennoch experimentell (Va23 belegt schwächer, Grenze knapp an δ). F25 ist verbraucht und gilt ab jetzt als Entwicklungsdatum.
