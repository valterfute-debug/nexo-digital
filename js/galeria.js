(() => {
  const rows = catalogo,
    images = fotos,
    $ = (x) => document.getElementById(x),
    q = $("experience"),
    stage = $("stageBox"),
    opts = $("options"),
    sp = $("special"),
    ans = $("answer"),
    grid = $("collection"),
    saved = new Set();
  try {
    JSON.parse(localStorage.nexo30 || "[]").forEach((i) => {
      if (rows[i]) saved.add(i);
    });
  } catch {}
  let cat = "Todos",
    only = false,
    lim = 9,
    list = [],
    at = 0,
    seq = [],
    timer,
    ac;
  const clean = (s) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
    btn = (parent, t, fn, on) => {
      let b = document.createElement("button");
      b.textContent = t;
      b.onclick = fn;
      if (on != null) b.setAttribute("aria-pressed", on);
      parent.append(b);
      return b;
    },
    desc = (i) => rows[i][1] + " (" + rows[i][4] + ")",
    src = (n) => "url(" + images[n] + ")";
  const lazy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          let e = entry.target;
          e.style.backgroundImage = src(e.dataset.photo);
          lazy.unobserve(e);
        }
    },
    { rootMargin: "160px" },
  );
  function mini(i, immediate = false) {
    let [n, brand, h, cat, name, l, colors] = rows[i],
      el = document.createElement("span"),
      [a, b, c] = colors.split(" ");
    el.className = "mini l" + l;
    el.style.cssText = "--base:#" + a + ";--ink:#" + b + ";--hi:#" + c;
    el.innerHTML =
      "<span class=pic></span><i>" +
      brand +
      "</i><span class=caption>INÍCIO　　 MENU ☰</span><strong>" +
      h +
      "</strong><u>" +
      "Personalizar|Calcular estadia|Assinar|Ver detalhes|Ingressos|Agendar|Ver fusos|Montar menu|Visitar|Calcular banho|Ver roteiro|Confirmar|Ouvir|Encomendar|Ver mesas|Ver planos|Ver suítes|Comparar|Escrever|Montar semana|Calcular|Ampliar|Ver trilhas|Programação|Ver tamanho|Montar pizza|Mudar a luz|Escolher kit|Ver horários|Criar capa".split(
        "|",
      )[i] +
      " →</u>";
    if (immediate) el.firstChild.style.backgroundImage = src(n);
    else {
      el.firstChild.dataset.photo = n;
      lazy.observe(el.firstChild);
    }
    return el;
  }
  function refresh() {
    $("filters").replaceChildren();
    ["Todos", ...new Set(rows.map((r) => r[3]))].forEach((c) =>
      btn(
        $("filters"),
        c,
        () => {
          cat = c;
          lim = 9;
          refresh();
        },
        cat === c,
      ),
    );
    $("favOnly").textContent = "♡ Favoritos (" + saved.size + ")";
    $("favOnly").setAttribute("aria-pressed", only);
    $("brief").hidden = !saved.size;
    $("brief").href = wa(
      " Quero combinar referências: " + [...saved].map(desc).join(", ") + ".",
    );
    list = rows
      .map((r, i) => i)
      .filter(
        (i) =>
          (!only || saved.has(i)) &&
          (cat === "Todos" || cat === rows[i][3]) &&
          clean($("searchbox").value.trim())
            .split(/\s+/)
            .every((t) => clean(rows[i].join(" ")).includes(t)),
      );
    $("matches").textContent = list.length + " de 30 conceitos";
    lazy.disconnect();
    grid.replaceChildren();
    list.slice(0, lim).forEach((i) => {
      let el = document.createElement("article");
      el.className = "item";
      let b = btn(el, "", () => {
        seq = list.slice();
        openEx(i);
      });
      b.className = "launch";
      b.append(mini(i));
      b.insertAdjacentHTML(
        "beforeend",
        "<b>" + rows[i][1] + " →</b><small>" + rows[i][4] + "</small>",
      );
      let f = btn(el, saved.has(i) ? "♥" : "♡", () => save(i));
      f.className = "heart" + (saved.has(i) ? " chosen" : "");
      f.setAttribute("aria-label", "Favorito " + rows[i][1]);
      f.setAttribute("aria-pressed", saved.has(i));
      grid.append(el);
    });
    $("empty").hidden = !!list.length;
    $("more").hidden = list.length <= lim;
    $("more").textContent =
      "Ver mais " + Math.min(9, list.length - lim) + " conceitos ↓";
  }
  function save(i) {
    if (saved.has(i)) saved.delete(i);
    else saved.add(i);
    try {
      localStorage.nexo30 = JSON.stringify([...saved]);
    } catch {}
    refresh();
    mark();
  }
  function mark() {
    $("saveEx").textContent = saved.has(at) ? "♥ Salvo" : "♡ Salvar";
    $("saveEx").setAttribute("aria-pressed", saved.has(at));
  }
  $("more").onclick = () => {
    lim += 9;
    refresh();
  };
  $("reset").onclick = () => {
    cat = "Todos";
    only = false;
    $("searchbox").value = "";
    lim = 9;
    refresh();
  };
  $("searchbox").oninput = () => {
    lim = 9;
    refresh();
  };
  $("favOnly").onclick = () => {
    only = !only;
    cat = "Todos";
    $("searchbox").value = "";
    lim = 9;
    refresh();
  };
  $("exitEx").onclick = () => q.close();
  q.onclose = () => clearInterval(timer);
  $("saveEx").onclick = () => save(at);
  for (let d of [-1, 1])
    $(d === 1 ? "nextEx" : "prevEx").onclick = () =>
      openEx(seq[(seq.indexOf(at) + d + seq.length) % seq.length]);
  function openEx(i) {
    clearInterval(timer);
    at = i;
    mark();
    $("counter").textContent = seq.indexOf(i) + 1 + " / " + seq.length;
    let [n, name, h, category, title, l, colors, guide, spec, id] = rows[i],
      v = [],
      extra = "",
      fields = spec.split(";").map((s) => s.split(/([#!+])/)),
      box = mini(i, true),
      pic = box.firstChild;
    stage.replaceChildren(box);
    opts.replaceChildren();
    sp.replaceChildren();
    $("exName").textContent = name + " / " + category;
    $("feature").textContent = title.split(" • ")[1];
    $("guide").textContent = guide;
    $("requestEx").href = wa(" Gostei do conceito " + desc(i) + ".");
    let focus = () => box.classList.add("focus"),
      overlay = (cl) => {
        let e = document.createElement("span");
        e.className = cl;
        box.append(e);
        return e;
      },
      pick = (k, j) => fields[k][2].split(",")[j],
      fmt = (x) =>
        "R$ " + x.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    fields.forEach(([label, type, values], k) => {
      let a = values.split(",");
      v[k] = type === "#" ? +a[2] : type === "+" ? [] : 0;
    });
    if (id === "type" || id === "cover") {
      let input = document.createElement("input");
      input.placeholder =
        id === "type" ? "Digite uma dedicatória" : "Digite seu nome";
      input.setAttribute("aria-label", input.placeholder);
      input.maxLength = id === "type" ? 24 : 12;
      input.oninput = paint;
      sp.append(input);
    }
    function controls() {
      opts.replaceChildren();
      fields.forEach(([label, type, values], k) => {
        let arr = values.split(","),
          r = document.createElement("div");
        r.className = "chips";
        opts.append(r);
        let b = document.createElement("b");
        b.textContent = label;
        r.append(b);
        if (type === "#") {
          let range = document.createElement("input");
          range.type = "range";
          range.min = arr[0];
          range.max = arr[1];
          range.value = v[k];
          range.setAttribute("aria-label", label);
          b.textContent = label + " · " + v[k];
          range.oninput = () => {
            v[k] = +range.value;
            b.textContent = label + " · " + v[k];
            paint();
          };
          r.append(range);
        } else
          arr.forEach((a, j) =>
            btn(
              r,
              a,
              () => {
                if (type === "+")
                  v[k] = v[k].includes(j)
                    ? v[k].filter((x) => x !== j)
                    : [...v[k], j];
                else v[k] = j;
                if (id !== "talk") extra = "";
                controls();
                paint();
              },
              type === "+" ? v[k].includes(j) : v[k] === j,
            ),
          );
      });
    }
    function paint() {
      let [a, b, c] = v,
        result = "",
        photo = (m) => (pic.style.backgroundImage = src(m)),
        filter = (s) => (pic.style.filter = s);
      box
        .querySelectorAll(".point,.note,.clock,.split,.pizza")
        .forEach((e) => e.remove());
      if (!["type", "cover"].includes(id)) sp.replaceChildren();
      switch (id) {
        case "shoe":
          focus();
          filter("hue-rotate(" + [0, 230, 130][a] + "deg)");
          result = pick(0, a) + " · Nº " + pick(1, b) + " · R$ 349";
          break;
        case "stay":
          result =
            a +
            (a === 1 ? " noite" : " noites") +
            " para " +
            (b + 1) +
            (b === 0 ? " hóspede" : " hóspedes") +
            " · " +
            fmt(a * (420 + max0(b - 1) * 85));
          break;
        case "coffee":
          result =
            b * 250 + " g · " + pick(0, a) + " · " + fmt(39 * b) + "/mês";
          break;
        case "hot":
          focus();
          [
            [31, 53],
            [49, 69],
            [68, 16],
          ].forEach(([x, y], j) => {
            let e = btn(box, j + 1, () => {
              v[0] = j;
              controls();
              paint();
            });
            e.className = "point" + (j === a ? " on" : "");
            e.style.cssText = "left:" + x + "%;top:" + y + "%";
          });
          result = [
            "01 / Sofá modular em linho natural",
            "02 / Mesa de centro em madeira",
            "03 / Luz indireta em tom quente",
          ][a];
          break;
        case "fest":
          filter("hue-rotate(" + [0, 135, 295][b] + "deg)");
          result = c + " × " + pick(0, a) + " · " + fmt(c * [95, 180][a]);
          break;
        case "agenda":
          let times = ["09h", "10h30", "13h", "15h", "17h"];
          times
            .filter((_, j) => (j + a + b) % 3 !== 0 && !(a === 2 && j === 4))
            .forEach((t) =>
              btn(
                sp,
                t,
                () => {
                  extra = t;
                  paint();
                },
                extra === t,
              ),
            );
          result =
            pick(1, b) +
            " · " +
            (extra || "Escolha um horário") +
            " · " +
            fmt([50, 30, 70][a]);
          break;
        case "clock":
          focus();
          let zone = ["America/Sao_Paulo", "Asia/Tokyo", "Europe/Lisbon"][a],
            clock = overlay("clock"),
            tick = () =>
              (clock.textContent = new Date().toLocaleTimeString("pt-BR", {
                timeZone: zone,
              }));
          tick();
          clearInterval(timer);
          timer = setInterval(tick, 1000);
          result = "Hora local em " + pick(0, a);
          break;
        case "meal":
          result =
            pick(0, a) +
            " + " +
            b.length +
            " extra(s) · " +
            fmt([49, 42, 68][a] + b.reduce((s, j) => s + [16, 19, 9][j], 0));
          break;
        case "tour":
          focus();
          photo([13, 2, 25][a]);
          result = [
            "Piscina privativa e jardim",
            "Sala integrada com luz natural",
            "Suíte com vista para o jardim",
          ][a];
          break;
        case "pet":
          result =
            "Banho + " +
            b.length +
            " cuidado(s) · " +
            fmt([55, 75, 95][a] + b.reduce((s, j) => s + [35, 24][j], 0));
          break;
        case "road":
          photo([8, 21, 24][a]);
          result = [
            "08h • Saída pela estrada cênica",
            "10h • Caminhada no vale",
            "16h • Pôr do sol no lago",
          ][a];
          break;
        case "rsvp":
          result = a
            ? "Ausência indicada · simulação"
            : "Presença de " + (b + 1) + " pessoa(s) · simulação";
          break;
        case "audio":
          btn(sp, "Ouvir nota ♪", () => {
            try {
              ac ??= new AudioContext();
              ac.resume();
              let o = ac.createOscillator(),
                g = ac.createGain(),
                pan = ac.createStereoPanner(),
                t = ac.currentTime;
              pan.pan.value = a - 1;
              g.gain.setValueAtTime(0, t);
              g.gain.linearRampToValueAtTime(0.075, t + 0.04);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
              o.connect(g).connect(pan).connect(ac.destination);
              o.start();
              o.stop(t + 0.75);
              ans.textContent = "Tocando · " + pick(0, a);
            } catch {
              ans.textContent = "Áudio indisponível neste navegador";
            }
          });
          result = "Canal selecionado · " + pick(0, a);
          break;
        case "bread":
          let count = [8, 3, 5][a];
          result =
            count +
            " disponíveis · " +
            (b > count ? "Reduza a quantidade" : fmt(18 * b));
          break;
        case "desk":
          for (let j = 1; j <= 8; j++) {
            let z = btn(
              sp,
              "M" + j,
              () => {
                extra = j;
                paint();
              },
              extra === j,
            );
            z.disabled = [2, 5, 8].includes(j);
            z.style.width = "21%";
          }
          result =
            (extra ? "Mesa " + extra : "Escolha uma mesa livre") +
            " · " +
            fmt(a ? 89 : 49);
          break;
        case "gym":
          let amount = [120, 155, 210][a] * (b ? 0.85 : 1);
          result =
            fmt(amount) +
            "/mês · " +
            fmt(amount / (4 * +pick(0, a))) +
            " por aula em 4 semanas";
          break;
        case "hotel":
          focus();
          photo([25, 6, 13][a]);
          result =
            [
              "Casal e café · R$ 290",
              "Vista da piscina · R$ 430",
              "Até seis pessoas · R$ 920",
            ][a] + " / noite";
          break;
        case "compare":
          focus();
          box.onpointermove = (e) => {
            if (!e.buttons) return;
            let r = box.getBoundingClientRect(),
              input = opts.querySelector("input");
            input.value = Math.round((100 * (e.clientX - r.left)) / r.width);
            input.oninput();
          };
          let mask = overlay("split");
          mask.style.backgroundImage = src(n);
          mask.style.clipPath = "inset(0 " + (100 - a) + "% 0 0)";
          result = a + "% monocromático · " + (100 - a) + "% original";
          break;
        case "type":
        case "cover":
          focus();
          let note = overlay("note");
          note.textContent =
            sp.firstChild.value || (id === "type" ? "Com carinho" : "SEU NOME");
          note.style.background = ["#fff8e5", "#ffa5d8", "#141314"][a];
          note.style.color = a === 2 ? "white" : "#211521";
          if (id === "cover") {
            note.style.fontSize = "9cqw";
            note.style.fontFamily = a === 0 ? "Georgia" : "N";
            filter(["none", "saturate(2)", "grayscale(1)"][a]);
          }
          result = "Prévia · " + pick(0, a);
          break;
        case "week":
          result = a.length
            ? a.length * b + " porções · " + fmt(a.length * b * 24)
            : "Marque os dias de entrega";
          break;
        case "studio":
          result =
            a +
            " h de estúdio · " +
            fmt(a * 85 + b.reduce((s, j) => s + [45, 35, 15][j], 0));
          break;
        case "magnify":
          focus();
          pic.style.transform = "scale(" + (a + 1) + ")";
          box.onpointermove = (e) => {
            let r = box.getBoundingClientRect();
            pic.style.transformOrigin =
              ((e.clientX - r.left) * 100) / r.width +
              "% " +
              ((e.clientY - r.top) * 100) / r.height +
              "%";
          };
          result = "Zoom " + (a + 1) + "× · mova sobre a imagem";
          break;
        case "trail":
          result = [
            "Lago Azul · 2 km",
            "Mirante · 4 km",
            "Vale das Flores · 7 km",
            "Travessia do Pico · 14 km",
          ][2 * a + b];
          break;
        case "talk":
          let talks = [
            "Tipografia",
            "Interfaces",
            "Animação",
            "Web 3D",
            "Dados",
            "Robótica",
            "Vendas",
            "Marca",
            "Gestão",
          ];
          for (let j = 0; j < 3; j++) {
            let t = talks[a * 3 + j];
            btn(
              sp,
              10 + j + "h " + t,
              () => {
                sessions[j] = sessions[j] === t ? "" : t;
                paint();
              },
              sessions[j] === t,
            );
          }
          result =
            sessions
              .map((s, j) => (s ? 10 + j + "h " + s : ""))
              .filter(Boolean)
              .join(" • ") || "Escolha uma palestra por horário";
          break;
        case "size":
          result =
            "Tamanho sugerido · " +
            ["PP", "P", "M", "G", "GG", "XG"][
              Math.min(5, Math.floor((a - 80) / 8) + b)
            ];
          break;
        case "pizza":
          focus();
          pic.style.opacity = 0.13;
          let disc = overlay("pizza");
          [a, 1 - b].forEach((p, j) => {
            let el = document.createElement("div");
            el.style.backgroundImage = src(p ? 33 : 29);
            el.style.clipPath = j ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)";
            disc.append(el);
          });
          result =
            pick(0, a) + " + " + pick(1, b) + " · " + fmt(a || !b ? 65 : 59);
          break;
        case "light":
          focus();
          filter(
            "brightness(" +
              b +
              "%) " +
              ["sepia(.55)", "none", "sepia(.45) hue-rotate(170deg)"][a],
          );
          result = pick(0, a) + " · " + b + "%";
          break;
        case "kit":
          result =
            ["Brisa", "Jardim", "Água", "Sol", "Rosa", "Nuvem"][3 * a + b] +
            " · " +
            pick(0, a) +
            " · " +
            pick(1, b);
          break;
        case "time":
          filter(
            "brightness(" +
              (1 - Math.abs(a - 12) * 0.084) +
              ") sepia(" +
              Math.abs(a - 12) / 10 +
              ")",
          );
          result =
            a +
            "h · " +
            (a < 9
              ? "Café no mirante"
              : a < 12
                ? "Caminhada"
                : a < 15
                  ? "Piquenique"
                  : a < 17
                    ? "Visita ao vale"
                    : "Fim de tarde no alto");
          break;
      }
      ans.textContent = result;
    }
    function max0(x) {
      return Math.max(0, x);
    }
    let sessions = ["", "", ""];
    controls();
    paint();
    if (!q.open) q.showModal();
    q.scrollTop = 0;
  }
  refresh();
})();
