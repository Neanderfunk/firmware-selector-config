# Firmware-Selector: unsere Konfiguration

Die lokale Konfiguration des Community-Downloaders
**https://routersoftware.neanderfunk.de** (bis 07.11.2026 routersoftware.ffnef.de, bleibt als 301) (gluon-firmware-selector).

Der Upstream-Code liegt getrennt davon in
[Neanderfunk/gluon-firmware-selector](https://github.com/Neanderfunk/gluon-firmware-selector),
dort steht der Zweig `main` seit dem 06.10.2026 auf dem aktuellen Upstream.
Diese Trennung ist der Zweck der beiden Repos: Upstream bleibt unberührt und
nachziehbar, unsere Anpassungen leben hier.

## Warum es dieses Repo gibt

**Der ausgelieferte Stand lag in keinem Zweig irgendeines Repos.** Jede
Änderung am Server war damit unwiederbringlich. Das war der dringende Teil
einer Übergabe der Content-Session vom 01.10.2026 und ist mit dem ersten
Commit hier erledigt.

## Wie es auf den Server kommt

Ein Klon von Hand, den Rest macht das Skript. Als root auf dem
Firmware-Server:

    cd /var/www
    git clone https://github.com/Neanderfunk/firmware-selector-config.git selector-config
    sh selector-config/deploy.sh

Das Skript klont dann den Upstream daneben, aktualisiert den schon
vorhandenen Konfigurations-Klon und setzt die Symlinks. Ab da genügt für jede
Aktualisierung:

    sh /var/www/selector-config/deploy.sh

**Voraussetzungen:** `git` auf dem Server und ausgehendes HTTPS zu
`github.com`. **Zugangsdaten braucht es nicht** -- beide Repos sind
öffentlich, lesender Zugriff geht ohne Konto. Geschrieben wird von dort nie.

**Wenn der Server nicht ins Internet darf**, dann die beiden Klone woanders
anlegen (zum Beispiel auf dem Jumphost) und als Ganzes übertragen:

    rsync -a --delete --rsync-path='sudo rsync' \
          selector-upstream selector-config benutzer@server:/var/www/
    ssh benutzer@server sudo sh /var/www/selector-config/deploy.sh

Ein **root-Login per ssh gibt es auf unseren Maschinen nicht**, deshalb der
persönliche Benutzer plus `sudo`; `--rsync-path` ist der Weg, mit dem rsync
trotzdem nach `/var/www` schreiben darf. Wer schon als root auf der Maschine
sitzt, nimmt die Befehle ohne diesen Vorspann.

Die `.git`-Verzeichnisse kommen dabei mit, `git pull` funktioniert also später
auch dort, sobald der Weg frei ist.

## Ausliefern: vier Klone, der Webroot ist nur Symlinks

`deploy.sh` baut den Webroot aus **vier Git-Klonen**:

    /var/www/selector-upstream/        Klon 1, Code (Zweig main)
    /var/www/selector-config/          Klon 2, dieses Repo
    /var/www/selector-pictures/        Klon 3, freifunk/device-pictures
    /var/www/selector-anleitungen/     Klon 4, gluon-rampe-installer
    /var/www/routersoftware.ffnef.de/  Symlinks + images/

Der Webroot enthält danach **keine Datei mehr, nur Symlinks** -- und
`images/`. Der Sinn: in jedem Klon läuft `git pull` ohne Konflikt, weil
keine ausgelieferte Datei im Arbeitsbaum überschrieben wird. Gearbeitet wird
nur im Repo, nie im Webroot.

    sh deploy.sh                       # Vorgabe /var/www/routersoftware.ffnef.de
    sh deploy.sh /pfad/zum/webroot

Das Skript ist mehrfach aufrufbar: vorhandene Klone werden aktualisiert, die
Symlinks neu gesetzt.

**`images/` fasst das Skript bewusst nicht an** -- weder anlegen noch löschen.
Dort liegen die Firmware-Dateien beziehungsweise die Symlinks darauf. Fehlt
das Verzeichnis, warnt das Skript und macht sonst nichts.

**Voraussetzung in nginx:** `disable_symlinks` darf nicht gesetzt sein, sonst
liefert der Server 403 statt der Dateien.

### Die Werkzeuge kommen mit

`deploy.sh` legt zusätzlich Zeiger auf alle ausführbaren Dateien aus
`werkzeug/` nach `/usr/local/sbin`. Die liefern nichts aus, sie laufen auf dem
Server und werden von Hand aufgerufen: Versionsstände holen, Manifestlücken
suchen, Cudys Zwischenfirmware spiegeln, ein neues Firmware-Release
einspielen (`release-einspielen.sh`, Hilfe mit `--help`).

    ssh firmware6.ffnef.de cudy-zwischenfirmware-spiegeln.py

**Warum nicht `~/.local/bin`:** so ein Aufruf startet keine Login-Shell, und
die liest kein `.profile`. Ein Zeiger im Home wäre damit unsichtbar, obwohl
`which` im interaktiven Login ihn findet -- ein Fehlerbild, das man zweimal
sucht. Mit `WERKZEUGBIN=` (leer gesetzt) bleibt das Verknüpfen aus.

Weil `/usr/local/sbin` geteilt ist, entfernt das Skript dort nur Zeiger, die
**in unser `werkzeug/` gehen und ins Leere laufen**. Fremde Zeiger und echte
Dateien bleiben unberührt.

**Fremdpakete braucht keines der Werkzeuge**, und das ist beim Cudy-Spiegel
teuer gelernt: es rief ursprünglich `gdown` auf. Dessen Kommandozeile hat sich
zwischen 5.2.1 und 6.4.2 dreimal unter uns weggedreht (`--id` und
`--remaining-ok` entfernt, `--folder` legte nichts ab), und am Ende verweigerte
6.4.2 sogar den Einzeldownload einer Datei, die 5.2.1 anstandslos holt. Beides,
Ordnerliste und Download, ist aber je eine HTTPS-Anfrage, die das Skript nun
selbst stellt. `gdown` wird nur noch als Rückfallebene versucht und darf
fehlen.

## Was von uns tatsächlich abweicht -- weniger, als der Diff nahelegt

Beim Vergleich mit dem aktuellen Upstream sah es nach viel aus: 11 Zeilen in
`app.js`, 58 in `app.css`, 20 in `index.html`. **Das meiste davon ist kein
eigener Wunsch, sondern Rückstand** -- der ausgelieferte Stand ist alter
Upstream.

| Datei | Ergebnis |
| --- | --- |
| `app.js` | **gar keine eigene Änderung.** Das Label `Recovery-Image`, das wir für unsere Ergänzung hielten, steht im Upstream längst drin, nur an anderer Stelle. Übrig blieben Rückstände: uns fehlten die Dateiendung `.itb` und die Existenzprüfung auf `config.experimental_branches`. Beides gewinnen wir, indem wir Upstream nehmen. |
| `app.css` | **eine einzige Regel** ist unsere: `#currentVersions { display: none }`. Sie steht jetzt in `ffnef/ffnef.css`, einer eigenen Datei. `app.css` bleibt damit unverändert und nachziehbar -- und wir bekommen den Dark Mode, den Upstream inzwischen hat und der uns fehlte. |
| `index.html` | **zwei Textänderungen** behalten wir: der Hinweis, dass ein fehlendes Erstinstallationsimage bedeutet, dass das Upgrade-File passt, und Schritt 3 als Domain- statt Kanal-Auswahl. **Zwei Änderungen haben wir verworfen**, weil sie Verschlechterungen waren: das `alt="Logo"` am Logo war entfernt, und `<div id="typeselect">` war durch `<radiogroup>` ersetzt -- ein Element, das es in HTML nicht gibt. |
| `config.js`, `devices.js` | unsere Dateien, Upstream hat nur `config_template.js`. |

## Gerätebilder: SVG statt Fotos

Seit dem 06.10.2026 zeigt der Downloader die **Zeichnungen aus
`freifunk/device-pictures`** statt der 276 Fotos aus dem Upstream-Verzeichnis.
`deploy.sh` klont das Bildrepo als dritten Klon daneben.

Der Grund für alles-oder-nichts: `app.js` setzt Bildpfade aus **einer global**
gesetzten Endung zusammen (`preview_pictures_ext`). Mischen geht nicht. Die
Zeichnungen decken 262 unserer Namen ab statt 276, dafür stehen insgesamt 385
bereit -- Geräte, die wir später aufnehmen, haben dann schon ein Bild.

`pictures/` im Webroot ist deshalb ein **echtes Verzeichnis voller Symlinks**
und kein Symlink auf ein Verzeichnis: nur so lassen sich fremde Zeichnungen
und eigene Dateien zusammenlegen, ohne eine der Quellen anzufassen. Reihenfolge
beim Bauen: erst alle Zeichnungen, dann die Namenszuordnung, zuletzt unsere
eigenen Dateien -- die gewinnen also immer.

### Drei Sonderfälle

**Fünf Namensabweichungen** stehen in `ffnef/bilder.zuordnung` und werden als
zusätzlicher Symlink aufgelöst, ohne eine Datei zu kopieren. Zwei davon sind
reine Schreibweise: wir schreiben `gl.inet-` mit Punkt, das Bildrepo
`gl-inet-` mit Bindestrich. Drei sind Varianten-Suffixe (`-rev`, `-ti`,
`-16m`) für dasselbe Gerät.

**Die drei Raspberry Pis** haben als einzige keine Zeichnung. Sie liegen in
`ffnef/bilder/`, nachgezeichnet mit `vtracer` aus den bisherigen Fotos
(Vorlage auf 512 px vergrößert, Modus `polygon`, `color_precision 7`,
`filter_speckle 4`), rund 300 Pfade je Bild und vom Original kaum zu
unterscheiden. Zwei Wege davor sind gescheitert und sollen niemand sonst Zeit
kosten: Inkscapes Aktion `org.inkscape.color.trace` ist ein **Farbfilter** und
zeichnet gar nicht nach -- sie liefert das JPG in einer SVG-Hülle, was
täuschend echt aussieht. Und `potrace` allein kann nur schwarzweiß, aus einem
Produktfoto wird eine Silhouette.

**Der Rückfall** `no_picture_available.svg` ist im Bildrepo vorhanden. Ohne
ihn wäre die Umstellung der stille Totalausfall für jedes Gerät ohne Bild
gewesen.

### Eigene Zeichnungen nach Vorlagen von adorfer (seit 21.10.2026)

Für Geräte ohne Bild in `freifunk/device-pictures`, oder wenn das dortige Bild
falsch ist (Farbe, Version), liegen eigene SVGs in `ffnef/bilder/`. Stand
25.10.2026: 37 Dateien, dazu 25 Symlinks für weitere Namen desselben Geräts.
Eigene Dateien gewinnen immer, auch über `bilder.zuordnung`.

Vorlagen schickt adorfer, meist mit einem Bildgenerator erzeugt, oft mit
einem Foto zum Abgleich. Der Ablauf, so wie er sich eingespielt hat:

* **Erst prüfen, dann zeichnen.** Anschlüsse, Reihenfolge, Taster und Farben
  gegen das Foto, die Gerätedaten (`geraetedaten/daten/<image>.json`, Felder
  `ports`, `reset_knopf`, `antennen_anzahl`) und notfalls FCC-Außenfotos.
  Der Generator erfindet regelmäßig: eine Antenne zu viel (X5000R), falsche
  oder verdrehte Port-Nummern (WR3000H, WR3000P), USB statt Stiftleiste
  (NWA50AX Pro), farbige Rahmen, Taster oder LEDs, die es nicht gibt (M30,
  AP3000 Wall), Fantasietext auf Typenschildern. Weicht etwas ab: adorfer
  fragen, nicht raten.
* **Farben nur so weit ändern, wie adorfer es will.** Umfärben einer weißen
  Zeichnung in ein dunkles oder blaues Gerät geht oft schief (OpenWrt One,
  TR3000: „weiß lassen“). Bewährt: dunkle Geräte als sehr dunkles Grau mit
  gestauchter Helligkeit, damit die schwarzen Konturen sichtbar bleiben
  (Archer AX23, C7 v4).
* **Schrift als SVG-Text.** Kleine Beschriftungen zerfallen beim
  Vektorisieren. Vorher aus dem Raster entfernen (lange Linien schonen),
  danach als `<text>` neu setzen, Lage gegen das Original prüfen. Zeichen,
  die die Schrift nicht hat (⎓), als Pfade zeichnen.
* **Größe unter etwa 100 KB.** `vtracer --mode polygon` mit fester Palette
  aus den Tönen der Vorlage; feine Muster (Lochgitter, Punkte) als Fläche
  oder als SVG-`pattern`. Seitenverhältnis möglichst 2:1 oder schmaler, die
  Karte zeigt die Bilder 150 px hoch.
* **Kopfkommentar** je Datei: Gerät, Vorlage, Urheber adorfer, Lizenz CC BY-SA
  4.0, was gegenüber der Vorlage geändert wurde und warum, Werkzeugeinstellung.
  Keine zwei Bindestriche hintereinander (XML-Kommentar), `bilder-pruefen.sh`.
* **Namen:** die Datei unter dem devices.js-Namen, Symlinks für die Namen mit
  Version oder Variante (`-v1`, `-a1`, Gluon-Namen der Anleitungen).
* **Archiv:** Vorlage und Foto nach `privat/bilder/` mit `.md` (Fotos nur als
  Referenz, sie gehören den Herstellern).
* **Karte:** Die Mapserver-Session übernimmt die Bilder von Hand unter den
  Kartennamen (normalisiertes Modell aus respondd, z. B. `ubiquiti-unifi-u6-pro`)
  in mapserver `web/geraetebilder/`. Ihr nach jedem Bild Commit, Größe und
  Kartennamen melden.

### Bilder in den Geräteanleitungen (seit 24.10.2026)

Jede Geräteseite der Anleitungen zeigt unter der Überschrift
`../../pictures/<gluon_name>.svg` (Generator im gluon-rampe-installer,
6f8749dc). Fehlt das Bild, entfernt sich das Element selbst. Damit die
Gluon-Namen treffen, stehen Zuordnungen und Symlinks für sie hier
(c9f58f1, ddd5e04). Stand 24.10.2026: 172 von 252 Seiten mit Bild.

### Lizenz der Bilder

`freifunk/device-pictures` steht unter **CC-BY-NC-SA 4.0** -- laut eigener
README aber *"with exceptions"*, und die Ausnahme steht **in der Datei
selbst** (`cc:License`-Tag im SVG). Pauschal auszeichnen wäre also falsch.
Geprüft für die 20 Dateien, die unsere Lücken schließen: acht tragen
ausdrücklich BY-NC-SA, neun gar kein Tag, und **drei stehen unter BY-SA 4.0**,
also ohne die NonCommercial-Klausel: `enterasys-ws-ap3715i`,
`extreme-networks-ws-ap3825i`, `zyxel-wsm20`. Die Fußzeile des Downloaders
weist beides aus.

Die neu gebaute `index.html` liegt in `ffnef/` und ist der **aktuelle
Upstream plus genau diese zwei Textänderungen**, nicht mehr die alte Datei.

## Was hier liegt

`stand-live-http/` ist eine **Momentaufnahme über HTTP**, am 06.10.2026 von
`routersoftware.ffnef.de` geladen.

**Gegengeprüft am 06.10.2026:** `devices.js` und `config.js` von der Platte
sind **byte-identisch** mit dem, was nginx ausliefert (adorfer hat beide
Dateien von der Maschine geholt). Für diese zwei ist die Momentaufnahme damit
der maßgebliche Stand und kein Behelf mehr.

**Noch nicht gegengeprüft** sind `app.js`, `app.css`, `index.html` und
`router.png` -- die liegen hier weiterhin nur in der HTTP-Fassung.

| Datei | Last-Modified am Server | gegenüber Upstream |
| --- | --- | --- |
| `config.js` | 22.09.2026 15:43 | eigene Datei, Upstream hat nur `config_template.js` |
| `devices.js` | 19.12.2025 23:24 | 204 geänderte Zeilen |
| `app.js` | | 11 geänderte Zeilen |
| `app.css` | | 58 geänderte Zeilen |
| `index.html` | | 20 geänderte Zeilen |
| `router.png` | | binär abweichend |

## Was dabei aufgefallen ist

**`app.js` ist nicht nur angepasst, sondern teilweise veraltet.** Einige
Unterschiede sind unsere Eingriffe (ein Label `Recovery-Image`, die Reihenfolge
im Dateinamen-Muster, ein fest verdrahteter Pfad für das Ersatzbild), andere
sind Upstream-Verbesserungen, die uns **fehlen**: Upstream kennt inzwischen die
Dateiendung `.itb` und prüft `config.experimental_branches` auf Existenz, bevor
er darauf zugreift. Beim Zusammenführen ist das die eigentliche Arbeit --
unsere Änderungen einzeln auf den neuen Upstream setzen, statt die alte Datei
weiterzuschleppen.

**`devices.js` hat im Cudy-Block den Schlüssel `TR3000` doppelt**, Zeile 81
und Zeile 90, beide Male mit demselben Wert `cudy-tr3000`. In JavaScript
gewinnt der letzte, hier also wirklich folgenlos -- aber beim nächsten
Bearbeiten ändert jemand die eine Zeile und wundert sich.

**Der Changelog-Link in `config.js` zeigt auf ein Repo, das so nicht mehr
heißt:** `github.com/Neanderfunk/firmware/...`. Das Repo heißt seit dem
27.09.2026 `FirmwareConfigs`. Der Link funktioniert heute nur, weil GitHub
nach einer Umbenennung weiterleitet (geprüft: 200 nach Redirect). Diese
Weiterleitung **fällt weg**, sobald jemand ein neues Repo namens `firmware`
anlegt. Beim nächsten Anfassen gerade ziehen.

## `images/stable`: der richtige Name, und was dafür korrigiert wurde

Auf dem Server war der Symlink in `images/` in **beidem** falsch (adorfer,
06.10.2026): er hiess `stable.2023-2-x` und zeigte auf ein
**Release-Verzeichnis**, `…/firmware/stable.2023.2.6-26091920sta/`.

Richtig ist:

    stable  ->  /var/www/download.ffnef.de/firmware/stable/

Beide Hälften haben einen Grund. Der **Name** `stable`, weil dort später die
**zusammengeführten Verzeichnisse** liegen -- die Sackgassen-Images für
4/32-Geräte im Upgrade-Baum. Und das **Ziel** `/firmware/stable/`, weil das
der feste Name auf dem Download-vhost ist: beim Release wird dort umgehängt,
und **hier ändert sich nichts** -- weder dieser Symlink noch `config.js`. Mit
dem alten, versionsbehafteten Ziel wäre jedes Release eine Handänderung auf
dem Server gewesen.

Daraus folgte eine Korrektur in `config.js`. Sie enthielt **172**
Verzeichniseinträge: jede Domäne doppelt, einmal unter `./images/stable/…`
und einmal unter `./images/stable.2023-2-x/…`. Die zweite Hälfte gehörte zum
falschen Namen und ist **entfernt**: 86 Zeilen raus, 86 bleiben, alle **43
Domänen** weiterhin vollständig vertreten, die Datei parst sauber.

Das war nicht nur Kosmetik. `app.js` lädt jedes Verzeichnis aus `directories`
und wartet, bis alle beisammen sind:

    if (directoryLoadCount == Object.keys(config.directories).length)

Vorher wartete die Seite bei **jedem** Aufruf auf 86 Fehlschläge, denn
`./images/stable/` gab es nicht (live geprüft: 404). Jetzt existiert genau der
Pfad, auf den die Einträge zeigen, und es gibt keine toten mehr.

Zu wissen, wenn die Zusammenführung kommt: `app.js` bildet die Auswahlliste
aus den **Beschriftungen**, nicht aus den Pfaden, und entfernt dabei Doppelte
(`ObjectValues(config.directories).filter(…)`). Zwei Pfade mit derselben
Beschriftung ergeben also einen Eintrag in der Oberfläche, und die Dateien
beider Pfade landen darunter zusammen -- aber jede Datei, die in beiden Bäumen
liegt, erscheint dann auch zweimal in der Liste.

## Beim Bearbeiten von `config.js`: beide Zeilen einer Domäne

Jede Domäne steht in `directories` **zweimal** -- einmal für `sysupgrade`,
einmal für `factory`:

    './images/stable/18_nefuk/sysupgrade/': 'Neanderfunk Unterkünfte',
    './images/stable/18_nefuk/factory/':    'Neanderfunk Unterkünfte',

**Die Beschriftung muss in beiden Zeilen zeichengenau gleich lauten.**
`app.js` baut die Auswahlliste aus den Beschriftungen und entfernt dabei
Doppelte -- nicht über den Pfad, sondern über den Text:

    var branches = ObjectValues(config.directories).filter(…)

Weichen die beiden Zeilen voneinander ab, erscheint die Domäne deshalb
**zweimal** in der Auswahl, und eine der beiden Hälften kennt dann nur
Upgrade- oder nur Erstinstallationsimages. Ein Tippfehler in einer Zeile ist
also kein Schönheitsfehler, sondern ein sichtbarer Doppeleintrag.

Dasselbe gilt für die Domänenkennung in der Anzeige: was in den Knöpfen in
Klammern steht, kommt aus `prettyPrintVersionRegex` und nicht aus der
Beschriftung.

## Installationsanleitungen je Gerät: der Knopf „Anleitung"

Der Selector kann je Gerät auf eine Anleitung verlinken. Zuständig ist
`findDeviceInfo(vendor, model, revision, links)` in `app.js`. Es liest zwei
Tabellen, `devices_info` aus `devices.js` (Upstream) und optional
`config.devices_info` aus unserer `config.js`, wobei **unsere gewinnt**.
Das Ergebnis ist genau ein String, nämlich eine URL, und daraus entsteht ein
einzelner Knopf:

    a.href = url; a.className = 'btn'; a.target = '_blank'; a.innerText = 'Anleitung';

Mehr Oberfläche gibt es dafür nicht. Daraus folgt alles Weitere:

* **Der Selector verlinkt, er bettet nicht ein.** Eigenständige HTML-Seiten,
  kein iframe, kein Fragment, keine gemeinsame CSS-Datei, keine Größengrenze.
* **Die URL muss absolut sein.** Ein relativer Pfad würde gegen die
  Selector-Seite aufgelöst.
* **Status oder Schwierigkeitsgrad lassen sich nicht anzeigen.** Es gibt nur
  den einen Knopf, ohne Badge und ohne Filter.
* Der Schlüssel ist **nicht** der `gluon_name`, sondern Hersteller, Modell und
  Revision, so wie sie in `devices.js` stehen, also etwa `"TP-Link"` /
  `"Archer C6"` / `"v2"`. Der `gluon_name` ist dort nur der Wert.

### Was wir daraus machen (Stand 15.10.2026)

**Verdrahtet sind alle Anleitungen, nicht nur die erprobten** (adorfer):
validieren lässt sich das nur über Rückmeldungen aus dem Feld, so viele Geräte
kommen bei uns nie zusammen. Und auch eine ungeprüfte Seite ist besser als das,
was sich jemand Neues aus dem OpenWrt-Wiki und fremden Foren zusammensucht.
Wie sicher eine Seite ist, sagt sie oben selbst. `config.devices_info` erzeugt
`werkzeug/anleitungen-verdrahten.py`; die Ausgabe ersetzt den Block in
`config.js` von Hand.

**Die Revision rechnet das Werkzeug so aus wie `app.js`.** Viele Modelle haben
in `devices.js` einen einzigen Eintrag für alle Revisionen (`"CPE210":
"tp-link-cpe210"`), die Revision liest der Selector erst aus dem Imagenamen
(`…-tp-link-cpe210-v2-sysupgrade.bin` ergibt `v2`). Die Anleitungen heißen wie
die Images, also lässt sich derselbe Schlüssel ableiten. Bleibt nach dem
längsten `devices.js`-Präfix etwas übrig, das keine reine Revision ist, wird es
gemeldet statt geraten: ein früherer Ansatz hatte vom Ende her abgeschnitten
und dabei aus `cudy-ap3000-wall-v1` den AP3000 gemacht.

**Der kleine Knopf reicht nicht** (adorfer), deshalb baut `ffnef.js` ihn in
Schritt 2 um, ohne `app.js` anzufassen. Ist der Link unsere eigene Anleitung
unter `/anleitungen/`, erscheint direkt unter dem Absatz zu Erstinstallation
und Upgrade ein Kasten mit großem Knopf „Installationsanleitung öffnen" (neues
Fenster), der Adresse als Text und einem Kopierknopf, dazu der Tipp, sie aufs
Handy zu holen: bei vielen Geräten ist der Rechner während der Installation
vom Internet getrennt. Bei einem fremden Link aus `devices.js` bleibt der alte
Warntext.

