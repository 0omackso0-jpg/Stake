const STAKE_GRAPHQL = "https://stake.com/_api/graphql";
const PAGE = "<!doctype html>\n<html lang=\"fr\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#101311\">\n<title>Stake Connect</title>\n<style>\n:root{color-scheme:dark;--bg:#101311;--panel:#1b211d;--line:#303a33;--muted:#9aa69e;--green:#00e701}\n*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#f4f7f4;font:15px/1.45 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif}\n.wrap{max-width:900px;margin:auto;padding:20px 14px 40px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}\n.logo{font-size:23px;font-weight:850}.logo span{color:var(--green)}.pill{font-size:12px;color:#b9c5bd;background:#263029;border:1px solid #354239;border-radius:20px;padding:6px 10px}\nh1{font-size:26px;margin:8px 0 4px}p.sub{color:var(--muted);margin:0 0 20px}\n.panel{background:var(--panel);border:1px solid var(--line);border-radius:15px;padding:16px;margin-bottom:15px}\nlabel{display:block;color:#c5cec8;font-size:13px;font-weight:650;margin-bottom:8px}\ninput,select{width:100%;border:1px solid #3b473f;background:#111713;color:white;border-radius:10px;padding:13px;font-size:15px;outline:none}\ninput:focus,select:focus{border-color:var(--green)}.row{display:flex;gap:9px}.row>*{flex:1;min-width:0}\nbutton{border:0;border-radius:10px;background:var(--green);color:#061006;font-weight:800;padding:13px 15px;font-size:14px}\nbutton:disabled{opacity:.5}.secondary{background:#303a33;color:white;border:1px solid #435047}\n.note{font-size:12px;color:var(--muted);margin:10px 0 0}.status{font-size:13px;margin-top:12px;color:#c4d0c8}.error{color:#ff8585}.ok{color:var(--green)}\n.toolbar{display:flex;gap:10px;align-items:center;margin-bottom:12px}.toolbar input{flex:1}.count{white-space:nowrap;color:var(--muted);font-size:12px}\n.games{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:11px}\n.game{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden}\n.thumb{height:110px;background:#242d27;display:flex;align-items:center;justify-content:center;overflow:hidden}.thumb img{width:100%;height:100%;object-fit:cover}.placeholder{font-size:30px;color:#748078}\n.info{padding:10px}.name{font-weight:750;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.provider{color:var(--muted);font-size:12px;margin-top:4px}\n.empty{padding:30px 12px;text-align:center;color:var(--muted);background:var(--panel);border:1px dashed var(--line);border-radius:12px}\n.actions{display:flex;justify-content:center;margin-top:16px}.small{font-size:12px;color:var(--muted);text-align:center;margin-top:24px}\n@media(max-width:520px){.row{flex-direction:column}.games{grid-template-columns:repeat(2,minmax(0,1fr))}.thumb{height:110px}}\n</style>\n</head>\n<body><main class=\"wrap\">\n<header class=\"top\"><div class=\"logo\">STAKE<span>.</span> CONNECT</div><div class=\"pill\">Catalogue de jeux</div></header>\n<h1>Bibliothèque de jeux</h1><p class=\"sub\">Connexion par API Token et recherche dans le catalogue.</p>\n<section class=\"panel\">\n<label for=\"token\">API Token Stake</label>\n<input id=\"token\" type=\"password\" placeholder=\"Colle ton API Token ici\" autocomplete=\"off\" spellcheck=\"false\">\n<div class=\"row\" style=\"margin-top:10px\"><button id=\"connect\">Se connecter</button><button id=\"clear\" class=\"secondary\">Effacer le jeton</button></div>\n<p class=\"note\">Le jeton n'est pas sauvegardé. Il reste en mémoire dans cette page et est envoyé directement à stake.com. Ne colle jamais ton mot de passe ni un cookie de session.</p>\n<div id=\"status\" class=\"status\">En attente de connexion.</div>\n</section>\n<section id=\"catalogue\" hidden>\n<div class=\"toolbar\"><input id=\"search\" placeholder=\"Rechercher un jeu…\"><div id=\"count\" class=\"count\">0 jeu</div></div>\n<div class=\"row\" style=\"margin-bottom:13px\"><select id=\"category\"><option value=\"\">Toutes les catégories</option><option value=\"originals\">Stake Originals</option><option value=\"slots\">Slots</option></select><button id=\"reload\" class=\"secondary\">Actualiser</button></div>\n<div id=\"games\" class=\"games\"></div><div class=\"actions\"><button id=\"more\" class=\"secondary\" hidden>Charger plus</button></div>\n</section>\n<p class=\"small\">Application expérimentale non officielle. Aucun pari ni mouvement de fonds n'est effectué.</p>\n</main>\n<script>\nconst $=id=>document.getElementById(id);\nlet apiToken=\"\",games=[],cursor=null,more=false,busy=false;\nconst endpoint=\"/api/games\";\nconst query=`query CasinoGames($first: Int, $after: String, $categorySlug: String) {\n casinoGames(first: $first, after: $after, categorySlug: $categorySlug) {\n  edges { node { id name slug provider { name } thumb category { name slug } } }\n  pageInfo { hasNextPage endCursor }\n }\n}`;\nfunction status(t,c=\"\"){ $(\"status\").textContent=t;$(\"status\").className=\"status \"+c; }\nasync function fetchGames(reset=true){\n if(busy)return;if(!apiToken){status(\"Entre ton API Token.\",\"error\");return;}\n busy=true;$(\"connect\").disabled=$(\"reload\").disabled=$(\"more\").disabled=true;\n if(reset){games=[];cursor=null;$(\"games\").innerHTML=\"\";}\n status(\"Connexion via Cloudflare…\");\n try{\n  const r=await fetch(endpoint,{method:\"POST\",headers:{\"content-type\":\"application/json\",\"x-stake-token\":apiToken},\n   body:JSON.stringify({first:50,after:reset?null:cursor,categorySlug:$(\"category\").value||null})});\n  const d=await r.json().catch(()=>({}));\n  if(!r.ok)throw Error(d.message||`Réponse HTTP ${r.status}`);\n  if(d.errors?.length)throw Error(d.errors.map(x=>x.message).join(\" · \"));\n  const result=d.data?.casinoGames;if(!result)throw Error(\"Réponse API inattendue : Stake ne renvoie pas le catalogue attendu.\");\n  games.push(...(result.edges||[]).map(x=>x.node));cursor=result.pageInfo?.endCursor||null;more=!!result.pageInfo?.hasNextPage;\n  $(\"catalogue\").hidden=false;render();$(\"more\").hidden=!more;status(`${games.length} jeu(x) chargé(s).`,\"ok\");\n }catch(e){\n  let msg=e.message||\"Erreur inconnue.\";\n  if(e instanceof TypeError)msg=\"Le relais Cloudflare ou Stake a refusé la requête. Vérifie le jeton et réessaie.\";\n  status(msg,\"error\");\n }finally{busy=false;$(\"connect\").disabled=$(\"reload\").disabled=$(\"more\").disabled=false;}\n}\nfunction render(){\n const q=$(\"search\").value.trim().toLowerCase(),list=games.filter(g=>[g.name,g.provider?.name,g.category?.name].some(x=>String(x||\"\").toLowerCase().includes(q)));\n $(\"count\").textContent=`${list.length}/${games.length} jeux`;$(\"games\").innerHTML=\"\";\n if(!list.length){$(\"games\").innerHTML='<div class=\"empty\" style=\"grid-column:1/-1\">Aucun jeu trouvé.</div>';return;}\n list.forEach(g=>{\n  const card=document.createElement(\"article\");card.className=\"game\";\n  const im=document.createElement(\"div\");im.className=\"thumb\";\n  if(g.thumb){const img=document.createElement(\"img\");img.loading=\"lazy\";img.src=g.thumb;img.alt=\"\";img.onerror=()=>im.innerHTML='<span class=\"placeholder\">🎮</span>';im.append(img);}\n  else im.innerHTML='<span class=\"placeholder\">🎮</span>';\n  const info=document.createElement(\"div\");info.className=\"info\";\n  const n=document.createElement(\"div\");n.className=\"name\";n.textContent=g.name||\"Jeu sans nom\";\n  const p=document.createElement(\"div\");p.className=\"provider\";p.textContent=g.provider?.name||g.category?.name||\"Stake\";\n  info.append(n,p);card.append(im,info);$(\"games\").append(card);\n });\n}\n$(\"connect\").onclick=()=>{apiToken=$(\"token\").value.trim();fetchGames(true);};\n$(\"clear\").onclick=()=>{apiToken=\"\";$(\"token\").value=\"\";games=[];$(\"catalogue\").hidden=true;$(\"games\").innerHTML=\"\";status(\"Jeton effacé de la page.\");};\n$(\"reload\").onclick=()=>fetchGames(true);$(\"more\").onclick=()=>fetchGames(false);\n$(\"search\").oninput=render;$(\"category\").onchange=()=>fetchGames(true);\n$(\"token\").onkeydown=e=>{if(e.key===\"Enter\")$(\"connect\").click();};\n</script></body></html>";

