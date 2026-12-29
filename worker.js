async function verifyPiUser(accessToken) {
  const response = await fetch("https://api.minepi.com/v2/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    throw new Error("Pi authentication failed");
  }

  return await response.json();
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    try {
      // API health check
      if (url.pathname === "/api/health") {
        return json({
          ok: true,
          service: "PiMarket Global API"
        });
      }

      // Get listings
      if (url.pathname === "/api/listings" && request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT id, title, price, description, seller_uid, created_at FROM listings ORDER BY id DESC"
        ).all();

        return json({ listings: result.results || [] });
      }

      // Create listing
      if (url.pathname === "/api/listings" && request.method === "POST") {
        const auth = request.headers.get("Authorization") || "";
        const accessToken = auth.startsWith("Bearer ")
          ? auth.slice(7)
          : "";

        if (!accessToken) {
          return json({ error: "Sign in with Pi first" }, 401);
        }

        const user = await verifyPiUser(accessToken);
        const body = await request.json();

        const title = String(body.title || "").trim();
        const price = Number(body.price);
        const description = String(body.description || "");

        if (!title || !Number.isFinite(price) || price <= 0) {
          return json({ error: "Invalid product details" }, 400);
        }

        await env.DB.prepare(
          "INSERT INTO listings (title, price, description, seller_uid) VALUES (?, ?, ?, ?)"
        ).bind(title, price, description, user.uid).run();

        return json({ ok: true, message: "Listing created" }, 201);
      }

      // Show the website for all other requests
      return env.ASSETS.fetch(request);

    } catch (error) {
      return json({
        error: "Request failed",
        message: error.message
      }, 500);
    }
  }
};
