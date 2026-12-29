#!/usr/bin/env bash
# SPDX-License-Identifier: BSD-3-Clause
#
# Ein hochgeladenes Multidomain-Release auf dem Firmware-Server einspielen:
# auspacken, Symlinks fuer Module und Paketfeeds, Sackgasse auspacken,
# Autoupdater-Baeume zusammenfuehren, pruefen, auf Wunsch umhaengen.
# Hilfe: release-einspielen.sh --help

set -o nounset -o pipefail

hilfe() {
	cat <<'EOF'
release-einspielen.sh - ein Multidomain-Release auf dem Firmware-Server
einspielen, vom hochgeladenen Archiv bis zum fertigen Autoupdater-Baum.

GRUNDSATZ
  Alles von einem Firmware-Release liegt physisch in EINEM Baum, ausgepackt
  als Binaries in stable.<gluon>-<sbranch>/ (beide Image-Varianten, Module,
  Paketfeeds). Wo die Firmware im Feld etwas unter einem anderen Pfad sucht,
  kommt dort zusaetzlich ein Symlink in diesen Baum hin.

WAS DAS SKRIPT TUT (jeder Schritt ueberspringt, was schon da ist; nach einem
Abbruch also einfach noch einmal starten)
  1. Multi auspacken. Aus <archive>/ die vier Archive von signup-alle --multi:
       multidomain-<v>-<zeit>-images-<epoche>.7z           -> <rel>/<v>
       multidomain-<v>-key-<zeit>-images-<epoche>.7z       -> <rel>/<v>-key
       ...-images-<epoche>.packages.7z  (gluon-<site>-<sb>) -> <rel>/modules
       ...-images-<epoche>.opkg.7z      (gluon-<sb>)        -> <rel>/packages
     <rel> ist stable.<gluon>-<sbranch>. Welche <epoche> zum <sbranch> gehoert,
     liest das Skript aus dem Inhaltsverzeichnis der Archive (7z l), es muss
     genau eine sein. Ausgepackt wird erst in einen versteckten Ordner und
     dann umbenannt: ein abgebrochenes Auspacken hinterlaesst nichts, was wie
     fertig aussieht.
  2. Symlinks fuer die festen Pfade der site.conf (opkg.extra):
       modules/gluon-<sbranch>               -> <rel>/modules
       opkg-<gluon-reihe>.x/gluon-<sbranch>  -> <rel>/packages
     Absolute Ziele: ein relatives gilt vom Ordner des Links aus, nicht vom
     aktuellen Verzeichnis (29.11.2026 so ins Leere gegangen).
     Ab Gluon 2026.1 (apk) gilt das nur bis zur Freigabe, siehe PAKETFEEDS.
  3. Sackgasse auspacken (nur mit -s): ein Archiv je Domain und Variante,
     <domain>[-key]-<zeit>-<sackgasse-sbranch>.7z -> sackgasse.<sg-gluon>-<nr>/<domain>[-key].
     Danach muss jeder Domain-Ordner ein sysupgrade/*.manifest haben (am
     29.11. war einer leer). Ohne -s wird der Baum genommen, auf den der
     Symlink "sackgasse" zeigt.
  4. Zusammenfuehren mit manifeste-zusammenfuehren.sh -D auto: Basis
     <rel>/<v>, Key-Variante <rel>/<v>-key, Zusaetze in dieser Reihenfolge:
     die -z (Vorgabe: ERX-Zwischenbau), dann die Sackgasse. Erst Probelauf,
     dann echt. Ausgabe <rel>-erx-sackgasse/ (oder -o), nur Symlinks in die
     Quellbaeume und neue, UNSIGNIERTE stable.manifest je Domain-Ordner.
  5. Pruefen mit manifest-pruefen.sh -b stable -K -q. FEHLER muss 0 sein.
     "Ohne Manifest" ist normal fuer Images, die per disable_manifest()
     fehlen (Redmi AX6S, E8450 UBI), und fuer die x86-mbr-Images der
     4-Feld-Zeilen.
  6. Nur mit -U: "stable" auf den zusammengefuehrten Baum umhaengen (NICHT
     auf <rel>, das hat keine Domain-Ordner) und, mit -s, "sackgasse" auf den
     neuen Sackgassen-Baum. Die alten Ziele werden ausgegeben (Rueckweg).
     Die Knoten nehmen ein Update erst an, wenn die Manifeste genug
     Unterschriften tragen; Routerwahl und opkg sehen den neuen Stand sofort.
     Ab Gluon 2026.1 ziehen dabei die Paketfeeds der ganzen Reihe mit.

PAKETFEEDS JE GLUON-REIHE (nur ab 2026.1, bis 2025.1 bleibt alles je Release)
  Knoten mit aelterem Release oder broken-Stand derselben Reihe sollen die
  aktuellen Pakete bekommen (adorfer, 29.12.2026). Mit -U:
    opkg-<reihe>.x/aktuell          -> Pakete dieses Release
    opkg-<reihe>.x/gluon-<release>  -> aktuell, fuer jeden Stand der Reihe
    modules/gluon-<release>         -> Module dieses Release, aber nur, wenn die
                                       Kernelkennung in allen Targets des alten
                                       Stands gleich ist. Sonst bleibt der Link,
                                       und das Skript nennt den Baum: der darf
                                       dann nicht weggeraeumt werden.
  Zeigt "aktuell" schon auf einen neueren Lauf (aufgefrischt mit -A), laesst -U
  ihn dort. Echte Ordner statt Symlinks (von Hand abgelegte Testlaeufe) fasst
  das Skript nicht an.
  Nur auffrischen, ohne neues Release: Paketfeeds des anderen Laufs nach
  opkg-<reihe>.x/gluon-<lauf> legen, dann -A. Fehlt dem Lauf ein Target, das
  bisher Pakete hatte, bricht -A ab. apk erkennt ein Update nur an der hoeheren
  Versionsnummer des Pakets.

DANACH
  Unterschreiben: manifeste-unterschreiben.sh beim Signer,
  manifest-signaturen-einspielen.sh hier (README in diesem Ordner).

AUFRUF
  release-einspielen.sh [optionen] -g <gluon> -r <sbranch>
  release-einspielen.sh -A [-n] [-b <sbranch>] -g <gluon> -r <lauf>

  -g version  Gluon-Version des Release, z. B. 2025.1.3 oder 2026.1. Daraus
              der Name stable.<version>-<sbranch> und aus den ersten beiden
              Stellen der Feed-Ordner, hier opkg-2025.1.x und opkg-2026.1.x.
  -r sbranch  Release-Name des Multi-Baus, z. B. 26112715sta
  -s sbranch  Sackgassen-Lauf mitnehmen und auspacken, z. B. 24112323sackgasse
  -S version  Gluon-Version der Sackgasse (Vorgabe 2021.1.2)
  -z dir      Zusatz vor der Sackgasse, mehrfach (Vorgabe:
              stable.2023.2.6-26101600sta, der ERX-Zwischenbau). -z - : keiner.
  -o name     Ausgabe des Zusammenfuehrens (Vorgabe <rel>-erx-sackgasse)
  -d stunden  DATE der neuen Manifeste um so viele Stunden zurueckdatieren
              (ganze Zahl 0 bis 9999, Vorgabe 0). Der stuendliche Lauf des
              Autoupdaters (--fallback) greift erst, wenn DATE aelter als
              PRIORITY + 1 Tage ist; mit -d 24 (bei PRIORITY=0) laden die
              Knoten also binnen etwa einer Stunde, sobald genug
              Unterschriften da sind. Wirkt nur, wenn Schritt 4 den Baum neu
              baut: gibt es die Ausgabe schon, bleibt deren DATE. DATE ist
              mit unterschrieben, spaeter aendern geht nicht.
  -v name     Variante (Vorgabe ffnef-multi)
  -a dir      wo die Archive liegen (Vorgabe /home/adorfer)
  -w dir      Firmware-Wurzel (Vorgabe /var/www/download.ffnef.de/firmware)
  -T dir      gluon-manifest-tools von hier statt von GitHub (Stand TOOLS_COMMIT)
  -U          am Ende stable (und mit -s sackgasse) umhaengen. Die Pruefung
              entfaellt, wenn der Baum seit der letzten fehlerfreien
              unveraendert ist (Signaturen zaehlen nicht)
  -P          trotzdem neu pruefen
  -A          nur Paketfeeds auffrischen (ab 2026.1): "aktuell" auf die Pakete
              des Laufs -r umhaengen, sonst nichts. stable, Manifeste und die
              Module der anderen Staende bleiben, wie sie sind.
  -b sbranch  broken-Stand, der nicht auf dem Server liegt, z. B. 26122811bro,
              mehrfach (ab 2026.1, mit -U oder -A): legt beide Links an. Die
              Kernelkennung laesst sich dort nicht vergleichen, ein falsches
              Modul lehnt apk am Knoten ab.
  -n          Probelauf: nur zeigen, was geschaehe; Zusammenfuehren nur mit -n
  -V          nur die Version ausgeben (steht auch in der ersten Zeile jedes
              Laufs): sha256 dieser Datei, dazu Commit und Datum, wenn sie
              in einem Git-Klon liegt (so wie per deploy.sh)
  -h, --help  diese Hilfe

BEISPIEL (Release vom 29.11.2026)
  release-einspielen.sh -n -g 2025.1.3 -r 26112715sta -s 24112323sackgasse
  release-einspielen.sh    -g 2025.1.3 -r 26112715sta -s 24112323sackgasse
  release-einspielen.sh    -g 2025.1.3 -r 26112715sta -s 24112323sackgasse -U
  release-einspielen.sh -A -g 2026.1 -r 26122905sta -b 26122811bro

HOCHLADEN (vorher, auf dem Bauhost, je im Bauverzeichnis)
  ../ParallelBuildsystem/scripts/signup-alle --multi --lauf images-<epoche>
  ../ParallelBuildsystem/scripts/signup-alle --sackgasse --lauf <sackgasse-sbranch>

ABLAGE
  werkzeug/ in Neanderfunk/firmware-selector-config; deploy.sh verknuepft es
  nach /usr/local/sbin.
EOF
}

# Stand von gluon-manifest-tools, gegen den dieses Skript geprueft ist
# (-D/-k seit 96d973b0, Hash je Datei einmal seit 20be93a4, Zusatz ohne
# Key-Ordner auch in <domain>.key seit 4bfe0492, -d seit 3cde1e17).
TOOLS_COMMIT=3cde1e17ac2f817707ee546f8e51abadfd881d85
TOOLS_URL="https://raw.githubusercontent.com/Neanderfunk/gluon-manifest-tools/$TOOLS_COMMIT"

GLUON="" SB="" SG_SB="" SG_GLUON=2021.1.2 AUSGABE="" VARIANTE=ffnef-multi
ARCHIVE=/home/adorfer WURZEL=/var/www/download.ffnef.de/firmware TOOLS=""
UMHAENGEN=0 PROBE=0 NEU_PRUEFEN=0 NUR_VERSION=0
ZUSAETZE=() ZUSATZ_GESETZT=0 ZURUECK=0 AUFFRISCHEN=0 BROKEN=()

[ "${1-}" = --help ] && { hilfe; exit 0; }
while getopts "g:r:s:S:z:o:d:v:a:w:T:b:AUPnVh" opt; do
	case "$opt" in
		g) GLUON=$OPTARG ;;
		r) SB=$OPTARG ;;
		s) SG_SB=$OPTARG ;;
		S) SG_GLUON=$OPTARG ;;
		z) ZUSATZ_GESETZT=1; [ "$OPTARG" = - ] || ZUSAETZE+=("$OPTARG") ;;
		o) AUSGABE=$OPTARG ;;
		d) ZURUECK=$OPTARG ;;
		v) VARIANTE=$OPTARG ;;
		a) ARCHIVE=${OPTARG%/} ;;
		w) WURZEL=${OPTARG%/} ;;
		T) TOOLS=${OPTARG%/} ;;
		U) UMHAENGEN=1 ;;
		P) NEU_PRUEFEN=1 ;;
		A) AUFFRISCHEN=1 ;;
		b) BROKEN+=("$OPTARG") ;;
		n) PROBE=1 ;;
		V) NUR_VERSION=1 ;;
		h) hilfe; exit 0 ;;
		*) echo "Aufruf: release-einspielen.sh [optionen] -g <gluon> -r <sbranch>  (--help)" >&2; exit 2 ;;
	esac
done

# Welche Fassung laeuft? Die Datei wird auch lose kopiert, deshalb immer der
# eigene sha256; im Git-Klon (deploy.sh) dazu der letzte Commit dieser Datei.
version() {
	local selbst ordner h g=""
	selbst=$(readlink -f "${BASH_SOURCE[0]}")
	ordner=$(dirname "$selbst")
	h=$(sha256sum "$selbst" | cut -c1-12)
	g=$(git -C "$ordner" log -1 --format='%h %cd' --date=short -- "$selbst" 2>/dev/null) || g=""
	if [ -n "$g" ] && ! git -C "$ordner" diff --quiet HEAD -- "$selbst" 2>/dev/null; then
		g="$g, lokal geaendert"
	fi
	printf 'release-einspielen.sh sha256 %s%s (%s)\n' "$h" "${g:+, Commit $g}" "$selbst"
}
version
[ "$NUR_VERSION" = 1 ] && exit 0

[ -n "$GLUON" ] && [ -n "$SB" ] || { echo "-g und -r sind Pflicht (--help)." >&2; exit 2; }
[[ "$ZURUECK" =~ ^(0|[1-9][0-9]{0,3})$ ]] || { echo "-d braucht eine ganze Zahl Stunden, 0 bis 9999 (--help)." >&2; exit 2; }
[[ "$GLUON" =~ ^([0-9]+\.[0-9]+)(\.[0-9]+)?$ ]] || { echo "-g braucht eine Gluon-Version wie 2025.1.3 oder 2026.1, nicht \"$GLUON\" (--help)." >&2; exit 2; }
REIHE=${BASH_REMATCH[1]}
# Ab 2026.1 apk statt opkg: nur dort ziehen die Paketfeeds je Reihe mit.
APK=0; [ "${REIHE%%.*}" -ge 2026 ] && APK=1
if [ "$AUFFRISCHEN" = 1 ] || [ "${#BROKEN[@]}" -gt 0 ]; then
	[ "$APK" = 1 ] || { echo "-A und -b gibt es erst ab Gluon 2026.1 (--help)." >&2; exit 2; }
	[ "$AUFFRISCHEN" = 1 ] || [ "$UMHAENGEN" = 1 ] || { echo "-b wirkt nur zusammen mit -U oder -A (--help)." >&2; exit 2; }
	[ "$AUFFRISCHEN" = 0 ] || { [ "$UMHAENGEN" = 0 ] && [ -z "$SG_SB" ]; } || { echo "-A geht nicht zusammen mit -U oder -s (--help)." >&2; exit 2; }
	for b in "$SB" ${BROKEN[@]+"${BROKEN[@]}"}; do
		[[ "$b" =~ ^[0-9]{8}[a-z]+$ ]] || { echo "\"$b\" ist kein Release-Name wie 26122811bro (--help)." >&2; exit 2; }
	done
fi
[ "$ZUSATZ_GESETZT" = 1 ] || ZUSAETZE=(stable.2023.2.6-26101600sta)

REL="stable.$GLUON-$SB"
AUSGABE=${AUSGABE:-$REL-erx-sackgasse}
# Reihe = die ersten beiden Stellen: das erste Release einer Reihe hat keine
# dritte (v2026.1), die Firmware fragt trotzdem opkg-2026.1.x ab.
OPKG_DIR="opkg-$REIHE.x"

sag()    { printf '%s\n' "$*"; }
schritt(){ printf '\n== %s\n' "$*"; }
ende()   { printf 'release-einspielen: %s\n' "$*" >&2; exit 1; }
tu()     { if [ "$PROBE" = 1 ]; then sag "   (Probelauf) $*"; else "$@"; fi; }

cd "$WURZEL" || ende "Firmware-Wurzel $WURZEL fehlt."
[ "$PROBE" = 1 ] || [ -w . ] || ende "$WURZEL ist nicht beschreibbar (als root starten)."
[ "$AUFFRISCHEN" = 1 ] || command -v 7z >/dev/null || ende "7z fehlt."

# Archiv in einen versteckten Ordner auspacken und erst dann umbenennen.
# $1 Archiv, $2 Ziel; liegt im Archiv genau ein Ordner (packages/opkg) und ist
# $3 gesetzt, wird dieser eine Ordner zum Ziel.
auspacken() {
	local archiv=$1 ziel=$2 einzeln=${3-} tmp innen
	if [ -e "$ziel" ]; then sag "   $ziel: schon da"; return 0; fi
	if [ "$PROBE" = 1 ]; then sag "   (Probelauf) ${archiv##*/} -> $ziel"; return 0; fi
	tmp="$(dirname "$ziel")/.neu-$(basename "$ziel")"
	rm -rf -- "$tmp"; mkdir -p -- "$tmp" || ende "mkdir $tmp"
	7z x -bd -y -o"$tmp" "$archiv" >/dev/null || { rm -rf -- "$tmp"; ende "7z x $archiv gescheitert."; }
	if [ -n "$einzeln" ]; then
		innen=$(find "$tmp" -mindepth 1 -maxdepth 1)
		[ "$(printf '%s\n' "$innen" | grep -c .)" = 1 ] && [ -d "$innen" ] \
			|| { rm -rf -- "$tmp"; ende "${archiv##*/}: erwartet genau einen Ordner im Archiv, gefunden: $(basename -a $innen | tr '\n' ' ')"; }
		mv -- "$innen" "$ziel" && rmdir -- "$tmp" || ende "mv $innen $ziel"
	else
		mv -- "$tmp" "$ziel" || ende "mv $tmp $ziel"
	fi
	sag "   ${archiv##*/} -> $ziel"
}

