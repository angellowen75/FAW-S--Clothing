// ===== À MODIFIER : numéro et articles =====
const WHATSAPP = "22892893031";
const SIZES = ["S","M","L","XL","XXL"];
const PAYMENTS = ["Mixx by Yas (T-Money)","Flooz (Moov Money)","Espèces à la livraison"];
const PRODUCTS = [
 {id:"elegance", name:"Robe élégance", cat:"Robes", desc:"Robe longue élégante à la coupe évasée, avec manches longues et col légèrement ouvert en V. Idéale pour toutes les occasions.",
  options:[["Crêpe",5000],["Jazz",6000]],
  colors:[["Lilas","robe-lilas.jpg"],["Beige","/robe-beige.jpg"],["Noir",null],["Blanc",null],["Bleu marine",null],["Bordeaux",null],["Rose",null],["Marron",null]]},
 {id:"adire", name:"Robe Adiré", cat:"Robes", desc:"Magnifique robe longue en tissu Adiré, avec de jolis motifs africains, des manches bouffantes et un col montant.",
  options:[["Adiré",null]],
  colors:[["Vert","/adire.jpg"],["Orange",null],["Café",null]]},
 {id:"abaya", name:"Abaya", cat:"Abayas", desc:"Abaya longue au style sobre et raffiné, avec une coupe ample, des manches larges et un col rond.",
  options:[["Standard",5000]],
  colors:[["Kaki","/abaya.jpg"],["Noir",null],["Marron",null],["Bleu marine",null],["Bordeaux",null],["Beige",null]]}
 ,{id:"abaya-boutons", name:"Abaya boutonnée", cat:"Abayas", desc:"Abaya longue chic à la coupe fluide, avec manches larges, jolis boutons devant et cordons ajustables à l'arrière. Idéale pour toutes les occasions.",
  options:[["Standard",6000]],
  colors:[["Beige","/abaya-boutons.jpg"],["Noir",null],["Marron",null],["Bleu marine",null],["Bordeaux",null]]}
 ,{id:"haut", name:"Haut chic et tendance", cat:"Hauts", desc:"Joli haut à col rond et longues manches évasées. Facile à porter avec une jupe, un pantalon ou un jean.",
  options:[["Standard",3500]],
  colors:[["Bleu ciel","/haut-bleu.jpg"],["Noir",null],["Blanc",null],["Rose",null],["Bordeaux",null]]}
];
// ===========================================
const TEINTES = {"Noir":"#111","Blanc":"#f4f1ec","Bleu marine":"#1d2b53","Bordeaux":"#6d1f33","Rose":"#d98ca6","Marron":"#6b4330","Beige":"#c9ad93","Orange":"#d9731f","Café":"#4a2c20"};
const $ = id => document.getElementById(id);
const fcfa = n => n === null ? "Prix sur demande" : n.toLocaleString("fr-FR") + " FCFA";
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } };
const save = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
let cart = [], favs = load("favs"), cat = "Tout";
try { localStorage.removeItem("cart") } catch {}

function toast(t){ $("toast").textContent=t; $("toast").classList.add("on"); clearTimeout(toast.t); toast.t=setTimeout(()=>$("toast").classList.remove("on"),2200) }
function el(tag, props={}, ...kids){ const e=Object.assign(document.createElement(tag),props); e.append(...kids); return e }

const cards = PRODUCTS.map(p => {
  const card = el("a",{className:"card",href:"#"+p.id}, el("img",{src:p.colors[0][1],alt:p.name}),
    el("h3",{textContent:p.name}), el("span",{textContent:(p.options.length>1?"Dès ":"")+fcfa(p.options[0][1])}));
  $("grid").append(card);
  return {p, card};
});

function filter(){
  const q = $("search").value.trim().toLowerCase(); let shown=0;
  cards.forEach(({p,card}) => {
    const ok = (cat==="Tout" || (cat==="Favoris" ? favs.includes(p.id) : p.cat===cat)) && (p.name+" "+p.desc).toLowerCase().includes(q);
    card.hidden = !ok; if(ok) shown++;
  });
  $("none")?.remove();
  if(!shown) $("grid").append(el("p",{id:"none",className:"empty",textContent:"Aucun article trouvé."}));
}

