# Änderungsauftrag an das PAI-Projekt (Adaptive Poker Intelligence)

## Stand 28.11.2026 (PokerTrainer 2.3.2): Prüfung gegen PAI `entwicklung/0.4.0` = `37ef67a`

Neuer PAI-Stand seit der letzten Prüfung: `entwicklung/0.4.0` von `f4990fe` auf `37ef67a718fff51cc70b99a4a415fb54f7fca241` (0.4.0-dev,
Abschlusstest, Qualitätsbericht); während der Runde weiter auf `528abf18ab72a2ad4bda4eebd78b8a2346142ad3` (0.5.0-dev). Das PAI-Repository wurde
nicht verändert.

**Ergebnis gegen den Trainer-Code-Stand `3be1def` (2.3.2):** `tests/pai-integration.mjs` 18/18 gegen `37ef67a` und gegen `528abf1`; PAI-eigener
Test `compat-pokertrainer.mjs` je 18 bestanden, 1 beschreibend, 0 Fehler (`tests/results/pai-compat-E232.json`, `tests/results/pai-compat-E232-pai528abf1.json`).
Punkt 6 ist auch in `528abf1` offen (`docs/DATENBANKSCHEMA.md` ohne Abschnitt zur Importquelle PokerTrainer).

### Direkt ausführbarer Auftrag an die PAI-Entwicklung (offen)

1. **Punkt 6 – Dokumentation der Importquelle** (`docs/DATENBANKSCHEMA.md`, Abschnitt Importquellen): ergänzen, dass `src/data/adapters/pokertrainer.js`
   „PokerTrainer-Backup“ Version 2 und 3 liest, Version ≥ 4 ablehnt, Trainingshände (`training` ≠ null) auslässt und je Hand nur die Felder aus
   `HAND_KEYS` (`src/data/hand.js`) bildet; ausdrücklich nie übernommen: `seed`, `no`, `tseed`, `session`, `decisions`, `training`, `payload.table`,
   `settings`, `learning`, `opponents`, `halfLife`. Abnahme: Abschnitt vorhanden; `npm test` grün.
2. **Punkt 8 – Kanal „pai“:** keine Änderung ohne gemeinsame Entscheidung. Vorschlag: `docs/PAI_KANAL_SCHEMA_ENTWURF.md` im PokerTrainer-Repository.
   Bis dahin bleiben beide Seiten wie heute (Trainer schreibt `null`, PAI lehnt gefüllten Kanal in Trainer-Dateien ab).
3. **Gegenprüfung:** `PT_DIR=<Klon des Trainers am Commit 3be1def oder später> PT_LABEL=E232 node tests/compat-pokertrainer.mjs` ausführen und das Ergebnis
   mit `tests/results/pai-compat-E232.json` im Trainer-Repository vergleichen (gleiche Zahl bestandener Fälle, 0 Fehler).

