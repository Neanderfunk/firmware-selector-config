/* Eigene Ergaenzungen zum Upstream-app.js. Bewusst eine eigene Datei und
   bewusst nur lesend: app.js bleibt unveraendert und laesst sich damit ohne
   Konflikt nachziehen. Genau wie ffnef.css.

   Drei Dinge tut diese Datei:

   1. Hat ein Geraet nur eine Hardware-Version, waehlt sie die von selbst aus.
      Vorher musste man sie trotzdem aus einem Auswahlfeld mit genau einem
      Eintrag heraussuchen, was niemandem half.

   2. Sie schreibt neben das Geraetebild, fuer welche Version die Firmware
      gilt und fuer welche nicht.

   3. Sie macht aus dem kleinen "Anleitung"-Knopf, den app.js in Schritt 2
      setzt, einen deutlichen Verweis auf unsere eigene Anleitung, mit der
      Adresse zum Abschreiben und dem Tipp, sie aufs Handy zu holen. Bei
      einem fremden Link aus devices.js bleibt der alte Warntext stehen.

   4. Auf schmalen Anzeigen blendet sie die Bildnachweise unten aus, sobald
      man scrollt. app.css heftet sie fest an den unteren Rand; auf dem
      Handy sind sie mehrere Zeilen hoch und verdecken dann den Inhalt.
      Oben auf der Seite stehen sie wieder da.

   Woher die Angaben kommen: welche Versionen WIR anbieten, steht im
   Auswahlfeld, das app.js aus den Dateinamen der Images fuellt. Das ist die
   genaueste Quelle, die es gibt, und sie ist immer aktuell. Welche Versionen
   es darueber hinaus in der Welt gibt, steht in versionen-anzeige.json, die
   werkzeug/versionen-anzeige.py aus dem OpenWrt-Verzeichnis und aus unserer
   Handliste erzeugt. */
