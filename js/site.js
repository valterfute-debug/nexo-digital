const data = [
    [
      "Ponto 22",
      "Pizzaria · Personalização de pizzas em 3D",
      "assets/projetos/ponto-22.webp",
      "projetos/ponto-22/index.html",
    ],
    [
      "Doce Bailarina",
      "Confeitaria · Catálogo e encomendas",
      "assets/projetos/doce-bailarina.webp",
      "projetos/doce-bailarina/index.html",
    ],
    [
      "Veio D’Água",
      "Poços artesianos · Obras e orçamentos",
      "assets/projetos/veio-dagua.webp",
      "projetos/veio-dagua/index.html",
    ],
  ],
  dlg = document.querySelector("dialog"),
  frame = document.querySelector("iframe"),
  screenBtn = document.querySelector(".screen");
let idx = 0;
const wa = (s = "") =>
  "https://wa.me/5512982965107?text=" +
  encodeURIComponent(
    "Olá, Nexo! Gostaria de um orçamento para meu negócio." + s,
  );
topo.href = zap.href = wa();
function demo(i) {
  let [name, desc, img, html] = data[i];
  titleDemo.textContent = "Demo · " + name;
  quote.href = wa(" Gostei do projeto " + name + ".");
  frame.src = html;
  dlg.showModal();
}
dlg.onclose = () => frame.removeAttribute("src");
data.forEach(([name, desc, img], i) => {
  let b = document.createElement("button");
  b.className = "card";
  b.innerHTML =
    '<div class=crop><img loading="lazy" decoding="async" alt="" src="' +
    img +
    '"></div><span class=arrow>→</span><h3>' +
    name +
    "</h3><p>" +
    desc +
    "</p>";
  b.onclick = () => demo(i);
  cards.append(b);
});
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const models = [
  [
    "BRASA / 01",
    "Do forno<br>pra mesa.",
    "Ver cardápio →",
    "#181412",
    "#fff8e7",
    "#ffb02c",
    "Contraste alto",
    "Para restaurantes que querem destacar o prato e levar o cliente direto ao cardápio.",
    "assets/efeitos/pizza.webp",
  ],
  [
    "laço doce",
    "Um doce<br>de festa.",
    "Montar minha caixa →",
    "#ffe3e6",
    "#60212f",
    "#a53151",
    "Delicado e editorial",
    "Para confeitarias que vendem por encomenda. O cliente escolhe os doces e monta uma caixa.",
    "assets/efeitos/doces.webp",
  ],
  [
    "NORTE   /   Poços",
    "Água para<br>o campo.",
    "Pedir orçamento →",
    "#073d38",
    "#f7fff3",
    "#9be0cc",
    "Técnico e direto",
    "Para prestadores de serviços. Mostre obras concluídas e peça a localização do projeto no orçamento.",
    "assets/efeitos/pocos.webp",
  ],
];
const tabs = [...document.querySelectorAll(".switch button")],
  effects = [...document.querySelectorAll(".fx")],
  mock = document.querySelector(".mock");
let current = 0;
function update() {
  let selections = effects
    .filter((e) => e.getAttribute("aria-pressed") === "true")
    .map((e) => e.textContent);
  custom.href = wa(
    " Gostei do modelo " +
      tabs[current].textContent +
      " (" +
      styleName.textContent +
      ")." +
      (selections.length ? " Efeitos: " + selections.join(", ") + "." : ""),
  );
}
function choose(i) {
  current = i;
  let [b, h, t, bg, fg, a, s, p, img] = models[i];
  brand.textContent = b;
  headline.innerHTML = h;
  sample.textContent = t;
  styleName.textContent = s;
  idea.textContent = p;
  photo.loading = "lazy";
  photo.src = img;
  mock.classList.toggle("sweet", i === 1);
  mock.style.cssText = "--bg:" + bg + ";--fg:" + fg + ";--accent:" + a;
  tabs.forEach((v, j) => v.setAttribute("aria-pressed", i === j));
  update();
  if (!reduce)
    mock.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 350 });
}
tabs.forEach((b, i) => (b.onclick = () => choose(i)));
effects.forEach((b, i) => {
  b.setAttribute("aria-pressed", false);
  b.onclick = () => {
    b.setAttribute(
      "aria-pressed",
      mock.classList.toggle(["tilt", "light", "zoom"][i]),
    );
    update();
  };
});
choose(0);
const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("enter");
      observer.unobserve(e.target);
    }
  }),
);
document
  .querySelectorAll("section:not(.hero)")
  .forEach((s) => observer.observe(s));
if (!reduce)
  document.querySelectorAll(".card").forEach((b) => {
    let v = b.firstChild;
    b.onpointermove = (e) => {
      if (e.pointerType !== "mouse") return;
      let r = b.getBoundingClientRect();
      v.style.transform =
        "rotateX(" +
        (6 - (12 * (e.clientY - r.top)) / r.height) +
        "deg) rotateY(" +
        ((16 * (e.clientX - r.left)) / r.width - 8) +
        "deg)";
    };
    b.onpointerleave = () => (v.style.transform = "");
  });
const menuButton = document.querySelector("#menu"),
  navBar = document.querySelector("nav");
menuButton.onclick = () =>
  menuButton.setAttribute("aria-expanded", navBar.classList.toggle("open"));
navBar.onclick = () => {
  navBar.classList.remove("open");
  menuButton.setAttribute("aria-expanded", false);
};