Die Echtzeit-Schnittstelle `pai-events-v1` (Trainer-Zweig `pai-schnittstelle-2.1`, PR #1, PAI-Patch `docs/patches/pokertrainer-2.3.0-pai-schnittstelle.patch`)
ist **nicht** Teil dieses Auftrags und wurde nicht übernommen; Status: Entwurf, nicht in 2.2/2.3 enthalten.

---

## Stand 28.11.2026 (PokerTrainer 2.3.1): Prüfung gegen PAI 0.4.0-dev

Geprüft gegen https://github.com/milkiasasmarome-eng/Assist, Zweig `entwicklung/0.4.0`, Commit `f4990fee0e41efc94c31aa123e3d76db42734584`
(Version `0.4.0-dev`). Trainer: Commit `6d6e575` (2.3.1, eingefrorener Stand). Weitere PAI-Zweige: `main` = `referenz/v0.1.0` (`1b0c4da`),
`referenz/v0.2.0` (`8f64825`), `referenz/v0.3.0` = `referenz/v0.3.1-kandidat` (`9ba0f89`). Das PAI-Repository wurde nicht verändert.

| Punkt | Inhalt | Stand in PAI f4990fe | Nachweis |
|---|---|---|---|
| 1 | Format 2 und 3 lesen, Version 4 ablehnen | **erledigt** | `tests/pai-integration.mjs` 18/18 (`tests/results/pai-integration.json`), PAI-Test K1 |
| 2 | Positivliste je Hand, nie Seed/Handnummer/Sitzung/Bewertungen | **erledigt** (`HAND_KEYS` in `src/data/hand.js`, Neuaufbau in `convertHand`) | Trainer-Test „Keine Datenleckage nach PAI“, PAI-Test K4 |
| 3 | Trainingsszenarien nicht übernehmen | **erledigt** (Hände mit `training` ≠ null werden übersprungen und gezählt) | Trainer-Test „Änderungsauftrag Punkte 1 und 3“ (5 von 5 ausgelassen) |
| 4 | `shown` nur für Plätze am Showdown | **erledigt** | Trainer-Test „PAI: validateHand lehnt Karten gefoldeter Spieler ab“ (0 von 5 angenommen) |
| 5 | Testfälle | **erledigt** (`tests/unit/v04-integration.test.js`, `tests/compat-pokertrainer.mjs`) | PAI-Kompatibilitätstest gegen Trainer 6d6e575: 18 bestanden, 1 beschreibend, 0 Fehler (`tests/results/pai-compat-E231.json`) |
| 6 | Dokumentation der Importquellen | teilweise: `docs/INTEGRATION_BERICHT_0.4.md` beschreibt Version 3; `docs/DATENBANKSCHEMA.md` nennt die Versionen nicht ausdrücklich | – |
| 7 | Unabhängigkeit | **erfüllt** (PAI-Tests U1–U3, K9: kein Trainer-Code im PAI-Prozess, keine Coach-Werte in der PAI-Eingabe) | PAI-Test U1–U3 |
| 8 | Schema für den Kanal `pai` | **offen**, getrennt; PAI schlägt im Zweig `pai-schnittstelle-2.1` (Trainer-PR #1) eine Echtzeit-Schnittstelle `pai-events-v1` vor, die in 2.2/2.3 nicht enthalten ist | – |

Offene Bitte an PAI (neu): Punkt 6 in `docs/DATENBANKSCHEMA.md` ergänzen. Ob der Trainer die Echtzeit-Schnittstelle aus `pai-schnittstelle-2.1` bzw.
`docs/patches/pokertrainer-2.3.0-pai-schnittstelle.patch` übernimmt, ist eine gesonderte Entscheidung des Auftraggebers (neue Funktion, eigener
Auftrag; nicht Teil von 2.3.1).

---

## Ursprünglicher Auftrag (Stand 27.11.2026, gegen PAI 0.1.0)

Stand: 27.11.2026. Geprüft gegen https://github.com/milkiasasmarome-eng/Assist, Zweig `main`, Commit `1b0c4da` (Version 0.1.0, letzter Stand
vom 26.11.2026). Das PAI-Repository wurde nicht verändert.

## Anlass

PokerTrainer schreibt seit 2.1.0 Sicherungen im Format „PokerTrainer-Backup“ Version 3. PAI 0.1.0 lehnt sie ab:
`Nicht unterstützte Version 3 (unterstützt: 2)` (`src/data/adapters/pokertrainer.js`, Zeile 24).

## Was sich zwischen Version 2 und 3 geändert hat

| Teil | Version 2 | Version 3 |
|---|---|---|
| Kopf | `format`, `version`, `app`, `exported`, `checksum`, `payload` | zusätzlich `halfLife` (Halbwertszeit des Gegnergedächtnisses, Zahl 1–100.000) |
| `payload.hands[]` | Hand-Datensatz `v: 1` | **unverändert** `v: 1` |
| `payload.opponents[]` | Langzeitwerte, Aktionszähler `agg` | zusätzlich Kurzzeitwerte; seit 2.3 Bet-Größen in aufgedeckten Blättern („Bet 3,00 (0,5 Pot)“) |
| Lerndaten | wie bisher | seit 2.2 zusätzlich Feld `pp` (Vorher-Nachher-Test) |

PAI liest nur `payload.hands`. Für PAI ändert sich der Inhalt also nicht, nur die Kopfversion.

## Auftrag

1. In `src/data/adapters/pokertrainer.js` die Versionsprüfung ersetzen:
   ```js
   if (![2, 3].includes(json.version)) throw new Error(`Nicht unterstützte Version ${json.version} (unterstützt: 2, 3)`);
   ```
   Unbekannte Versionen (z. B. 4) bleiben abgelehnt.
2. **Positivliste je Hand** (Prüfbefund E23-1): übernommen werden nur `id`, `v`, `ts`, `sb`, `bb`, `button`, `seats` (Platz, Spieler-ID, Name, Startstack),
   `heroSeat`, `hero` (eigene Karten), `actions`, `board`, `shown`, `won`, `returned`, `rake`, `showdown`. **Nie übernehmen:** `seed`, `no`, `tseed`,
   `session`, `decisions`, `training`, sowie aus der Sicherung `payload.table`, `settings`, `learning`, `opponents`, `halfLife`. Aus Tisch-Seed und
   Handnummer lassen sich alle verdeckten Karten nachbauen, auch künftiger Hände. Test: kein `pai.hand` enthält eines dieser Felder.
3. **Trainingsszenarien** (E23-3): Hände mit `training` ≠ null stammen aus geskripteten Übungen (Gegner nach Drehbuch). Nicht übernehmen oder als
   eigene Herkunft (`origin: 'scenario'`) kennzeichnen und vom Gegnergedächtnis ausschließen. Test mit Szenariohänden.
4. **Aufgedeckte Blätter** (E23-2): `validateHand` lehnt `shown` für Plätze ab, die vor dem Showdown gefoldet haben.
5. Testfälle: Version 3 wird gelesen (gleiche Händezahl, keine Fehler); Version 2 bleibt lesbar; Version 4 wird mit Meldung abgelehnt; Punkte 2–4.
6. Dokumentation: in PAIs README bzw. `docs/DATENBANKSCHEMA.md` (Abschnitt zu den Importquellen) „PokerTrainer-Backup Version 2 und 3“ und die
   Positivliste ergänzen.
7. Unverändert lassen: eigene Bewertung, eigene Equity und Kennzahlen, keine Übernahme von Coach-Bewertungen des Trainers.
8. Später, getrennt: Für den Kanal `pai` im Ereignisstrom gibt es noch kein Schema; der Trainer lehnt einen gefüllten Kanal derzeit ab (E23-4).
   Ein gemeinsames Schema wird erst festgelegt, wenn PAI Empfehlungen in den Strom schreiben soll.

## Nachweis auf Seiten des Trainers

`tests/pai-integration.mjs`, Fall „Nach Änderungsauftrag (Kopie von PAI)“: Eine temporäre Kopie von PAI mit genau dieser Änderung liest
60 von 60 Händen aus einer Sicherung Version 3 und lehnt Version 4 ab. Das PAI-Repository selbst bleibt unberührt.
Die Punkte 2–4 prüft der Trainer auf seiner Seite (`tests/pai-integration.mjs`: keine verbotenen Felder in den umgewandelten Händen, `shown` nur für
Plätze am Showdown, Szenariohände gekennzeichnet); ob PAI sie selbst durchsetzt, zeigt erst PAIs eigener Test nach dem Auftrag.

## Unabhängigkeit

Beide Systeme rechnen weiter getrennt: eigene Handbewertung, Equity, Kennzahlen und Empfehlungen. Der Trainer füllt im Ereignisstrom nur den Kanal
`pokertrainer-coach`; der Kanal `pai` bleibt leer, bis PAI ihn selbst füllt.