# Symlink anlegen oder bestaetigen; einen anders zeigenden nie still ersetzen.
verlinken() {
	local link=$1 ziel=$2
	if [ -L "$link" ]; then
		if [ "$(readlink -- "$link")" = "$ziel" ]; then sag "   $link -> $ziel: schon da"; return 0; fi
		ende "$link zeigt auf $(readlink -- "$link"), erwartet $ziel. Von Hand pruefen."
	fi
	[ -e "$link" ] && ende "$link gibt es schon und ist kein Symlink."
	tu mkdir -p -- "$(dirname "$link")"
	tu ln -s -- "$ziel" "$link"
	[ "$PROBE" = 1 ] || sag "   $link -> $ziel"
}

# ---------------------------------------------------------------- Paketfeeds je Reihe
# Symlink setzen oder umhaengen, ohne Luecke (Umbenennen statt Loeschen und
# Neuanlegen, Knoten fragen laufend ab). Echte Ordner bleiben stehen.
setzen() { # $1 Link, $2 Ziel
	local link=$1 ziel=$2 ist=""
	[ -L "$link" ] && ist=$(readlink -- "$link")
	if [ "$ist" = "$ziel" ]; then sag "   $link -> $ziel: schon da"; return 0; fi
	if [ -z "$ist" ] && [ -e "$link" ]; then sag "   $link: echter Ordner, nicht angefasst"; return 0; fi
	[ -n "$ist" ] && sag "   $link: bisher $ist  (Rueckweg: ln -sfn $ist $link)"
	if [ "$PROBE" = 1 ]; then tu ln -sfn -- "$ziel" "$link"; return 0; fi
	rm -f -- "$link.neu"
	ln -s -- "$ziel" "$link.neu" && mv -Tf -- "$link.neu" "$link" || ende "$link liess sich nicht umhaengen."
	sag "   $link -> $ziel"
}

