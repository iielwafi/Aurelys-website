const defaultProducts = [
  { name:{en:"Glow Brush", fr:"Brosse Glow"}, price:1, img:"https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400", description:"Soft facial brush for daily cleansing and glow prep.", category:"Tools", rating:4.7, reviews:124, stock:18 },
  { name:{en:"Skin Cream", fr:"Creme peau"}, price:29, img:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", description:"Hydrating cream with a smooth luxury finish.", category:"Skincare", rating:4.5, reviews:89, stock:25 },
  { name:{en:"Beauty Kit", fr:"Kit beaute"}, price:69, img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400", description:"Complete beauty kit for a polished daily routine.", category:"Kits", rating:4.8, reviews:156, stock:10 }
];

const ui = {
  en: {
    marketplace: "Aurelys marketplace",
    title: "Shop Beauty Products",
    subtitle: "Curated tools, skincare, and kits selected for a refined glow routine.",
    products: "Products",
    categories: "Categories",
    avgRating: "Avg rating",
    allProducts: "All products",
    filters: "Filters",
    search: "Search",
    searchPlaceholder: "Search products",
    category: "Category",
    allCategories: "All categories",
    sort: "Sort",
    featured: "Featured",
    priceLow: "Price low to high",
    priceHigh: "Price high to low",
    topRated: "Top rated",
    minRating: "Minimum rating",
    anyRating: "Any rating",
    fourStars: "4 stars and up",
    fourHalfStars: "4.5 stars and up",
    fresh: "Fresh picks for you",
    results: "results matching your filters",
    clear: "Clear",
    viewDetails: "View details",
    inStock: "in stock",
    outStock: "Out of stock",
    addCart: "Add to Cart",
    noProducts: "No products found.",
    cart: "Your Cart",
    checkout: "Checkout",
    total: "Total",
    modeDark: "Dark",
    modeLight: "Light"
  },
  fr: {
    marketplace: "Marketplace Aurelys",
    title: "Boutique beauté",
    subtitle: "Outils, soins et kits sélectionnés pour une routine éclat raffinée.",
    products: "Produits",
    categories: "Catégories",
    avgRating: "Note moyenne",
    allProducts: "Tous les produits",
    filters: "Filtres",
    search: "Recherche",
    searchPlaceholder: "Rechercher un produit",
    category: "Catégorie",
    allCategories: "Toutes les catégories",
    sort: "Trier",
    featured: "Sélection",
    priceLow: "Prix croissant",
    priceHigh: "Prix décroissant",
    topRated: "Mieux notés",
    minRating: "Note minimum",
    anyRating: "Toutes les notes",
    fourStars: "4 étoiles et plus",
    fourHalfStars: "4.5 étoiles et plus",
    fresh: "Sélection fraîche pour vous",
    results: "résultats selon vos filtres",
    clear: "Effacer",
    viewDetails: "Voir les détails",
    inStock: "en stock",
    outStock: "Rupture de stock",
    addCart: "Ajouter au panier",
    noProducts: "Aucun produit trouvé.",
    cart: "Votre panier",
    checkout: "Paiement",
    total: "Total",
    modeDark: "Sombre",
    modeLight: "Clair"
  }
};

let lang = localStorage.getItem("lang") || "en";
let currency = localStorage.getItem("currency") || "usd";
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let products = loadProducts();

const grid = document.getElementById("shop-grid");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const sortSelect = document.getElementById("sort");
const ratingSelect = document.getElementById("min-rating");
const resultCount = document.getElementById("result-count");
const toolbarText = document.getElementById("toolbar-text");
const toolbarSubtitle = document.getElementById("toolbar-subtitle");
const categoryStrip = document.getElementById("category-strip");
const heroProducts = document.getElementById("hero-products");
const heroCategories = document.getElementById("hero-categories");
const heroRating = document.getElementById("hero-rating");
const cartBox = document.getElementById("cart-box");
const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");

function setIconButtonText(button, text){
  let icon = button.querySelector(".icon")?.cloneNode(true);
  button.textContent = "";
  if(icon) button.appendChild(icon);
  button.append(document.createTextNode(text));
}

function text(key){
  return ui[lang][key];
}

function applyStaticText(){
  document.querySelector(".shop-copy p").innerText = text("marketplace");
  document.querySelector(".shop-copy h1").innerText = text("title");
  document.querySelector(".shop-copy span").innerText = text("subtitle");
  document.querySelectorAll(".hero-stats span")[0].innerText = text("products");
  document.querySelectorAll(".hero-stats span")[1].innerText = text("categories");
  document.querySelectorAll(".hero-stats span")[2].innerText = text("avgRating");
  document.querySelector(".filter-head h2").innerText = text("filters");
  document.querySelectorAll(".filters label")[0].innerText = text("search");
  document.querySelectorAll(".filters label")[1].innerText = text("category");
  document.querySelectorAll(".filters label")[2].innerText = text("sort");
  document.querySelectorAll(".filters label")[3].innerText = text("minRating");
  searchInput.placeholder = text("searchPlaceholder");
  categorySelect.options[0].innerText = text("allCategories");
  sortSelect.options[0].innerText = text("featured");
  sortSelect.options[1].innerText = text("priceLow");
  sortSelect.options[2].innerText = text("priceHigh");
  sortSelect.options[3].innerText = text("topRated");
  ratingSelect.options[0].innerText = text("anyRating");
  ratingSelect.options[1].innerText = text("fourStars");
  ratingSelect.options[2].innerText = text("fourHalfStars");
  document.getElementById("clear-filters").innerText = text("clear");
  document.querySelector("#cart-box h3").innerText = text("cart");
  document.querySelector(".checkout-btn").innerText = text("checkout");
}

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

function getProductById(id){
  return products.find(product => product.id == id) || products[Number(id)];
}

function formatPrice(price){
  return currency === "eur" ? Math.round(price * 0.9) + "€" : "$" + price;
}

function stars(rating){
  let full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function setupControls(){
  let categories = [...new Set(products.map(product => product.category))].sort();

  applyStaticText();
  categoryStrip.innerHTML = "";
  categoryStrip.appendChild(createCategoryChip("all", text("allProducts")));

  categories.forEach(category=>{
    let option = document.createElement("option");
    option.value = category;
    option.innerText = category;
    categorySelect.appendChild(option);
    categoryStrip.appendChild(createCategoryChip(category, category));
  });

  updateHeroStats(categories);

  setIconButtonText(document.getElementById("lang-btn"), lang.toUpperCase());
  setIconButtonText(document.getElementById("cur-btn"), currency === "usd" ? "$" : "€");

  if(localStorage.getItem("mode") === "light"){
    document.body.classList.add("light");
    setIconButtonText(document.getElementById("mode-btn"), text("modeLight"));
  } else {
    setIconButtonText(document.getElementById("mode-btn"), text("modeDark"));
  }
}

function createCategoryChip(value, label){
  let button = document.createElement("button");
  button.className = value === categorySelect.value ? "category-chip active" : "category-chip";
  button.dataset.category = value;
  button.innerHTML = `
    <svg class="icon" viewBox="0 0 24 24"><path d="M6 2l1.5 4h9L18 2"/><path d="M3 6h18l-2 15H5L3 6z"/></svg>
    ${label}
  `;
  return button;
}

function updateCategoryChips(){
  document.querySelectorAll(".category-chip").forEach(chip=>{
    chip.classList.toggle("active", chip.dataset.category === categorySelect.value);
  });
}

function updateHeroStats(categories){
  let avg = products.length
    ? products.reduce((sum, product)=> sum + product.rating, 0) / products.length
    : 0;

  heroProducts.innerText = products.length;
  heroCategories.innerText = categories.length;
  heroRating.innerText = avg.toFixed(1);
}

function filteredProducts(){
  let query = searchInput.value.trim().toLowerCase();
  let category = categorySelect.value;
  let minRating = Number(ratingSelect.value);

  let list = products.filter(product=>{
    let name = product.name[lang].toLowerCase();
    let desc = product.description.toLowerCase();
    let matchesSearch = !query || name.includes(query) || desc.includes(query) || product.category.toLowerCase().includes(query);
    let matchesCategory = category === "all" || product.category === category;
    let matchesRating = product.rating >= minRating;
    return matchesSearch && matchesCategory && matchesRating;
  });

  if(sortSelect.value === "price-low"){
    list.sort((a,b)=> a.price - b.price);
  }

  if(sortSelect.value === "price-high"){
    list.sort((a,b)=> b.price - a.price);
  }

  if(sortSelect.value === "rating"){
    list.sort((a,b)=> b.rating - a.rating);
  }

  return list;
}

function renderProducts(){
  products = loadProducts();
  let list = filteredProducts();
  grid.innerHTML = "";

  resultCount.innerText = `${list.length} ${text("products").toLowerCase()}`;
  toolbarText.innerText = categorySelect.value === "all" ? text("allProducts") : categorySelect.value;
  toolbarSubtitle.innerText = `${list.length} ${text("results")}`;
  updateCategoryChips();

  if(list.length === 0){
    grid.innerHTML = `<div class="empty">${text("noProducts")}</div>`;
    return;
  }

  list.forEach(product=>{
    let stockText = product.stock > 0 ? `${product.stock} ${text("inStock")}` : text("outStock");
    let topBadge = product.rating >= 4.7 ? `<span class="top-badge">${text("topRated")}</span>` : "";

    grid.innerHTML += `
      <article class="product-card" data-id="${product.id}">
        <div class="product-image">
          <img src="${product.img}" alt="${product.name[lang]}">
          <span class="badge">${product.category}</span>
          ${topBadge}
          <span class="quick-view">${text("viewDetails")}</span>
        </div>
        <div class="product-info">
          <div class="product-meta">
            <h3>${product.name[lang]}</h3>
            <span class="stock">${stockText}</span>
          </div>
          <p class="desc">${product.description}</p>
          <div class="rating">
            <span>${stars(product.rating)}</span>
            <strong>${product.rating.toFixed(1)}</strong>
            <span class="reviews">(${product.reviews})</span>
          </div>
          <div class="price-row">
            <span class="price">${formatPrice(product.price)}</span>
            <span>${product.category}</span>
          </div>
          <button class="add-btn" data-id="${product.id}" ${product.stock <= 0 ? "disabled" : ""}>${text("addCart")}</button>
        </div>
      </article>
    `;
  });
}

function addToCart(id){
  let existing = cart.find(item => item.id == id);

  if(existing){
    existing.qty++;
  } else {
    cart.push({ id, qty:1 });
  }

  updateCart();
  cartBox.classList.add("active");
}

function updateCart(){
  cartItems.innerHTML = "";
  let total = 0;
  let count = 0;

  cart.forEach(item=>{
    let product = getProductById(item.id);
    if(!product) return;

    let price = currency === "eur" ? Math.round(product.price * 0.9) : product.price;
    let itemTotal = price * item.qty;
    total += itemTotal;
    count += item.qty;

    cartItems.innerHTML += `
      <div class="cart-item">
        <img src="${product.img}" alt="${product.name[lang]}">
        <div class="cart-info">
          <strong>${product.name[lang]}</strong>
          <small>${formatPrice(product.price)} x ${item.qty}</small>
          <div class="qty">
            <button onclick="changeQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="changeQty('${item.id}', 1)">+</button>
          </div>
        </div>
        <strong>${currency === "eur" ? itemTotal + "€" : "$" + itemTotal}</strong>
      </div>
    `;
  });

  cartItems.innerHTML += `
    <div class="cart-total-row">
      <span>${text("total")}</span>
      <span>${currency === "eur" ? total + "€" : "$" + total}</span>
    </div>
  `;

  cartCount.innerText = count;
  localStorage.setItem("cart", JSON.stringify(cart));
}

function changeQty(id, delta){
  let item = cart.find(product => product.id == id);
  if(!item) return;

  item.qty += delta;
  if(item.qty <= 0){
    cart = cart.filter(product => product.id != id);
  }

  updateCart();
}

function goCheckout(){
  window.location.href = "checkout.html";
}

searchInput.addEventListener("input", renderProducts);
categorySelect.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);
ratingSelect.addEventListener("change", renderProducts);

document.getElementById("clear-filters").addEventListener("click", ()=>{
  searchInput.value = "";
  categorySelect.value = "all";
  sortSelect.value = "featured";
  ratingSelect.value = "0";
  renderProducts();
});

categoryStrip.addEventListener("click", event=>{
  let chip = event.target.closest(".category-chip");
  if(!chip) return;

  categorySelect.value = chip.dataset.category;
  renderProducts();
});

document.querySelectorAll(".view-btn").forEach(button=>{
  button.addEventListener("click", ()=>{
    document.querySelectorAll(".view-btn").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    grid.classList.toggle("compact", button.dataset.view === "compact");
  });
});

document.getElementById("cart-toggle").addEventListener("click", ()=>{
  cartBox.classList.toggle("active");
});

document.getElementById("lang-btn").addEventListener("click", ()=>{
  lang = lang === "en" ? "fr" : "en";
  localStorage.setItem("lang", lang);
  setIconButtonText(document.getElementById("lang-btn"), lang.toUpperCase());
  applyStaticText();
  let allChip = categoryStrip.querySelector('[data-category="all"]');
  if(allChip) allChip.lastChild.textContent = text("allProducts");
  setIconButtonText(
    document.getElementById("mode-btn"),
    document.body.classList.contains("light") ? text("modeLight") : text("modeDark")
  );
  renderProducts();
  updateCart();
});

document.getElementById("cur-btn").addEventListener("click", ()=>{
  currency = currency === "usd" ? "eur" : "usd";
  localStorage.setItem("currency", currency);
  setIconButtonText(document.getElementById("cur-btn"), currency === "usd" ? "$" : "€");
  renderProducts();
  updateCart();
});

document.getElementById("mode-btn").addEventListener("click", ()=>{
  document.body.classList.toggle("light");
  let light = document.body.classList.contains("light");
  localStorage.setItem("mode", light ? "light" : "dark");
  setIconButtonText(document.getElementById("mode-btn"), light ? text("modeLight") : text("modeDark"));
});

grid.addEventListener("click", event=>{
  if(event.target.classList.contains("add-btn")){
    addToCart(event.target.dataset.id);
    return;
  }

  let card = event.target.closest(".product-card");
  if(card){
    window.location.href = `product.html?id=${encodeURIComponent(card.dataset.id)}`;
  }
});

setupControls();
renderProducts();
updateCart();
syncProductsFromServer().then(()=>{
  setupControls();
  renderProducts();
  updateCart();
});