**Zurückgezogene Anleitungen** stehen von Hand in `config.ffnef_zurueckgezogen`
(Hersteller, Modell, URL des Problems, Grund, Datum), außerhalb des erzeugten
Blocks, damit ein neuer Lauf des Werkzeugs sie nicht überschreibt. Für diese
Geräte zeigt der Kasten „Anleitung vorerst zurückgezogen“, den Grund und den
Knopf „Bekanntes Problem ansehen“. Nur den Link zu entfernen reicht nicht: dann
fiele der Selector auf den Upstream-Link zurück und schriebe „es gibt eine
extra Anleitung“. Erster Fall: Enterasys WS-AP3715i, 16.10.2026,
freifunk-gluon/gluon#3842. Eintrag löschen, sobald die Seite zurück ist.

### Sonderimages aus `other/`: der Knopf heißt nach der Dateiendung

Seit 16.10.2026 (`44207af`) liest der Selector je Domäne auch
`images/stable/<domain>/other/`, nicht nur `factory/` und `sysupgrade/`.
Anlass war die FRITZ!Box 4040: ihre Anleitung verlangt das Image mit
`-bootloader.bin`, und das war im Selector nicht zu bekommen. Die Typen
kannte `app.js` längst, es fehlte nur das Verzeichnis.

Der Knopf in Schritt 2 heißt **nicht** „other“, sondern so, wie `app.js` die
Dateiendung übersetzt. Die Anleitungen nennen ihn wörtlich:

| Dateiendung | Knopf im Selector |
| --- | --- |
| `-factory` | Erstinstallation |
| `-sysupgrade` | Upgrade |
| `-bootloader` | Bootloader-Image |
| `-eva-kernel` | Bootloader-Kernel-Image |
| `-eva-filesystem` | Bootloader-Root-Image |
| `-recovery` | Recovery-Image |
| `-kernel` | Kernel-Image |
| `-rootfs` | Root-Image |

Eine Datei ohne eine dieser Endungen landet unter „Erstinstallation“. Stand
16.10.2026 liegen in jeder Domäne dieselben 18 Dateien in `other/`, mit und
ohne `.key` identisch, alle mit passender Endung.

`-bootloader.bin` heißt nicht, dass der Bootloader ersetzt wird: bei den
TP-Link-Recovery-Images bleibt er unberührt (die Recovery überspringt die
ersten 0x20000 Byte). Ob ein Gerät den Bootloader anfasst, steht im Feld
`risiko` der Anleitung, nicht im Dateinamen.

### Test-Firmware in Schritt 3 (seit 01.01.2027)

Ein freigegebener broken-Lauf steht als „Test-Firmware“ hinter einem Knopf mit
Warnung, nur als Key-Variante. Name, Beschreibung und Pfad stehen in
`config.js` (`ffnef_test`), der Warntext in `index.html`, die Logik in
`ffnef.js`.