# Nummer JJMMTTHH des Laufs aus einem Pfad, 0 wenn keine drin ist.
nummer() { if [[ "$1" =~ -([0-9]{8})[a-z]+(/modules|/packages)?/?$ ]]; then echo "$((10#${BASH_REMATCH[1]}))"; else echo 0; fi; }

# Kernelkennung (6.12.122~<32 hex>) aus einer packages.adb: alle kmods haengen
# an kernel=<kennung>. Die Datei ist "ADB." (roh) oder "ADBd" (Deflate ohne
# Kopf); gzip packt das mit vorgesetztem Kopf aus und meckert nur ueber die
# fehlende Pruefsumme am Ende. Leere Ausgabe: nicht eindeutig lesbar.
kennung() {
	local k
	k=$(case "$(head -c 4 -- "$1" | tr -d '\0')" in
		ADB.) cat -- "$1" ;;
		ADBd) { printf '\037\213\010\0\0\0\0\0\0\0'; tail -c +5 -- "$1"; } | gzip -dc 2>/dev/null ;;
	esac | LC_ALL=C grep -aoE '[0-9]+(\.[0-9]+)+~[0-9a-f]{32}' | sort -u)
	[ "$(printf '%s\n' "$k" | grep -c .)" = 1 ] && printf '%s' "$k"
}

