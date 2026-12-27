// Ce fichier se charge après script.js
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Bannière qui défile
const photos = PRODUCTS.flatMap(p => p.colors.map(c => c[1])).filter(Boolean);
const diapos = photos.map((src, i) => el("img", { src, alt: "", className: i ? "" : "actif" }));
const voir = el("button", { className: "add", textContent: "Découvrir", onclick: () => $("grid").scrollIntoView({ behavior: "smooth" }) });
$("home").prepend(el("div", { className: "banniere" }, ...diapos, el("div", {}, el("h2", { textContent: "Nouvelle collection" }), voir)));
let n = 0;
if (!calme) setInterval(() => {
  diapos[n].classList.remove("actif");
  n = (n + 1) % diapos.length;
  diapos[n].classList.add("actif");
}, 3500);

// 2. Les articles apparaissent au défilement, et penchent sous la souris
const guetteur = new IntersectionObserver(liste => liste.forEach(x => { if (x.isIntersecting) x.target.classList.add("vu") }));
document.querySelectorAll(".card").forEach(carte => {
  guetteur.observe(carte);
  carte.onpointermove = e => {
    if (calme || e.pointerType !== "mouse") return;
    const r = carte.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    carte.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  carte.onpointerleave = () => carte.style.transform = "";
});

// 3. Cœurs et confettis
function eclater(x, y, signes, combien) {
  if (calme) return;
  for (let i = 0; i < combien; i++) {
    const p = el("span", { className: "particule", textContent: signes[i % signes.length] });
    p.style.cssText = `left:${x}px;top:${y}px;color:hsl(${Math.random() * 360} 80% 70%)`;
    document.body.append(p);
    p.animate(
      [{ transform: "none", opacity: 1 }, { transform: `translate(${Math.random() * 240 - 120}px, ${-Math.random() * 200}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
      { duration: 900, easing: "ease-out" }
    ).onfinish = () => p.remove();
  }
}

// 4. Onde sur les boutons
document.addEventListener("click", e => {
  const b = e.target.closest(".add, .wa");
  if (b) {
    const r = b.getBoundingClientRect(), o = el("span", { className: "onde" });
    o.style.cssText = `left:${e.clientX - r.left - 10}px;top:${e.clientY - r.top - 10}px`;
    b.append(o);
    setTimeout(() => o.remove(), 600);
  }
  if (e.target.closest("#view .fav") && e.target.textContent.startsWith("♥")) eclater(e.clientX, e.clientY, ["♥"], 10);
  if (e.target.closest("#wa") && cart.length) eclater(e.clientX, e.clientY, ["■", "●", "★"], 40);
});

// 5. La photo s'envole vers le panier
let avant = 0;
new MutationObserver(() => {
  const total = Number($("count").textContent), image = document.querySelector("#view .big");
  if (total > avant && !calme) {
    $("count").classList.remove("saute");
    void $("count").offsetWidth;
    $("count").classList.add("saute");
    if (image && !$("cart").open) {
      const d = image.getBoundingClientRect(), a = $("open").getBoundingClientRect();
      const copie = el("img", { src: image.src, className: "vol", alt: "" });
      copie.style.cssText = `left:${d.left}px;top:${d.top}px;width:${d.width}px;height:${d.height}px`;
      document.body.append(copie);
      copie.animate(
        [{ transform: "none", opacity: 1 }, { transform: `translate(${a.left - d.left - d.width / 2}px, ${a.top - d.top - d.height / 2}px) scale(.05)`, opacity: .3 }],
        { duration: 800, easing: "ease-in" }
      ).onfinish = () => copie.remove();
    }
  }
  avant = total;
}).observe($("count"), { childList: true });

// 6. Photo en plein écran avec zoom
const grande = el("img", { alt: "Photo agrandie" });
const loupe = el("dialog", { id: "loupe-photo" }, el("button", { textContent: "✕", ariaLabel: "Fermer", onclick: () => loupe.close() }), grande);
document.body.append(loupe);
$("view").addEventListener("click", e => {
  if (!e.target.classList.contains("big")) return;
  grande.src = e.target.src;
  grande.classList.remove("zoom");
  loupe.showModal();
});
grande.onclick = e => {
  grande.style.transformOrigin = `${e.offsetX / grande.clientWidth * 100}% ${e.offsetY / grande.clientHeight * 100}%`;
  grande.classList.toggle("zoom");
};

// 7. Barre de lecture et retour en haut
const barre = el("div", { id: "barre" });
const haut = el("button", { id: "haut", textContent: "↑", ariaLabel: "Retour en haut", hidden: true, onclick: () => scrollTo({ top: 0, behavior: "smooth" }) });
document.body.append(barre, haut);
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  barre.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  haut.hidden = scrollY < 400;
});