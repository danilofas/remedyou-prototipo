(function () {
  const MARK =
    '<svg class="mark" viewBox="0 0 48 48" aria-hidden="true">' +
      '<rect width="48" height="48" rx="14" fill="#5b45d0"/>' +
      '<path d="M21.5 13.5v21M13.5 24h8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M21.5 24c6.4-.3 10.4-4.1 11.8-10.4-1.3 7.4-5.7 11.2-11.8 11.4z" fill="#fff"/>' +
    "</svg>";

  const ICONS = {
    home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10.5V19h11v-8.5"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
    calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4M16 4v4M4 10h16"/>',
    pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-30 12 12)"/>',
    user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 19c1.4-3 3.6-4.5 7-4.5S17.6 16 19 19"/>',
    chat: '<path d="M5 6h14v9H8l-3 3z"/>',
    wallet: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    list: '<path d="M8 7h12M8 12h12M8 17h12"/><path d="M4 7h.01M4 12h.01M4 17h.01"/>',
    paw: '<circle cx="7.5" cy="10" r="1.6"/><circle cx="12" cy="8.2" r="1.6"/><circle cx="16.5" cy="10" r="1.6"/><path d="M12 13c-2.6 0-4.6 1.9-4.6 3.9 0 1.3 1 2.1 2.2 2.1 1 0 1.6-.4 2.4-.4s1.4.4 2.4.4c1.2 0 2.2-.8 2.2-2.1 0-2-2-3.9-4.6-3.9z"/>',
    users: '<circle cx="9" cy="8" r="3.1"/><path d="M3.8 19c1.1-2.9 2.9-4.3 5.2-4.3s4.1 1.4 5.2 4.3"/><path d="M15.4 5.6a3.1 3.1 0 0 1 0 5"/><path d="M16.8 15.1c1.6.7 2.8 2.1 3.5 3.9"/>'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24"' + (name === "paw" ? ' class="ico-paw"' : "") + ' aria-hidden="true">' + (ICONS[name] || ICONS.home) + "</svg>";
  }

  function brandBlock() {
    const label = state.cfg ? state.cfg.label : "ReMedYou";
    return (
      '<div class="brand">' + MARK +
        '<div class="word">Re<em>Med</em>You<small>' + label + "</small></div>" +
      "</div>"
    );
  }

  function withBrand(html) {
    if (html.indexOf("<!--brand-->") === -1) return html;
    return html.replace("<!--brand-->", brandBlock());
  }

  function qs(name) {
    return new URLSearchParams(location.search).get(name);
  }

  const state = { id: null, order: [], meta: {}, cfg: null };

  function go(id) {
    if (!state.meta[id]) return;
    state.id = id;
    history.replaceState(null, "", location.pathname + queryFor(id));
    paint();
  }

  function queryFor(id) {
    const p = new URLSearchParams(location.search);
    p.set("tela", id);
    if (document.body.classList.contains("apresentar")) p.set("modo", "apresentar");
    if (document.body.classList.contains("so")) p.set("so", "1");
    const s = p.toString();
    return s ? "?" + s : "";
  }

  function indexOf() {
    return state.order.indexOf(state.id);
  }

  function step(dir) {
    const i = indexOf();
    const next = state.order[i + dir];
    if (next) go(next);
  }

  function sideNav(meta) {
    if (!state.cfg.nav) return "";
    const current = meta.nav || meta.id;
    const items = state.cfg.nav.map(function (n) {
      const on = n.id === current;
      return '<button type="button" data-go="' + n.id + '" aria-current="' + (on ? "page" : "false") + '">' + n.label + "</button>";
    }).join("");
    return (
      '<aside class="sidenav" aria-label="Menu do painel">' +
        '<div class="brand mini">' + MARK + "<span>Re<em>Med</em>You</span></div>" +
        "<nav>" + items + "</nav>" +
      "</aside>"
    );
  }

  function paint() {
    const meta = state.meta[state.id];
    const frame = document.getElementById("frame");
    if (meta.skeleton && !meta._loaded) {
      meta._loaded = true;
      frame.innerHTML =
        '<div class="phone">' +
          '<div class="status"><span>9:41</span><span>ReMedYou</span></div>' +
          '<div class="scroll screen-in">' +
            '<div class="sk" style="height:64px"></div>' +
            '<div class="sk" style="height:208px"></div>' +
            '<div class="sk" style="height:132px"></div>' +
          "</div>" +
        "</div>";
      fit();
      setTimeout(paint, 700);
      return;
    }
    const name = document.querySelector(".screen-name");
    const count = document.querySelector(".count");
    const html = withBrand(meta.html);
    name.innerHTML = meta.title + "<small>" + state.cfg.label + "</small>";
    count.textContent = (indexOf() + 1) + " / " + state.order.length;
    document.querySelectorAll(".film button").forEach(function (b) {
      b.setAttribute("aria-current", b.dataset.go === state.id ? "true" : "false");
    });
    if (state.cfg.kind === "desk") {
      if (meta.gate) {
        frame.innerHTML = '<div class="desk gate">' + html + "</div>";
      } else {
        frame.innerHTML = '<div class="desk">' + sideNav(meta) + '<div class="pagecol screen-in">' + html + "</div></div>";
      }
    } else {
      const gate = !!meta.gate;
      const tabs = gate ? "" : state.cfg.tabs.map(function (t) {
        const on = t.id === meta.tab;
        return '<button type="button" data-go="' + t.id + '" aria-current="' + (on ? "page" : "false") + '">' + icon(t.icon) + t.label + "</button>";
      }).join("");
      const back = meta.back
        ? '<button class="back" type="button" data-go="' + meta.back + '" aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button>'
        : "";
      frame.innerHTML =
        '<div class="phone' + (gate ? " gate" : "") + '" id="device">' +
          '<div class="status"><span>9:41</span><span>ReMedYou</span></div>' +
          (gate ? "" : '<div class="appbar">' + back + "<h1>" + meta.heading + "</h1></div>") +
          '<div class="scroll screen-in">' + html + "</div>" +
          (gate ? "" : '<nav class="tabbar" style="grid-template-columns:repeat(' + state.cfg.tabs.length + ',1fr)" aria-label="Navegação do aplicativo">' + tabs + "</nav>") +
        "</div>";
    }
    frame.querySelectorAll("[data-go]").forEach(function (el) {
      el.addEventListener("click", function () { act(el); });
      if (el.tagName !== "BUTTON") {
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(el); }
        });
      }
    });
    initCals(frame);
    frame.querySelectorAll("[data-press]").forEach(function (el) {
      el.addEventListener("click", function () {
        const group = el.parentElement.querySelectorAll("[data-press]");
        group.forEach(function (g) { g.setAttribute("aria-pressed", "false"); });
        el.setAttribute("aria-pressed", "true");
      });
    });
    const block = frame.querySelector("[data-block]");
    const reason = frame.querySelector("[data-reason]");
    if (block && reason) {
      reason.addEventListener("input", function () {
        block.disabled = reason.value.trim().length < 3;
      });
    }
    fit();
  }

  function act(el) {
    if (el.dataset.confirm && el.dataset.confirmed !== "1") { openConfirm(el); return; }
    if (el.dataset.save && !el.classList.contains("busy")) {
      el.classList.add("busy");
      el.innerHTML = '<span class="spin" aria-hidden="true"></span>' + el.dataset.save;
      setTimeout(function () {
        go(el.dataset.go);
        showToast(el.dataset.done || "Pronto!");
      }, 620);
    } else {
      go(el.dataset.go);
    }
  }

  function openConfirm(el) {
    let cfg = {};
    try { cfg = JSON.parse(el.dataset.confirm); } catch (e) { cfg = {}; }
    const host = el.closest(".phone, .desk") || document.body;
    if (host.querySelector(".modal-layer")) return;
    const layer = document.createElement("div");
    layer.className = "modal-layer";
    layer.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
        "<h3>" + (cfg.t || "Confirmar?") + "</h3>" +
        "<p>" + (cfg.d || "") + "</p>" +
        '<div class="actions">' +
          '<button class="primary" type="button" data-ok>' + (cfg.ok || "Confirmar") + "</button>" +
          '<button class="secondary" type="button" data-no>' + (cfg.no || "Voltar") + "</button>" +
        "</div>" +
      "</div>";
    host.appendChild(layer);
    layer.addEventListener("click", function (e) { if (e.target === layer) layer.remove(); });
    layer.querySelector("[data-ok]").addEventListener("click", function () {
      el.dataset.confirmed = "1";
      layer.remove();
      el.click();
      setTimeout(function () { delete el.dataset.confirmed; }, 900);
    });
    layer.querySelector("[data-no]").addEventListener("click", function () { layer.remove(); });
  }

  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function initCals(root) {
    root.querySelectorAll(".cal").forEach(function (cal) {
      const hoje = new Date();
      let y = hoje.getFullYear();
      let m = hoje.getMonth();
      const dots = (cal.dataset.dots || "").split(",").filter(Boolean).map(Number);
      const dots2 = (cal.dataset.dots2 || "").split(",").filter(Boolean).map(Number);
      let sel = cal.dataset.sel ? Number(cal.dataset.sel) : hoje.getDate();
      function draw() {
        const first = new Date(y, m, 1).getDay();
        const days = new Date(y, m + 1, 0).getDate();
        let g = "";
        for (let i = 0; i < first; i++) g += '<span class="cal-day out"></span>';
        for (let d = 1; d <= days; d++) {
          const cls = "cal-day" + (dots.indexOf(d) > -1 ? " has" : "") + (dots2.indexOf(d) > -1 ? " has2" : "");
          g += '<button type="button" class="' + cls + '"' + (d === sel ? ' aria-pressed="true"' : "") + ">" + d + "</button>";
        }
        cal.innerHTML =
          '<div class="cal-head">' +
            '<button type="button" class="cal-nav" data-prev aria-label="Mês anterior">‹</button>' +
            "<strong>" + MESES[m] + " " + y + "</strong>" +
            '<button type="button" class="cal-nav" data-next aria-label="Mês seguinte">›</button>' +
          "</div>" +
          '<div class="cal-grid">' +
            "DSTQQSS".split("").map(function (l) { return '<span class="cal-dow">' + l + "</span>"; }).join("") + g +
          "</div>";
        cal.querySelector("[data-prev]").addEventListener("click", function () { m--; if (m < 0) { m = 11; y--; } sel = 0; draw(); });
        cal.querySelector("[data-next]").addEventListener("click", function () { m++; if (m > 11) { m = 0; y++; } sel = 0; draw(); });
        cal.querySelectorAll(".cal-day").forEach(function (b) {
          b.addEventListener("click", function () {
            cal.querySelectorAll(".cal-day").forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
            b.setAttribute("aria-pressed", "true");
            sel = Number(b.textContent);
          });
        });
      }
      draw();
    });
  }

  function showToast(msg) {
    const device = document.getElementById("frame").firstElementChild;
    if (!device) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.textContent = msg;
    device.appendChild(t);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { t.classList.add("on"); });
    });
    setTimeout(function () {
      t.classList.remove("on");
      setTimeout(function () { t.remove(); }, 450);
    }, 2100);
  }

  function fit() {
    if (document.body.classList.contains("so")) return;
    const canvas = document.querySelector(".canvas");
    const frame = document.getElementById("frame");
    const device = frame.firstElementChild;
    if (!device) return;
    const w = device.offsetWidth;
    const h = device.offsetHeight;
    const scale = Math.min(1, (canvas.clientWidth - 8) / w, (canvas.clientHeight - 8) / h);
    frame.style.transform = "scale(" + scale + ")";
    const scaler = document.getElementById("scaler");
    scaler.style.width = Math.ceil(w * scale) + "px";
    scaler.style.height = Math.ceil(h * scale) + "px";
  }

  function mount(cfg) {
    state.cfg = cfg;
    state.order = cfg.screens.map(function (s) { return s.id; });
    cfg.screens.forEach(function (s) { state.meta[s.id] = s; });
    const apresentar = qs("modo") === "apresentar";
    const so = qs("so") === "1";
    if (apresentar) document.body.classList.add("apresentar");
    if (so) document.body.classList.add("so");
    document.title = cfg.label + " — ReMedYou";
    const groups = {};
    cfg.screens.forEach(function (s) {
      const g = s.group || "Telas";
      (groups[g] = groups[g] || []).push(s);
    });
    let film = "";
    Object.keys(groups).forEach(function (g) {
      film += "<h2>" + g + "</h2>";
      groups[g].forEach(function (s) {
        film += '<button type="button" data-go="' + s.id + '">' + s.title + "</button>";
      });
    });
    document.body.innerHTML =
      '<div class="studio">' +
        '<header class="top">' +
          '<div class="logo">' + MARK + "<span>Re<em>Med</em>You</span></div>" +
          '<div class="screen-name grow"></div>' +
          '<button class="iconbtn" type="button" id="prev" aria-label="Tela anterior">←</button>' +
          '<div class="count"></div>' +
          '<button class="iconbtn" type="button" id="next" aria-label="Próxima tela">→</button>' +
          '<button class="textbtn" type="button" id="mode" aria-pressed="' + (apresentar ? "true" : "false") + '">Apresentar</button>' +
        "</header>" +
        '<aside class="film" aria-label="Lista de telas">' + film + "</aside>" +
        '<main class="canvas"><div id="scaler"><div id="frame"></div></div></main>' +
      "</div>";
    document.getElementById("prev").onclick = function () { step(-1); };
    document.getElementById("next").onclick = function () { step(1); };
    document.getElementById("mode").onclick = function () {
      document.body.classList.toggle("apresentar");
      const on = document.body.classList.contains("apresentar");
      this.setAttribute("aria-pressed", on ? "true" : "false");
      const p = new URLSearchParams(location.search);
      if (on) p.set("modo", "apresentar"); else p.delete("modo");
      history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
      fit();
    };
    document.querySelectorAll(".film button").forEach(function (b) {
      b.addEventListener("click", function () { go(b.dataset.go); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
    window.addEventListener("resize", fit);
    const asked = qs("tela");
    go(state.meta[asked] ? asked : cfg.start);
  }

  window.RemYou = { mount: mount, icon: icon };
})();
