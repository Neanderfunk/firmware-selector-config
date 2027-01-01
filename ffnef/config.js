/*
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

var config = {
  // list images on console that match no model
  listMissingImages: false,
  // see devices.js for different vendor model maps
  vendormodels: vendormodels,
  // set enabled categories of devices (see devices.js)
  enabled_device_categories: ["recommended","ath10k_lowmem","small_kernel_part","legacy_target","8_32","16_32"],
  // Display a checkbox that allows to display not recommended devices.
  // This only make sense if enabled_device_categories also contains not
  // recommended devices.
  recommended_toggle: true,
  // Optional link to an info page about no longer recommended devices
  recommended_info_link: null,
  // community prefix of the firmware images
  community_prefix: /gluon-[a-z]{0,}-{0,1}/i,
  // firmware version regex
  // Multidomain-Images heissen gluon-ffnef-26112715sta-<geraet>...; nach dem
  // Abschneiden des community_prefix bleibt "-26112715sta-<geraet>".
  version_regex: '([0-9]{8}sta-)',

  // Was im Downloadknopf in Klammern steht: nur "26112715sta", ohne den
  // Trenner, der zum Ausdruck gehoert, aber nicht angezeigt wird.
  prettyPrintVersionRegex: '^([0-9]{8}sta)-',
  // relative image paths and branch
  directories: {
    // Seit stable 2025.1.3-26112715sta gibt es nur noch ein Multidomain-
    // Image fuer alle Domains; die Domain waehlt man nach der Installation
    // im Config-Mode (config-mode-domain-select). Deshalb ein einziger
    // "Branch" und keine Domainauswahl mehr im Downloader.
    // "stable-multi" ist ein Zeiger aus ffnef/images.links.
    './images/stable-multi/factory/': 'stable',
    './images/stable-multi/sysupgrade/': 'stable',
    './images/stable-multi/other/': 'stable',
    // Key-Firmware: gleiche Dateinamen, startet ohne Setup und mit den
    // SSH-Schluesseln der Aktiven. Nur nach Absprache (adorfer 01.12.2026).
    // Der Name muss zu branch_descriptions und zu ffnef.js passen.
    './images/stable-multi-key/factory/': 'Key-Firmware',
    './images/stable-multi-key/sysupgrade/': 'Key-Firmware',
    './images/stable-multi-key/other/': 'Key-Firmware',
  },
  // page title
  title: 'Freifunk-Router Firmware Neanderfunk',
  // branch descriptions shown during selection
  branch_descriptions: {
    stable: 'Gut getestet, zuverlässig und stabil.',
    'Key-Firmware': 'Startet ohne Setup, mit SSH-Schlüsseln für Fernwartung durch Neanderfunk-Aktive. Nur nach Absprache verwenden, z.B. Installationen in Projekten.',
  },
  // Test-Firmware: ein freigegebener broken-Lauf, nur die Key-Variante
  // (adorfer 01.01.2027). Steht bewusst NICHT in directories: app.js wuerde
  // sonst auch Modelle und Installationsarten anbieten, die es nur im
  // Teststand gibt, und die Tabelle "Firmware" direkt darauf verlinken.
  // ffnef.js zeigt den Knopf nur, wenn es zur Key-Datei dieselbe Datei im
  // Teststand gibt und der neuer ist. Der Warntext steht in index.html.
  ffnef_test: {
    pfad: './images/test-multi-key/',
    name: 'Test-Firmware',
    knopf: 'Test-Firmware anzeigen',
    beschreibung: 'Vorabversion, noch nicht freigegeben. Nur nach Absprache. Startet ohne Setup, mit SSH-Schlüsseln für Fernzugriff durch Neanderfunk-Aktive.',
  },
  // recommended branch will be marked during selection
  recommended_branch: 'stable',
  // experimental branches (show a warning for these branches)
  experimental_branches: ['experimental'],
  // path to preview pictures directory
  preview_pictures: 'pictures/',
  preview_pictures_ext: '.svg',
  // link to changelog
  changelog: 'https://github.com/Neanderfunk/FirmwareConfigs/releases',
  // links for instructions like flashing of certain devices (optional)
  // can be set for a whole model or individual revisions
  // overwrites default values from devices_info in devices.js
  // Erzeugt von werkzeug/anleitungen-verdrahten.py aus
  // https://routersoftware.neanderfunk.de/anleitungen/index.json (Stand gluon-rampe-installer c5fff45a9)
  // Nicht von Hand pflegen, sondern das Werkzeug neu laufen lassen.
  devices_info: {
    "AVM": {
      "FRITZ!Box 3370": {"v2 Hynix": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-3370-rev-2-hynix-nand.html", "v2 Micron": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-3370-rev-2-micron-nand.html"},
      "FRITZ!Box 3390": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-3390.html",
      "FRITZ!Box 4020": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-4020.html",
      "FRITZ!Box 4040": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-4040.html",
      "FRITZ!Box 7312": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7312.html",
      "FRITZ!Box 7360": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7360-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7360-v2.html"},
      "FRITZ!Box 7360 SL": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7360-sl.html",
      "FRITZ!Box 7362 SL": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7362-sl.html",
      "FRITZ!Box 7412": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7412.html",
      "FRITZ!Box 7430": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7430.html",
      "FRITZ!Box 7520": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7520.html",
      "FRITZ!Box 7530": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-box-7530.html",
      "FRITZ!Repeater 1200": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-repeater-1200.html",
      "FRITZ!Repeater 3000": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-repeater-3000.html",
      "FRITZ!WLAN Repeater 1750E": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-wlan-repeater-1750e.html",
      "FRITZ!WLAN Repeater 300E": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-wlan-repeater-300e.html",
      "FRITZ!WLAN Repeater 450E": "https://routersoftware.neanderfunk.de/anleitungen/de/avm-fritz-wlan-repeater-450e.html",
    },
    "Aruba": {
      "AP-303": "https://routersoftware.neanderfunk.de/anleitungen/de/aruba-ap-303.html",
      "AP-303H": "https://routersoftware.neanderfunk.de/anleitungen/de/aruba-ap-303h.html",
      "AP-365": "https://routersoftware.neanderfunk.de/anleitungen/de/aruba-ap-365.html",
      "Instant On AP11": "https://routersoftware.neanderfunk.de/anleitungen/de/aruba-instant-on-ap11.html",
      "Instant On AP11D": "https://routersoftware.neanderfunk.de/anleitungen/de/aruba-instant-on-ap11d.html",
      "Instant On AP17": "https://routersoftware.neanderfunk.de/anleitungen/de/aruba-instant-on-ap17.html",
    },
    "Asus": {
      "TUF-AX4200": "https://routersoftware.neanderfunk.de/anleitungen/de/asus-tuf-ax4200.html",
      "TUF-AX6000": "https://routersoftware.neanderfunk.de/anleitungen/de/asus-tuf-ax6000.html",
    },
    "Buffalo": {
      "WZR-600DHP": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/buffalo-wzr-600dhp.html"},
      "WZR-HP-AG300H": "https://routersoftware.neanderfunk.de/anleitungen/de/buffalo-wzr-hp-ag300h.html",
      "WZR-HP-G300NH": {"v1 - rtl8366s": "https://routersoftware.neanderfunk.de/anleitungen/de/buffalo-wzr-hp-g300nh-rtl8366s.html"},
    },
    "Cudy": {
      "AP1300 Outdoor": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-ap1300-outdoor-v1.html"},
      "AP3000": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-ap3000-v1.html"},
      "AP3000 Outdoor": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-ap3000-outdoor-v1.html"},
      "AP3000 Wall": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-ap3000-wall-v1.html"},
      "M1800": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-m1800.html",
      "M3000": {"v1/v2": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-m3000-v1.html", "v2 (YT8821)": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-m3000-v2-with-motorcomm-yt8821.html"},
      "RE3000": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-re3000-v1.html"},
      "TR1200": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-tr1200-v1.html"},
      "TR3000": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-tr3000-v1.html"},
      "TR3000-256MB": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-tr3000-256mb-v1.html"},
      "WR1000": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr1000.html"},
      "WR1300": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr1300-v1.html"},
      "WR2100": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr2100.html",
      "WR3000": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr3000-v1.html"},
      "WR3000 E": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr3000e-v1.html"},
      "WR3000 H (AX3000)": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr3000h-v1.html"},
      "WR3000 S": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr3000s-v1.html"},
      "WR3000P": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr3000p-v1.html"},
      "WR3000U": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-wr3000u-v1.html"},
      "X6": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-x6-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/cudy-x6-v2.html"},
    },
    "D-Link": {
      "Aquila Pro AI M30": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-aquila-pro-ai-m30-a1.html"},
      "Aquila Pro AI M60": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-aquila-pro-ai-m60-a1.html"},
      "COVR-X1860": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-covr-x1860-a1.html"},
      "DAP-1330": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-1330-a1.html"},
      "DAP-1365": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-1365-a1.html"},
      "DAP-1620": {"b1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-1620-b1.html"},
      "DAP-2660": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-2660-a1.html"},
      "DAP-2680": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-2680-a1.html"},
      "DAP-2695": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-2695-a1.html"},
      "DAP-X1860": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dap-x1860-a1.html"},
      "DIR-505": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dir-505.html",
      "DIR-860L": {"b1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dir-860l-b1.html"},
      "DIR-878": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dir-878-a1.html"},
      "DIR-882": {"a1": "https://routersoftware.neanderfunk.de/anleitungen/de/d-link-dir-882-a1.html"},
    },
    "Enterasys": {
      "WS-AP3705i": "https://routersoftware.neanderfunk.de/anleitungen/de/enterasys-ws-ap3705i.html",
      "WS-AP3710i": "https://routersoftware.neanderfunk.de/anleitungen/de/enterasys-ws-ap3710i.html",
      "WS-AP3715i": "https://routersoftware.neanderfunk.de/anleitungen/de/enterasys-ws-ap3715i.html",
    },
    "Extreme Networks": {
      "WS-AP3805i": "https://routersoftware.neanderfunk.de/anleitungen/de/extreme-networks-ws-ap3805i.html",
      "WS-AP3825i": "https://routersoftware.neanderfunk.de/anleitungen/de/extreme-networks-ws-ap3825i.html",
    },
    "FriendlyElec": {
      "NanoPi R2C": "https://routersoftware.neanderfunk.de/anleitungen/de/friendlyelec-nanopi-r2c.html",
      "NanoPi R2S": "https://routersoftware.neanderfunk.de/anleitungen/de/friendlyelec-nanopi-r2s.html",
      "NanoPi R3S": "https://routersoftware.neanderfunk.de/anleitungen/de/friendlyelec-nanopi-r3s.html",
      "NanoPi R4S": "https://routersoftware.neanderfunk.de/anleitungen/de/friendlyelec-nanopi-r4s.html",
    },
    "GL.iNet": {
      "6416": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-6416.html",
      "GL-AP1300": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ap1300.html",
      "GL-AR150": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ar150.html",
      "GL-AR300M": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ar300m-nor.html",
      "GL-AR300M Lite": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ar300m-lite.html",
      "GL-AR300M16": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ar300m16.html",
      "GL-AR750": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ar750.html",
      "GL-AR750S": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-ar750s-nor.html",
      "GL-B1300": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-b1300.html",
      "GL-E750": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-e750.html",
      "GL-MT1300": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-mt1300.html",
      "GL-MT2500": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-mt2500.html",
      "GL-MT3000": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-mt3000.html",
      "GL-MT300a": "https://routersoftware.neanderfunk.de/anleitungen/de/gl-mt300a.html",
      "GL-MT300n": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/gl-mt300n.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/gl-mt300n-v2.html"},
      "GL-MT6000": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-mt6000.html",
      "GL-MT750": "https://routersoftware.neanderfunk.de/anleitungen/de/gl-mt750.html",
      "GL-USB150": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-usb150.html",
      "GL-XE300": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-gl-xe300.html",
      "VIXMINI": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-vixmini.html",
      "microuter-N300": "https://routersoftware.neanderfunk.de/anleitungen/de/gl.inet-microuter-n300.html",
    },
    "Genexis": {
      "Pulse EX400": "https://routersoftware.neanderfunk.de/anleitungen/de/genexis-pulse-ex400.html",
    },
    "Hewlett-Packard": {
      "MSM460": "https://routersoftware.neanderfunk.de/anleitungen/de/hewlett-packard-msm460.html",
    },
    "Linksys": {
      "EA6350": {"v3": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-ea6350v3.html"},
      "EA8300": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-ea8300-dallas.html",
      "MX5300": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-mx5300.html",
      "Velop VLP01": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-vlp01.html",
      "Velop WHW01": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-whw01.html",
      "Velop WHW03": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-whw03-velop.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/linksys-whw03-v2-velop.html"},
    },
    "Mercusys": {
      "MR3000X": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/mercusys-mr3000x-v2.html"},
      "MR70X": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/mercusys-mr70x-v1.html"},
      "MR80X": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/mercusys-mr80x-v2.html"},
      "MR90X": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/mercusys-mr90x-v1.html"},
    },
    "Netgear": {
      "DGN3500": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-dgn3500b.html",
      "EAX12": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-eax12.html",
      "EX3700": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-ex3700.html",
      "EX6100": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-ex6100v2.html"},
      "EX6130": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-ex6130.html",
      "EX6150": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-ex6150.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-ex6150v2.html"},
      "Orbi Pro SRR60": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-srr60.html",
      "Orbi Pro SRS60": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-srs60.html",
      "Orbi RBR50": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-rbr50.html",
      "Orbi RBS50": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-rbs50.html",
      "R6020": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-r6020.html",
      "R6120": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-r6120.html",
      "R6220": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-r6220.html",
      "R6260": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-r6260.html",
      "R7800": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-nighthawk-x4s-r7800.html",
      "WAC104": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wac104.html",
      "WAX202": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wax202.html",
      "WAX206": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wax206.html",
      "WAX220": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wax220.html",
      "WNDR3700": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr3700.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr3700-v2.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr3700-v4.html", "v5": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr3700-v5.html"},
      "WNDR3800": {"alle": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr3800.html", "ch": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr3800ch.html"},
      "WNDR4300": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndr4300.html",
      "WNDRMAC": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wndrmac-v2.html"},
      "WNR2200": {"16M": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wnr2200-16m.html", "8M": "https://routersoftware.neanderfunk.de/anleitungen/de/netgear-wnr2200-8m.html"},
    },
    "OpenWrt": {
      "One": "https://routersoftware.neanderfunk.de/anleitungen/de/openwrt-one.html",
    },
    "PC Engines": {
      "ALIX": "https://routersoftware.neanderfunk.de/anleitungen/de/x86-geode.html",
    },
    "Raspberry Pi Foundation": {
      "PI1": "https://routersoftware.neanderfunk.de/anleitungen/de/raspberrypi-model-b.html",
      "PI2": "https://routersoftware.neanderfunk.de/anleitungen/de/raspberrypi-2-model-b.html",
      "PI3": "https://routersoftware.neanderfunk.de/anleitungen/de/raspberrypi-3-model-b.html",
      "PI4": "https://routersoftware.neanderfunk.de/anleitungen/de/raspberrypi-4-model-b.html",
    },
    "Siemens": {
      "WS-AP3610": "https://routersoftware.neanderfunk.de/anleitungen/de/siemens-ws-ap3610.html",
    },
    "Sophos": {
      "AP100": "https://routersoftware.neanderfunk.de/anleitungen/de/sophos-ap100.html",
      "AP100c": "https://routersoftware.neanderfunk.de/anleitungen/de/sophos-ap100c.html",
      "AP15": "https://routersoftware.neanderfunk.de/anleitungen/de/sophos-ap15.html",
      "AP15C": "https://routersoftware.neanderfunk.de/anleitungen/de/sophos-ap15c.html",
      "AP55": "https://routersoftware.neanderfunk.de/anleitungen/de/sophos-ap55.html",
      "AP55c": "https://routersoftware.neanderfunk.de/anleitungen/de/sophos-ap55c.html",
    },
    "TP-Link": {
      "Archer A7": {"v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-a7-v5.html"},
      "Archer AX23": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-ax23-v1.html"},
      "Archer C2": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c2-v1.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c2-v3.html"},
      "Archer C20": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c20-v1.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c20-v4.html", "v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c20-v5.html"},
      "Archer C20i": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c20i.html",
      "Archer C25": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c25-v1.html"},
      "Archer C2600": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c2600.html"},
      "Archer C5": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c5-v1.html"},
      "Archer C50": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c50-v1.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c50-v3.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c50-v4.html", "v6": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c50-v6-ca-eu-ru.html"},
      "Archer C58": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c58-v1.html"},
      "Archer C59": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c59-v1.html"},
      "Archer C6": {"v2 (EU/RU/JP)": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c6-v2-eu-ru-jp.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c6-v3.html"},
      "Archer C7": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c7-v2.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c7-v4.html", "v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c7-v5.html"},
      "CPE210": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe210-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe210-v2.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe210-v3.html"},
      "CPE220": {"v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe220-v3.html"},
      "CPE510": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe510-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe510-v2.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe510-v3.html"},
      "CPE710": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe710-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-cpe710-v2.html"},
      "EAP225-Outdoor": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-eap225-outdoor-v1.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-eap225-outdoor-v3.html"},
      "EAP225-Wall": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-eap225-wall-v2.html"},
      "EAP613": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-eap613-v1.html"},
      "EAP615-Wall": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-eap615-wall-v1.html"},
      "RE200": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-re200-v2.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-re200-v3.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-re200-v4.html"},
      "RE500": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-re500-v1.html"},
      "RE650": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-re650-v1.html"},
      "TL-MR3020": {"v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-mr3020-v3.html"},
      "TL-MR3420": {"v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-mr3420-v5.html"},
      "TL-MR6400": {"v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-mr6400-v5.html"},
      "TL-WA801N/ND": {"v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wa801nd-v5.html"},
      "TL-WDR3500": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wdr3500-v1.html"},
      "TL-WDR3600": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wdr3600-v1.html"},
      "TL-WDR4300": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wdr4300-v1.html"},
      "TL-WDR4900": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wdr4900-v1.html"},
      "TL-WR1043N/ND": {"v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr1043nd-v2.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr1043nd-v3.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr1043nd-v4.html", "v5": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr1043n-v5.html"},
      "TL-WR2543N/ND": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr2543n-nd.html",
      "TL-WR810N": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr810n-v1.html"},
      "TL-WR841N/ND": {"v13": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr841n-v13.html"},
      "TL-WR842N/ND": {"v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr842n-v3.html"},
      "TL-WR902AC": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr902ac-v1.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr902ac-v3.html", "v4": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr902ac-v4.html"},
      "WBS210": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-wbs210-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-wbs210-v2.html"},
      "WBS510": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-wbs510-v1.html"},
    },
    "Totolink": {
      "X5000R": "https://routersoftware.neanderfunk.de/anleitungen/de/totolink-x5000r.html",
    },
    "Ubiquiti": {
      "EdgeRouter X": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-edgerouter-x.html",
      "EdgeRouter X-SFP": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-edgerouter-x-sfp.html",
      "NanoBeam M5 (XW)": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-nanobeam-m5-xw.html",
      "NanoStation Loco M2 (XW)": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-nanostation-loco-m-xw.html",
      "Swiss Army Knife Ultra": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-swiss-army-knife-ultra.html",
      "UniFi 6 LR": {"v1": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-6-lr-v1.html", "v2": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-6-lr-v2.html", "v3": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-6-lr-v3.html"},
      "UniFi 6 Lite": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-6-lite.html",
      "UniFi 6+": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-6-plus.html",
      "UniFi AC HD": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ac-hd.html",
      "UniFi AC LR": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ac-lr.html",
      "UniFi AC Lite": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ac-lite.html",
      "UniFi AC Mesh": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ac-mesh.html",
      "UniFi AC Mesh Pro": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ac-mesh-pro.html",
      "UniFi AC Pro": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ac-pro.html",
      "UniFi AP Outdoor+": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ap-outdoor+.html",
      "UniFi AP Pro": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-ap-pro.html",
      "UniFi nanoHD": "https://routersoftware.neanderfunk.de/anleitungen/de/ubiquiti-unifi-nanohd.html",
    },
    "ZyXEL": {
      "NBG6617": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-nbg6617.html",
      "NBG6716": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-nbg6716.html",
      "NWA50AX": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-nwa50ax.html",
      "NWA50AX Pro": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-nwa50ax-pro.html",
      "NWA55AXE": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-nwa55axe.html",
      "NWA90AX Pro": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-nwa90ax-pro.html",
      "WSM20": "https://routersoftware.neanderfunk.de/anleitungen/de/zyxel-wsm20.html",
    },
    "devolo": {
      "WiFi Pro 1200e": "https://routersoftware.neanderfunk.de/anleitungen/de/devolo-wifi-pro-1200e.html",
      "WiFi Pro 1200i": "https://routersoftware.neanderfunk.de/anleitungen/de/devolo-wifi-pro-1200i.html",
      "WiFi Pro 1750c": "https://routersoftware.neanderfunk.de/anleitungen/de/devolo-wifi-pro-1750c.html",
      "WiFi Pro 1750e": "https://routersoftware.neanderfunk.de/anleitungen/de/devolo-wifi-pro-1750e.html",
      "WiFi Pro 1750i": "https://routersoftware.neanderfunk.de/anleitungen/de/devolo-wifi-pro-1750i.html",
      "WiFi Pro 1750x": "https://routersoftware.neanderfunk.de/anleitungen/de/devolo-wifi-pro-1750x.html",
    },
    "x86": {
      "generic 32bit": "https://routersoftware.neanderfunk.de/anleitungen/de/x86-generic.html",
      "generic 64bit": "https://routersoftware.neanderfunk.de/anleitungen/de/x86-64.html",
      "legacy 32bit": "https://routersoftware.neanderfunk.de/anleitungen/de/x86-legacy.html",
    },
  },
  // Verdrahtet sind ALLE Seiten, auch die ungeprueften (adorfer 15.10.2026);
  // die Seite selbst sagt oben, wie sicher ihre Angaben sind. Geraete ohne
  // eigene Seite behalten, was devices.js aus dem Upstream mitbringt.

  // Zurueckgezogene Anleitungen, VON HAND gepflegt und ausserhalb des
  // erzeugten Blocks, damit ein neuer Lauf des Werkzeugs sie nicht
  // wegwischt. Fuer solche Geraete soll niemand auf den Upstream-Link
  // zurueckfallen und loslegen: der Kasten in Schritt 2 zeigt stattdessen
  // den Grund und verlinkt das Problem (ffnef.js). Eintrag loeschen,
  // sobald die Anleitung zurueck ist.
  ffnef_zurueckgezogen: {
  },

  // Erstinstallation nur noch mit dem Image einer frueheren Version, VON HAND
  // gepflegt. Gluon 2026.1 baut fuer diese Modelle kein factory-Image mehr
  // (zu gross), sysupgrade gibt es weiter. Schluessel ist die Adresse der
  // Anleitung (ffnef.js sieht nur den Link). Geprueft am 29.12.2026 an den
  // Dateien: gleiche supported_devices und compat_version 1.0 in 26122313sta
  // und 26122905sta, sysupgrade kleiner als IMAGE_SIZE. Nicht am Geraet.
  ffnef_factory_alt: {
    "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-archer-c6-v2-eu-ru-jp.html": {
      version: '26122313sta',
      url: 'https://firmware.neanderfunk.de/firmware/stable.2025.1.3-26122313sta/ffnef-multi/factory/gluon-ffnef-26122313sta-tp-link-archer-c6-v2-eu-ru-jp.bin'},
    "https://routersoftware.neanderfunk.de/anleitungen/de/tp-link-tl-wr902ac-v1.html": {
      version: '26122313sta',
      url: 'https://firmware.neanderfunk.de/firmware/stable.2025.1.3-26122313sta/ffnef-multi/factory/gluon-ffnef-26122313sta-tp-link-tl-wr902ac-v1.bin'},
  },

  // devices.js: GL-MG1300 (Mango 2) steht dort auf "--ignore--", bis das Geraet
  // am Tisch getestet ist (Buildsystem 29.12.2026). Kommentare bitte nicht in
  // devices.js, werkzeug/versionen-anzeige.py liest die Bloecke als JSON.

  // Geraete ohne eigene Anleitung, VON HAND gepflegt (adorfer 22.10.2026,
  // Text Content, freifunk-content vorschlaege/selector-xiaomi-kasten.md,
  // 9a79499). Fuer Xiaomi koennen wir keine Anleitungen erzeugen. Der
  // Kasten in Schritt 2 beschreibt den Weg: erst OpenWrt nach einer
  // Anleitung aus dem Netz, dann unser sysupgrade-Image. Der Knopf fuehrt
  // ins OpenWrt-Wiki (am 22.10.2026 geprueft; RA75 und 4A 100M
  // International liegen dort unter inbox/ und koennen umziehen, Ersatz
  // dann https://openwrt.org/toh/xiaomi/start). "zusatz" ist optional.
  // Seit 27.10.2026 zeigen 4A 100M, 4A Gigabit und 4C auf OpenWrt-
  // Anleitungen von adorfer unter xiaomi/ (ungeprueft eingebunden, Zuordnung
  // nach dem Seitentitel); "knopf" ersetzt dann den Wiki-Knopftext.
  ffnef_ohne_anleitung: {
    "Xiaomi": {
      "AX3200 (RB03)": {url: "https://openwrt.org/toh/xiaomi/ax3200"},
      "Mi RA75": {url: "https://openwrt.org/inbox/toh/xiaomi/mi_wifi_range_extender_ac1200_model_ra75"},
      "Mi Router 3G": {url: "https://openwrt.org/toh/xiaomi/mir3g"},
      "Mi Router 4A (100M Edition)": {url: "xiaomi/Anleitung_OpenWrt_r4ac.html", knopf: 'Anleitung: OpenWrt installieren (nicht von uns geprüft)'},
      "Mi Router 4A (100M International Edition)": {url: "https://openwrt.org/inbox/toh/xiaomi/r4ac"},
      "Mi Router 4A (Gigabit Edition)": {url: "xiaomi/Anleitung_OpenWrt_r4ag.html", knopf: 'Anleitung: OpenWrt installieren (nicht von uns geprüft)'},
      "Mi Router 4C": {url: "xiaomi/Anleitung_OpenWrt_r4cm.html", knopf: 'Anleitung: OpenWrt installieren (nicht von uns geprüft)'},
      "MiWiFi Mini": {url: "https://openwrt.org/toh/xiaomi/miwifi_mini"},
      "AX3600": {url: "https://openwrt.org/toh/xiaomi/ax3600"},
      "Mi Router AC2100": {url: "https://openwrt.org/toh/xiaomi/mi_router_ac2100"},
      "Redmi Router AC2100": {url: "https://openwrt.org/toh/xiaomi/xiaomi_redmi_router_ac2100"},
      "Mi Router AX3000T": {url: "https://openwrt.org/toh/xiaomi/ax3000t",
        zusatz: 'Für die AX3000T gibt es zwei Images. Welches passt, hängt davon ab, wie OpenWrt installiert wurde: Steht in der OpenWrt-Oberfläche unter Status → Overview bei "Model" der Zusatz "(OpenWrt U-Boot layout)", nimm das Image "OpenWrt-U-Boot-Layout", sonst das normale. Meldet OpenWrt beim Hochladen, das Image passe nicht zum Gerät, hast du das andere erwischt: Dann nicht erzwingen, sondern das andere Image nehmen.'},
    },
  },
};

// Zurueckgezogene Eintraege gewinnen ueber alles andere: app.js liest nur
// devices_info, also kommen sie dort hinein.
(function () {
  var z = config.ffnef_ohne_anleitung || {};
  config.devices_info = config.devices_info || {};
  for (var hersteller in z) {
    config.devices_info[hersteller] = config.devices_info[hersteller] || {};
    for (var modell in z[hersteller]) {
      config.devices_info[hersteller][modell] = z[hersteller][modell].url;
    }
  }
})();
(function () {
  var z = config.ffnef_zurueckgezogen || {};
  config.devices_info = config.devices_info || {};
  for (var hersteller in z) {
    config.devices_info[hersteller] = config.devices_info[hersteller] || {};
    for (var modell in z[hersteller]) {
      config.devices_info[hersteller][modell] = z[hersteller][modell].url;
    }
  }
})();