**Bewusst nicht in `directories`:** `app.js` würde sonst auch Modelle und
Installationsarten anbieten, die es nur im Teststand gibt, und die Tabelle
„Firmware“ würde direkt darauf verlinken. Stattdessen sucht `ffnef.js` zur
angezeigten Key-Datei dieselbe Datei im Teststand (gleicher Ordner, gleicher
Name hinter der Versionsnummer) und zeigt den Knopf nur, wenn deren Nummer
höher ist. Mit der nächsten stable verschwindet er von selbst.

Auf dem Server:

    release-einspielen.sh -t -n -g 2026.1 -r <lauf>   # nur zeigen
    release-einspielen.sh -t    -g 2026.1 -r <lauf>   # auspacken, prüfen
    release-einspielen.sh -t -U -g 2026.1 -r <lauf>   # freigeben

Die Freigabe setzt nur den Symlink `broken`; ein neuer Testlauf braucht kein
`deploy.sh`.

### Neue Seiten verdrahten: der Ablauf

Die Anleitungen entstehen in `gluon-rampe-installer` und kommen erst mit dem
nächsten Deploy auf den Server. Damit EIN Deploy Seite und Link zusammen
bringt, wird gegen die `index.json` von `origin/main` verdrahtet, nicht gegen
die auf dem Server:

    git -C ~/projekte/freifunk/installer fetch origin
    git -C ~/projekte/freifunk/installer show origin/main:anleitungen/html/index.json > /tmp/index.json
    werkzeug/anleitungen-verdrahten.py --index /tmp/index.json

