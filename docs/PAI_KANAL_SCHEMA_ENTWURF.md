# Entwurf: Schema für den Empfehlungskanal „pai“ (Änderungsauftrag Punkt 8)

Status: **Vorschlag, nicht umgesetzt.** Eine Änderung an der öffentlichen Schnittstelle „PokerTrainer-Ereignisse“ (Schema 1) braucht die
Zustimmung des Auftraggebers und eine Abstimmung mit PAI. Stand 28.11.2026, Trainer 2.3.2, PAI `entwicklung/0.4.0` = `37ef67a`.

## Ausgangslage (beide Seiten geprüft)

- Trainer (`assets/js/engine/export.js`): schreibt `recommendations.pai = null`; `PT.events.validate` lehnt einen gefüllten Kanal ab.
- PAI (`src/data/adapters/pokertrainer-events.js`, Zeilen 33 und 62): kennt nur die Kanäle `pokertrainer-coach` und `pai` und lehnt eine
  Trainer-Datei mit gefülltem Kanal `pai` ab („wird nur von PAI selbst geschrieben, nie in der Trainer-Datei“).
- Beide Seiten sind damit **konsistent**: Der Kanal ist reserviert, es gibt keinen Datenfluss PAI → Trainer.

## Vorschlag

1. Die Trainer-Datei bleibt unverändert (Kanal `pai` = `null`, Schema 1). Kein Feld wird entfernt oder umgedeutet.
2. PAI schreibt eine **eigene Ableitungsdatei** „PokerTrainer-Ereignisse“ mit `schemaVersion: 2`, in der nur `recommendations.pai` gefüllt ist.
   Alle übrigen Felder sind byte-gleich zur Quelldatei; `source.contentHash` verweist auf deren Prüfsumme.
3. Inhalt des Kanals (Positivliste, keine weiteren Felder):

| Feld | Typ | Bedeutung |
|---|---|---|
| `engine` | `"pai"` | fest |
| `softwareVersion` | Text ≤ 40 | z. B. `0.4.0` |
| `commit` | 40 Hex-Zeichen | PAI-Commit der Rechnung |
| `modelVersion` | Text ≤ 40 | z. B. `pai-040` |
| `action` | `{ type, amount \| null }` | `type` ∈ fold, check, call, bet, raise; `amount` = Gesamteinsatz der Straße in Chips |
| `equity` | Zahl 0–1 oder `null` | eigene Equity-Schätzung |
| `alternatives` | Liste ≤ 6 von `{ type, amount, ev }` | EV in Chips relativ zum Fold |
| `basis` | `"observed"` | PAI bestätigt, nur `observed` gelesen zu haben |

4. Der Trainer liest eine solche Datei nur zur Anzeige im Replayer (nie in Coach oder Bewertung). `PT.events.validate` prüft dann: Schema 2,
   Prüfsumme der Quelle, Positivliste, Wertebereiche; jede abweichende Datei wird mit Meldung abgelehnt.
5. Tests: Negativtests für zusätzliche Felder, verdeckte Karten, Seeds, zu große Texte, falsche Prüfsumme; beidseitig dieselben Beispieldateien.

## Offene Entscheidung

[OFFEN: Soll die Anzeige von PAI-Empfehlungen im Trainer kommen? Wenn ja, wird dieser Entwurf zum Auftrag an beide Projekte.]
