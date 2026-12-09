/* YAPA Sachkunde-Trainer § 34a GewO – statische Lern- und Prüfungs-App (ohne Build, ohne Server). */
(function () {
  "use strict";

  // ---------- Konfiguration ----------
  var CFG = {
    tests: 50,            // Anzahl Modelltests
    testsPerRound: 10,    // innerhalb einer Runde (10 Tests) kommt jede Frage genau einmal vor
    passRate: 0.5,        // Bestehensgrenze: 50 % der Punkte
    simQuestions: 82,     // Prüfungssimulation (Format wie bei vielen IHKs angegeben)
    simMinutes: 120,
    practiceSize: 15      // Fragen pro Trainingsrunde
  };
  var SHORT = {
    1: "Öffentliche Sicherheit & Gewerberecht",
    2: "Datenschutz",
    3: "Bürgerliches Recht (BGB)",
    4: "Straf- & Strafverfahrensrecht, Waffen",
    5: "Unfallverhütung (DGUV V 23)",
    6: "Umgang mit Menschen & Deeskalation",
    7: "Sicherheitstechnik"
  };
  // Links zu den fertigen Erklärvideos hier eintragen (YouTube-, Vimeo- oder MP4-Link).
  // Leer = In der App wird das Videoskript angezeigt.
  var VIDEO_URLS = { 1: "", 2: "", 3: "", 4: "", 5: "", 6: "", 7: "" };
  var KEYS = ["A", "B", "C", "D"];
  var STORE_KEY = "yapa34a:v1";

  // ---------- Daten ----------
  var BANK = (window.BANK && window.BANK.areas) ? window.BANK.areas.slice().sort(function (a, b) { return a.area - b.area; }) : [];
  var Q = {};          // id -> Frage
  var ALL = [];        // alle Fragen
  BANK.forEach(function (a) {
    a.questions.forEach(function (q) { q.area = a.area; Q[q.id] = q; ALL.push(q); });
  });

  // ---------- Zufall (deterministisch für Tests) ----------
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(arr, rand) {
    var a = arr.slice(); rand = rand || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ---------- 50 Modelltests erzeugen ----------
  // Je Runde (10 Tests) wird jedes Sachgebiet gemischt und reihum verteilt:
  // Tests 1–10 decken den gesamten Fragenpool genau einmal ab, ebenso 11–20 usw.
  var TESTS = (function () {
    var tests = [];
    for (var n = 0; n < CFG.tests; n++) tests.push([]);
    var rounds = Math.ceil(CFG.tests / CFG.testsPerRound);
    for (var r = 0; r < rounds; r++) {
      var offset = 0;
      BANK.forEach(function (a) {
        var ids = shuffle(a.questions.map(function (q) { return q.id; }), rng(7919 * (r + 1) + a.area * 104729));
        ids.forEach(function (id, i) {
          var t = r * CFG.testsPerRound + ((i + offset) % CFG.testsPerRound);
          if (t < CFG.tests) tests[t].push(id);
        });
        offset += ids.length; // gleicht ungleiche Reste zwischen den Tests aus
      });
    }
    return tests.map(function (ids, n) {
      var rand = rng(31337 + n * 977);
      return ids.map(function (id) { return { id: id, order: shuffle([0, 1, 2, 3], rand) }; });
    });
  })();
  function testMinutes(count) { return Math.max(10, Math.round(count * CFG.simMinutes / CFG.simQuestions / 5) * 5); }

  // ---------- Speicher ----------
  function load() {
    try { var d = JSON.parse(localStorage.getItem(STORE_KEY)); if (d && typeof d === "object") return d; } catch (e) {}
    return {};
  }
  var S = load();
  S.tests = S.tests || {}; S.wrong = S.wrong || {}; S.stats = S.stats || {}; S.runs = S.runs || {}; S.read = S.read || {};
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {} }
  function track(id, ok) {
    var st = S.stats[id] || (S.stats[id] = { r: 0, w: 0 });
    if (ok) { st.r++; if (S.wrong[id]) { S.wrong[id]--; if (S.wrong[id] <= 0) delete S.wrong[id]; } }
    else { st.w++; S.wrong[id] = 2; } // muss 2x richtig beantwortet werden, um aus der Fehlerliste zu verschwinden
  }

  // ---------- Helfer ----------
  var app = document.getElementById("app");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function paras(t) { return String(t || "").split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p.trim()).replace(/\n/g, "<br>") + "</p>"; }).join(""); }
  function areaOf(n) { for (var i = 0; i < BANK.length; i++) if (BANK[i].area === n) return BANK[i]; return null; }
  function sameSet(a, b) { if (a.length !== b.length) return false; var x = a.slice().sort(), y = b.slice().sort(); for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function fmtTime(sec) { sec = Math.max(0, Math.floor(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function setNav(key) {
    document.querySelectorAll(".mainnav a").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-nav") === key); });
  }
  function view(html, nav) { stopTimer(); if (window.speechSynthesis) speechSynthesis.cancel(); app.innerHTML = html; setNav(nav); window.scrollTo(0, 0); }
  function on(sel, ev, fn) { app.querySelectorAll(sel).forEach(function (el) { el.addEventListener(ev, fn); }); }

  // Antwortoptionen in Anzeige-Reihenfolge; "order[i]" = Original-Index der i-ten angezeigten Option
  function renderOptions(q, order, selected, reveal) {
    var multi = q.type === "multi";
    return '<div class="opts" role="group">' + order.map(function (orig, i) {
      var cls = "opt" + (multi ? " multi" : "");
      var isSel = selected.indexOf(orig) >= 0, isRight = q.correct.indexOf(orig) >= 0;
      if (reveal) { if (isRight && isSel) cls += " right"; else if (isRight) cls += " right missed"; else if (isSel) cls += " wrong"; }
      else if (isSel) cls += " sel";
      return '<button type="button" class="' + cls + '" data-orig="' + orig + '"' + (reveal ? " disabled" : "") + ' aria-pressed="' + isSel + '">' +
        '<span class="key">' + KEYS[i] + "</span><span>" + esc(q.options[orig]) + "</span></button>";
    }).join("") + "</div>";
  }
  function hint(q) { return q.type === "multi" ? '<span class="pill or">2 Antworten richtig</span>' : '<span class="pill">1 Antwort richtig</span>'; }
  function explainBox(q, ok) {
    return '<div class="explain ' + (ok == null ? "" : ok ? "ok" : "bad") + '">' +
      (ok == null ? "" : "<strong>" + (ok ? "Richtig!" : "Leider falsch.") + "</strong> ") +
      esc(q.explain) + (q.ref ? '<div class="small muted" style="margin-top:4px">Rechtsgrundlage: ' + esc(q.ref) + "</div>" : "") + "</div>";
  }
  function toggle(selected, orig, q) {
    var i = selected.indexOf(orig);
    if (q.type === "single") return i >= 0 ? [] : [orig];
    if (i >= 0) { selected.splice(i, 1); return selected; }
    if (selected.length >= 2) selected.shift();
    selected.push(orig); return selected;
  }

  function embed(url) {
    var m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
    if (m) return '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '" title="Erklärvideo" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    m = url.match(/vimeo\.com\/(\d+)/);
    if (m) return '<div class="video"><iframe src="https://player.vimeo.com/video/' + m[1] + '" title="Erklärvideo" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    return '<div class="video"><video src="' + esc(url) + '" controls preload="metadata"></video></div>';
  }

  // Eigener Bestätigungsdialog (confirm() ist in eingebetteten Ansichten oft gesperrt)
  function ask(msg, okLabel, cb) {
    var d = document.createElement("div");
    d.className = "modal";
    d.innerHTML = '<div class="card" role="dialog" aria-modal="true"><p>' + esc(msg) + '</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x="0">Abbrechen</button><button class="btn orange" data-x="1">' + esc(okLabel) + "</button></div></div>";
    document.body.appendChild(d);
    d.querySelector('[data-x="1"]').focus();
    d.addEventListener("click", function (e) {
      var x = e.target.getAttribute("data-x");
      if (x === null && e.target !== d) return;
      d.remove(); if (x === "1") cb();
    });
  }

  // ---------- Timer ----------
  var timerId = null;
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  // ---------- Seiten ----------
  function pageHome() {
    var done = 0, passed = 0;
    for (var k in S.tests) { done++; if (S.tests[k].passed) passed++; }
    var seen = Object.keys(S.stats).length;
    var wrong = Object.keys(S.wrong).length;
    var html = '<section class="hero"><div><h1>Sicher durch die Sachkundeprüfung</h1>' +
      "<p>Lernen, üben und unter Prüfungsbedingungen testen – für die IHK-Sachkundeprüfung nach § 34a GewO im Bewachungsgewerbe.</p>" +
      '<div class="row"><a class="btn orange" href="#tests">Zu den 50 Tests</a><a class="btn ghost" style="color:#fff;border-color:#fff" href="#lernen">Trainingsseiten</a></div></div>' +
      '<div class="stats"><div class="stat"><b>' + ALL.length + "</b>Fragen im Pool</div>" +
      '<div class="stat"><b>' + done + "/" + CFG.tests + "</b>Tests bearbeitet</div>" +
      '<div class="stat"><b>' + passed + "</b>Tests bestanden</div>" +
      '<div class="stat"><b>' + pct(seen, ALL.length) + " %</b>Fragen gesehen</div></div></section>";

    html += "<h2>So lernst du mit der App</h2><div class=\"grid g3\">" +
      card("1. Lernen", "Lies die Trainingsseite eines Sachgebiets und wiederhole die Fachbegriffe mit den Lernkarten.", "#lernen", "Trainingsseiten") +
      card("2. Üben", "Beantworte Fragen eines Sachgebiets. Nach jeder Antwort siehst du sofort die Lösung mit Erklärung.", "#lernen", "Sachgebiet wählen") +
      card("3. Testen", "50 Modelltests mit Zeitlimit und Auswertung. Bestanden ab 50 % der Punkte.", "#tests", "Test starten") +
      card("4. Fehler wiederholen", "Falsch beantwortete Fragen landen in deiner Fehlerliste" + (wrong ? " (aktuell " + wrong + ")" : "") + ".", "#fehler", "Fehler üben") +
      "</div>";

    html += "<h2>Die 7 Sachgebiete</h2>" + areaCards();
    html += '<h2>Prüfungssimulation</h2><div class="card row"><div style="flex:1;min-width:240px"><h3>Volle Prüfung: ' + CFG.simQuestions + " Fragen · " + CFG.simMinutes + " Minuten</h3>" +
      '<p class="muted small">Zufällige Auswahl aus allen Sachgebieten. Mehrere IHKs geben für den schriftlichen Teil 120 Minuten an. Die Fragenzahl unterscheidet sich je nach IHK (72 oder 82). Danach folgt eine mündliche Prüfung. Informiere dich bei deiner IHK.</p></div>' +
      '<a class="btn orange" href="#simulation">Simulation starten</a></div>';
    html += '<p class="small muted" style="margin-top:18px">Dein Fortschritt wird nur in diesem Browser gespeichert. <button class="btn sm ghost" id="reset">Fortschritt zurücksetzen</button></p>';
    view(html, "home");
    on("#reset", "click", function () {
      ask("Wirklich den gesamten Lernfortschritt löschen?", "Löschen", function () { S = { tests: {}, wrong: {}, stats: {}, runs: {}, read: {} }; save(); pageHome(); });
    });
  }
  function card(title, text, href, label) {
    return '<div class="card"><h3>' + esc(title) + '</h3><p class="muted small">' + esc(text) + '</p><a class="btn sm" href="' + href + '">' + esc(label) + "</a></div>";
  }
  function areaProgress(a) {
    var r = 0; a.questions.forEach(function (q) { var st = S.stats[q.id]; if (st && st.r > 0 && !S.wrong[q.id]) r++; });
    return pct(r, a.questions.length);
  }
  function areaCards() {
    return '<div class="grid g2">' + BANK.map(function (a) {
      var p = areaProgress(a);
      return '<div class="card area-card"><div class="head"><div class="num">' + a.area + '</div><div><h3>' + esc(SHORT[a.area] || a.title) + '</h3><div class="small muted">' + esc(a.title) + "</div></div></div>" +
        '<div class="small muted">' + a.questions.length + " Fragen · " + p + ' % sicher beantwortet</div><div class="bar ' + (p >= 80 ? "ok" : "") + '"><span style="width:' + p + '%"></span></div>' +
        '<div class="actions"><a class="btn sm" href="#lernen-' + a.area + '">Lernen</a><a class="btn sm orange" href="#ueben-' + a.area + '">Üben</a><a class="btn sm ghost" href="#karten-' + a.area + '">Lernkarten</a>' + (a.video ? '<a class="btn sm ghost" href="#video-' + a.area + '">▶ Video</a>' : "") + "</div></div>";
    }).join("") + "</div>";
  }

  function pageLearnIndex() {
    view("<h1>Trainingsseiten</h1><p class=\"muted\">Wähle ein Sachgebiet. Jede Trainingsseite hat einen Lerntext, Fachbegriffe, Lernkarten und Übungsfragen mit Sofort-Feedback.</p>" +
      areaCards() +
      '<h2>Gemischtes Training</h2><div class="card row"><div style="flex:1">Fragen aus allen Sachgebieten, mit Lösung nach jeder Antwort.</div><a class="btn orange" href="#ueben-alle">' + CFG.practiceSize + " gemischte Fragen</a></div>", "lernen");
  }

  function pageLearn(n) {
    var a = areaOf(n); if (!a) return notFound();
    var L = a.learn || { sections: [], keyterms: [] };
    S.read[n] = true; save();
    var html = '<div class="row no-print"><a href="#lernen" class="small">← Alle Sachgebiete</a></div>' +
      '<h1>Sachgebiet ' + a.area + ": " + esc(SHORT[a.area] || a.title) + "</h1>" +
      '<p class="muted">' + esc(a.title) + "</p>" +
      '<div class="learn-layout"><aside class="card toc no-print"><strong>Inhalt</strong>' +
      (L.sections || []).map(function (s, i) { return '<a href="#lernen-' + n + '" data-jump="s' + i + '">' + esc(s.heading) + "</a>"; }).join("") +
      '<a href="#lernen-' + n + '" data-jump="terms">Fachbegriffe</a>' +
      '<div style="margin-top:10px;display:grid;gap:6px"><a class="btn sm orange" href="#ueben-' + n + '">Jetzt üben</a><a class="btn sm ghost" href="#karten-' + n + '">Lernkarten</a>' + (a.video ? '<a class="btn sm ghost" href="#video-' + n + '">Videoerklärung</a>' : "") + "</div></aside><div>";
    if (L.intro) html += '<div class="card section"><p>' + esc(L.intro) + "</p></div>";
    if (a.video) html += '<div class="card section videobox no-print"><div class="row"><div style="flex:1;min-width:220px"><h3>▶ Videoerklärung</h3><div class="small muted">' + esc(a.video.title) + " · ca. " + a.video.duration_min + " Min. · " + a.video.scenes.length + ' Szenen</div></div><a class="btn sm orange" href="#video-' + n + '">' + (VIDEO_URLS[n] ? "Video ansehen" : "Videoskript öffnen") + "</a></div></div>";
    (L.sections || []).forEach(function (s, i) {
      html += '<div class="card section" id="s' + i + '"><h3>' + esc(s.heading) + "</h3>" + paras(s.text) +
        (s.bullets && s.bullets.length ? "<ul>" + s.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" : "") +
        (s.law ? '<span class="law">' + esc(s.law) + "</span>" : "") + "</div>";
    });
    html += '<div class="card section" id="terms"><h3>Fachbegriffe</h3><div class="terms">' +
      (L.keyterms || []).map(function (t) { return '<div class="term"><b>' + esc(t.term) + "</b><br><span class=\"small\">" + esc(t.def) + "</span></div>"; }).join("") + "</div></div>";
    html += '<div class="row no-print"><a class="btn orange" href="#ueben-' + n + '">Übungsfragen zu diesem Sachgebiet</a><button class="btn ghost" onclick="window.print()">Drucken</button></div></div></div>';
    view(html, "lernen");
    on("[data-jump]", "click", function (e) { e.preventDefault(); var el = document.getElementById(this.getAttribute("data-jump")); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }

  function pageVideo(n) {
    var a = areaOf(n); if (!a || !a.video) return notFound();
    var v = a.video, url = VIDEO_URLS[n];
    var full = v.scenes.map(function (sc) { return sc.narration; }).join("\n\n");
    var html = '<a href="#lernen-' + n + '" class="small no-print">← Zur Trainingsseite</a><h1>Videoerklärung: ' + esc(SHORT[n]) + "</h1>" +
      '<p class="muted">' + esc(v.title) + " · ca. " + v.duration_min + " Minuten · " + v.scenes.length + " Szenen</p>" +
      (url ? embed(url) : '<div class="notice small no-print" style="margin-bottom:14px">Das Video zu diesem Sachgebiet ist in Vorbereitung. Hier findest du schon das komplette Skript: Szenen, Einblendungen und Sprechertext. Du kannst es auch zum Lernen lesen.</div>') +
      '<div class="row no-print" style="margin:12px 0"><button class="btn" id="copy">Sprechertext kopieren (ElevenLabs)</button><button class="btn ghost" id="speak">▶ Vorlesen</button><button class="btn ghost" onclick="window.print()">Skript drucken</button><span class="small muted" id="copymsg"></span></div>' +
      '<div class="card">' + v.scenes.map(function (sc) {
        return '<div class="review-item"><div class="meta"><span class="pill or">Szene ' + sc.nr + "</span> <strong>" + esc(sc.title) + "</strong></div>" +
          '<div class="small muted" style="margin:4px 0 8px"><strong>Bild / Einblendung:</strong> ' + esc(sc.visual) + "</div>" + paras(sc.narration) + "</div>";
      }).join("") + "</div>" +
      '<div class="row no-print" style="margin-top:14px"><a class="btn orange" href="#ueben-' + n + '">Jetzt üben</a><a class="btn ghost" href="#lernen-' + n + '">Trainingsseite</a></div>';
    view(html, "lernen");
    on("#copy", "click", function () {
      var msg = document.getElementById("copymsg");
      (navigator.clipboard ? navigator.clipboard.writeText(full) : Promise.reject()).then(function () { msg.textContent = "Kopiert!"; }, function () { msg.textContent = "Kopieren nicht möglich – bitte Text markieren."; });
    });
    on("#speak", "click", function () {
      if (!window.speechSynthesis) return;
      if (speechSynthesis.speaking) { speechSynthesis.cancel(); this.textContent = "▶ Vorlesen"; return; }
      var u = new SpeechSynthesisUtterance(full); u.lang = "de-DE"; u.rate = 0.95;
      var de = speechSynthesis.getVoices().filter(function (x) { return /^de/i.test(x.lang); })[0]; if (de) u.voice = de;
      var btn = this; u.onend = function () { btn.textContent = "▶ Vorlesen"; };
      speechSynthesis.speak(u); this.textContent = "■ Stopp";
    });
  }

  function pageCards(n) {
    var a = areaOf(n); if (!a) return notFound();
    var terms = shuffle((a.learn && a.learn.keyterms) || []);
    var i = 0;
    function draw() {
      if (!terms.length) { view('<p class="empty">Keine Lernkarten vorhanden.</p>', "lernen"); return; }
      var t = terms[i];
      view('<a href="#lernen-' + n + '" class="small">← Zur Trainingsseite</a><h1>Lernkarten: ' + esc(SHORT[n]) + "</h1>" +
        '<p class="muted">Tippe auf die Karte, um sie umzudrehen. Karte ' + (i + 1) + " von " + terms.length + ".</p>" +
        '<div class="flash" id="fc"><div class="flash-inner"><div class="flash-face flash-front">' + esc(t.term) + '</div><div class="flash-face flash-back">' + esc(t.def) + "</div></div></div>" +
        '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn ghost" id="prev"' + (i === 0 ? " disabled" : "") + '>← Zurück</button><button class="btn" id="flip">Umdrehen</button><button class="btn orange" id="next">' + (i === terms.length - 1 ? "Neu mischen" : "Weiter →") + "</button></div>", "lernen");
      var fc = document.getElementById("fc");
      fc.addEventListener("click", function () { fc.classList.toggle("flipped"); });
      on("#flip", "click", function () { fc.classList.toggle("flipped"); });
      on("#prev", "click", function () { if (i > 0) { i--; draw(); } });
      on("#next", "click", function () { if (i < terms.length - 1) i++; else { terms = shuffle(terms); i = 0; } draw(); });
    }
    draw();
  }

  // ---------- Üben mit Sofort-Feedback ----------
  function pagePractice(key) {
    var pool, title;
    if (key === "alle") { pool = ALL; title = "Gemischtes Training"; }
    else if (key === "fehler") { pool = Object.keys(S.wrong).map(function (id) { return Q[id]; }).filter(Boolean); title = "Fehlertraining"; }
    else { var a = areaOf(+key); if (!a) return notFound(); pool = a.questions; title = "Üben: " + SHORT[a.area]; }
    if (!pool.length) {
      view('<div class="card empty"><h2>Keine Fragen vorhanden</h2><p class="muted">Deine Fehlerliste ist leer. Super!</p><a class="btn" href="#lernen">Zum Training</a></div>', key === "fehler" ? "fehler" : "lernen");
      return;
    }
    // Fragen mit wenigen richtigen Antworten zuerst, dann zufällig
    var weighted = shuffle(pool).sort(function (x, y) {
      function w(q) { var st = S.stats[q.id]; return (S.wrong[q.id] ? -2 : 0) + (st ? Math.min(st.r, 3) : -1); }
      return w(x) - w(y);
    });
    var list = weighted.slice(0, Math.min(CFG.practiceSize, pool.length)).map(function (q) { return { q: q, order: shuffle([0, 1, 2, 3]) }; });
    var idx = 0, right = 0, sel = [], checked = false;

    function draw() {
      var it = list[idx], q = it.q;
      var ok = checked ? sameSet(sel, q.correct) : null;
      var html = '<div class="exam-head"><a href="' + (key === "fehler" ? "#fehler" : key === "alle" ? "#lernen" : "#lernen-" + key) + '" class="small">← Zurück</a><div class="spacer"></div>' +
        '<span class="pill">' + esc(title) + '</span><span class="pill ok">' + right + " richtig</span></div>" +
        '<div class="bar" style="margin-bottom:12px"><span style="width:' + pct(idx + (checked ? 1 : 0), list.length) + '%"></span></div>' +
        '<div class="card qcard"><div class="meta"><strong>Frage ' + (idx + 1) + " / " + list.length + '</strong><span class="pill">Sachgebiet ' + q.area + "</span>" + hint(q) + "</div>" +
        '<div class="qtext">' + esc(q.q) + "</div>" + renderOptions(q, it.order, sel, checked) +
        (checked ? explainBox(q, ok) : "") +
        '<div class="exam-foot">' + (checked
          ? '<button class="btn orange" id="next">' + (idx === list.length - 1 ? "Auswertung" : "Nächste Frage →") + "</button>"
          : '<button class="btn" id="check"' + (sel.length ? "" : " disabled") + ">Antwort prüfen</button>") + "</div></div>";
      view(html, key === "fehler" ? "fehler" : "lernen");
      on(".opt", "click", function () { if (checked) return; sel = toggle(sel, +this.getAttribute("data-orig"), q); draw(); });
      on("#check", "click", function () {
        checked = true; var good = sameSet(sel, q.correct); if (good) right++; track(q.id, good); save(); draw();
      });
      on("#next", "click", function () {
        if (idx < list.length - 1) { idx++; sel = []; checked = false; draw(); } else finish();
      });
    }
    function finish() {
      var p = pct(right, list.length);
      view('<div class="card empty"><h1>' + (p >= 50 ? "Gut gemacht!" : "Weiter üben!") + "</h1>" +
        '<div class="ring" style="--p:' + p + ";--c:" + (p >= 50 ? "var(--ok)" : "var(--bad)") + ';margin:14px auto"><div>' + p + " %</div></div>" +
        "<p>" + right + " von " + list.length + " Fragen richtig.</p>" +
        '<div class="row" style="justify-content:center"><button class="btn orange" id="again">Neue Runde</button>' +
        (Object.keys(S.wrong).length ? '<a class="btn" href="#ueben-fehler">Fehler wiederholen</a>' : "") +
        '<a class="btn ghost" href="#lernen">Trainingsseiten</a></div></div>', key === "fehler" ? "fehler" : "lernen");
      on("#again", "click", function () { pagePractice(key); });
    }
    draw();
  }

  function pageWrong() {
    var ids = Object.keys(S.wrong).filter(function (id) { return Q[id]; });
    var html = "<h1>Fehlerliste</h1><p class=\"muted\">Hier sammeln sich Fragen, die du falsch beantwortet hast. Eine Frage verschwindet, wenn du sie zweimal richtig beantwortet hast.</p>";
    if (!ids.length) html += '<div class="card empty"><h2>Keine offenen Fehler</h2><p class="muted">Bearbeite Tests oder Übungen – falsche Antworten erscheinen hier.</p><a class="btn" href="#tests">Zu den Tests</a></div>';
    else {
      html += '<div class="row" style="margin-bottom:12px"><a class="btn orange" href="#ueben-fehler">' + Math.min(ids.length, CFG.practiceSize) + " Fehlerfragen üben</a><span class=\"muted\">" + ids.length + " Fragen in der Liste</span></div>";
      html += '<div class="card">' + ids.map(function (id) {
        var q = Q[id];
        return '<div class="review-item"><div class="meta"><span class="pill">Sachgebiet ' + q.area + "</span> " + hint(q) + '</div><div class="qtext" style="font-size:1rem">' + esc(q.q) + "</div>" +
          '<div class="small"><strong>Richtig:</strong> ' + q.correct.map(function (c) { return esc(q.options[c]); }).join(" · ") + "</div></div>";
      }).join("") + "</div>";
    }
    view(html, "fehler");
  }

  // ---------- 50 Tests ----------
  function pageTests() {
    var html = "<h1>50 Modelltests</h1>" +
      '<p class="muted">Jeder Test enthält Fragen aus allen 7 Sachgebieten, hat ein Zeitlimit und wird am Ende ausgewertet. Bestanden ab ' + Math.round(CFG.passRate * 100) +
      " % der Punkte. Jeder Zehnerblock (Tests 1–10, 11–20 usw.) enthält alle " + ALL.length + " Fragen genau einmal. In jedem Block sind die Fragen neu zusammengestellt und die Antworten neu gemischt.</p>" +
      '<div class="notice small" style="margin-bottom:14px"><strong>Wertung in dieser App:</strong> Eine Frage zählt nur, wenn alle Antworten stimmen. Bei Fragen mit 2 richtigen Antworten müssen beide markiert sein. Die IHK kann Fragen unterschiedlich gewichten.<br><strong>Echte Prüfung:</strong> Sie hat einen schriftlichen und einen mündlichen Teil (§ 11 BewachV). Zum mündlichen Teil (etwa 15 Minuten pro Person) wird nur zugelassen, wer den schriftlichen Teil bestanden hat.</div>';
    for (var block = 0; block < CFG.tests / CFG.testsPerRound; block++) {
      html += "<h2>Tests " + (block * 10 + 1) + "–" + (block * 10 + 10) + '</h2><div class="tests">';
      for (var n = block * 10; n < block * 10 + 10 && n < CFG.tests; n++) {
        var r = S.tests[n + 1], run = S.runs["t" + (n + 1)];
        var cls = run ? "running" : r ? (r.passed ? "passed" : "failed") : "";
        var status = run ? '<span class="pill or">läuft</span>' : r ? '<span class="pill ' + (r.passed ? "ok" : "bad") + '">Bestwert ' + r.best + " %</span>" : '<span class="pill">offen</span>';
        html += '<a class="tile ' + cls + '" href="#test-' + (n + 1) + '"><b>Test ' + (n + 1) + '</b><span class="small muted">' + TESTS[n].length + " Fragen · " + testMinutes(TESTS[n].length) + " Min.</span>" + status + "</a>";
      }
      html += "</div>";
    }
    view(html, "tests");
  }

  // Generische Prüfungsansicht für Test n oder Simulation
  function pageExam(kind, n) {
    var runKey, items, minutes, label;
    if (kind === "test") {
      if (!(n >= 1 && n <= CFG.tests)) return notFound();
      runKey = "t" + n; items = TESTS[n - 1]; minutes = testMinutes(items.length); label = "Test " + n;
    } else {
      runKey = "sim"; minutes = CFG.simMinutes; label = "Prüfungssimulation";
    }
    var run = S.runs[runKey];
    if (run && run.items && run.items.every(function (it) { return Q[it.id]; })) {
      // fortsetzen
    } else run = null;

    if (!run) {
      if (kind === "sim") items = buildSim();
      var intro = '<a href="' + (kind === "test" ? "#tests" : "#") + '" class="small">← Zurück</a><div class="card" style="margin-top:10px"><h1>' + label + "</h1>" +
        "<ul><li><strong>" + items.length + " Fragen</strong> aus allen 7 Sachgebieten</li><li><strong>" + minutes + " Minuten</strong> Bearbeitungszeit</li>" +
        "<li>Bestanden ab <strong>" + Math.round(CFG.passRate * 100) + " %</strong> der Punkte</li>" +
        "<li>Bei jeder Frage steht, ob <strong>1 oder 2 Antworten</strong> richtig sind.</li><li>Du kannst Fragen markieren und später zurückkehren.</li>" +
        "<li>Die Lösungen siehst du erst nach der Abgabe.</li></ul>" +
        (S.tests[n] && kind === "test" ? '<p class="muted">Letztes Ergebnis: ' + S.tests[n].last + " % · Bestwert: " + S.tests[n].best + " % · Versuche: " + S.tests[n].attempts + "</p>" : "") +
        '<div class="row"><button class="btn orange" id="start">Test starten</button>' +
        (kind === "test" && S.tests[n] && S.tests[n].review ? '<a class="btn ghost" href="#ergebnis-' + n + '">Letzte Auswertung</a>' : "") + "</div></div>";
      view(intro, kind === "test" ? "tests" : "home");
      on("#start", "click", function () {
        S.runs[runKey] = { items: items, answers: {}, flags: {}, end: Date.now() + minutes * 60000, cur: 0 };
        save(); runExam(kind, n, runKey, label);
      });
      return;
    }
    runExam(kind, n, runKey, label);
  }

  function buildSim() {
    var out = [];
    BANK.forEach(function (a) {
      var k = Math.round(CFG.simQuestions * a.questions.length / ALL.length);
      shuffle(a.questions).slice(0, k).forEach(function (q) { out.push({ id: q.id, order: shuffle([0, 1, 2, 3]) }); });
    });
    while (out.length > CFG.simQuestions) out.pop();
    if (out.length < CFG.simQuestions) {
      var used = {}; out.forEach(function (o) { used[o.id] = 1; });
      shuffle(ALL).forEach(function (q) { if (out.length < CFG.simQuestions && !used[q.id]) out.push({ id: q.id, order: shuffle([0, 1, 2, 3]) }); });
    }
    return out;
  }

  function runExam(kind, n, runKey, label) {
    var run = S.runs[runKey];
    var total = run.items.length;
    function remaining() { return (run.end - Date.now()) / 1000; }
    if (remaining() <= 0) return submit(true);

    function draw() {
      var it = run.items[run.cur], q = Q[it.id], sel = run.answers[it.id] || [];
      var answered = Object.keys(run.answers).filter(function (k) { return run.answers[k].length; }).length;
      var html = '<div class="exam-head"><strong>' + esc(label) + '</strong><span class="muted small">' + answered + "/" + total + ' beantwortet</span><div class="spacer"></div>' +
        '<span class="timer" id="timer">' + fmtTime(remaining()) + "</span></div>" +
        '<div class="card qcard"><div class="meta"><strong>Frage ' + (run.cur + 1) + " / " + total + '</strong><span class="pill">' + esc(SHORT[q.area]) + "</span>" + hint(q) + "</div>" +
        '<div class="qtext">' + esc(q.q) + "</div>" + renderOptions(q, it.order, sel, false) +
        '<div class="exam-foot"><button class="btn ghost" id="prev"' + (run.cur === 0 ? " disabled" : "") + '>← Zurück</button>' +
        '<button class="btn ghost" id="flag">' + (run.flags[it.id] ? "★ Markierung entfernen" : "☆ Markieren") + "</button>" +
        '<div class="spacer"></div>' +
        (run.cur < total - 1 ? '<button class="btn" id="next">Weiter →</button>' : "") +
        '<button class="btn orange" id="submit">Abgeben</button></div>' +
        '<div class="qnav" aria-label="Fragenübersicht">' + run.items.map(function (x, i) {
          var c = (run.answers[x.id] && run.answers[x.id].length ? "ans " : "") + (run.flags[x.id] ? "flag " : "") + (i === run.cur ? "cur" : "");
          return '<button class="' + c + '" data-go="' + i + '" title="Frage ' + (i + 1) + '">' + (i + 1) + "</button>";
        }).join("") + "</div></div>" +
        '<p class="small muted">Dein Stand wird automatisch gespeichert. Du kannst die Seite schließen und später weitermachen. Die Zeit läuft dabei weiter.</p>';
      view(html, kind === "test" ? "tests" : "home");
      on(".opt", "click", function () { run.answers[it.id] = toggle(sel.slice(), +this.getAttribute("data-orig"), q); save(); draw(); });
      on("#prev", "click", function () { run.cur--; save(); draw(); });
      on("#next", "click", function () { run.cur++; save(); draw(); });
      on("#flag", "click", function () { if (run.flags[it.id]) delete run.flags[it.id]; else run.flags[it.id] = 1; save(); draw(); });
      on("[data-go]", "click", function () { run.cur = +this.getAttribute("data-go"); save(); draw(); });
      on("#submit", "click", function () {
        var open = total - Object.keys(run.answers).filter(function (k) { return run.answers[k].length; }).length;
        var fl = Object.keys(run.flags).length;
        var msg = "Test jetzt abgeben?" + (open ? " " + open + " Frage(n) sind noch unbeantwortet." : "") + (fl ? " " + fl + " Frage(n) sind markiert." : "");
        ask(msg, "Abgeben", function () { submit(false); });
      });
      timerId = setInterval(function () {
        var r = remaining(), el = document.getElementById("timer");
        if (r <= 0) { stopTimer(); submit(true); return; }
        if (el) { el.textContent = fmtTime(r); el.classList.toggle("low", r < 300); }
      }, 1000);
    }

    function submit(timeout) {
      stopTimer();
      var res = { items: run.items, answers: run.answers, date: Date.now(), timeout: !!timeout };
      var right = 0;
      run.items.forEach(function (it) { var q = Q[it.id]; var ok = sameSet(run.answers[it.id] || [], q.correct); if (ok) right++; track(it.id, ok); });
      var p = pct(right, total);
      res.right = right; res.pct = p; res.passed = right >= Math.ceil(total * CFG.passRate);
      if (kind === "test") {
        var old = S.tests[n] || { best: 0, attempts: 0 };
        S.tests[n] = { best: Math.max(old.best, p), last: p, attempts: old.attempts + 1, passed: old.passed || res.passed, review: res };
      } else S.simResult = res;
      delete S.runs[runKey]; save();
      location.hash = kind === "test" ? "#ergebnis-" + n : "#ergebnis-sim";
    }
    draw();
  }

  function pageResult(key) {
    var res, label, retry;
    if (key === "sim") { res = S.simResult; label = "Prüfungssimulation"; retry = "#simulation"; }
    else { var n = +key; res = S.tests[n] && S.tests[n].review; label = "Test " + n; retry = "#test-" + n; }
    if (!res) return notFound();
    var total = res.items.length, passed = res.passed;
    var byArea = {};
    res.items.forEach(function (it) {
      var q = Q[it.id]; if (!q) return;
      var b = byArea[q.area] || (byArea[q.area] = { r: 0, t: 0 }); b.t++;
      if (sameSet(res.answers[it.id] || [], q.correct)) b.r++;
    });
    var html = '<a href="' + (key === "sim" ? "#" : "#tests") + '" class="small">← Zurück</a><div class="card" style="margin-top:10px"><div class="score">' +
      '<div class="ring" style="--p:' + res.pct + ";--c:" + (passed ? "var(--ok)" : "var(--bad)") + '"><div>' + res.pct + " %</div></div>" +
      "<div><h1>" + esc(label) + ": " + (passed ? "Bestanden ✔" : "Nicht bestanden") + "</h1>" +
      "<p>" + res.right + " von " + total + " Fragen richtig · Bestehensgrenze: " + Math.ceil(total * CFG.passRate) + " richtige Fragen" + (res.timeout ? " · <strong>Zeit abgelaufen</strong>" : "") + "</p>" +
      '<div class="row no-print"><a class="btn orange" href="' + retry + '">Erneut versuchen</a>' +
      (key !== "sim" && +key < CFG.tests ? '<a class="btn" href="#test-' + (+key + 1) + '">Nächster Test →</a>' : "") +
      '<a class="btn ghost" href="#ueben-fehler">Fehler üben</a><button class="btn ghost" onclick="window.print()">Drucken</button></div></div></div></div>';
    html += '<h2>Ergebnis nach Sachgebieten</h2><div class="card">' + Object.keys(byArea).sort().map(function (a) {
      var b = byArea[a], p = pct(b.r, b.t);
      return '<div style="margin:8px 0"><div class="row small"><strong>' + a + ". " + esc(SHORT[a]) + '</strong><div class="spacer"></div>' + b.r + "/" + b.t + " (" + p + ' %)</div><div class="bar ' + (p >= 50 ? "ok" : "") + '"><span style="width:' + p + '%"></span></div></div>';
    }).join("") + "</div>";
    html += '<h2>Lösungen und Erklärungen</h2><div class="row no-print" style="margin-bottom:8px"><label class="small"><input type="checkbox" id="onlywrong"> Nur falsche Antworten zeigen</label></div><div class="card" id="review">' +
      res.items.map(function (it, i) {
        var q = Q[it.id]; if (!q) return "";
        var sel = res.answers[it.id] || [], ok = sameSet(sel, q.correct);
        return '<div class="review-item" data-ok="' + ok + '"><div class="meta"><strong>Frage ' + (i + 1) + '</strong> <span class="pill ' + (ok ? "ok" : "bad") + '">' + (ok ? "richtig" : sel.length ? "falsch" : "nicht beantwortet") + "</span> " + hint(q) + "</div>" +
          '<div class="qtext" style="font-size:1rem">' + esc(q.q) + "</div>" + renderOptions(q, it.order, sel, true) + explainBox(q, null) + "</div>";
      }).join("") + "</div>";
    view(html, key === "sim" ? "home" : "tests");
    on("#onlywrong", "change", function () {
      var only = this.checked;
      app.querySelectorAll("#review .review-item").forEach(function (el) { el.style.display = only && el.getAttribute("data-ok") === "true" ? "none" : ""; });
    });
  }

  function notFound() {
    view('<div class="card empty"><h1>Seite nicht gefunden</h1><a class="btn" href="#">Zur Startseite</a></div>', "");
  }

  // ---------- Router ----------
  function route() {
    if (!ALL.length) { view('<div class="card empty"><h1>Fragenpool fehlt</h1><p>Die Datei data/bank.js wurde nicht geladen.</p></div>', ""); return; }
    var parts = location.hash.replace(/^#\/?/, "").split(/[\/-]/);
    var p = parts[0], arg = parts[1];
    switch (p) {
      case "": return pageHome();
      case "lernen": return arg ? pageLearn(+arg) : pageLearnIndex();
      case "karten": return pageCards(+arg);
      case "video": return pageVideo(+arg);
      case "ueben": return pagePractice(arg || "alle");
      case "fehler": return pageWrong();
      case "tests": return pageTests();
      case "test": return pageExam("test", +arg);
      case "simulation": return pageExam("sim");
      case "ergebnis": return pageResult(arg);
      default: return notFound();
    }
  }
  window.addEventListener("hashchange", route);
  route();
})();
