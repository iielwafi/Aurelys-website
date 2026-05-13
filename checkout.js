document.addEventListener("DOMContentLoaded", async ()=>{

  const defaultProducts = [
    { name:{en:"Glow Brush", fr:"Brosse Glow"}, price:1, img:"https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400", description:"Soft facial brush for daily cleansing and glow prep.", category:"Tools", rating:4.7, reviews:124, stock:18 },
    { name:{en:"Skin Cream", fr:"Crème peau"}, price:29, img:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", description:"Hydrating cream with a smooth luxury finish.", category:"Skincare", rating:4.5, reviews:89, stock:25 },
    { name:{en:"Beauty Kit", fr:"Kit beauté"}, price:69, img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400", description:"Complete beauty kit for a polished daily routine.", category:"Kits", rating:4.8, reviews:156, stock:10 }
  ];

  const ui = {
    en: {
      home: "Home",
      shop: "Shop",
      contact: "Contact",
      secureCheckout: "Secure checkout",
      completeOrder: "Complete your order",
      heroCopy: "Review your Aurelys cart and continue to Stripe for a protected payment experience.",
      details: "Details",
      review: "Review",
      stripe: "Stripe",
      paymentDetails: "Payment Details",
      protected: "Protected",
      fullName: "Full Name",
      address: "Address",
      city: "City",
      phone: "Phone",
      deliveryMethod: "Delivery Method",
      choose: "Choose at confirmation",
      standard: "Standard",
      standardTime: "2-4 business days",
      express: "Express",
      expressTime: "24-48 hours",
      continueStripe: "Continue to Stripe",
      ssl: "SSL secure",
      stripePayment: "Stripe payment",
      confirmation: "Fast confirmation",
      yourOrder: "Your Order",
      items: "items",
      item: "item",
      qty: "Qty",
      shipping: "Shipping",
      shippingStripe: "Calculated by Stripe",
      total: "Total",
      empty: "Your cart is empty.",
      emptyButton: "Cart is empty",
      processing: "Processing...",
      backendAlert: "Stripe checkout is unavailable right now. Please try again in a moment.",
      needHelp: "Need help?",
      support: "Support is ready before you pay.",
      modeDark: "Dark",
      modeLight: "Light"
    },
    fr: {
      home: "Accueil",
      shop: "Boutique",
      contact: "Contact",
      secureCheckout: "Paiement sécurisé",
      completeOrder: "Finaliser votre commande",
      heroCopy: "Vérifiez votre panier Aurelys et continuez vers Stripe pour un paiement protégé.",
      details: "Détails",
      review: "Résumé",
      stripe: "Stripe",
      paymentDetails: "Détails du paiement",
      protected: "Protégé",
      fullName: "Nom complet",
      address: "Adresse",
      city: "Ville",
      phone: "Téléphone",
      deliveryMethod: "Méthode de livraison",
      choose: "Choix à la confirmation",
      standard: "Standard",
      standardTime: "2-4 jours ouvrables",
      express: "Express",
      expressTime: "24-48 heures",
      continueStripe: "Continuer vers Stripe",
      ssl: "SSL sécurisé",
      stripePayment: "Paiement Stripe",
      confirmation: "Confirmation rapide",
      yourOrder: "Votre commande",
      items: "articles",
      item: "article",
      qty: "Qté",
      shipping: "Livraison",
      shippingStripe: "Calculée par Stripe",
      total: "Total",
      empty: "Votre panier est vide.",
      emptyButton: "Panier vide",
      processing: "Traitement...",
      backendAlert: "Le paiement Stripe est indisponible pour le moment. Veuillez réessayer dans un instant.",
      needHelp: "Besoin d'aide ?",
      support: "Le support est disponible avant le paiement.",
      modeDark: "Sombre",
      modeLight: "Clair"
    }
  };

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
      return synced;
    } catch (error) {
      return defaultProducts.map(normalizeProduct);
    }
  }

  function createPendingOrder(cart, products, currency){
    let rate = currency === "usd" ? 1 : 0.9;
    let items = cart.map(item=>{
      let product = getProductById(item.id, products);
      return {
        id: product?.id || item.id,
        name: product?.name?.en || "Product",
        price: Number(product?.price) || 0,
        qty: Number(item.qty) || 1
      };
    }).filter(item => item.price > 0);

    let total = items.reduce((sum, item)=> sum + Math.round(item.price * item.qty * rate), 0);
    let order = {
      id: "AUR-" + Date.now(),
      date: new Date().toISOString(),
      currency,
      total,
      items
    };

    localStorage.setItem("pendingOrder", JSON.stringify(order));
    localStorage.setItem("lastOrderId", order.id);
  }

  function getProductById(id, products){
    return products.find(product => product.id == id) || products[Number(id)];
  }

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
    document.querySelector(".eyebrow").innerText = text("secureCheckout");
    document.querySelector(".checkout-hero h1").innerText = text("completeOrder");
    document.querySelector(".checkout-hero p:not(.eyebrow)").innerText = text("heroCopy");
    document.querySelectorAll(".step")[0].lastChild.textContent = text("details");
    document.querySelectorAll(".step")[1].lastChild.textContent = text("review");
    document.querySelectorAll(".step")[2].lastChild.textContent = text("stripe");
    document.querySelector(".panel-title h2").innerText = text("paymentDetails");
    document.querySelector(".secure-badge").lastChild.textContent = text("protected");
    document.querySelectorAll(".field label")[0].innerText = text("fullName");
    document.querySelectorAll(".field label")[1].innerText = text("address");
    document.querySelectorAll(".field label")[2].innerText = text("city");
    document.querySelectorAll(".field label")[3].innerText = text("phone");
    document.querySelectorAll(".field input")[0].placeholder = text("fullName");
    document.querySelectorAll(".field input")[1].placeholder = text("address");
    document.querySelectorAll(".field input")[2].placeholder = text("city");
    document.querySelector(".mini-title h3").innerText = text("deliveryMethod");
    document.querySelector(".mini-title span").innerText = text("choose");
    document.querySelectorAll(".delivery-card strong")[0].innerText = text("standard");
    document.querySelectorAll(".delivery-card small")[0].innerText = text("standardTime");
    document.querySelectorAll(".delivery-card strong")[1].innerText = text("express");
    document.querySelectorAll(".delivery-card small")[1].innerText = text("expressTime");
    setIconButtonText(document.querySelector(".pay-btn"), text("continueStripe"));
    document.querySelectorAll(".trust-item")[0].innerText = text("ssl");
    document.querySelectorAll(".trust-item")[1].innerText = text("stripePayment");
    document.querySelectorAll(".trust-item")[2].innerText = text("confirmation");
    document.querySelector(".summary-head h3").innerText = text("yourOrder");
    document.querySelector(".support-card strong").innerText = text("needHelp");
    document.querySelector(".support-card span").innerText = text("support");
  }

  // ===== LOAD PAGE =====
  document.body.classList.add("loaded");

  let container = document.getElementById("summary-items");
  let summaryCount = document.getElementById("summary-count");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let products = await syncProductsFromServer();

  let lang = localStorage.getItem("lang") || "en";
  let currency = localStorage.getItem("currency") || "usd";
  applyStaticText();

  let symbol = (currency === "usd") ? "$" : "€";
  let rate = (currency === "usd") ? 1 : 0.9;

  // ===== RENDER CART =====
  container.innerHTML = "";
  let total = 0;
  let count = 0;

  cart.forEach(item=>{
    let p = getProductById(item.id, products);
    if(!p) return;

    let itemTotal = Math.round(p.price * item.qty * rate);
    total += itemTotal;
    count += Number(item.qty) || 0;

    let name = p.name[lang];

    let div = document.createElement("div");
    div.className = "checkout-item";

    div.innerHTML = `
      <img src="${p.img}" alt="${name}">
      <div>
        <strong>${name}</strong>
        <small>${p.category || "Beauty"} • ${text("qty")} ${item.qty}</small>
      </div>
      <strong>${symbol}${itemTotal}</strong>
    `;

    container.appendChild(div);
  });

  summaryCount.innerText = `${count} ${count === 1 ? text("item") : text("items")}`;

  if(count === 0){
    container.innerHTML = `<div class="empty-order">${text("empty")}</div>`;
  }

  let totalDiv = document.createElement("div");
  totalDiv.className = "checkout-total";

  totalDiv.innerHTML = `
    <span>${text("total")}</span>
    <span>${symbol}${total}</span>
  `;

  if(count > 0){
    let shippingDiv = document.createElement("div");
    shippingDiv.className = "summary-line";
    shippingDiv.innerHTML = `
      <span>${text("shipping")}</span>
      <span>${text("shippingStripe")}</span>
    `;
    container.appendChild(shippingDiv);
  }

  container.appendChild(totalDiv);

  // ===== HEADER CONTROLS =====

  let langBtn = document.getElementById("lang-btn");
  let curBtn = document.getElementById("cur-btn");
  let modeBtn = document.getElementById("mode-btn");
  let payBtn = document.querySelector(".pay-btn");

  if(count === 0 && payBtn){
    payBtn.disabled = true;
    setIconButtonText(payBtn, text("emptyButton"));
  }

  // LANG
  setIconButtonText(langBtn, lang.toUpperCase());

  langBtn.onclick = ()=>{
    let newLang = (lang === "en") ? "fr" : "en";
    localStorage.setItem("lang", newLang);
    location.reload();
  };

  // CURRENCY
  setIconButtonText(curBtn, symbol);

  curBtn.onclick = ()=>{
    let newCur = (currency === "usd") ? "eur" : "usd";
    localStorage.setItem("currency", newCur);
    location.reload();
  };

  // MODE
  if(localStorage.getItem("mode") === "light"){
    document.body.classList.add("light");
    setIconButtonText(modeBtn, text("modeLight"));
  } else {
    setIconButtonText(modeBtn, text("modeDark"));
  }

  modeBtn.onclick = ()=>{
    document.body.classList.toggle("light");

    if(document.body.classList.contains("light")){
      localStorage.setItem("mode","light");
      setIconButtonText(modeBtn, text("modeLight"));
    } else {
      localStorage.setItem("mode","dark");
      setIconButtonText(modeBtn, text("modeDark"));
    }
  };

  // ===== CARD PREVIEW =====
  let nameInput = document.querySelector('input[placeholder="Full Name"]');
  let cardName = document.querySelector(".card-name");

  if(nameInput){
    nameInput.addEventListener("input", ()=>{
      cardName.innerText = nameInput.value || "YOUR NAME";
    });
  }

  document.querySelectorAll(".delivery-card").forEach(card=>{
    card.addEventListener("click", ()=>{
      document.querySelectorAll(".delivery-card").forEach(item => item.classList.remove("active"));
      card.classList.add("active");
      card.querySelector("input").checked = true;
    });
  });

  // ===== PAY BUTTON =====
  payBtn.onclick = async ()=>{
    if(payBtn.disabled) return;

    setIconButtonText(payBtn, text("processing"));
    payBtn.disabled = true;

    try{

      let cart = JSON.parse(localStorage.getItem("cart")) || [];
      let products = await syncProductsFromServer();

      let items = cart.map(item=>{
        let p = getProductById(item.id, products);

        return {
          name: p?.name?.en || "Product",
          price: p?.price || 10,
          qty: item.qty
        };
      });

      console.log("📦 SEND TO STRIPE:", items);

      let res = await fetch("/.netlify/functions/create-checkout-session",{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body: JSON.stringify({ items: items })
      });

      let data = await res.json();

      console.log("🔥 STRIPE RESPONSE:", data);

      if(!res.ok || !data.ok){
        throw new Error(data.error || "Checkout request failed");
      }

      if(data.url){
        createPendingOrder(cart, products, currency);
        window.location.href = data.url;
      }else{
        throw new Error("No URL returned");
      }

    }catch(err){
      console.error(err);
      alert(text("backendAlert"));
      setIconButtonText(payBtn, text("continueStripe"));
      payBtn.disabled = false;
    }

  };

});