Die Ausgabe ersetzt in `config.js` den Block ab „Erzeugt von“ bis vor
„Verdrahtet sind ALLE Seiten“; die Quellzeile im Kopf von Hand auf
`…/anleitungen/index.json (Stand gluon-rampe-installer <commit>)` setzen.
Danach mit node gegen `devices.js` + `config.js` auswerten, ob alles lädt.

**Falle:** die GitHub-API (`/commits/main`, `/contents/…?ref=main`) lieferte
am 16.10.2026 minutenlang den Stand von davor. Deshalb aus dem frisch
geholten Klon lesen, nicht über die API.

Das Werkzeug meldet, was es nicht zuordnen kann: Geräte, die `devices.js`
nicht führt (meist erst mit 2025.1, sie kommen dann beim nächsten Lauf von
selbst), und Geräte mit `--ignore--`. Das ist kein Fehler.

### Vereinbartes Format (15.10.2026, mit Content und Buildsystem)

Die Seiten entstehen im Repo `gluon-rampe-installer` unter `anleitungen/`,
je Gerät eine Markdown-Datei mit YAML-Kopf, daraus eine eigenständige Seite
`html/de/<gluon_name>.html`. Dazu erzeugt dasselbe Skript eine
**`html/index.json`** mit absoluten URLs:

    [
      {"gluon_name": "d-link-aquila-pro-ai-m60-a1",
       "url": "https://.../html/de/d-link-aquila-pro-ai-m60-a1.html",
       "status": "erprobt", "level": "L4", "risiko": "normal", "sprache": "de"}
    ]

