/* Lê o config.js e monta a página. Normalmente você não precisa editar este arquivo. */
(function () {
  "use strict";

  var C = window.SITE_CONFIG;
  var ICONS = window.ICONS || {};
  if (!C) { return; }

  function icon(name) { return ICONS[name] || ""; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text) { e.textContent = text; }
    return e;
  }

  function fill(str, vars) {
    return String(str || "").replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] !== undefined ? vars[k] : m;
    });
  }

  var ua = navigator.userAgent || "";
  var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || ua);
  var mod = isMac ? "\u2318" : "Ctrl";

  /* ---------- Tema ---------- */
  var root = document.documentElement;
  var t = C.theme || {};
  var themeMap = {
    "--accent": t.accent,
    "--accent-strong": t.accentStrong,
    "--accent-soft": t.accentSoft,
    "--bg": t.background,
    "--surface": t.surface
  };
  Object.keys(themeMap).forEach(function (k) {
    if (themeMap[k]) { root.style.setProperty(k, themeMap[k]); }
  });

  /* ---------- Aba do navegador ---------- */
  document.title = C.tabTitle || C.shortName || C.name || document.title;

  /* ---------- Ícones estáticos ---------- */
  document.querySelectorAll("[data-icon]").forEach(function (n) {
    n.innerHTML = icon(n.getAttribute("data-icon"));
  });

  /* ---------- Textos simples ---------- */
  var year = String(new Date().getFullYear());
  var values = {
    name: C.name,
    shortName: C.shortName,
    tagline: C.tagline,
    description: C.description,
    version: C.version,
    downloadInfo: C.download && C.download.info,
    stepsTitle: C.stepsTitle,
    stepsSubtitle: C.stepsSubtitle,
    faqTitle: C.faqTitle,
    footerText: C.footer && fill(C.footer.text, { year: year }),
    footerDisclaimer: C.footer && C.footer.disclaimer
  };
  document.querySelectorAll("[data-text]").forEach(function (n) {
    var v = values[n.getAttribute("data-text")];
    if (v) { n.textContent = v; }
  });

  if (!C.trademark) {
    document.querySelectorAll(".tm").forEach(function (n) { n.remove(); });
  }

  /* ---------- Botões de download ---------- */
  if (C.download && C.download.file) {
    document.querySelectorAll("[data-download]").forEach(function (a) {
      a.setAttribute("href", C.download.file);
      a.setAttribute("download", "");
    });
    if (C.download.label) {
      document.querySelectorAll("[data-download-label]").forEach(function (s) {
        s.textContent = C.download.label;
      });
    }
  }

  /* ---------- Links no topo (só os ativados) ---------- */
  var social = document.getElementById("social");
  var shown = 0;
  (C.links || []).forEach(function (l) {
    if (!l || !l.enabled || !l.url) { return; }
    var a = el("a", "social__link");
    a.href = l.url;
    a.setAttribute("aria-label", l.label || l.icon);
    a.title = l.label || "";
    if (!/^mailto:|^tel:/.test(l.url)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    a.innerHTML = icon(l.icon) || icon("link");
    social.appendChild(a);
    shown++;
  });
  if (shown) {
    social.hidden = false;
    document.getElementById("socialSep").hidden = false;
  }

  /* ---------- Recursos ---------- */
  var features = document.getElementById("features");
  (C.features || []).forEach(function (f) {
    var card = el("article", "card");
    var ic = el("div", "card__icon");
    ic.innerHTML = icon(f.icon);
    card.appendChild(ic);
    card.appendChild(el("h3", "card__title", f.title));
    card.appendChild(el("p", "card__text", f.text));
    features.appendChild(card);
  });

  /* ---------- Detecção de navegador ---------- */
  function detect() {
    var uad = navigator.userAgentData;
    var brands = ((uad && uad.brands) || []).map(function (b) { return b.brand; });
    function has(re) { return brands.some(function (b) { return re.test(b); }); }

    var mobile = (uad && uad.mobile) ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
    if (mobile) { return { kind: "mobile", label: "Navegador de celular ou tablet" }; }

    if (/Firefox\//.test(ua)) { return { kind: "firefox", label: "Mozilla Firefox" }; }

    var chromium = /Chrome\/|Chromium\//.test(ua) || has(/Chromium/);
    if (!chromium) {
      if (/Safari\//.test(ua)) { return { kind: "safari", label: "Safari" }; }
      return { kind: "unknown", label: "Não identificado" };
    }

    if (/OPR\//.test(ua) || has(/^Opera/)) {
      return { key: (/GX/.test(ua) || has(/GX/)) ? "operagx" : "opera" };
    }
    if (/Edg\//.test(ua) || has(/Edge/)) { return { key: "edge" }; }
    if (/Vivaldi/.test(ua) || has(/Vivaldi/)) { return { key: "vivaldi" }; }
    return { key: "chrome", maybeBrave: true };
  }

  var browsers = C.browsers || {};
  var order = ["chrome", "edge", "brave", "opera", "operagx", "vivaldi"].filter(function (k) { return browsers[k]; });
  var current = "chrome";

  var detectIcon = document.getElementById("detectIcon");
  var detectName = document.getElementById("detectName");
  var chipsBox = document.getElementById("chips");
  var stepsBox = document.getElementById("steps");
  var notice = document.getElementById("notice");
  var noticeText = document.getElementById("noticeText");

  function showDetected(key) {
    var b = browsers[key];
    detectIcon.innerHTML = icon(b.icon) || icon("globe");
    detectName.textContent = b.name;
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* sem suporte */ }
      document.body.removeChild(ta);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function renderChips() {
    chipsBox.innerHTML = "";
    order.forEach(function (key) {
      var b = browsers[key];
      var chip = el("button", "chip");
      chip.type = "button";
      chip.setAttribute("role", "tab");
      chip.setAttribute("aria-selected", String(key === current));
      chip.innerHTML = icon(b.icon) || icon("globe");
      chip.appendChild(document.createTextNode(b.name));
      chip.addEventListener("click", function () {
        current = key;
        renderChips();
        renderSteps();
      });
      chipsBox.appendChild(chip);
    });
  }

  function renderSteps() {
    var b = browsers[current];
    var vars = { browser: b.name, url: b.url, dev: b.dev, mod: mod };
    stepsBox.innerHTML = "";

    (C.steps || []).forEach(function (s, i) {
      var li = el("li", "step");
      li.appendChild(el("span", "step__num", String(i + 1)));

      var body = el("div", "step__body");
      body.appendChild(el("h3", "step__title", fill(s.title, vars)));
      body.appendChild(el("p", "step__text", fill(s.text, vars)));

      if (s.address) {
        var btn = el("button", "addr");
        btn.type = "button";
        btn.title = "Clique para copiar";
        var label = el("span", "addr__text", b.url);
        var ic = el("span", "addr__icon");
        ic.innerHTML = icon("copy");
        btn.appendChild(label);
        btn.appendChild(ic);

        var msg = el("p", "addr__msg");
        msg.setAttribute("aria-live", "polite");

        btn.addEventListener("click", function () {
          copyText(b.url, function () {
            ic.innerHTML = icon("check");
            msg.textContent = "Endereço copiado. Agora é só colar na barra de endereços e apertar Enter.";
            setTimeout(function () { ic.innerHTML = icon("copy"); }, 2200);
          });
        });

        body.appendChild(btn);
        body.appendChild(msg);
      }

      li.appendChild(body);
      stepsBox.appendChild(li);
    });
  }

  var result = detect();

  function init(key) {
    current = key;
    showDetected(key);
    renderChips();
    renderSteps();
  }

  if (result.key) {
    init(result.key);
    if (result.maybeBrave && navigator.brave && navigator.brave.isBrave) {
      navigator.brave.isBrave().then(function (yes) {
        if (yes && browsers.brave) { init("brave"); }
      }, function () {});
    }
  } else {
    /* Navegador sem suporte: mostra aviso e deixa o passo a passo do Chrome visível */
    init("chrome");
    detectIcon.innerHTML = icon(result.kind === "mobile" ? "monitor" : "globe");
    detectName.textContent = result.label;
    var msgText = (C.unsupported || {})[result.kind];
    if (msgText) {
      noticeText.textContent = msgText;
      notice.hidden = false;
    }
  }

  /* ---------- Dica ---------- */
  if (C.stepsTip) {
    document.getElementById("tipText").textContent = C.stepsTip;
    document.getElementById("tip").hidden = false;
  }

  /* ---------- Dúvidas ---------- */
  var faq = document.getElementById("faqList");
  (C.faq || []).forEach(function (item) {
    var d = el("details", "faq__item");
    var q = el("summary", "faq__q");
    q.appendChild(el("span", "", item.q));
    var plus = el("span", "faq__plus");
    plus.innerHTML = icon("plus");
    q.appendChild(plus);
    d.appendChild(q);
    d.appendChild(el("p", "faq__a", item.a));
    faq.appendChild(d);
  });

  /* ---------- Música de fundo ---------- */
  var M = C.music;
  var musicBtn = document.getElementById("music");

  if (M && M.enabled && M.file) {
    var audio = new Audio(M.file);
    audio.loop = M.loop !== false;
    audio.volume = Math.min(1, Math.max(0, M.volume === undefined ? 0.3 : M.volume));
    audio.preload = "auto";

    var userMuted = false;
    musicBtn.hidden = false;

    var paint = function () {
      var on = !audio.paused && !audio.muted;
      musicBtn.innerHTML = icon(on ? "volume-2" : "volume-x");
      musicBtn.classList.toggle("is-off", !on);
      musicBtn.setAttribute("aria-pressed", String(on));
      musicBtn.setAttribute("aria-label", on ? "Silenciar música" : "Ativar música");
      musicBtn.title = on ? "Silenciar música" : "Ativar música";
    };

    var safePlay = function (onFail) {
      var p = audio.play();
      if (p && p.then) { p.then(paint, onFail || paint); } else { paint(); }
    };

    /* 1) tenta tocar com som assim que abrir; 2) se bloquear, toca silenciada */
    var start = function () {
      audio.muted = false;
      safePlay(function () {
        audio.muted = true;
        safePlay();
      });
    };

    /* No primeiro clique/toque/tecla da pessoa, libera o som (se ela não silenciou) */
    var unlock = function (ev) {
      if (musicBtn.contains(ev.target)) { return; }
      if (userMuted) { return; }
      audio.muted = false;
      safePlay();
      cleanup();
    };
    var events = ["pointerdown", "keydown", "touchstart"];
    var cleanup = function () {
      events.forEach(function (n) { window.removeEventListener(n, unlock, true); });
    };
    events.forEach(function (n) { window.addEventListener(n, unlock, true); });

    musicBtn.addEventListener("click", function () {
      cleanup();
      if (audio.paused) {
        userMuted = false;
        audio.muted = false;
        safePlay();
      } else if (audio.muted) {
        userMuted = false;
        audio.muted = false;
        paint();
      } else {
        userMuted = true;
        audio.muted = true;
        paint();
      }
    });

    audio.addEventListener("error", function () { musicBtn.hidden = true; cleanup(); });
    audio.addEventListener("play", paint);
    audio.addEventListener("pause", paint);

    paint();
    start();
  }
})();
