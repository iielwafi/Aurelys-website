// ================= TRANSLATIONS =================
const translations = {
  en: {
    navHome: "Home",
    navShop: "Shop",
    navContact: "Contact",
    title: "Redefine Beauty",
    subtitle: "Luxury tools for next generation glow",
    heroBadge: "Luxury beauty tools",
    explore: "Explore Products",
    productsStat: "Products",
    ratingStat: "Average Rating",
    supportStat: "Fast Support",
    secure: "Secure checkout",
    delivery: "Fast delivery",
    quality: "Premium quality",
    featuredLabel: "Featured collection",
    featuredTitle: "Glow-ready essentials",
    viewAll: "View all products",
    storyLabel: "Designed for daily rituals",
    storyTitle: "Beauty tools that feel refined, useful, and easy to love.",
    story1Title: "Curated Range",
    story1Text: "Every product is presented with clear details, rating, stock, and customer feedback.",
    story2Title: "Real Reviews",
    story2Text: "Product pages let clients add ratings and share their experience directly.",
    story3Title: "Stripe Checkout",
    story3Text: "Orders are confirmed after Stripe success and then appear in the admin dashboard.",
    footerTag: "Luxury tools for next generation glow",
    copyright: "© 2026 Aurelys. All rights reserved.",
    searchPlaceholder: "Search...",
    cart: "Your Cart",
    checkout: "Checkout",
    shop: "Buy Now",
    total: "Total",
    modeDark: "Dark",
    modeLight: "Light",
    reviewsTitle: "What Our Clients Say",
    reviews: [
      { text: "Amazing quality, my skin feels incredible 😍", role: "Verified Client" },
      { text: "Best beauty products I've ever used!", role: "Beauty Lover" },
      { text: "Luxury feeling, worth every dollar 💎", role: "Premium Member" }
    ]
  },
  fr: {
    navHome: "Accueil",
    navShop: "Boutique",
    navContact: "Contact",
    title: "Révélez votre beauté",
    subtitle: "Produits de luxe",
    heroBadge: "Outils de beauté luxe",
    explore: "Explorer les produits",
    productsStat: "Produits",
    ratingStat: "Note moyenne",
    supportStat: "Support rapide",
    secure: "Paiement sécurisé",
    delivery: "Livraison rapide",
    quality: "Qualité premium",
    featuredLabel: "Collection sélectionnée",
    featuredTitle: "Essentiels prêts pour l'éclat",
    viewAll: "Voir tous les produits",
    storyLabel: "Pensé pour les rituels quotidiens",
    storyTitle: "Des outils de beauté raffinés, utiles et faciles à aimer.",
    story1Title: "Gamme sélectionnée",
    story1Text: "Chaque produit affiche des détails clairs, une note, le stock et les avis clients.",
    story2Title: "Avis réels",
    story2Text: "Les pages produits permettent aux clients d'ajouter une note et un avis.",
    story3Title: "Paiement Stripe",
    story3Text: "Les commandes sont confirmées après le succès Stripe puis visibles dans le dashboard.",
    footerTag: "Outils de luxe pour un éclat nouvelle génération",
    copyright: "© 2026 Aurelys. Tous droits réservés.",
    searchPlaceholder: "Rechercher...",
    cart: "Votre panier",
    checkout: "Paiement",
    shop: "Acheter",
    total: "Total",
    modeDark: "Sombre",
    modeLight: "Clair",
    reviewsTitle: "Ce que disent nos clients",
    reviews: [
      { text: "Qualité incroyable 😍", role: "Client vérifié" },
      { text: "Les meilleurs produits !", role: "Amoureuse de beauté" },
      { text: "Sensation de luxe 💎", role: "Membre premium" }
    ]
  }
};

