// SHOW ORDER ID
const successText = {
  en:{
    title:"Payment Successful",
    subtitle:"Thank you for your purchase",
    order:"Order ID",
    home:"Back to Home"
  },
  fr:{
    title:"Paiement réussi",
    subtitle:"Merci pour votre achat",
    order:"ID commande",
    home:"Retour à l'accueil"
  }
};
let successLang = localStorage.getItem("lang") || "en";

let pendingOrder = JSON.parse(localStorage.getItem("pendingOrder") || "null");
let orderId = pendingOrder?.id || localStorage.getItem("lastOrderId") || "AUR-" + Math.floor(Math.random()*1000000);

if(pendingOrder){
  let orders = JSON.parse(localStorage.getItem("orders") || "[]");
  let exists = orders.some(order => order.id === pendingOrder.id);

  if(!exists){
    orders.push(pendingOrder);
    localStorage.setItem("orders", JSON.stringify(orders));
  }

  localStorage.removeItem("pendingOrder");
}

document.getElementById("order-id").innerText = orderId;
document.getElementById("title").innerText = successText[successLang].title;
document.getElementById("subtitle").innerText = successText[successLang].subtitle;
document.querySelector(".order-box p").innerText = successText[successLang].order;
document.querySelector(".success-card button").innerText = successText[successLang].home;

// CLEAR CART 🔥
localStorage.removeItem("cart");

// BUTTON
function goHome(){
  window.location.href = "index.html";
}