# "<target>/<subtarget> <kennung>" je Target eines Modulbaums, einmal je Baum.
declare -A KENNUNGEN=()
kennungen_lesen() { # $1 Baum; Ergebnis in KENNUNGEN[$1]
	local p
	[ -n "${KENNUNGEN[$1]+x}" ] && return 0
	KENNUNGEN[$1]=$(find -L "$1" -type f -name packages.adb -printf '%P\n' 2>/dev/null | LC_ALL=C sort \
		| while IFS= read -r p; do printf '%s %s\n' "${p%/packages.adb}" "$(kennung "$1/$p")"; done)
}

# Passt der Modulbaum $2 fuer Knoten, deren Module bisher aus $1 kommen? Jedes
# Target aus $1 muss in $2 mit derselben Kennung stehen. Sonst Grund in GRUND.
module_passen() {
	local zeile n=0 weg=0 erste=""
	kennungen_lesen "$1"; kennungen_lesen "$2"
	while IFS= read -r zeile; do
		[ -n "$zeile" ] || continue
		n=$((n + 1))
		[ -n "${zeile#* }" ] && grep -qxF -- "$zeile" <<<"${KENNUNGEN[$2]}" && continue
		weg=$((weg + 1)); erste=${erste:-${zeile%% *}}
	done <<<"${KENNUNGEN[$1]}"
	if [ "$n" = 0 ]; then GRUND="keine packages.adb in $1"; return 1; fi
	if [ "$weg" -gt 0 ]; then GRUND="Kernelkennung in $weg von $n Targets anders, nicht lesbar oder Target fehlt (zuerst $erste)"; return 1; fi
	GRUND="Kernelkennung in $n Targets gleich"
}