// ================= PRODUCTS =================
const defaultProducts = [
  { name:{en:"Glow Brush", fr:"Brosse Glow"}, price:1, img:"https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400", description:"Soft facial brush for daily cleansing and glow prep.", category:"Tools", rating:4.7, reviews:124, stock:18 },
  { name:{en:"Skin Cream", fr:"Crème peau"}, price:29, img:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", description:"Hydrating cream with a smooth luxury finish.", category:"Skincare", rating:4.5, reviews:89, stock:25 },
  { name:{en:"Beauty Kit", fr:"Kit beauté"}, price:69, img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400", description:"Complete beauty kit for a polished daily routine.", category:"Kits", rating:4.8, reviews:156, stock:10 }
];

function normalizeProduct(product){
  return {
    id: product.id || "prod-" + Date.now() + "-" + Math.random().toString(16).slice(2),
    name: typeof product.name === "string"
      ? { en: product.name, fr: product.name }
      : {
          en: product.name?.en || "Product",
          fr: product.name?.fr || product.name?.en || "Produit"
        },
    price: Number(product.price) || 0,
    img: product.img || "assets/logo.png",
    description: product.description || "Premium Aurelys beauty product.",
    category: product.category || "Beauty",
    rating: Math.min(5, Math.max(0, Number(product.rating) || 4.5)),
    reviews: Number(product.reviews) || 0,
    stock: Number(product.stock) || 0,
    createdAt: product.createdAt || new Date().toISOString()
  };
}

function loadProducts(){
  let stored;

  try {
    stored = JSON.parse(localStorage.getItem("products") || "null");
  } catch (error) {
    stored = null;
  }

  if(stored === null || !Array.isArray(stored)){
    let seeded = defaultProducts.map(normalizeProduct);
    try {
      localStorage.setItem("products", JSON.stringify(seeded));
    } catch (error) {}
    return seeded;
  }

  let normalized = stored.map(normalizeProduct);
  try {
    localStorage.setItem("products", JSON.stringify(normalized));
  } catch (error) {}
  return normalized;
}

async function syncProductsFromServer(){
  try {
    let response = await fetch("/.netlify/functions/products?v=" + Date.now(), { cache:"no-store" });
    if(!response.ok) return defaultProducts.map(normalizeProduct);

    let data = await response.json();
    if(!Array.isArray(data.products)) return defaultProducts.map(normalizeProduct);

    let synced = data.products.map(normalizeProduct);
    try {
      localStorage.setItem("products", JSON.stringify(synced));
    } catch (error) {}
    products = synced;
    return synced;
  } catch (error) {
    return defaultProducts.map(normalizeProduct);
  }
}

let products = loadProducts();

function getProductById(id){
  return products.find(product => product.id == id) || products[Number(id)];
}

// ================= STATE =================
let lang = localStorage.getItem("lang") || "en";
let currency = localStorage.getItem("currency") || "usd";
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ================= ELEMENTS =================
let container = document.getElementById("products");
let cartBox = document.getElementById("cart-box");
let cartCount = document.getElementById("cart-count");
let cartItems = document.getElementById("cart-items");

function setIconButtonText(button, text){
  let icon = button.querySelector(".icon")?.cloneNode(true);
  button.textContent = "";
  if(icon) button.appendChild(icon);
  button.append(document.createTextNode(text));
}

if(localStorage.getItem("mode") === "light"){
  document.body.classList.add("light");
}

setIconButtonText(document.getElementById("lang-btn"), lang.toUpperCase());
setIconButtonText(document.getElementById("cur-btn"), currency === "usd" ? "$" : "€");
setIconButtonText(
  document.getElementById("mode-btn"),
  document.body.classList.contains("light") ? translations[lang].modeLight : translations[lang].modeDark
);

// ================= PRICE =================
function formatPrice(price){
  return currency === "eur"
    ? Math.round(price * 0.9) + "€"
    : "$" + price;
}

// ================= PRODUCTS =================
function renderProducts(){
  products = loadProducts();
  let homeProductCount = document.getElementById("home-product-count");
  if(homeProductCount) homeProductCount.innerText = products.length;

  container.innerHTML = "";

  products.forEach((p)=>{
    container.innerHTML += `
      <div class="card" data-id="${p.id}">
        <div class="card-media">
          <img src="${p.img}" alt="${p.name[lang]}">
          <span>${p.category}</span>
        </div>
        <div class="card-info">
          <h3>${p.name[lang]}</h3>
          <small>${p.category} • ★ ${p.rating.toFixed(1)} • ${p.stock} stock</small>
          <p class="product-desc">${p.description}</p>
          <div class="card-bottom">
            <p>${formatPrice(p.price)}</p>
            <button class="buy-btn" data-id="${p.id}">
              ${translations[lang].shop}
            </button>
          </div>
        </div>
      </div>
    `;
  });
}

// ================= REVIEWS =================
function updateReviews(){
  let t = translations[lang];

  document.querySelector(".reviews-title").innerText = t.reviewsTitle;

  document.querySelectorAll(".review-card").forEach((card,i)=>{
    if(t.reviews[i]){
      let text = card.querySelector("p");
      let role = card.querySelector(".user span");
      if(text) text.innerText = `"${t.reviews[i].text}"`;
      if(role) role.innerText = t.reviews[i].role;
    }
  });
}

// ================= LANGUAGE =================
document.getElementById("lang-btn").onclick = ()=>{
  lang = (lang === "en") ? "fr" : "en";
  localStorage.setItem("lang", lang);
  setIconButtonText(document.getElementById("lang-btn"), lang.toUpperCase());
  applyLanguage();
};

function applyLanguage(){
  let t = translations[lang];

  document.querySelectorAll("nav a")[0].lastChild.textContent = t.navHome;
  document.querySelectorAll("nav a")[1].lastChild.textContent = t.navShop;
  document.querySelectorAll("nav a")[2].lastChild.textContent = t.navContact;
  document.getElementById("search").placeholder = t.searchPlaceholder;
  document.querySelector(".hero-badge").innerText = t.heroBadge;
  document.querySelector(".hero h1").innerText = t.title;
  document.querySelector(".hero p").innerText = t.subtitle;
  document.querySelector(".hero-actions a").innerText = t.explore;
  document.querySelectorAll(".hero-stats span")[0].innerText = t.productsStat;
  document.querySelectorAll(".hero-stats span")[1].innerText = t.ratingStat;
  document.querySelectorAll(".hero-stats span")[2].innerText = t.supportStat;
  document.querySelectorAll(".promise-strip span")[0].innerText = t.secure;
  document.querySelectorAll(".promise-strip span")[1].innerText = t.delivery;
  document.querySelectorAll(".promise-strip span")[2].innerText = t.quality;
  document.querySelector(".section-head p").innerText = t.featuredLabel;
  document.querySelector(".section-head h2").innerText = t.featuredTitle;
  document.querySelector(".section-head a").innerText = t.viewAll;
  document.querySelector(".brand-story > div > p").innerText = t.storyLabel;
  document.querySelector(".brand-story h2").innerText = t.storyTitle;
  document.querySelectorAll(".brand-story article h3")[0].innerText = t.story1Title;
  document.querySelectorAll(".brand-story article p")[0].innerText = t.story1Text;
  document.querySelectorAll(".brand-story article h3")[1].innerText = t.story2Title;
  document.querySelectorAll(".brand-story article p")[1].innerText = t.story2Text;
  document.querySelectorAll(".brand-story article h3")[2].innerText = t.story3Title;
  document.querySelectorAll(".brand-story article p")[2].innerText = t.story3Text;
  document.querySelector(".site-footer span").innerText = t.footerTag;
  document.querySelector(".copyright-link").innerText = t.copyright;

  document.querySelector("#cart-box h3").innerText = t.cart;
  document.querySelector(".checkout-btn").innerText = t.checkout;
  setIconButtonText(
    document.getElementById("mode-btn"),
    document.body.classList.contains("light") ? t.modeLight : t.modeDark
  );

  renderProducts();
  updateCart();
  updateReviews();
}

// ================= CURRENCY =================
document.getElementById("cur-btn").onclick = ()=>{
  currency = (currency === "usd") ? "eur" : "usd";
  localStorage.setItem("currency", currency);
  setIconButtonText(document.getElementById("cur-btn"), currency === "usd" ? "$" : "€");

  renderProducts();
  updateCart();
};

// ================= DARK MODE =================
document.getElementById("mode-btn").onclick = ()=>{
  document.body.classList.toggle("light");
  localStorage.setItem("mode", document.body.classList.contains("light") ? "light" : "dark");
  setIconButtonText(
    document.getElementById("mode-btn"),
    document.body.classList.contains("light") ? translations[lang].modeLight : translations[lang].modeDark
  );
};

// ================= CART =================
document.querySelector(".cart-icon").onclick = ()=>{
  cartBox.classList.toggle("active");
};

// ADD PRODUCT
container.addEventListener("click", e=>{
  if(e.target.classList.contains("buy-btn")){
    let id = e.target.dataset.id;

    let existing = cart.find(item => item.id == id);

    if(existing){
      existing.qty++;
    } else {
      cart.push({id, qty:1});
    }

    cartBox.classList.add("active");
    updateCart();
    return;
  }

  let card = e.target.closest(".card");
  if(card){
    window.location.href = `product.html?id=${encodeURIComponent(card.dataset.id)}`;
  }
});

// ================= UPDATE CART (🔥 FIXED PRO) =================
function updateCart(){
  cartItems.innerHTML = "";

  let total = 0;
  let count = 0;

  cart.forEach((item)=>{
    let p = getProductById(item.id);
    if(!p) return;

    let price = currency === "eur"
      ? Math.round(p.price * 0.9)
      : p.price;

    let itemTotal = price * item.qty;

    total += itemTotal;
    count += item.qty;

    cartItems.innerHTML += `
      <div class="cart-item">

        <img src="${p.img}" class="cart-img">

        <div class="cart-info">
          <strong>${p.name[lang]}</strong>

          <small>
            ${price}${currency==="usd"?"$":"€"} x ${item.qty}
          </small>

          <div class="qty">
            <button onclick="changeQty('${item.id}', -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeQty('${item.id}', 1)">+</button>
          </div>
        </div>

        <div class="cart-total">
          ${itemTotal}${currency==="usd"?"$":"€"}
        </div>

      </div>
    `;
  });

  cartCount.innerText = count;

  cartItems.innerHTML += `
    <div class="cart-total-row">
      <span>${translations[lang].total}</span>
      <span>${total}${currency==="usd"?"$":"€"}</span>
    </div>
  `;

  localStorage.setItem("cart", JSON.stringify(cart));
}

// ================= CHANGE QTY (🔥 FIX) =================
function changeQty(id, delta){
  let item = cart.find(i => i.id == id);
  if(!item) return;

  item.qty += delta;

  if(item.qty <= 0){
    cart = cart.filter(i => i.id != id);
  }

  updateCart();
}

// ================= CHECKOUT =================
function goCheckout(){
  window.location.href = "checkout.html";
}

// ================= LOADER =================
window.addEventListener("load", ()=>{
  let loader = document.getElementById("loader");

  if(loader){
    loader.style.opacity = "0";

    setTimeout(()=>{
      loader.style.display = "none";
      document.body.classList.add("loaded");
    },800);
  }
});


async function login(){
  const email = document.getElementById("email").value.trim();
  const pass = document.getElementById("pass").value;

  try {
    const response = await fetch("/.netlify/functions/admin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass })
    });
    const result = await response.json();

    if(response.ok && result.ok){
      localStorage.setItem("isAdmin","true");
      window.location.href = "admin.html";
      return;
    }

    alert("Wrong credentials");
  } catch (error) {
    alert("Login service unavailable");
  }
}




// ================= INIT =================
renderProducts();
syncProductsFromServer().then(()=>{
  renderProducts();
  updateCart();
});
applyLanguage();
updateReviews();
