# Final Acceptance Test – PokerTrainer 2.3.2 (vorbereitet)

**Stand in fünf Zeilen** (Zahlen: `docs/TESTBERICHT_2.3.2.md`)
1. Release-Kandidat 2.3.2 auf `entwicklung-2.3`, Engine eingefroren `6f4b42b`; Sicherung des Vorgängers: Zweig `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1`.
2. Automatisch geprüft und bestanden: Build, 143 Node-, 53 Browser-, 3 Gedächtnis-, 18 PAI-Tests; auf der neuen versiegelten Gruppe F25 Coach und gleichgewichtsnah nicht unterlegen (Teil A).
3. Verbesserungen: B23-9 (gleichgewichtsnah unabhängig von Gegnerwerten), E23-12, N-1, deterministische Browsertests; Equity gegen fremde Strategien nicht verbessert.
4. Blocker für Go-live: dieser Test, Lizenz und Anbieterkennzeichnung (deine Entscheidung), ausdrückliche Go-live-Freigabe.
5. Öffentliche Seite unverändert 2.1.0; nichts wurde veröffentlicht.

**Prüfgegenstand:** Offline-Datei `dist/PokerTrainer_2.3.html` (Fußzeile **2.3.2**). Download:
`https://github.com/milkiasasmarome-eng/pokertrainer/raw/entwicklung-2.3/dist/PokerTrainer_2.3.html`, per Doppelklick öffnen. Alternativ das
Claude-Artefakt „PokerTrainer_Entwurf“, sofern dort Version 2.3.2 in der Fußzeile steht (Status: `docs/ABSCHLUSS_POKERTRAINER.md`).
Antwort je Bündel: „passt“ oder Fehler mit Nummer. Fehler werden behoben, das Bündel wiederholt und im Lernprotokoll vermerkt.

## Teil A – automatisch (nicht von Hand wiederholen)

Spielablauf, Beträge, Tipp-Modi, Tipp ≤ 2 s, keine Hand ohne „Nächste Hand“, Export/Import, beschädigte Dateien, Neustart und Wiederaufnahme,
Replayer, Benchmark-/Ereignisexport, Training, Quiz, Offline, PWA-Start, Einzeldatei, Update während einer Hand, ohne Sprachfunktion, zweiter Tab,
abgesicherter Start, Barrierefreiheit (WCAG 2.2 AA, Tastatur), Layout 320–1366 px, keine fremden Verbindungen, keine Skriptfehler, PAI-Schnittstelle,
Budget ≤ 5.000 Simulationen. Nachweise: `tests/e2e.js` (53 Tests), `tests/run.js`, `tests/e2e-gedaechtnis.js`, `tests/pai-integration.mjs`.

## Teil B – von Hand (etwa 45 Minuten)

