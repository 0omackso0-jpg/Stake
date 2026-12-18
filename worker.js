
const QUERY = `
query CasinoGames($first: Int, $after: String, $categorySlug: String) {
  casinoGames(first: $first, after: $after, categorySlug: $categorySlug) {
    edges {
      node {
        id
        name
        slug
        provider { name }
        thumb
        category { name slug }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}`;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, private",
      "x-content-type-options": "nosniff"
    }
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/api/games") {
      if (request.method !== "POST") {
        return json({ message: "Méthode non autorisée." }, 405);
      }

      const token = request.headers.get("x-stake-token");

      if (!token || token.length < 10 || token.length > 8192) {
        return json({ message: "Jeton API manquant ou invalide." }, 401);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ message: "Requête JSON invalide." }, 400);
      }

      const first = Math.min(Math.max(Number(body.first) || 50, 1), 100);
      const after = typeof body.after === "string" ? body.after : null;
      const categorySlug =
        typeof body.categorySlug === "string"
          ? body.categorySlug
          : null;

      try {
        const upstream = await fetch(STAKE_GRAPHQL, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-access-token": token,
            "accept": "application/json"
          },
          body: JSON.stringify({
            operationName: "CasinoGames",
            query: QUERY,
            variables: {
              first,
              after,
              categorySlug
            }
          })
        });

        const payload = await upstream.json().catch(() => ({}));

        if (!upstream.ok) {
          return json({
            message: `Stake a répondu HTTP ${upstream.status}: ${
              payload?.message || "Aucun détail fourni."
            }`
          }, 502);
        }

        if (payload.errors?.length) {
          return json({
            message: "Erreur GraphQL Stake : " +
              payload.errors.map(e => e.message || "Erreur inconnue").join(" · ")
          }, 502);
        }

        const result = payload.data?.casinoGames;

        if (!result) {
          return json({
            message: "Stake n'a pas renvoyé le catalogue attendu. L'API peut avoir changé."
          }, 502);
        }

        return json({
          data: {
            casinoGames: result
          }
        });

      } catch (error) {
        return json({
          message: "Erreur de connexion à Stake : " +
            (error.message || "connexion impossible")
        }, 502);
      }
    }

    if (request.method !== "GET") {
      return new Response("Not found", { status: 404 });
    }

    return new Response(PAGE, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }
};