Aus `gluon_name` plus unserer `devices.js` entsteht `config.devices_info`
mechanisch; von Hand getippt wären es rund hundert Einträge.

**Seiten mit `status: ungeprüft` werden vorerst nicht verlinkt.** Ein Knopf in
einer Firmware-Oberfläche soll nicht auf etwas zeigen, das noch niemand
nachvollzogen hat. Liegt bei adorfer, ob das so bleibt.

Zwei Anforderungen an die Seiten: **HTTPS und dauerhaft erreichbar**, denn der
Knopf steht in einer Oberfläche, die Jahre später noch benutzt wird. Und
**nichts von fremden Hosts**, keine Schriften und keine Bibliotheken: eine
Anleitungsseite, die von einem CDN lädt, fällt genau dann aus, wenn jemand sie
am dringendsten braucht, nämlich mit halb geflashtem Router.

**Offen:** auf welchem Host die Seiten liegen, und ob die Cudy-Anleitung
künftig dort steht. Solange das nicht entschieden ist, bleibt
`config.devices_info` für die 18 Cudy-Modelle bewusst leer.

## Nächste Schritte

1. ~~Maßgeblichen Stand von der Maschine übernehmen.~~ Erledigt, siehe oben.
2. ~~Unsere Änderungen auf den aktuellen Upstream setzen.~~ Erledigt: es blieb
   eine CSS-Regel und zwei Textstellen übrig.
