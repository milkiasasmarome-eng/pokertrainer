# Interne Prüfung 2.3.2 – ausdrücklich NICHT unabhängig

Durchgeführt vom Entwickler selbst (dieselbe Sitzung, die den Code geändert hat). Unabhängige KI-Prüfagenten wurden **nicht** gestartet: Der
Verbrauch von Nutzungskontingent ist von hier aus weder messbar noch begrenzbar, und der Auftrag verbietet verbrauchsrelevante Ausführungen ohne
belastbare Prognose und Obergrenze. Für eine externe Prüfung liegt `EXTERNER_PRUEFPROMPT.md` bereit.

Geprüfter Stand: eingefroren `6f4b42b` (Engine), danach Oberfläche (`app.js`, IP-13), Tests und Doku; Testlauf am Code-Stand `3be1def`. Schweregrade: hoch / mittel / gering / Hinweis.

| Nr. | Bereich | Befund | Schwere | Status |
|---|---|---|---|---|
| IP-1 | Tests | `tests/unit/pruefung-23.js` C23-6: erste Prüfung war eine Tautologie (`… ? true : true`); D-11 und B23-1 übersprangen sich bei nicht erreichbarem Spot still mit `ok(true)` | mittel | behoben: echte Prüfung, Überspringen ist jetzt ein Fehler (beide Spots heute erreichbar, nachgeprüft) |
| IP-2 | Statistik / P4 | Die P4-Frage wurde viermal getestet (P4, P4', P4-gesamt, P4R). P4R prüft einen **neuen** Kandidaten auf frischen Seeds und ist für sich gültig; die Kandidatenwahl lief auf Tr23/Va23 (dieselbe Generatorfamilie synth23). Eine Wahl- und eine Prüfgruppe aus derselben Familie belegen keine Generalisierung über Familien | mittel | adressiert durch F3 auf der neuen, versiegelten Familie synth25 |
| IP-3 | Statistik | Gepaarte Läufe teilen nur die Karten; sobald Helden verschieden handeln, laufen Gegnerentscheidungen auseinander. Bootstrap über 500er-Blöcke nimmt Austauschbarkeit innerhalb eines Laufs an (Autokorrelation früher ≈ −0,03 geprüft) | gering | dokumentiert, unverändert |
| IP-4 | Statistik | Synthetische Gegner sind sehr ausnutzbar (alle Helden +80 bis +180 BB/100). Generalisierungstests messen Robustheit gegen **ausnutzbare** unbekannte Strategien, nicht gegen starke | mittel | als Grenze im Testbericht genannt |
| IP-5 | Mathematik | B23-9-Korrektur senkt die Monte-Carlo-Stichprobe für die gleichgewichtsnahe Range auf 75 % des bisherigen Anteils (Rauschen ≈ +15 % Standardfehler je Kombination) | gering | gemessen in E1/G1 |
| IP-6 | Mathematik | Die Equity-Unterschätzung gegen unbekannte Strategien ist eine Fehlspezifikation auf Populationsebene; zwei Hypothesen widerlegt | mittel | offen, dokumentiert (Kriterien §2) |
| IP-7 | Architektur | `tests/strategy/compare.js` lädt Engine-Dateien je Lauf neu; ein Ändern der Dateien während eines Laufs verfälscht Ergebnisse. Finale Läufe deshalb im eigenen Arbeitsbaum `wt-fin25` | gering | eingehalten |
| IP-8 | Tests | Drei Browsertests hingen davon ab, dass die erste Hand eine eigene Entscheidung enthält (Ursache: Testimplementierung, kein Produktfehler) | mittel | behoben: fester Seed 2, Held UTG, durch Node-Test abgesichert |
| IP-9 | Tests | Übrige Browsertests suchen über 6–12 Hände eine Lage (Wahrscheinlichkeit eines Fehlschlags < 10⁻³) | Hinweis | belassen |
| IP-10 | Qualitätsbewertung | Teilnoten der Matrix sind Expertenurteile; objektiv belegt sind nur Teile (siehe Testbericht §7) | mittel | alternative, messbasierte Bewertung ergänzt |
| IP-11 | Datenintegrität / PAI | PAI-Kanal „pai“ auf beiden Seiten konsistent reserviert; kein Datenfluss PAI → Trainer | Hinweis | Entwurf `docs/PAI_KANAL_SCHEMA_ENTWURF.md` |
| IP-12 | Bedienbarkeit | E23-12 Urteil im Modus „nachher“ | gering | behoben, Browsertest ergänzt |
| IP-13 | Bedienbarkeit (N-1) | Modus „nachher“: Trifft das Urteil erst ein, wenn der Held schon wieder am Zug ist, wurde das Tippfeld nicht neu gezeichnet („Das Urteil erscheint …“ trotz vorliegendem Urteil). Bestand seit vor 2.3.1; gefunden durch einen sporadischen Browsertestfehler mit Zustandsdiagnose | gering | behoben (`app.js`, nur Anzeige, keine Sprachausgabe), Browsertest mit verzögerter Analyse, rot vor der Korrektur |
| IP-14 | Tests | Die Umstellung des PWA-Update-Tests auf den festen Seed (neuer Tisch) brach die Erwartung „Handnummer = Zahl gespeicherter Hände“; zudem ließ ein Fehler im Test „nachher“ den Modus stehen und erzeugte fünf Folgefehler; im CI (Läufe zu `c593225`, `62f2709`) außerdem „Neuladen während einer laufenden Hand“ rot, weil der Test nach dem festen Seed neu lud, bevor der Handstart gespeichert war | mittel | behoben: Hände vor dem neuen Tisch mitgezählt; Modus wird im Fehlerfall zurückgestellt; Neuladen-Test wartet auf ausstehende Schreibvorgänge (`flushWrites`, wie der Neuladen-Knopf); Kürzeltest „F“ (`pruefung-cd.js`) mit festem Seed statt zufälliger Lage |

Nicht geprüft: Screenreader, deutsche Systemstimme, echte Mobilgeräte, Lernwirkung.
