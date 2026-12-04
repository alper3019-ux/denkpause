# Denkpause

Eine Lernkartei fürs Handy: Wörter, Denkfehler, Logik und Schätzen, 10 bis 30 Minuten am Tag.
Läuft als Web-App offline, ohne Konto und ohne Server. Alles bleibt auf dem Gerät.

## Was drin ist

| Bereich | Inhalt | Aufgabe |
|---|---|---|
| Wörter | 365 Bildungs- und Fremdwörter mit Wortart, Bedeutung und Beispielsatz aus dem Alltag | Bedeutung zum Wort, Wort zur Bedeutung, Lücke, passender Satz, Zuordnen, Eintippen, Aufdecken |
| Feinheiten | 70 Wortpaare, die oft verwechselt werden | Lücke füllen, mit Begründung |
| Was ist faul? | 72 Aussagen zu 8 Denkfehlern, davon 24 saubere Argumente, und 8 Merkkarten | Denkfehler erkennen und benennen |
| Logik | 10 Stufen, 16 Denktricks, Generator | Folgt der Schluss zwingend? Dazu Schaltungen, Kartenregel, Lügner- und Sitzreihen-Rätsel |
| Denkfallen | 10 Stufen, 16 Denktricks | Aufgaben mit naheliegender falscher Antwort |
| Entscheiden | 10 Stufen, 13 Denktricks, Generator | Erwartungswert, Treffer oder Fehlalarm (Häufigkeitsbaum), Prozentpunkte, versunkene Kosten, Median, Zurück zur Mitte und mehr |
| Wie sicher bist du? | 65 Fakten und erzeugte Rechenaussagen | Stimmt oder nicht, dazu die eigene Sicherheit in Prozent |
| Überschlagen | 40 Mengen mit Quelle und 8 Rechenvorlagen | 10 Chips auf 5 Bereiche verteilen |
| Spiele | Detektiv-Rätsel, Steine-Duell, Code knacken | je eines pro Runde, im Wechsel |

Jede Runde mischt drei Blöcke: Wörter und Feinheiten am Stück, dann gemischte Denkaufgaben,
dann Einschätzen und ein Spiel. Wörter, Feinheiten und Denkfehler wandern als Karten durch einen
Karteikasten mit den Fächern Heute, 1, 3, 7, 16, 35 und 90 Tage. Wer falsch antwortet, bekommt die
Karte in derselben Runde noch einmal. Alle Bereiche außer Wörtern und Feinheiten haben 10 Stufen mit
festem Ziel, meist 8 von 10 richtig. Jede Stufe bringt neue Denktricks: erst ein Versuch ohne Wertung,
dann die Merkkarte, dann Aufgaben. Gelernte Tricks kommen in der täglichen Runde wieder.

## Was belegt ist und was nicht

Die App zeigt dieselbe Übersicht unter „Warum das wirkt“. Jede Quelle mit Lesetiefe und Prüfvermerk
steht in [QUELLEN.md](QUELLEN.md).

| Baustein | Stand | Kurz |
|---|---|---|
| Abrufen statt Lesen | belegt | Roediger & Karpicke 2006 |
| Kein Gehirntraining | belegt | Simons u. a. 2016; Sala & Gobet 2017 |
| Verteilt wiederholen | eingeschränkt | Cepeda u. a. 2006; die Abstände 1 bis 90 Tage sind eine Startannahme |
| Mischen | eingeschränkt | Brunmair & Richter 2019; bei Wörtern ein Nachteil, deshalb am Stück |
| Stufen mit festem Ziel | eingeschränkt | Wilson u. a. 2019, ein Computermodell, kein Versuch mit Menschen |
| Länge selbst wählen | eingeschränkt | Patall u. a. 2008 |
| Merkkarte vor neuem Denkfehler | eingeschränkt | Heijltjes u. a. 2014 |
| Erst probieren, dann der Trick | eingeschränkt | Richland, Kornell & Kao 2009, an Fakten aus Texten geprüft, kaum an Denkaufgaben |
| Glaube gegen Logik | eingeschränkt | Evans u. a. 1983; Ball 2013 |
| Wie sicher bist du? | eingeschränkt | Lichtenstein & Fischhoff 1980; Punkteregel: Brier 1950 |
| Überschlagen mit Bereichen | eingeschränkt | Haran, Moore & Morewedge 2010; die Chip-Fassung ist ungetestet |
| Häufigkeitsbaum | eingeschränkt | Gigerenzer & Hoffrage 1995; Sedlmeier & Gigerenzer 2001 |
| Wörter, Aufdecken, Eintippen | eingeschränkt | Webb 2008, 2009; Smith u. a. 2013; Yu u. a. 2025; Rawson & Dunlosky 2007 |
| Was ist faul? | eingeschränkt | Erkennen wird geübt, Wirkung im Alltag nicht sicher belegt |
| Detektiv, Duell, Code | nicht belegt | zur Abwechslung da, ohne Versprechen |
| Feinheiten | nicht belegt | Treffer bei späteren Wiederholungen zeigt die App unter „Fortschritt“ |

Bewusst weggelassen: Reaktionstests, „Gehirnalter“, IQ-Werte, Bestenlisten.

## Dateien

- `index.html`: die ganze App mit allen Inhalten
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: Offline-Betrieb und Installation
- `fonts/`: Nunito (SIL Open Font License, siehe `OFL.txt`)
- `_werkzeug/selftest.js`: Selbsttest, `node _werkzeug/selftest.js`
- `_werkzeug/bauen.js`: schreibt die Inhalte aus lokalen Entwurfsdateien in `index.html` und prüft sie
- `_werkzeug/icons.py`: erzeugt die Symbole neu, `python _werkzeug/icons.py`

Der Selbsttest spielt jede Aufgabe aller Bereiche durch, löst 3.000 Detektiv-Rätsel per Brute Force
auf Eindeutigkeit, prüft die Planung einer Runde, die Datenübernahme aus älteren Versionen und ob
jedes Zeichen in den eingebundenen Schriften vorhanden ist.

## Lokal starten

```
python -m http.server 8767
```

Dann http://localhost:8767 öffnen.

## Aufs Handy

Die App liegt kostenlos auf GitHub Pages. Auf dem Handy die Adresse öffnen, dann:

- Android (Chrome): Menü, „App installieren“
- iPhone (Safari): Teilen, „Zum Home-Bildschirm“

Der Fortschritt liegt im Speicher des Browsers. Sichern und umziehen geht unter
Fortschritt, „Daten sichern“.

## Ändern

Die Seite selbst lädt das Handy immer zuerst aus dem Netz, Änderungen an `index.html` kommen also
beim nächsten Öffnen an. Ändern sich Schriften oder Symbole, den Namen `C` in `sw.js` hochzählen
(`denkpause-v3`, `denkpause-v4`, …), damit der Offline-Speicher neu gefüllt wird.
