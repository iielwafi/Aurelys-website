// ===== LOAD ENV =====
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });


// ===== IMPORTS =====
const express = require("express");
const cors = require("cors");
const Stripe = require("stripe");

// ===== INIT =====
const app = express();
const port = process.env.PORT || 3000;
const siteUrl = (process.env.SITE_URL || process.env.CLIENT_URL || "http://127.0.0.1:5500").replace(/\/+$/, "");

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// ===== CHECK KEY =====

// ===== STRIPE =====
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? Stripe(stripeSecretKey) : null;

// ===== GET PRODUCTS ROUTE =====
app.get("/products", (req, res) => {
  res.json([
    { id: 1, name: "Sample Product", price: 19.99 }
  ]);
});

// ===== CHECKOUT ROUTE =====
app.post("/create-checkout-session", async (req, res) => {

  try {
    if (!stripe) {
      return res.status(500).json({ error: "Missing STRIPE_SECRET_KEY" });
    }

    const { items } = req.body;

    console.log("📦 RECEIVED ITEMS:", items);

    // 🚨 VALIDATION
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "No items provided" });
    }

    // 🔥 BUILD LINE ITEMS
    const line_items = items.map(item => {

      if (!item.name || !item.price) {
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

      success_url: `${siteUrl}/success.html`,
      cancel_url: `${siteUrl}/checkout.html`,
    });

    console.log("✅ SESSION CREATED:", session.id);

    // 🔥 SEND URL
    res.json({ url: session.url });

  } catch (err) {
    console.error("❌ STRIPE ERROR:", err.message);
    res.status(500).json({ error: "Payment failed" });
  }

});

// ===== START SERVER =====
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