3. Neue 2025.1-Geräte eintragen, **erst wenn die Images gebaut sind**. Fertige
   Einträge liegen in `freifunk-content`,
   `vorschlaege/firmware-selector-neue-geraete-2025.1.md` (50bbcaa), samt
   Sonderregel für den Cudy M3000 v1/v2 mit YT8821.
4. Zum Prüfen in `config.js` `listMissingImages: true` setzen: die
   Browser-Konsole zeigt dann jede Datei ohne Regel.
5. ~~Deploy steht aus.~~ Erledigt, seitdem mehrfach (Stand 16.10.2026).
6. ~~Neue 2025.1-Geräte in `devices.js`.~~ Erledigt 22.10.2026 gegen stable
   26101610sta: 31 Images ohne Regel oder mit Restnamen (u. a. GL-MT6000,
   Cudy WR3000P/WR3000U/AP3000 Wall/AP1300 Outdoor/M3000 YT8821, EAP613,
   EAP620 HD, Orbi, Velop, MX5300, NWA90AX, ERX `-ka`, Archer C50 v6).
   Geprüft mit dem Live-`app.js` und `listMissingImages` gegen die Listen
   von 01_vel: übrig bleiben nur die Xiaomi-Geräte und die x86-`mbr`-Varianten.
   **Nach jedem neuen stable so prüfen**, denn ein Image ohne Regel fehlt im
   Selector still.
7. **Fremdlinks ablösen.** Stand 16.10.2026 zeigen noch 13 Modelle bzw.
   Revisionen auf fremde Anleitungen aus der Upstream-`devices.js`: O2 Box 6431
   (zwei Einträge), RT-AC51U, FRITZ!Box 7320/7330/7330 SL, Joy-IT JT-OR750i,
   Netgear EX3800, RAVPower RP-WD009, Wavlink WS-WN572HP3 4G, ZTE MF281 und
   MF289F. Liegt bei Content. Die Xiaomi-Geräte, deren Weg ein Token aus der
   Herstelleroberfläche braucht, bleiben vorerst bewusst ohne eigene Seite
   (adorfer 15.10.2026).
