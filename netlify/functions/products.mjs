import { connectLambda, getStore } from "@netlify/blobs";

const defaultProducts = [
  { name:{en:"Glow Brush", fr:"Brosse Glow"}, price:1, img:"https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400", description:"Soft facial brush for daily cleansing and glow prep.", category:"Tools", rating:4.7, reviews:124, stock:18 },
  { name:{en:"Skin Cream", fr:"Creme peau"}, price:29, img:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", description:"Hydrating cream with a smooth luxury finish.", category:"Skincare", rating:4.5, reviews:89, stock:25 },
  { name:{en:"Beauty Kit", fr:"Kit beaute"}, price:69, img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400", description:"Complete beauty kit for a polished daily routine.", category:"Kits", rating:4.8, reviews:156, stock:10 }
];

let memoryProducts = null;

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

function json(statusCode, body){
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    },
    body: JSON.stringify(body)
  };
}

function openProductsStore(event){
  try {
    if(event.blobs){
      connectLambda(event);
    }

    const siteID =
      process.env.BLOBS_SITE_ID ||
      process.env.NETLIFY_SITE_ID ||
      process.env.SITE_ID;

    const token =
      process.env.BLOBS_TOKEN ||
      process.env.NETLIFY_AUTH_TOKEN ||
      process.env.NETLIFY_API_TOKEN;

    if(siteID && token){
      return getStore({ name:"aurelys-products", siteID, token });
    }

    return getStore("aurelys-products");
  } catch (error) {
    if(isMissingBlobsConfig(error)){
      console.warn("Netlify Blobs is not configured; using temporary products fallback.");
      return null;
    }

    throw error;
  }
}

function isMissingBlobsConfig(error){
  return /not been configured to use Netlify Blobs|siteID, token/i.test(error?.message || "");
}

function readFallbackProducts(){
  return Array.isArray(memoryProducts) ? memoryProducts : defaultProducts;
}

function envDiagnostics(event){
  const siteID =
    process.env.BLOBS_SITE_ID ||
    process.env.NETLIFY_SITE_ID ||
    process.env.SITE_ID;

  const token =
    process.env.BLOBS_TOKEN ||
    process.env.NETLIFY_AUTH_TOKEN ||
    process.env.NETLIFY_API_TOKEN;

  return {
    hasLambdaBlobs: Boolean(event?.blobs),
    hasNETLIFY_BLOBS_CONTEXT: Boolean(process.env.NETLIFY_BLOBS_CONTEXT),
    hasBLOBS_SITE_ID: Boolean(process.env.BLOBS_SITE_ID),
    hasBLOBS_TOKEN: Boolean(process.env.BLOBS_TOKEN),
    hasNETLIFY_SITE_ID: Boolean(process.env.NETLIFY_SITE_ID),
    hasNETLIFY_AUTH_TOKEN: Boolean(process.env.NETLIFY_AUTH_TOKEN),
    hasNETLIFY_API_TOKEN: Boolean(process.env.NETLIFY_API_TOKEN),
    nodeEnv: process.env.NODE_ENV || ""
  };
}

export async function handler(event){
  try {
    if(event.queryStringParameters?.debug === "1"){
      return json(200, { ok:true, env: envDiagnostics(event) });
    }

    if(event.httpMethod === "GET"){
      const store = openProductsStore(event);
      const stored = store ? await store.get("products", { type:"json" }) : null;
      const products = Array.isArray(stored) ? stored : readFallbackProducts();
      const warning = store ? undefined : "Netlify Blobs is not configured; showing temporary products.";

      return json(200, { ok:true, products: products.map(normalizeProduct), updatedAt: Date.now(), warning });
    }

    if(event.httpMethod === "POST"){
      let payload;

      try {
        payload = JSON.parse(event.body || "{}");
      } catch (error) {
        return json(400, { ok:false, error:"Invalid JSON" });
      }

      if(!Array.isArray(payload.products)){
        return json(400, { ok:false, error:"Missing products array" });
      }

      const products = payload.products.map(normalizeProduct);
      const store = openProductsStore(event);

      if(!store){
        memoryProducts = products;

        return json(200, {
          ok:true,
          products,
          updatedAt: Date.now(),
          warning:"Netlify Blobs is not configured; products were saved only temporarily."
        });
      }

      await store.setJSON("products", products);

      return json(200, { ok:true, products, updatedAt: Date.now() });
    }

    return json(405, { ok:false, error:"Method not allowed" });
  } catch (error) {
    return json(500, {
      ok:false,
      error:error.message || "Products function failed",
      env: envDiagnostics(event)
    });
  }
}
