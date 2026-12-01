# Denkpause

Eine Handy-App (Web-App, offline-fähig) für 20 Minuten am Tag: Wortschatz, Sprachgefühl, Logik,
Entscheiden, Selbsteinschätzung und Strategie. Ohne Konto, ohne Server, ohne Kosten.

## Grundsatz

Allgemeines Gehirnjogging (Reaktionstests, n-back usw.) macht vor allem im geübten Spiel besser,
kaum darüber hinaus (Simons u. a. 2016, *Psychological Science in the Public Interest*;
Sala & Gobet 2017). Darum übt die App **direkt** die Zielfähigkeiten und nutzt dafür gut belegte
Lernprinzipien. Was keinen Lernnutzen hat, fehlt absichtlich: Gehirnalter, IQ-Werte, Bestenlisten.

| Bereich | Mechanik | Beleg |
|---|---|---|
| Wortschatz (105 Wörter) | Abruf in beide Richtungen, Leitner-Wiederholung nach 1/3/7/16/35/90 Tagen, Fehler kommen in derselben Runde nochmal | Testing-Effekt (Roediger & Karpicke 2006), Spacing (Cepeda u. a. 2006) |
| Sprachgefühl (40 Aufgaben) | Verwechslungspaare (scheinbar/anscheinend, effizient/effektiv …) und klares Formulieren, jeweils mit Begründung | Abruf und Feedback mit Erklärung |
| Logik (Generator) | Gültig oder nicht? Schlussformen, Wenn-dann, Oder, „Glaube gegen Logik“, Denkfallen mit Zufallszahlen; häufige Fehlerformen kommen öfter | Explizites Training kritischen Denkens (Abrami u. a. 2015) |
| Entscheiden (Generator) | Erwartungswert, Bayes (Treffer oder Fehlalarm), Prozent gegen Prozentpunkte, relatives Risiko, Spielerfehlschluss | Natürliche Häufigkeiten (Gigerenzer & Hoffrage 1995; Sedlmeier & Gigerenzer 2001) |
| Wie sicher? (65 Fakten + Generator) | Stimmt/stimmt nicht plus Sicherheit 50–99 %, Brier-Punkte, Kalibrierungstabelle | Kalibrierungs- und Wahrscheinlichkeitstraining (Mellers u. a. 2014) |
| Strategie (Generator) | Steine-Duell mit wechselnden Regeln (Rückwärtsdenken), Code knacken mit Anzeige der Restmöglichkeiten (Hypothesen prüfen) | Allgemeiner Transfer **nicht belegt**; lehrt zwei Prinzipien, die man bewusst übertragen kann |

Die Schwierigkeit (Logik, Entscheiden, Duell, Code) passt sich in 5 Stufen an: nach je 8 Aufgaben
geht es bei mindestens 7 richtigen hoch und bei höchstens 5 richtigen runter. Ziel sind etwa 75–85 % richtig
(Wilson u. a. 2019, „Eighty Five Percent Rule“).

Die Belege stammen aus dem Fachwissen des Modells und wurden **nicht live gegengeprüft**
(Fable-Planer war am 01.12.2026 gesperrt). Bei Bedarf nachprüfen.

## Dateien

- `index.html`: die ganze App (Inhalte, Logik, Oberfläche)
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: Installation als App und Offline-Betrieb
- `_werkzeug/icons.py`: erzeugt die Icons neu (`python _werkzeug/icons.py`)
- `_werkzeug/selftest.js`: prüft alle Generatoren (Anleitung oben in der Datei)

## Lokal starten

```
python -m http.server 8765
```
Dann http://localhost:8765 öffnen.

## Aufs Handy

Kostenlos über **GitHub Pages**: öffentliches Repo, Pages einschalten, dann auf dem Handy die URL öffnen
- Android (Chrome): Menü ⋮ → „App installieren“
- iPhone (Safari): Teilen → „Zum Home-Bildschirm“

App Store (99 $/Jahr) und Google Play (25 $ einmalig) kosten Geld und bringen für eine
Offline-Web-App keinen Vorteil. Für Android ließe sich später kostenlos eine APK bauen (PWABuilder).

Der Fortschritt liegt im Speicher des Browsers auf dem Gerät. Sichern und umziehen geht unter
Fortschritt → Daten sichern.

## Erweitern

Neue Wörter: eine Zeile `Wort|Bedeutung|Beispielsatz` in `WORDS`. Neue Sprach-Aufgaben in `SPR`
(`Satz mit ___|richtig|falsch|Erklärung` oder `=besser|schlechter|Erklärung`). Neue Fakten in `FACTS`
(`W|…|Erklärung` oder `F|…|Erklärung`). Die IDs hängen am Text, deshalb bleibt der Fortschritt erhalten.
Nach Änderungen den Cache-Namen `C` in `sw.js` hochzählen (`denkpause-v3` …).