# modules/gluon-$1 auf den Baum $2 nachziehen. $3 = 1: per -b verlangt.
module_nachziehen() {
	local x=$1 neu=$2 verlangt=${3-0} link="modules/gluon-$1" ist="" bezug="" d
	if [ -L "$link" ]; then
		ist=$(readlink -- "$link")
	elif [ -e "$link" ]; then
		sag "   $link: echter Ordner, nicht angefasst"; return 0
	fi
	if [ "$ist" = "$neu" ]; then sag "   $link -> $neu: schon da"; return 0; fi
	# Verglichen wird mit dem eigenen Baum des Stands, solange es ihn gibt,
	# sonst mit dem, auf den der Link zeigt.
	for d in "$WURZEL/stable.$REIHE"*-"$x"/modules; do [ -d "$d" ] && bezug=$d; done
	if [ -z "$bezug" ] && [ "$verlangt" = 1 ]; then
		setzen "$link" "$neu"
		sag "     Kernelkennung nicht verglichen, $x liegt nicht auf dem Server"
		return 0
	fi
	bezug=${bezug:-$ist}
	if [ -z "$bezug" ] || [ ! -d "$bezug" ]; then
		sag "   ACHTUNG: $link: ${ist:-kein Link}, kein Modulbaum zum Vergleichen. Nicht angefasst (mit -b $x verlangen)."
		return 0
	fi
	if [ "$verlangt" != 1 ] && [ "$(nummer "$ist")" -gt "$(nummer "$neu")" ]; then
		sag "   $link: zeigt schon auf den neueren Baum $ist, bleibt"; return 0
	fi
	if module_passen "$bezug" "$neu"; then
		setzen "$link" "$neu"
		sag "     $GRUND"
	else
		sag "   $link: bleibt auf ${ist:-(kein Link)}. $GRUND."
		[ -z "$ist" ] || sag "     Diesen Baum NICHT wegraeumen."
	fi
}

# "<target>/<subtarget>" je Target eines Paketbaums (<target>/<subtarget>/<feed>/packages.adb).
paket_targets() { find -L "$1" -type f -name packages.adb -printf '%P\n' 2>/dev/null | sed 's|/[^/]*/packages\.adb$||' | LC_ALL=C sort -u; }

