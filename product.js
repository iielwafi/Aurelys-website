const defaultProducts = [
  { name:{en:"Glow Brush", fr:"Brosse Glow"}, price:1, img:"https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400", description:"Soft facial brush for daily cleansing and glow prep.", category:"Tools", rating:4.7, reviews:124, stock:18 },
  { name:{en:"Skin Cream", fr:"Creme peau"}, price:29, img:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", description:"Hydrating cream with a smooth luxury finish.", category:"Skincare", rating:4.5, reviews:89, stock:25 },
  { name:{en:"Beauty Kit", fr:"Kit beaute"}, price:69, img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400", description:"Complete beauty kit for a polished daily routine.", category:"Kits", rating:4.8, reviews:156, stock:10 }
];

const ui = {
  en: {
    home: "Home",
    shop: "Shop",
    contact: "Contact",
    back: "Back to shop",
    customerRatings: "Customer ratings",
    reviews: "Reviews",
    addReview: "Add your review",
    name: "Name",
    namePlaceholder: "Your name",
    rating: "Rating",
    review: "Review",
    reviewPlaceholder: "Share your experience",
    submit: "Submit Review",
    ratingsText: "customer ratings",
    category: "Category",
    productId: "Product ID",
    delivery: "Delivery",
    deliveryValue: "Fast shipping",
    condition: "Condition",
    conditionValue: "New",
    addCart: "Add to Cart",
    inStock: "in stock",
    outStock: "Out of stock",
    from: "from",
    noReviews: "No reviews yet.",
    notFound: "Product not found.",
    cart: "Your Cart",
    checkout: "Checkout",
    total: "Total",
    modeDark: "Dark",
    modeLight: "Light"
  },
  fr: {
    home: "Accueil",
    shop: "Boutique",
    contact: "Contact",
    back: "Retour boutique",
    customerRatings: "Notes clients",
    reviews: "Avis",
    addReview: "Ajouter votre avis",
    name: "Nom",
    namePlaceholder: "Votre nom",
    rating: "Note",
    review: "Avis",
    reviewPlaceholder: "Partagez votre expérience",
    submit: "Envoyer l'avis",
    ratingsText: "notes clients",
    category: "Catégorie",
    productId: "ID produit",
    delivery: "Livraison",
    deliveryValue: "Livraison rapide",
    condition: "État",
    conditionValue: "Neuf",
    addCart: "Ajouter au panier",
    inStock: "en stock",
    outStock: "Rupture de stock",
    from: "sur",
    noReviews: "Aucun avis pour le moment.",
    notFound: "Produit introuvable.",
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
let productId = new URLSearchParams(window.location.search).get("id");
let product = getProductById(productId);

const detail = document.getElementById("product-detail");
const reviewList = document.getElementById("review-list");
const reviewsSummary = document.getElementById("reviews-summary");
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
  document.querySelectorAll("nav a")[0].lastChild.textContent = text("home");
  document.querySelectorAll("nav a")[1].lastChild.textContent = text("shop");
  document.querySelectorAll("nav a")[2].lastChild.textContent = text("contact");
  document.querySelector(".back-link").lastChild.textContent = text("back");
  document.querySelector(".section-title p").innerText = text("customerRatings");
  document.querySelector(".section-title h2").innerText = text("reviews");
  document.querySelector(".review-form h3").innerText = text("addReview");
  document.querySelectorAll(".review-form label")[0].innerText = text("name");
  document.querySelectorAll(".review-form label")[1].innerText = text("rating");
  document.querySelectorAll(".review-form label")[2].innerText = text("review");
  document.getElementById("review-name").placeholder = text("namePlaceholder");
  document.getElementById("review-text").placeholder = text("reviewPlaceholder");
  document.querySelector(".review-form button").innerText = text("submit");
  document.querySelector("#cart-box h3").innerText = text("cart");
  document.querySelector(".checkout-btn").innerText = text("checkout");
}

function normalizeProduct(item){
  return {
    id: item.id || "prod-" + Date.now() + "-" + Math.random().toString(16).slice(2),
    name: typeof item.name === "string"
      ? { en: item.name, fr: item.name }
      : {
          en: item.name?.en || "Product",
          fr: item.name?.fr || item.name?.en || "Produit"
        },
    price: Number(item.price) || 0,
    img: item.img || "assets/logo.png",
    description: item.description || "Premium Aurelys beauty product.",
    category: item.category || "Beauty",
    rating: Math.min(5, Math.max(0, Number(item.rating) || 4.5)),
    reviews: Number(item.reviews) || 0,
    stock: Number(item.stock) || 0,
    createdAt: item.createdAt || new Date().toISOString()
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
    product = getProductById(productId);
    return synced;
  } catch (error) {
    return defaultProducts.map(normalizeProduct);
  }
}

function getProductById(id){
  return products.find(item => item.id == id) || products[Number(id)];
}

function loadReviews(){
  let allReviews = JSON.parse(localStorage.getItem("productReviews") || "{}");
  return allReviews[product.id] || seedReviews();
}

function saveReviews(reviews){
  let allReviews = JSON.parse(localStorage.getItem("productReviews") || "{}");
  allReviews[product.id] = reviews;
  localStorage.setItem("productReviews", JSON.stringify(allReviews));
}

function seedReviews(){
  let seeded = [
    { name:"Sarah M.", rating:5, text:"Beautiful quality and fast delivery.", date:"2026-04-22" },
    { name:"Nina K.", rating:4, text:"Looks premium and feels good to use.", date:"2026-04-28" }
  ];
  saveReviews(seeded);
  return seeded;
}

function averageRating(reviews){
  if(reviews.length === 0) return product.rating;
  let sum = reviews.reduce((total, review)=> total + Number(review.rating), 0);
  return sum / reviews.length;
}

function formatPrice(price){
  return currency === "eur" ? Math.round(price * 0.9) + "€" : "$" + price;
}

function stars(rating){
  let full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function renderProduct(){
  if(!product){
    detail.innerHTML = `<div class="empty">${text("notFound")}</div>`;
    return;
  }

  let reviews = loadReviews();
  let avg = averageRating(reviews);
  let stockText = product.stock > 0 ? `${product.stock} ${text("inStock")}` : text("outStock");

  document.title = `${product.name[lang]} | Aurelys`;

  detail.innerHTML = `
    <div class="gallery">
      <img src="${product.img}" alt="${product.name[lang]}">
    </div>

    <article class="details-card">
      <span class="category">${product.category}</span>
      <h1>${product.name[lang]}</h1>
      <p class="description">${product.description}</p>

      <div class="rating-line">
        <span>${stars(avg)}</span>
        <strong>${avg.toFixed(1)}</strong>
        <span>${reviews.length + product.reviews} ${text("ratingsText")}</span>
      </div>

      <div class="price-stock">
        <span class="price">${formatPrice(product.price)}</span>
        <span class="stock">${stockText}</span>
      </div>

      <div class="meta-grid">
        <div>
          <span>${text("category")}</span>
          <strong>${product.category}</strong>
        </div>
        <div>
          <span>${text("productId")}</span>
          <strong>${product.id.slice(0, 12)}</strong>
        </div>
        <div>
          <span>${text("delivery")}</span>
          <strong>${text("deliveryValue")}</strong>
        </div>
        <div>
          <span>${text("condition")}</span>
          <strong>${text("conditionValue")}</strong>
        </div>
      </div>

      <button class="add-main" onclick="addToCart('${product.id}')" ${product.stock <= 0 ? "disabled" : ""}>${text("addCart")}</button>
    </article>
  `;

  renderReviews();
}

function renderReviews(){
  let reviews = loadReviews();
  let avg = averageRating(reviews);

  reviewsSummary.innerText = `${avg.toFixed(1)} ${text("from")} ${reviews.length} ${text("reviews").toLowerCase()}`;
  reviewList.innerHTML = "";

  if(reviews.length === 0){
    reviewList.innerHTML = `<div class="empty">${text("noReviews")}</div>`;
    return;
  }

  reviews.slice().reverse().forEach(review=>{
    reviewList.innerHTML += `
      <article class="review-card">
        <div class="review-head">
          <strong>${review.name}</strong>
          <span class="review-stars">${stars(Number(review.rating))}</span>
        </div>
        <p>${review.text}</p>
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
    let current = getProductById(item.id);
    if(!current) return;

    let price = currency === "eur" ? Math.round(current.price * 0.9) : current.price;
    let itemTotal = price * item.qty;
    total += itemTotal;
    count += item.qty;

    cartItems.innerHTML += `
      <div class="cart-item">
        <img src="${current.img}" alt="${current.name[lang]}">
        <div class="cart-info">
          <strong>${current.name[lang]}</strong>
          <small>${formatPrice(current.price)} x ${item.qty}</small>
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
  let item = cart.find(current => current.id == id);
  if(!item) return;

  item.qty += delta;
  if(item.qty <= 0){
    cart = cart.filter(current => current.id != id);
  }

  updateCart();
}

function goCheckout(){
  window.location.href = "checkout.html";
}

document.getElementById("cart-toggle").addEventListener("click", ()=>{
  cartBox.classList.toggle("active");
});

document.getElementById("lang-btn").addEventListener("click", ()=>{
  lang = lang === "en" ? "fr" : "en";
  localStorage.setItem("lang", lang);
  setIconButtonText(document.getElementById("lang-btn"), lang.toUpperCase());
  applyStaticText();
  setIconButtonText(
    document.getElementById("mode-btn"),
    document.body.classList.contains("light") ? text("modeLight") : text("modeDark")
  );
  renderProduct();
  updateCart();
});

document.getElementById("cur-btn").addEventListener("click", ()=>{
  currency = currency === "usd" ? "eur" : "usd";
  localStorage.setItem("currency", currency);
  setIconButtonText(document.getElementById("cur-btn"), currency === "usd" ? "$" : "€");
  renderProduct();
  updateCart();
});

document.getElementById("mode-btn").addEventListener("click", ()=>{
  document.body.classList.toggle("light");
  let light = document.body.classList.contains("light");
  localStorage.setItem("mode", light ? "light" : "dark");
  setIconButtonText(document.getElementById("mode-btn"), light ? text("modeLight") : text("modeDark"));
});

document.getElementById("review-form").addEventListener("submit", event=>{
  event.preventDefault();

  if(!product) return;

  let reviews = loadReviews();
  reviews.push({
    name: document.getElementById("review-name").value.trim(),
    rating: Number(document.getElementById("review-rating").value),
    text: document.getElementById("review-text").value.trim(),
    date: new Date().toISOString()
  });

  saveReviews(reviews);
  event.target.reset();
  renderProduct();
});

setIconButtonText(document.getElementById("lang-btn"), lang.toUpperCase());
setIconButtonText(document.getElementById("cur-btn"), currency === "usd" ? "$" : "€");
applyStaticText();

if(localStorage.getItem("mode") === "light"){
  document.body.classList.add("light");
  setIconButtonText(document.getElementById("mode-btn"), text("modeLight"));
} else {
  setIconButtonText(document.getElementById("mode-btn"), text("modeDark"));
}

renderProduct();
updateCart();
syncProductsFromServer().then(()=>{
  renderProduct();
  updateCart();
});
