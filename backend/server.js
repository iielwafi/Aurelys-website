// ===== LOAD ENV =====
require("dotenv").config({ path: "/backend/.env" });

// ===== IMPORTS =====
const express = require("express");
const cors = require("cors");
const Stripe = require("stripe");

// ===== INIT =====
const app = express();

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// ===== CHECK KEY =====

// ===== STRIPE =====
const stripe = Stripe("sk_test_51TNgRgIARc1UOzrDpL0xoHwqebydIGvCQCkGH7fu7d8UQd6tDv4dlN71z8aM10n7QvgYVSMif1cifO1G9oWXVdOV00OW16pVnr");

// ===== TEST ROUTE =====
app.get("/", (req,res)=>{
  res.send("🚀 Backend is running");
});

// ===== CHECKOUT ROUTE =====
app.post("/create-checkout-session", async (req, res) => {

  try{

    const { items } = req.body;

    console.log("📦 RECEIVED ITEMS:", items);

    // 🚨 VALIDATION
    if(!items || !Array.isArray(items) || items.length === 0){
      return res.status(400).json({ error: "No items provided" });
    }

    // 🔥 BUILD LINE ITEMS
    const line_items = items.map(item => {

      if(!item.name || !item.price){
        throw new Error("Invalid item data");
      }

      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name
          },
          unit_amount: Math.round(item.price * 100)
        },
        quantity: item.qty || 1
      };
    });

    // 💳 CREATE SESSION
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",

      success_url: "http://127.0.0.1:5500/success.html",
      cancel_url: "http://127.0.0.1:5500/checkout.html",
    });

    console.log("✅ SESSION CREATED:", session.id);

    // 🔥 SEND URL
    res.json({ url: session.url });

  }catch(err){
    console.error("❌ STRIPE ERROR:", err.message);
    res.status(500).json({ error: "Payment failed" });
  }

});

// ===== START SERVER =====
app.listen(3000, ()=>{
  console.log("🚀 Server running on http://localhost:3000");
});