(function () {
  'use strict';

  var DATEI = 'versionen-anzeige.json';
  var daten = null;
  var zuletztVersucht = null;

  function $(wahl, wo) { return (wo || document).querySelector(wahl); }

  function gleich(a, b) {
    return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  }

  function enthaelt(liste, wert) {
    for (var i = 0; i < liste.length; i++) if (gleich(liste[i], wert)) return true;
    return false;
  }

  /* "v10" gehoert hinter "v9", nicht davor: also nach der Zahl sortieren,
     nicht nach dem Text. Bezeichnungen, die keine Zahl enthalten (etwa
     "c1/c2" beim DIR-615), bleiben in ihrer Reihenfolge und stehen hinten. */
  function nachVersion(liste) {
    var mitZahl = [], ohne = [];
    liste.forEach(function (v) {
      var m = /^v(\d+)(?:\.(\d+))?$/i.exec(String(v).trim());
      if (m) mitZahl.push({ v: v, a: +m[1], b: +(m[2] || 0) });
      else ohne.push(v);
    });
    mitZahl.sort(function (x, y) { return x.a - y.a || x.b - y.b; });
    return mitZahl.map(function (e) { return e.v; }).concat(ohne);
  }

  function aufzaehlung(liste) {
    if (liste.length === 1) return liste[0];
    return liste.slice(0, -1).join(', ') + ' und ' + liste[liste.length - 1];
  }

  function el(art, klasse, text) {
    var k = document.createElement(art);
    if (klasse) k.className = klasse;
    if (text) k.textContent = text;
    return k;
  }

  /* Was im Auswahlfeld steht: der erste Eintrag ist die Aufforderung
     ("-- Bitte Hardwarerevision waehlen --"), danach kommen die Versionen.
     Der sichtbare Text ist die Version, der value eine Suchanfrage. */
  function ausAuswahl(select) {
    var alle = [];
    for (var i = 1; i < select.options.length; i++) {
      alle.push(select.options[i].textContent);
    }
    return {
      alle: alle,
      gewaehlt: select.selectedIndex > 0
        ? select.options[select.selectedIndex].textContent : null
    };
  }

  /* Gibt es nur eine Version, waehlen wir sie selbst aus. Der Merker
     verhindert eine Schleife, falls die Auswahl wider Erwarten nicht
     greift: dann bleibt es bei einem Versuch je Geraet. */
  function einzigeVersionWaehlen(select) {
    if (select.options.length !== 2 || select.selectedIndex > 0) return false;
    var ziel = select.options[1].value;
    if (zuletztVersucht === ziel) return false;
    zuletztVersucht = ziel;
    firmwarewizard.setSearchQuery(ziel);
    return true;
  }

  function quelle(url) {
    var a = el('a', null, 'Quelle');
    a.href = url;
    a.rel = 'noopener';
    a.target = '_blank';
    return a;
  }

  /* Die Einleitung haengt davon ab, worum es geht. Bei einer nicht
     unterstuetzten Hardware-Version erkennt man seine Version, bei einer
     Warnung zur Fertigungsreihe erkennt man das betroffene Geraet. */
  function hinweisBlock(h, einleitung) {
    var block = el('div', 'ffnef-beleg');
    /* "erkennung" ist schon ein ganzer Satz (versionen-toh.py), "erkennbar_an"
       aus der Handpflege braucht die Einleitung. */
    if (h.erkennung) {
      block.appendChild(el('p', 'ffnef-erkennbar', h.erkennung));
    } else if (h.erkennbar_an) {
      block.appendChild(el('p', 'ffnef-erkennbar',
        einleitung + ' ' + h.erkennbar_an));
    }
    if (h.grund) block.appendChild(el('p', 'ffnef-grund', h.grund));
    if (h.quelle) {
      var p = el('p', 'ffnef-quelle');
      p.appendChild(quelle(h.quelle));
      block.appendChild(p);
    }
    return block;
  }

  /* Die reine Rechnung, ohne DOM: was gilt, was gilt nicht, was ist zu
     beachten. Getrennt gehalten, damit sie sich ohne Browser pruefen laesst;
     werkzeug/ffnef-js-pruefen.js tut genau das. */
  function aussagen(e, unsere, gewaehlt) {
    var bekannt = (e && e.bekannt) || [];

    /* Alles, was nicht die gewaehlte Version ist: unsere uebrigen Versionen
       und die, die wir gar nicht anbieten. */
    var andere = [];
    unsere.forEach(function (v) {
      if (gewaehlt && !gleich(v, gewaehlt) && !enthaelt(andere, v)) andere.push(v);
    });
    /* Ist noch nichts gewaehlt, bleiben unsere eigenen Versionen aussen vor:
       sie stehen dann unter "gibt es fuer". */
    bekannt.forEach(function (v) {
      if (!enthaelt(unsere, v) && !enthaelt(andere, v)) andere.push(v);
    });
    ((e && e.nicht_unterstuetzt) || []).forEach(function (v) {
      if (!enthaelt(unsere, v) && !enthaelt(andere, v)) andere.push(v);
    });

    var belege = ((e && e.belege) || []).filter(function (b) {
      return b.nicht_unterstuetzt && b.nicht_unterstuetzt.length;
    });
    var warnungen = (e && e.warnungen) || [];

    /* Eine Version, nichts weiter bekannt, keine Warnung: dann gibt es nichts
       zu sagen, und ein Kasten mit einer Selbstverstaendlichkeit darin waere
       nur Laerm. */
    if (andere.length === 0 && belege.length === 0 && warnungen.length === 0) {
      return null;
    }
    return { gewaehlt: gewaehlt, unsere: nachVersion(unsere),
             andere: nachVersion(andere),
             belege: belege, warnungen: warnungen };
  }

  function kasten(vendor, model, unsere, gewaehlt) {
    var e = daten && daten.geraete ? daten.geraete[vendor + '|' + model] : null;
    var a = aussagen(e, unsere, gewaehlt);
    if (!a) return null;
    var andere = a.andere, belege = a.belege, warnungen = a.warnungen;

    var box = el('div', 'ffnef-versionen');
    box.appendChild(el('h2', null, 'Hardware-Version'));

    if (gewaehlt) {
      box.appendChild(el('p', 'ffnef-gilt', 'Diese Firmware ist für ' + gewaehlt + '.'));
    } else if (unsere.length) {
      /* Vor der Wahl ist der Hinweis am nuetzlichsten: wer gerade ueberlegt,
         welches Geraet er kauft, will jetzt wissen, welche Fassung geht. */
      box.appendChild(el('p', 'ffnef-gilt',
        'Diese Firmware gibt es für ' + aufzaehlung(unsere) + '.'));
    }
    if (andere.length) {
      box.appendChild(el('p', 'ffnef-gilt-nicht',
        'Nicht für ' + aufzaehlung(andere) + '.'));
    }

    belege.forEach(function (b) {
      var t = el('p', 'ffnef-belegt',
        aufzaehlung(b.nicht_unterstuetzt) + (b.nicht_unterstuetzt.length > 1 ? ' werden' : ' wird') + ' nicht unterstützt.');
      box.appendChild(t);
      box.appendChild(hinweisBlock(b, 'Woran du deine Version erkennst:'));
    });

    if (warnungen.length) {
      box.appendChild(el('h2', null, 'Außerdem zu beachten'));
      warnungen.forEach(function (w) {
        box.appendChild(hinweisBlock(w, 'Woran du erkennst, ob dein Gerät betroffen ist:'));
      });
    }
    return box;
  }

  function neuZeichnen() {
    var select = $('#revisionselect');
    var previews = $('.imagePreview');
    if (!select || !previews) return;

    var alt = $('.ffnef-versionen', previews);
    if (alt) alt.parentNode.removeChild(alt);

    var gewaehltesBild = $('.preview.selected', previews);
    if (!gewaehltesBild) return;

    if (einzigeVersionWaehlen(select)) return;   // zeichnet gleich erneut

    var stand = ausAuswahl(select);
    if (!stand.alle.length) return;              // Geraet ohne Versionsangabe

    var box = kasten(gewaehltesBild.getAttribute('data-vendor'),
                     gewaehltesBild.getAttribute('data-model'),
                     stand.alle, stand.gewaehlt);
    if (box) previews.appendChild(box);
  }

  function beobachten() {
    var select = $('#revisionselect');
    if (!select) return;
    /* app.js baut das Auswahlfeld bei jeder Aenderung neu auf. Das ist
       deshalb ein zuverlaessiges Zeichen dafuer, dass sich etwas getan hat,
       und wir muessen nicht den halben Baum beobachten. */
    new MutationObserver(function () {
      window.requestAnimationFrame(neuZeichnen);
    }).observe(select, { childList: true });
    select.addEventListener('change', function () {
      zuletztVersucht = null;
      window.requestAnimationFrame(neuZeichnen);
    });
    neuZeichnen();
  }

  /* --- 3. Anleitung in Schritt 2 ------------------------------------------
     app.js leert #deviceinfo bei jedem Geraetewechsel und setzt dann einen
     Link hinein, oder keinen. Beobachtet wird nur die direkte Kinderliste;
     dass wir den Linktext aendern, loest den Beobachter also nicht erneut
     aus. */
  /* Zurueckgezogene Anleitung zu diesem Link? config.ffnef_zurueckgezogen
     wird in config.js von Hand gepflegt; gesucht wird ueber die URL, weil
     ffnef.js nur den Link sieht, den app.js gesetzt hat. */
  function zurueckgezogen(href) {
    var z = (window.config && window.config.ffnef_zurueckgezogen) || {};
    for (var h in z) for (var m in z[h]) {
      if (z[h][m].url === href) return z[h][m];
    }
    return null;
  }

  /* Geraet ohne eigene Anleitung (config.ffnef_ohne_anleitung, Xiaomi)?
     Ebenfalls ueber die URL, wie oben. */
  function ohneAnleitung(href) {
    var z = (window.config && window.config.ffnef_ohne_anleitung) || {};
    for (var h in z) for (var m in z[h]) {
      if (z[h][m].url === href) return z[h][m];
    }
    return null;
  }

  function anleitungAufbereiten() {
    var ziel = $('#deviceinfo');
    var box = ziel ? ziel.parentNode : null;
    var adresse = box ? $('.ffnef-anleitung-adresse', box) : null;
    if (!ziel || !box) return;

    var a = $('a', ziel);
    var zurueck = a ? zurueckgezogen(a.getAttribute('href') || '') : null;
    var ohne = a && !zurueck ? ohneAnleitung(a.getAttribute('href') || '') : null;
    var eigen = !zurueck && !ohne && !!(a && /\/anleitungen\//.test(a.getAttribute('href') || ''));
    box.classList.toggle('ffnef-zurueck', !!zurueck);
    box.classList.toggle('ffnef-ohne', !!ohne);
    box.classList.toggle('ffnef-eigen', eigen);
    box.classList.toggle('ffnef-fremd', !!a && !eigen && !zurueck && !ohne);
    if (adresse) adresse.textContent = '';
    var grund = $('.ffnef-zurueck-grund', box);
    if (grund) grund.textContent = zurueck ? (zurueck.grund || '') : '';
    /* Erstinstallationsimage nur noch aus einer frueheren Version
       (config.ffnef_factory_alt, von Hand gepflegt). */
    var alt = $('.ffnef-factory-alt', box);
    var fruehere = (window.config && window.config.ffnef_factory_alt) || {};
    var image = a ? fruehere[a.getAttribute('href') || ''] : null;
    if (alt) {
      alt.hidden = !image;
      if (image) {
        $('.ffnef-factory-version', alt).textContent = image.version;
        $('.ffnef-factory-link', alt).href = image.url;
      }
    }
    var zusatz = $('.ffnef-ohne-zusatz', box);
    if (zusatz) zusatz.textContent = ohne ? (ohne.zusatz || '') : '';
    if (!a) return;

    a.rel = 'noopener';
    if (zurueck) {
      a.textContent = 'Bekanntes Problem ansehen';
      return;
    }
    if (ohne) {
      a.textContent = ohne.knopf || 'OpenWrt-Wiki zu diesem Gerät (englisch)';
      return;
    }
    if (!eigen) return;

    a.textContent = 'Installationsanleitung öffnen';
    a.classList.add('ffnef-anleitung-knopf');

    /* Die Adresse als Text: zum Abtippen am Handy, und damit man sieht,
       wohin es geht. Dazu ein Kopierknopf, wo der Browser das erlaubt. */
    if (adresse) {
      adresse.appendChild(document.createElement('br'));
      adresse.appendChild(document.createTextNode('Adresse: '));
      adresse.appendChild(el('code', null, a.href));
      if (navigator.clipboard && window.isSecureContext) {
        var k = el('button', 'ffnef-kopieren', 'Adresse kopieren');
        k.type = 'button';
        k.addEventListener('click', function () {
          navigator.clipboard.writeText(a.href).then(function () {
            k.textContent = 'Kopiert';
          }, function () {
            k.textContent = 'Kopieren ging nicht';
          });
        });
        adresse.appendChild(document.createTextNode(' '));
        adresse.appendChild(k);
      }
    }
  }

  function anleitungBeobachten() {
    var ziel = $('#deviceinfo');
    if (!ziel) return;
    new MutationObserver(anleitungAufbereiten).observe(ziel, { childList: true });
    anleitungAufbereiten();
  }

  /* --- 4. Reihenfolge in Schritt 3 ---------------------------------------
     app.js sortiert die Knoepfe mit einem Vergleich, der nur 0 oder 1
     liefert, und die Verzeichnisse laden ohne feste Reihenfolge. Damit
     stuende die Key-Firmware mal vor, mal hinter stable. Wir ordnen
     Knoepfe und Beschreibungen nach der Reihenfolge in config.directories
     und setzen die Key-Firmware optisch zurueck. Umgehaengt wird nur, wenn
     die Reihenfolge nicht stimmt; sonst liefe der Beobachter im Kreis. */
  var ZWEIGE = [];
  if (typeof config !== 'undefined' && config.directories) {
    Object.keys(config.directories).forEach(function (k) {
      var z = config.directories[k];
      if (ZWEIGE.indexOf(z) === -1) ZWEIGE.push(z);
    });
  }

  function zweigVon(text) {
    var bester = -1;
    ZWEIGE.forEach(function (z, i) {
      if (text.indexOf(z) === 0 && (bester === -1 || z.length > ZWEIGE[bester].length)) bester = i;
    });
    return bester === -1 ? ZWEIGE.length : bester;
  }

  function ordnen(ziel, textVon) {
    var kinder = Array.prototype.slice.call(ziel.children);
    var sortiert = kinder.slice().sort(function (x, y) {
      return zweigVon(textVon(x)) - zweigVon(textVon(y));
    });
    for (var i = 0; i < kinder.length; i++) {
      if (kinder[i] !== sortiert[i]) {
        sortiert.forEach(function (e) { ziel.appendChild(e); });
        break;
      }
    }
  }

  function schritt3Ordnen() {
    var knoepfe = $('#branchselect'), texte = $('#branchdescs');
    if (knoepfe) {
      ordnen(knoepfe, function (e) { return e.textContent; });
      Array.prototype.forEach.call(knoepfe.querySelectorAll('a.btn'), function (a) {
        a.classList.toggle('ffnef-key', a.textContent.indexOf('Key-Firmware') === 0);
      });
    }
    if (texte) ordnen(texte, function (e) { return e.textContent; });
  }

  function schritt3Beobachten() {
    ['#branchselect', '#branchdescs'].forEach(function (w) {
      var ziel = $(w);
      if (ziel) new MutationObserver(schritt3Ordnen).observe(ziel, { childList: true });
    });
    schritt3Ordnen();
  }

  /* --- Test-Firmware in Schritt 3 (config.ffnef_test) ---------------------
     Ausgangspunkt ist der Link der Key-Firmware, den app.js gesetzt hat. Nur
     wenn im Teststand dieselbe Datei mit hoeherer Nummer liegt, kommt ein
     Knopf dazu, und erst nach einem Klick der Link samt Warnung. Modelle und
     Installationsarten, die es nur im Teststand gibt, bleiben damit
     unsichtbar, und mit der naechsten stable verschwindet der Knopf. */
  function testListe(html) {
    var liste = {}, re = /href="(gluon-ffnef-(\d{8})bro-([^"\/]+))"/g, t;
    while ((t = re.exec(html))) {
      var rest = decodeURIComponent(t[3]);
      if (!liste[rest] || liste[rest].nummer < +t[2]) {
        liste[rest] = { datei: decodeURIComponent(t[1]), nummer: +t[2] };
      }
    }
    return liste;
  }

  /* "art" ist der Ordner (factory, sysupgrade, other), "rest" alles hinter
     der Versionsnummer, also Geraet samt Endung. Verglichen wird der ganze
     Rest: ...-c6-v2 trifft nie ...-c6-v2-us. */
  function keyDatei(href) {
    var m = /\/(factory|sysupgrade|other)\/gluon-ffnef-(\d{8})sta-([^\/]+)$/
      .exec(decodeURIComponent(href));
    return m ? { art: m[1], nummer: +m[2], rest: m[3] } : null;
  }

  function testDatei(liste, key) {
    var t = Object.prototype.hasOwnProperty.call(liste, key.rest) ? liste[key.rest] : null;
    return t && t.nummer > key.nummer ? t : null;
  }

  var testListen = {};
  function testListeHolen(art, fertig) {
    if (testListen[art]) { fertig(testListen[art]); return; }
    var x = new XMLHttpRequest();
    x.open('GET', config.ffnef_test.pfad + art + '/', true);
    x.onload = function () {
      testListen[art] = x.status === 200 ? testListe(x.responseText) : {};
      fertig(testListen[art]);
    };
    x.send();
  }

  function testZeigen() {
    var t = config.ffnef_test, pane = $('#branch-pane');
    var platz = $('#ffnef-test-knopf'), link = $('#branch-experimental-dl');
    pane.classList.remove('show-experimental-warning');
    platz.textContent = '';
    link.textContent = '';
    var alt = $('#branchdescs .ffnef-test-text');
    if (alt) alt.parentNode.removeChild(alt);

    var a = $('#branchselect a.ffnef-key') ||
      Array.prototype.filter.call(document.querySelectorAll('#branchselect a.btn'), function (e) {
        return e.textContent.indexOf('Key-Firmware') === 0;
      })[0];
    var key = a ? keyDatei(a.href) : null;
    if (!key) return;

    testListeHolen(key.art, function (liste) {
      /* Inzwischen ein anderes Geraet gewaehlt, oder schon gezeichnet? */
      if (!document.body.contains(a) || platz.firstChild) return;
      var fund = testDatei(liste, key);
      if (!fund) return;

      var li = el('li', 'ffnef-test-text');
      var name = el('span', null, t.name);
      name.id = 'branchName';
      var text = el('span', null, ' ' + t.beschreibung);
      text.id = 'branchDesc';
      li.appendChild(name);
      li.appendChild(el('br'));
      li.appendChild(text);
      $('#branchdescs').appendChild(li);

      var knopf = el('button', 'btn', t.knopf);
      knopf.type = 'button';
      knopf.setAttribute('aria-expanded', 'false');
      knopf.addEventListener('click', function () {
        var auf = pane.classList.toggle('show-experimental-warning');
        knopf.setAttribute('aria-expanded', String(auf));
      });
      platz.appendChild(knopf);

      var laden = el('a', 'btn', t.name + ' (' + /\d{8}bro/.exec(fund.datei)[0] + ')');
      laden.href = t.pfad + key.art + '/' + encodeURIComponent(fund.datei);
      link.appendChild(laden);
    });
  }

  function testBeobachten() {
    var ziel = $('#branchselect');
    if (!ziel || !$('#ffnef-test-knopf') || !(window.config && config.ffnef_test)) return;
    new MutationObserver(testZeigen).observe(ziel, { childList: true });
    testZeigen();
  }

  /* --- 5. Geraetebilder erst laden, wenn sie sichtbar werden --------------
     app.js legt beim Start fuer jedes Modell ein Bild an, rund 370 auf
     einmal. Die Zugriffsbremse des Servers (burst 200) wies davon etwa 80
     mit 503 ab, dort stand dann das Ersatzbild (gemessen 30.12.2026).
     loading muss vor src gesetzt sein, deshalb schon beim Anlegen. */
  function bilderSpaeterLaden() {
    var anlegen = document.createElement;
    document.createElement = function (name) {
      var e = anlegen.apply(document, arguments);
      if (String(name).toLowerCase() === 'img') e.loading = 'lazy';
      return e;
    };
  }

  function los() {
    bilderSpaeterLaden();
    /* Haengt nicht an versionen-anzeige.json, also sofort. */
    anleitungBeobachten();
    schritt3Beobachten();
    testBeobachten();
    var anfrage = new XMLHttpRequest();
    anfrage.open('GET', DATEI, true);
    anfrage.onload = function () {
      if (anfrage.status >= 200 && anfrage.status < 300) {
        try { daten = JSON.parse(anfrage.responseText); } catch (e) { daten = null; }
      }
      beobachten();
    };
    /* Faellt die Datei aus, bleibt wenigstens die Vorauswahl der einzigen
       Version erhalten. Besser als eine Seite, die gar nichts mehr tut. */
    anfrage.onerror = beobachten;
    anfrage.send();
  }

  /* Nur fuer die Pruefung ohne Browser. Im Browser gibt es kein module. */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { aussagen: aussagen, aufzaehlung: aufzaehlung,
                       nachVersion: nachVersion, testListe: testListe,
                       keyDatei: keyDatei, testDatei: testDatei };
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', los);
  } else {
    los();
  }

  /* Punkt 4: Bildnachweise beim Scrollen ausblenden. */
  var schmal = window.matchMedia ? window.matchMedia('(max-width: 700px)') : null;
  function nachweise() {
    var p = $('.floatingBottomRight');
    if (!p) return;
    var weg = !!(schmal && schmal.matches) && window.pageYOffset > 10;
    p.classList.toggle('ffnef-ausgeblendet', weg);
  }
  window.addEventListener('scroll', nachweise, { passive: true });
  window.addEventListener('resize', nachweise);
})();