function show(p){
  let o=0, c=0, t=null;
  const sizes = el("div",{className:"choices"}, ...SIZES.map((n,i)=>el("button",{className:"choice",textContent:n,ariaPressed:false,onclick:()=>{t=i;press(sizes,i);add.textContent="Ajouter au panier"}})));
  const big = el("img",{className:"big",alt:p.name}), price = el("p",{className:"price"}), color = el("p",{className:"label"});
  const press = (box,i) => [...box.children].forEach((b,j)=>b.ariaPressed=i===j);
  const opts = el("div",{className:"choices"}, ...p.options.map(([n],i)=>el("button",{className:"choice",textContent:n,onclick:()=>{o=i;paint()}})));
  const cols = el("div",{className:"choices"}, ...p.colors.map(([n],i)=>el("button",{className:"choice",textContent:n,onclick:()=>{c=i;paint()}})));
  const fav = el("button",{className:"fav",onclick:()=>{favs = favs.includes(p.id) ? favs.filter(x=>x!==p.id) : [...favs,p.id]; save("favs",favs); paint(); filter()}});
  const add = el("button",{className:"add",textContent:"Choisissez une taille",onclick:()=>{
    const [option,unit]=p.options[o], clr=p.colors[c][0], photo=p.colors[c][1] || p.colors[0][1];
    if(t===null) return toast("Choisissez votre taille");
    const size=SIZES[t];
    const line = cart.find(l=>l.id===p.id && l.option===option && l.color===clr && l.size===size);
    line ? line.qty++ : cart.push({id:p.id,name:p.name,option,unit,color:clr,size,photo,qty:1});
    render(); toast(p.name+" ajoutée au panier");
  }});
  function paint(){
    const src=p.colors[c][1] || p.colors[0][1];
    big.hidden=!src; if(src) big.src=src;
    price.textContent=fcfa(p.options[o][1]); color.textContent="Couleur : "+p.colors[c][0]+(p.colors[c][1]?"":" (la photo montre un autre coloris)");
    press(opts,o); press(cols,c);
    fav.textContent = favs.includes(p.id) ? "♥ Dans vos favoris" : "♡ Ajouter aux favoris";
  }
  $("view").replaceChildren(
    el("p",{className:"crumbs"}, el("a",{href:"#accueil",textContent:"Accueil"}), ` / ${p.cat} / ${p.name}`),
    el("div",{className:"product"}, el("div",{},big),
      el("div",{}, el("h1",{textContent:p.name}), price, el("p",{className:"desc",textContent:p.desc}),
        el("p",{className:"label",textContent:"Matière"}), opts, color, cols, el("p",{className:"label",textContent:"Taille"}), sizes, add, fav)));
  paint();
}
function route(){
  const p = PRODUCTS.find(x=>"#"+x.id===location.hash);
  $("home").hidden=!!p; $("view").hidden=!p;
  if(p) show(p);
  scrollTo(0,0);
}
function menu(open){ $("menu").hidden=!open; $("burger").ariaExpanded=open }
$("burger").onclick = () => menu($("menu").hidden);
["Tout",...new Set(PRODUCTS.map(p=>p.cat)),"Favoris"].forEach(c => {
  const b = el("button",{textContent:c,ariaPressed:c===cat});
  b.onclick = () => { cat=c; [...$("menu").children].forEach(x=>x.ariaPressed=x===b); filter(); menu(false); location.hash="accueil" };
  $("menu").append(b);
});
$("loupe").onclick = () => { $("search").hidden=!$("search").hidden; if(!$("search").hidden) $("search").focus() };
$("search").oninput = () => { filter(); if(location.hash && location.hash!=="#accueil") location.hash="accueil" };
addEventListener("hashchange",route);

function message(){
  const lines = cart.map(l => {
    let t = `• ${l.qty} x ${l.name} (${l.option}, ${l.color}, taille ${l.size}) : ${l.unit===null?"prix sur demande":fcfa(l.unit*l.qty)}`;
    if (l.photo && location.protocol === "https:" && window.self === window.top) t += "\n  Photo du modèle : " + new URL(l.photo, location.href).href;
    return t;
  });
  return ["Bonjour, je souhaite commander :", ...lines, "", "Total : "+$("total").textContent,
    "Nom : "+$("name").value, "Quartier : "+$("place").value, "Paiement : "+$("pay").value].join("\n");
}
function link(){
  if(cart.length) $("wa").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`;
  else $("wa").removeAttribute("href");
}
function render(){
  $("vider").hidden = !cart.length;
  $("count").textContent = cart.reduce((s,l)=>s+l.qty,0);
  $("items").replaceChildren(...(cart.length ? cart.map((l,i) => {
    const step = d => { l.qty+=d; if(l.qty<1) cart.splice(i,1); render() };
    return el("div",{className:"row"}, l.photo ? el("img",{src:l.photo,alt:""}) : "",
      el("div",{}, el("b",{textContent:l.name}), el("br"), `${l.option}, ${l.color}, taille ${l.size}`, el("br"), fcfa(l.unit)),
      el("button",{textContent:"−",ariaLabel:"Retirer un",onclick:()=>step(-1)}), String(l.qty),
      el("button",{textContent:"+",ariaLabel:"Ajouter un",onclick:()=>step(1)}));
  }) : [el("p",{className:"empty",textContent:"Votre panier est vide."})]));
  const sum = cart.reduce((s,l)=>s+(l.unit||0)*l.qty,0);
  $("total").textContent = !cart.some(l=>l.unit===null) ? fcfa(sum) : sum ? fcfa(sum) + " + Robe Adiré sur demande" : "Prix sur demande";
  link();
}
$("pay").append(...PAYMENTS.map(n=>el("option",{textContent:n})));
["name","place","pay"].forEach(i => $(i).oninput = link);
$("open").onclick = () => $("cart").showModal();
$("vider").onclick = () => { cart = []; render() };
$("close").onclick = () => $("cart").close();
$("wa").onclick = () => { if(!cart.length) toast("Votre panier est vide") };
$("share").onclick = async () => {
  if(!cart.length) return toast("Votre panier est vide");
  try {
    const files = await Promise.all([...new Set(cart.map(l=>l.photo).filter(Boolean))].map(async src =>
      new File([await (await fetch(src)).blob()], src.split("/").pop(), {type:"image/jpeg"})));
    if(!navigator.canShare?.({files})) throw new Error("non pris en charge");
    await navigator.share({files, text:message()});
  } catch(e) {
    if(e.name!=="AbortError") toast("Partage des photos impossible ici : utilisez le bouton vert");
  }
};
if (window.self !== window.top || !navigator.canShare) $("share").hidden = true;
render();
route();l