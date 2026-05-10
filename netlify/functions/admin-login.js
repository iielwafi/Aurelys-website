exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { Allow: "POST" },
      body: JSON.stringify({ ok: false })
    };
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: "Missing admin credentials" })
    };
  }

  let body;

  try {
    body = JSON.parse(event.body || "{}");
  } catch (error) {
    return {
      statusCode: 400,
      body: JSON.stringify({ ok: false })
    };
  }

  const valid =
    String(body.email || "").trim() === adminEmail &&
    String(body.password || "") === adminPassword;

  return {
    statusCode: valid ? 200 : 401,
    body: JSON.stringify({ ok: valid })
  };
};