# $1 Pakete, $2 Module des Laufs (absolut, $2 darf leer sein).
feeds_umhaengen() {
	local pakete=$1 module=$2 aktuell="$OPKG_DIR/aktuell" l x ist fehlt staende=()
	if [ ! -d "$pakete" ]; then
		[ "$PROBE" = 1 ] || ende "$pakete fehlt."
		sag "   (Probelauf) Paketfeeds erst nach dem Auspacken moeglich"; return 0
	fi
	[ -n "$(paket_targets "$pakete")" ] || ende "$pakete enthaelt keine <target>/<subtarget>/<feed>/packages.adb."
	[ -L "$aktuell" ] || [ ! -e "$aktuell" ] || ende "$aktuell gibt es schon und ist kein Symlink."
	for l in "$OPKG_DIR"/gluon-*; do
		x=${l##*/gluon-}
		[[ "$x" =~ ^[0-9]{8}[a-z]+$ ]] || continue
		[ "$x" = "$SB" ] || [[ " ${BROKEN[*]-} " == *" $x "* ]] || staende+=("$x")
	done

	ist=$(readlink -- "$aktuell") || ist=""
	if [ "$AUFFRISCHEN" != 1 ] && [ -d "$aktuell" ] && [ "$(nummer "$ist")" -gt "$(nummer "$pakete")" ]; then
		sag "   $aktuell: zeigt auf den neueren Lauf $ist, bleibt (zuruecknehmen: -A -g $GLUON -r $SB)"
	else
		# Verliert ein Target seine Pakete? Ein broken-Lauf hat oft nur wenige.
		fehlt=$(for l in "$aktuell" "$OPKG_DIR"/gluon-*; do
				[ -L "$l" ] && readlink -f -- "$l"
			done | sort -u | while IFS= read -r l; do paket_targets "$l"; done \
			| LC_ALL=C sort -u | LC_ALL=C comm -23 - <(paket_targets "$pakete") | tr '\n' ' ')
		if [ -n "$fehlt" ]; then
			[ "$AUFFRISCHEN" = 1 ] && ende "$pakete hat keine Pakete fuer: ${fehlt% }. Bisher gab es dort welche, nichts umgehaengt."
			sag "   ACHTUNG: keine Pakete mehr fuer: ${fehlt% }"
		fi
		setzen "$aktuell" "$pakete"
	fi
	for x in "$SB" ${BROKEN[@]+"${BROKEN[@]}"} ${staende[@]+"${staende[@]}"}; do
		setzen "$OPKG_DIR/gluon-$x" "$WURZEL/$OPKG_DIR/aktuell"
	done

	if [ -z "$module" ] || [ ! -d "$module" ]; then
		[ "${#BROKEN[@]}" = 0 ] || sag "   ACHTUNG: $SB hat keine Module auf dem Server, fuer ${BROKEN[*]} nur den Paket-Link gesetzt."
		return 0
	fi
	for x in ${BROKEN[@]+"${BROKEN[@]}"}; do
		[ "$x" = "$SB" ] || module_nachziehen "$x" "$module" 1
	done
	[ "$AUFFRISCHEN" = 1 ] && return 0
	for x in ${staende[@]+"${staende[@]}"}; do module_nachziehen "$x" "$module"; done
}

if [ "$AUFFRISCHEN" = 1 ]; then
	schritt "Paketfeeds der Reihe $REIHE auf den Stand $SB"
	# Entweder ein eingespieltes Release oder von Hand abgelegte Ordner.
	pakete="$WURZEL/$REL/packages" module="$WURZEL/$REL/modules"
	if [ ! -d "$pakete" ]; then
		pakete="$WURZEL/$OPKG_DIR/gluon-$SB"
		[ -d "$pakete" ] && [ ! -L "$pakete" ] || ende "keine Paketfeeds von $SB: weder $REL/packages noch ein echter Ordner $OPKG_DIR/gluon-$SB."
	fi
	if [ ! -d "$module" ]; then
		module="$WURZEL/modules/gluon-$SB"
		[ -d "$module" ] && [ ! -L "$module" ] || module=""
	fi
	feeds_umhaengen "$pakete" "$module"
	schritt "Fertig. stable und Manifeste sind unveraendert."
	exit 0
fi

# ---------------------------------------------------------------- 1. Multi
schritt "1. Multi auspacken nach $REL/"
EPOCHE=""
for a in "$ARCHIVE"/multidomain-"$VARIANTE"-[0-9]*-images-*.7z; do
	[ -f "$a" ] || continue
	case "$a" in *.packages.7z|*.opkg.7z) continue ;; esac
	e=${a##*-images-}; e=${e%.7z}
	# Kein grep -q: es hoert beim ersten Treffer auf zu lesen, 7z stirbt an
	# SIGPIPE (141), und mit pipefail gilt der Treffer als Fehlschlag. Am
	# Test-Baum fiel das nicht auf, dessen Listen passten in einen Puffer;
	# am 01.12.2026 auf firmware6 fand es so kein Archiv.
	if 7z l -ba "$a" 2>/dev/null | grep -- "-$SB-" >/dev/null; then
		[ -n "$EPOCHE" ] && [ "$EPOCHE" != "$e" ] && ende "zwei Laeufe mit $SB in $ARCHIVE: images-$EPOCHE und images-$e."
		EPOCHE=$e
	fi
done
if [ -z "$EPOCHE" ]; then
	[ -d "$REL/$VARIANTE" ] && [ -d "$REL/$VARIANTE-key" ] && [ -d "$REL/modules" ] && [ -d "$REL/packages" ] \
		|| ende "kein Archiv multidomain-$VARIANTE-*-images-*.7z mit $SB in $ARCHIVE, und $REL/ ist nicht vollstaendig."
	sag "   keine Archive mehr, $REL/ ist vollstaendig"
else
	sag "   Lauf images-$EPOCHE"
	eins() { # $1 Muster; genau ein Treffer
		local t; t=$(ls -1 "$ARCHIVE"/$1 2>/dev/null)
		[ "$(printf '%s\n' "$t" | grep -c .)" = 1 ] || ende "erwartet genau ein Archiv $1 in $ARCHIVE, gefunden: ${t:-keins}"
		printf '%s\n' "$t"
	}
	# Erst alle vier finden, dann auspacken: ein fehlendes Archiv bricht ab,
	# bevor etwas angelegt ist ("ende" in $(...) beendete nur die Subshell).
	A_N=$(eins "multidomain-$VARIANTE-[0-9]*-images-$EPOCHE.7z") || exit 1
	A_K=$(eins "multidomain-$VARIANTE-key-[0-9]*-images-$EPOCHE.7z") || exit 1
	A_P=$(eins "multidomain-$VARIANTE-*-images-$EPOCHE.packages.7z") || exit 1
	A_O=$(eins "multidomain-$VARIANTE-*-images-$EPOCHE.opkg.7z") || exit 1
	tu mkdir -p -- "$REL"
	auspacken "$A_N" "$REL/$VARIANTE"
	auspacken "$A_K" "$REL/$VARIANTE-key"
	auspacken "$A_P" "$REL/modules"  einzeln
	auspacken "$A_O" "$REL/packages" einzeln
fi
if [ "$PROBE" != 1 ]; then
	for v in "$VARIANTE" "$VARIANTE-key"; do
		m="$REL/$v/sysupgrade/stable.manifest"
		[ -f "$m" ] || ende "$m fehlt."
		grep -q -- " $SB " "$m" || ende "$m nennt $SB nicht - falsches Archiv?"
	done
	n=$(ls "$REL/$VARIANTE/site/domains/"*.conf 2>/dev/null | wc -l)
	[ "$n" -gt 0 ] || ende "$REL/$VARIANTE/site/domains/*.conf fehlt (Multidomain-Bau?)."
	sag "   $n Domains, $(grep -c sysupgrade.bin "$REL/$VARIANTE/sysupgrade/stable.manifest") Images je Variante"
fi

# ---------------------------------------------------------------- 2. Symlinks Feeds
schritt "2. Symlinks fuer Module und Paketfeeds"
# Ab 2026.1 darf der Link nach einem -U schon weitergezogen sein: Pakete auf
# "aktuell", Module auf einen anderen Baum der Reihe mit gleichem Kernel.
ziel_m="$WURZEL/$REL/modules" ziel_p="$WURZEL/$REL/packages"
if [ "$APK" = 1 ]; then
	[ "$(readlink -- "$OPKG_DIR/gluon-$SB")" = "$WURZEL/$OPKG_DIR/aktuell" ] && ziel_p="$WURZEL/$OPKG_DIR/aktuell"
	ist=$(readlink -- "modules/gluon-$SB") || ist=""
	if [ -n "$ist" ] && [ "$ist" != "$ziel_m" ] && [ -d "$ist" ] && [ -d "$ziel_m" ]; then
		if module_passen "$ziel_m" "$ist"; then
			ziel_m=$ist
		else
			# Per -b geraten, bevor der eigene Baum da war.
			sag "   modules/gluon-$SB zeigt auf einen fremden Baum. $GRUND."
			setzen "modules/gluon-$SB" "$ziel_m"
			ziel_m=""
		fi
	fi
fi
[ -z "$ziel_m" ] || verlinken "modules/gluon-$SB" "$ziel_m"
verlinken "$OPKG_DIR/gluon-$SB"   "$ziel_p"

# ---------------------------------------------------------------- 3. Sackgasse
schritt "3. Sackgasse"
if [ -n "$SG_SB" ]; then
	SG="sackgasse.$SG_GLUON-${SG_SB%sackgasse}"
	n=0
	for a in "$ARCHIVE"/*-20[0-9][0-9]-*-"$SG_SB".7z; do
		[ -f "$a" ] || continue
		d=${a##*/}; d=${d%%-20[0-9][0-9]-*}
		[ "$n" = 0 ] && [ ! -d "$SG" ] && tu mkdir -p -- "$SG"
		auspacken "$a" "$SG/$d"
		n=$((n + 1))
	done
	[ "$n" -gt 0 ] || [ -d "$SG" ] || ende "keine Archive *-$SG_SB.7z in $ARCHIVE und kein $SG/."
	if [ "$PROBE" != 1 ]; then
		leer=""
		for d in "$SG"/*/; do
			d=${d%/}
			ls "$d"/sysupgrade/*.manifest >/dev/null 2>&1 || leer="$leer ${d##*/}"
		done
		[ -z "$leer" ] || ende "in $SG ohne sysupgrade/*.manifest:$leer. Diese Ordner wegraeumen, das Archiv pruefen (7z l) oder neu hochladen (signup-alle --sackgasse <domain>), dann noch einmal starten."
		sag "   $SG: $(ls -d "$SG"/*/ | wc -l) Domain-Ordner, alle mit Manifest"
	fi
