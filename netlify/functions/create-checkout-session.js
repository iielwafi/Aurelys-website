const Stripe = require("stripe");

exports.handler = async function (event) {
    try {
        if (event.httpMethod === "OPTIONS") {
            return {
                statusCode: 204,
                headers: corsHeaders(),
                body: ""
            };
        }

        if (event.httpMethod !== "POST") {
            return json(405, {
                ok: false,
                error: "Method not allowed"
            });
        }

        if (!process.env.STRIPE_SECRET_KEY) {
            return json(500, {
                ok: false,
                error: "Missing STRIPE_SECRET_KEY"
            });
        }

        const body = JSON.parse(event.body || "{}");
        const items = body.items;

        if (!Array.isArray(items) || items.length === 0) {
            return json(400, {
                ok: false,
                error: "No items provided"
            });
        }

        const line_items = items.map((item) => {
            const name = String(item.name || "").trim();
            const price = Number(item.price);
            const quantity = Number(item.qty || item.quantity || 1);

            if (!name || !Number.isFinite(price) || price <= 0) {
                throw new Error("Invalid item data");
            }

            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error("Invalid item quantity");
            }

            return {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name
                    },
                    unit_amount: Math.round(price * 100)
                },
                quantity
            };
        });

        const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
        const siteUrl = getSiteUrl(event);

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items,
            mode: "payment",
            success_url: `${siteUrl}/success.html`,
            cancel_url: `${siteUrl}/checkout.html`
        });

        return json(200, {
            ok: true,
            url: session.url
        });
    } catch (error) {
        console.error("Stripe checkout error:", error);

        return json(500, {
            ok: false,
            error: error.message || "Payment failed"
        });
    }
};

function getSiteUrl(event) {
    const headers = event.headers || {};
    const origin = headers.origin || headers.Origin;
    const configuredUrl =
        process.env.SITE_URL ||
        process.env.URL ||
        process.env.DEPLOY_PRIME_URL;

    return String(configuredUrl || origin || "http://localhost:8888").replace(/\/+$/, "");
}

function corsHeaders() {
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS"
    };
}

function json(statusCode, data) {
    return {
        statusCode,
        headers: corsHeaders(),
        body: JSON.stringify(data)
    };
}