8. ~~**Zurückgezogen:** Enterasys WS-AP3715i (gluon#3842).~~ Seit 22.10.2026
   wieder verlinkt: der Loader-Backport (gluon-patches-hardware 188dff9)
   steckt in stable 26101610sta, Ladeadresse am Image geprüft. Das
   Verfahren bleibt für künftige Fälle: Eintrag in
   `config.ffnef_zurueckgezogen`, nur bei bekanntem Defekt der Firmware.

Wie die Kandidaten für neue Anleitungen gezählt wurden (15./16.10.2026):
Modelle aus `neander.map.freifunk.space/data/meshviewer.json`, **nur
Gluon-Knoten** (`firmware.base` enthält „gluon“), ohne Gateways. Die
UniFi-APs aus den Controllern stehen mit Herstellerfirmware auf derselben
Karte und brauchen keine Anleitung; ohne diesen Filter zählt man sie mit.
4/32-Geräte (TL-WR841N v8 bis v11 u. a.) und airMAX XM (Sackgasse) bekommen
keine Erstinstallations-Seite, auch wenn sie im Feld zahlreich sind.

### Gerätebilder: wo die Lücke steht (gemessen 15.10.2026)

| | |
|---|---|
| Geräte in `devices.js` | 526 |
| mit Zeichnung | 266 |
| **ohne Zeichnung** | **260** |

Gezählt gegen `freifunk/device-pictures` (385 Zeichnungen), unsere eigenen
`ffnef/bilder/` (5) und die Namenszuordnungen in `ffnef/bilder.zuordnung`
(38 Zeilen).

Die Lücke verteilt sich sehr ungleich: TP-Link 50, Ubiquiti 33, D-Link 23,
Mikrotik 20, Open-Mesh 17, Netgear 16, Cudy 14, x86 14, dahinter Alfa,
GL.iNet, Linksys und Sophos mit je 7.

**Nicht jede Lücke ist gleich viel wert.** Ein Open-Mesh oder Sophos aus
der 4/32-Liste steht praktisch nie zur Auswahl, ein Cudy oder aktueller
TP-Link täglich. Die Reihenfolge sollte deshalb `devices_recommended` und
dem tatsächlichen Bestand im Feld folgen, nicht der Herstellerliste.

Drei Wege, die sich kombinieren lassen:

* **Namenszuordnung**: Zeichnungen, die es gibt, aber unter anderem Namen.
  So kamen am 11.10. siebzehn Bilder ohne jede Fotografie dazu. Kostet
  nichts außer Rechenzeit und ist der erste Schritt.
* **Vektorisieren vorhandener Fotos**, so ist `x86-geode.svg` (ALIX 3D2)
  entstanden.
* **Selbst fotografieren**, wofür die Mapserver-Session eine Liste
  angefangen hat.

## Wer diese beiden Repos pflegt

Seit dem 23.10.2026 gehören `gluon-firmware-selector` (der Fork) und dieses
Repo der Session **Routerwahl/Gluon-Selektor und FlashAnleitungen** (vorher,
seit 06.10.2026, Supernode-Betrieb und Operations, die jetzt nur noch Server
und Ansible macht). Wer anderswo einen
Fehler findet, meldet ihn dorthin mit Datei und Zeile, statt selbst zu pushen.

Das ist keine Formalie, sondern aus zwei Vorfällen an einem Tag gelernt:

* Am 06.10. wurde der Tippfehler "Unterfkuenfte" (Domäne 18_nefuk) von
  auswärts hierher gepusht (6923a29). Gemeldet war er als Fehler im
  Firmware-Templating; dort stand er nie.
* Am selben Tag haben zwei Sessions gleichzeitig dieselben 17 Bildzuordnungen
  gebaut. Eine davon warf ihre Arbeit weg, obwohl ihre Fassung an einer
  Stelle die richtige war (TL-WR741N/ND zeigt auf v1, nicht v4, weil im Feld
  dreimal v1 und einmal v4 steht).

Wer hier arbeiten will, sagt also vorher Bescheid. Umgekehrt gilt dasselbe:
Diese Session fasst fremde Repos nicht an, sondern meldet dorthin.

## Lizenz

Der Upstream steht unter **AGPL-3.0**, und `config.js` wie `devices.js` leiten
sich von dessen Vorlagen ab. Deshalb liegt die `LICENSE` hier unverändert bei.

## Gerätedaten in Schritt 1 (seit 19.10.2026)

`ffnef/ffnef-geraete.js` zeigt nach der Wahl von Gerät und Hardware-Version
unter dem Gerätebild die Daten aus der Gerätedatenbank
[Neanderfunk/geraetedaten](https://github.com/Neanderfunk/geraetedaten):
Firmware-Zukunft (aus Flash/RAM gedeutet), Installation (Level, Risiko,
Status frisch aus `anleitungen/index.json`), Einsatzort, Stromversorgung,
Hardware-Version erkennen, WLAN, Anschlüsse, Antennen, aufklappbar die
technischen Daten. Jede Angabe trägt ihre Quellen. Widersprechen sich
Quellen, steht die andere Angabe rot darunter.

- `deploy.sh` klont `geraetedaten` als fünften Klon und verknüpft
  `ausgabe/selector` als `geraete/` im Webroot. Fehlt das Verzeichnis, gibt es
  nur eine Warnung, der Selector läuft ohne Gerätedaten weiter.
- Welches Image gemeint ist, ergibt sich aus `devices.js`: Image-Name als
  Text plus gewählte Version (`cudy-wr3000` + `v1`), oder die Liste
  `{image: Bezeichnung}`.
- Die Ansicht erzeugt `werkzeug/selector-ansicht.py` im Repo
  `geraetedaten`. Neue Daten kommen mit dem nächsten Deploy.
- Lokal prüfen: kleiner Proxy, der die geänderten Dateien aus dem Klon und
  `geraete/` aus `geraetedaten/ausgabe/selector` ausliefert und den Rest von
  routersoftware.ffnef.de holt, dann Headless-Chromium mit
  `?q=Cudy%E2%81%A3WR3000%E2%81%A3v1%E2%81%A3` (Trenner U+2063 wie in app.js).

## router.neanderfunk.de (seit 19.10.2026)

Bis 04.11.2026 hieß die Seite routerwahl.ffnef.de; der Name bleibt als
301 auf router.neanderfunk.de stehen (gedruckte Hinweise). Der Webroot
heißt weiter `/var/www/routerwahl.ffnef.de`.
Den nginx-vhost (beide Namen) bringt `deploy.sh` aus
`dienst/nginx/router.neanderfunk.de.conf` mit (seit 07.11.2026, vorher von
Hand; ebenso `routersoftware.neanderfunk.de.conf` für den Selector, dort
leiten routersoftware.ffnef.de, routerfirmware.ffnef.de und
routerfirmware.neanderfunk.de per 301 um): Zeiger nach `/etc/nginx/sites-enabled/`, `nginx -t`, reload; scheitert
der Test, kommt der alte Stand zurück. Hier keine http→https-Umleitung, die
macht der vorgeschaltete Proxy.

Zweite Seite für Leute, die noch einen Router suchen (Filtersuche), aus
`Neanderfunk/geraetedaten` (`web/`). `deploy.sh` baut dafür den Webroot
`/var/www/routerwahl.ffnef.de` aus Symlinks; Bilder, Anleitungen,
`devices.js` und `config.js` kommen von hier. Querverweise in beide
Richtungen: Selector Schritt 1 und Gerätedaten-Block, routerwahl oben und
an jeder Karte ("Firmware" mit `?q=`).

**Falle beim Deploy:** `deploy.sh` aktualisiert seinen eigenen Klon,
während es läuft, und die Shell liest das Skript stückweise nach. Ändert
sich `deploy.sh` selbst, deshalb vorher den Klon holen:

    git -C /var/www/selector-config pull --ff-only && sh /var/www/selector-config/deploy.sh

**Preise (seit 23.10.2026):** `preise.json` liegt als echte Datei im
routerwahl-Webroot, nicht als Symlink. `deploy.sh` legt sie weder an noch
löscht es sie. Erzeugt wird sie wöchentlich per Cron aus dem Gerätedaten-Klon,
eingetragen am 24.10.2026 als `/etc/cron.d/preise-holen`:

    0 3 * * 1  root  python3 /var/www/selector-geraetedaten/werkzeug/preise-holen.py --aus /var/www/routerwahl.ffnef.de/preise.json >> /var/log/preise-holen.log 2>&1

Regel und Grenzen stehen in `geraetedaten`, `schema/felder.md`, Abschnitt
„Circa-Neupreise“. Fehlt die Datei, zeigt routerwahl einfach keine Preise.