| Nr. | Bereich | Du tust | Muss passieren |
|---|---|---|---|
| B1 | Spielgefühl, Bedienung | Offline-Datei öffnen, Fußzeile ansehen, 10 Hände mit Fold, Check, Call, Bet, Raise (Betrag eintippen) | Fußzeile 2.3.2; Ablauf flüssig, Beträge und Pot stimmen, nichts hakt |
| B2 | Coach-Qualität (exploitativ) | Im Modus „vorher“ fünf Tipps lesen, darunter einen Raise | Tipps sind verständlich und passen zur Lage; „Faustregel, kein Solver-Ergebnis“ sichtbar; bei Raise ohne Value „Der Raise gewinnt …“ |
| B3 | Gleichgewichtsnah | Strategie „Gleichgewichtsnah (experimentell)“ wählen, fünf Entscheidungen; Hilfe → Strategiemodi lesen | Modus ist als experimentell gekennzeichnet; Hilfe nennt Stärke gegen Computergegner und uneinheitliches Ergebnis gegen fremde Spielweisen; keine GTO-/Solver-Behauptung |
| B4 | Modus „nachher“ | Tipp-Modus „nachher“, eine Hand mit zwei eigenen Entscheidungen | Nach der ersten Aktion ein Urteil; bei der zweiten Entscheidung steht darüber „Urteil zur vorigen Entscheidung“, auch bei Tempo „sehr schnell“ (N-1) |
| B5 | Deutsche Systemstimme | Sprachausgabe an, drei Entscheidungen, zweimal schnell hintereinander handeln | Deutsche Stimme, Zahlen und Kartennamen verständlich; nur der jüngste Tipp wird gesprochen |
| B6 | Gedächtnis, Lernen | Tempo „schnell“, 30 Hände; Gegner mit Showdown anklicken; Fortschritt → Vorher-Nachher-Test starten und durchspielen | Gegnerwechsel nach 30 Händen; Bets mit Größe („Bet 3,00 (0,5 Pot)“); Test endet von selbst, Fortschritt zeigt den Vorher-Wert |
| B7 | Datenexport, PAI | Gegner → Datenbank exportieren; Handhistorie → „Export Ereignisse (PAI)“ | Zwei Dateien gespeichert; Meldung nennt die Zahl der Entscheidungen; keine Fehlermeldung |
| B8 | Smartphone | Offline-Datei auf dem Smartphone öffnen, eine Hand spielen | lesbar und bedienbar ohne Querscrollen, Knöpfe groß genug |
| B9 | Fehler- und Grenzfälle | Betrag „abc“ und einen Betrag über dem Stack eingeben; eine Textdatei als Sicherung importieren | jeweils Meldung, keine Aktion bzw. „Import abgelehnt“, Daten unverändert |
| B10 | Datenverarbeitung | Einstellungen → Daten ansehen; PRIVACY.md lesen | Daten bleiben im Browser; keine Konten, keine Verbindungen nach außen beschrieben und keine verlangt |
| B11 | Wiederherstellung | Datenbank exportieren, „Alle Daten löschen“ (mit Sicherung), exportierte Datei importieren | Nach Import derselbe Stand (Gegnerwerte, Handhistorie) |
| B12 | Offline | WLAN/Netz ausschalten, Offline-Datei neu öffnen, eine Hand spielen | Lädt und spielt ohne Netz, Tipp erscheint |
| B13 | Rückkehr zur vorherigen Version | `archiv/PokerTrainer_2.3.1.html` herunterladen und öffnen | Fußzeile 2.3.1, spielbar (Rückweg für den Entwicklungsstand) |

Abdeckung der 12 Bereiche: 1 Spielgefühl B1 · 2 Coach B2 · 3 Systemstimme B5 · 4 Modi B2, B3, B4 · 5 Gedächtnis/Lernen B6 · 6 Export/PAI B7 ·
7 Smartphone B8 · 8 Offline/PWA B12, C2 (PWA-Installation erst nach Go-live) · 9 Fehler-/Grenzfälle B9 · 10 Datenverarbeitung B10 ·
11 Verbrauchsgrenzen (unten) · 12 Wiederherstellung und Rückkehr B11, B13, Rückweg in Teil C.

Abbruch- und Verbrauchsgrenzen betreffen den Trainer nicht (keine kostenpflichtigen Dienste); der Langlauf-Schutz gilt nur für Entwicklungswerkzeuge.

## Teil C – nach Go-live-Freigabe (erst nach Veröffentlichung möglich)

| Nr. | Du tust | Muss passieren |
|---|---|---|
| C1 | Website mit Daten aus 2.1.0 öffnen | Hinweis auf neue Version, nach Bestätigung Neuladen, alle Daten erhalten (Format 3) |
| C2 | App installieren, Flugmodus, öffnen | Start ohne Internet, Fußzeile 2.3.2 |

Das CI prüft die Live-Seite automatisch (`tests/smoke-live.js`). **Rückweg:** Merge auf `main` mit `git revert` zurücknehmen → CI veröffentlicht
wieder 2.1.0 (`sicherung-2.1.0`); Daten bleiben (Format 3). Für den Entwicklungsstand: Zweig `Sicherung_PokerTrainer_2026-11-28_RC_2.3.1` bzw.
`archiv/PokerTrainer_2.3.1.html`.

Danach: „passt“ je Bündel, dann **Go-live-Freigabe** oder Fehlerliste. Lizenz und Anbieterkennzeichnung: `docs/ABSCHLUSS_POKERTRAINER.md` §F.