else
	[ -L sackgasse ] || ende "ohne -s braucht es den Symlink sackgasse."
	SG=$(readlink sackgasse); SG=${SG%/}; SG=${SG#"$WURZEL/"}
	sag "   ohne -s: bisherige Sackgasse $SG"
fi

# ---------------------------------------------------------------- Werkzeuge
if [ -z "$TOOLS" ]; then
	TOOLS=$(mktemp -d /tmp/gluon-manifest-tools.XXXXXX) || ende "mktemp"
	trap 'rm -rf -- "$TOOLS"' EXIT
	for s in manifeste-zusammenfuehren.sh manifest-pruefen.sh; do
		curl -fsSL -o "$TOOLS/$s" "$TOOLS_URL/$s" || ende "$s von GitHub (Stand $TOOLS_COMMIT) nicht ladbar."
	done
fi

# ---------------------------------------------------------------- 4. Zusammenfuehren
schritt "4. Zusammenfuehren nach $AUSGABE/"
ARGS=(-D auto -b "$REL/$VARIANTE" -k "$REL/$VARIANTE-key")
for z in "${ZUSAETZE[@]}"; do
	[ -d "$z" ] || ende "Zusatz $z fehlt."
	ARGS+=(-z "$z")
done
ARGS+=(-z "$SG" -o "$AUSGABE" -d "$ZURUECK")
sag "   manifeste-zusammenfuehren.sh ${ARGS[*]}"
if [ -e "$AUSGABE" ]; then
	sag "   $AUSGABE: schon da, nicht neu erzeugt (zum Neuaufbau erst wegraeumen)"
	if [ "$ZURUECK" != 0 ]; then
		sag "   ACHTUNG: -d $ZURUECK bleibt WIRKUNGSLOS, DATE steht schon in den fertigen Manifesten:"
		cat "$AUSGABE"/*/sysupgrade/*.manifest 2>/dev/null | sed -n 's/^DATE=//p' | sort \
			| awk 'NR == 1 { a = $0 } { n = $0 } END { print "     aelteste DATE " a ", neueste " n }'
		sag "   Fuer ein anderes DATE $AUSGABE wegraeumen oder mit -o neu bauen, danach neu unterschreiben."
	fi
else
	if [ "$PROBE" = 1 ] && { [ ! -d "$REL/$VARIANTE" ] || [ ! -d "$SG" ]; }; then
		sag "   (Probelauf) Zusammenfuehren erst nach dem Auspacken moeglich"
	else
		bash "$TOOLS/manifeste-zusammenfuehren.sh" -n "${ARGS[@]}" > "/tmp/release-einspielen-$SB.probe.log" 2>&1 \
			|| { tail -20 "/tmp/release-einspielen-$SB.probe.log"; ende "Probelauf des Zusammenfuehrens gescheitert, Log /tmp/release-einspielen-$SB.probe.log"; }
		grep '^Domains:' "/tmp/release-einspielen-$SB.probe.log" | sed 's/^/   Probelauf: /'
		if [ "$PROBE" != 1 ]; then
			bash "$TOOLS/manifeste-zusammenfuehren.sh" "${ARGS[@]}" > "/tmp/release-einspielen-$SB.merge.log" 2>&1 \
				|| { tail -20 "/tmp/release-einspielen-$SB.merge.log"; ende "Zusammenfuehren gescheitert, Log /tmp/release-einspielen-$SB.merge.log"; }
			grep '^Domains:' "/tmp/release-einspielen-$SB.merge.log" | sed 's/^/   /'
		fi
	fi
fi

# ---------------------------------------------------------------- 5. Pruefen
schritt "5. Pruefen (sha256 je Datei, auf firmware6 10 bis 40 Minuten)"
# Fingerabdruck des Baums ohne die Images zu lesen: jede Datei (Symlinks
# aufgeloest) mit Groesse und Zeitstempel, dazu die Manifeste OHNE ihre
# Signaturen. Signaturen einspielen aendert ihn also nicht, jede andere
# Aenderung schon. Stimmt er mit dem der letzten fehlerfreien Pruefung,
# wird nicht noch einmal geprueft (-P erzwingt es): am 01.12.2026 dauerte
# die Pruefung 40 Minuten, und vor -U lief sie ein zweites Mal.
fingerabdruck() {
	{
		find -L "$AUSGABE" -type f ! -name '*.manifest' -printf '%P %s %T@\n' | LC_ALL=C sort
		find -L "$AUSGABE" -type f -name '*.manifest' -printf '%P\n' | LC_ALL=C sort | while IFS= read -r m; do
			printf '== %s\n' "$m"; sed '/^---$/q' "$AUSGABE/$m"
		done
	} | sha256sum | cut -d' ' -f1
}
STEMPEL="/var/tmp/release-einspielen-$SB.geprueft"
if [ "$PROBE" = 1 ]; then
	sag "   (Probelauf) manifest-pruefen.sh -b stable -K -q $AUSGABE"
else
	FA=$(fingerabdruck)
	if [ "$NEU_PRUEFEN" != 1 ] && [ -s "$STEMPEL" ] && [ "$(sed -n 1p "$STEMPEL")" = "$FA" ]; then
		sag "   fehlerfrei geprueft am $(sed -n 2p "$STEMPEL"), seitdem unveraendert (ausser Signaturen): nicht noch einmal (-P erzwingt es)"
	else
		bash "$TOOLS/manifest-pruefen.sh" -b stable -K -q "$AUSGABE" > "/tmp/release-einspielen-$SB.pruefen.log" 2>&1
		rc=$?
		tail -2 "/tmp/release-einspielen-$SB.pruefen.log" | sed 's/^/   /'
		ohne=$(grep 'von keinem Manifest genannt' "/tmp/release-einspielen-$SB.pruefen.log" | sed 's/.*genannt: //' | sort | uniq -c | sort -rn | head -8)
		[ -n "$ohne" ] && { sag "   ohne Manifest (je Datei: Anzahl Domain-Ordner):"; printf '%s\n' "$ohne" | sed 's/^/     /'; }
		if [ "$rc" != 0 ]; then
			rm -f -- "$STEMPEL"
			ende "Pruefung meldet FEHLER, Log /tmp/release-einspielen-$SB.pruefen.log. Nicht umhaengen."
		fi
		# Abdruck von VOR der Pruefung: aendert sich waehrenddessen etwas,
		# passt er beim naechsten Mal nicht, und es wird erneut geprueft.
		printf '%s\n%s\n' "$FA" "$(date '+%d.%m.%Y %H:%M')" > "$STEMPEL"
	fi
fi

# ---------------------------------------------------------------- 6. Umhaengen
schritt "6. Umhaengen"
if [ "$UMHAENGEN" != 1 ]; then
	sag "   nicht verlangt (-U). Von Hand: ln -sfn $AUSGABE stable"
else
	umhaengen() { # $1 Link, $2 Ziel
		[ -L "$1" ] || ende "$1 ist kein Symlink, nicht angefasst."
		sag "   $1: bisher $(readlink -- "$1")  (Rueckweg: ln -sfn $(readlink -- "$1") $1)"
		tu ln -sfn -- "$2" "$1"
		[ "$PROBE" = 1 ] || sag "   $1 -> $2"
	}
	[ "$PROBE" = 1 ] || ls -d "$AUSGABE"/*/sysupgrade >/dev/null 2>&1 || ende "$AUSGABE hat keine Domain-Ordner, stable nicht umgehaengt."
	umhaengen stable "$AUSGABE"
	[ -n "$SG_SB" ] && umhaengen sackgasse "$SG"
	if [ "$APK" = 1 ]; then
		schritt "7. Paketfeeds der Reihe $REIHE nachziehen"
		feeds_umhaengen "$WURZEL/$REL/packages" "$WURZEL/$REL/modules"
	fi
fi

schritt "Fertig. Weitere Signaturen: manifeste-unterschreiben.sh beim Signer, dann manifest-signaturen-einspielen.sh hier. Umhaengen braucht keine neuen."