const QUERY = `
query CasinoGames($first: Int, $after: String, $categorySlug: String) {
  casinoGames(first: $first, after: $after, categorySlug: $categorySlug) {
    edges { node { id name slug provider { name } thumb category { name slug } } }
    pageInfo { hasNextPage endCursor }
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
      if (request.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
      const token = request.headers.get("x-stake-token");
      if (!token || token.length < 10 || token.length > 8192) {
        return json({ error: "Jeton API manquant ou invalide." }, 401);
      }

      let body;
      try { body = await request.json(); }
      catch { return json({ error: "Requête JSON invalide." }, 400); }

      const first = Math.min(Math.max(Number(body.first) || 50, 1), 100);
      const after = typeof body.after === "string" ? body.after : null;
      const categorySlug = typeof body.categorySlug === "string" ? body.categorySlug : null;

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
            variables: { first, after, categorySlug }
          })
        });

        const payload = await upstream.json().catch(() => ({}));
        if (!upstream.ok) {
          return json({ error: payload?.message || `Stake a répondu HTTP ${upstream.status}.` }, 502);
        }
        if (payload.errors?.length) {
          return json({ error: payload.errors.map(e => e.message || "Erreur GraphQL").join(" · ") }, 502);
        }
        const result = payload.data?.casinoGames;
        if (!result) {
          return json({ error: "Stake n'a pas renvoyé le catalogue attendu. L'API peut avoir changé." }, 502);
        }
        return json({
          games: (result.edges || []).map(edge => edge.node),
          pageInfo: result.pageInfo || { hasNextPage: false, endCursor: null }
        });
      } catch {
        return json({ error: "Cloudflare n'arrive pas à joindre Stake. Réessaie plus tard." }, 502);
      }
    }

    if (request.method !== "GET") return new Response("Not found", { status: 404 });
    return new Response(PAGE, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }
};
