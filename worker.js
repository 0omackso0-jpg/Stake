
const STAKE_GRAPHQL = "https://stake.com/_api/graphql";

const PAGE = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101311">
<title>Stake Connect</title>
<style>
:root{color-scheme:dark;--bg:#101311;--panel:#1b211d;--line:#303a33;--muted:#9aa69e;--green:#00e701}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:#f4f7f4;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.wrap{max-width:900px;margin:auto;padding:20px 14px 40px}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
.logo{font-size:23px;font-weight:850}
.logo span{color:var(--green)}
.pill{font-size:12px;color:#b9c5bd;background:#263029;border:1px solid #354239;border-radius:20px;padding:6px 10px}
h1{font-size:26px;margin:8px 0 4px}
p.sub{color:var(--muted);margin:0 0 20px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:15px;padding:16px;margin-bottom:15px}
label{display:block;color:#c5cec8;font-size:13px;font-weight:650;margin-bottom:8px}
input,select{width:100%;border:1px solid #3b473f;background:#111713;color:white;border-radius:10px;padding:13px;font-size:15px;outline:none}
input:focus,select:focus{border-color:var(--green)}
.row{display:flex;gap:9px}
.row>*{flex:1;min-width:0}
button{border:0;border-radius:10px;background:var(--green);color:#061006;font-weight:800;padding:13px 15px;font-size:14px}
button:disabled{opacity:.5}
.secondary{background:#303a33;color:white;border:1px solid #435047}
.note{font-size:12px;color:var(--muted);margin:10px 0 0}
.status{font-size:13px;margin-top:12px;color:#c4d0c8}
.error{color:#ff8585}
.ok{color:var(--green)}
.toolbar{display:flex;gap:10px;align-items:center;margin-bottom:12px}
.toolbar input{flex:1}
.count{white-space:nowrap;color:var(--muted);font-size:12px}
.games{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:11px}
.game{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.thumb{height:110px;background:#242d27;display:flex;align-items:center;justify-content:center;overflow:hidden}
.thumb img{width:100%;height:100%;object-fit:cover}
.placeholder{font-size:30px;color:#748078}
.info{padding:10px}
.name{font-weight:750;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.provider{color:var(--muted);font-size:12px;margin-top:4px}
.empty{padding:30px 12px;text-align:center;color:var(--muted);background:var(--panel);border:1px dashed var(--line);border-radius:12px}
.actions{display:flex;justify-content:center;margin-top:16px}
.small{font-size:12px;color:var(--muted);text-align:center;margin-top:24px}
@media(max-width:520px){
 .row{flex-direction:column}
 .games{grid-template-columns:repeat(2,minmax(0,1fr))}
 .thumb{height:110px}
}
</style>
</head>
<body>
<main class="wrap">
<header class="top">
<div class="logo">STAKE<span>.</span> CONNECT</div>
<div class="pill">Catalogue de jeux</div>
</header>

<h1>Bibliothèque de jeux</h1>
<p class="sub">Connexion par API Token et recherche dans le catalogue.</p>

<section class="panel">
<label for="token">API Token Stake</label>
<input id="token" type="password" placeholder="Colle ton API Token ici" autocomplete="off" spellcheck="false">
<div class="row" style="margin-top:10px">
<button id="connect">Se connecter</button>
<button id="clear" class="secondary">Effacer le jeton</button>
</div>
<p class="note">Le jeton n'est pas sauvegardé. Il reste en mémoire dans cette page et est envoyé à ton Worker Cloudflare, puis à Stake. Ne colle jamais ton mot de passe ni un cookie de session.</p>
<div id="status" class="status">En attente de connexion.</div>
</section>

<section id="catalogue" hidden>
<div class="toolbar">
<input id="search" placeholder="Rechercher un jeu…">
<div id="count" class="count">0 jeu</div>
</div>
<div class="row" style="margin-bottom:13px">
<select id="category">
<option value="">Toutes les catégories</option>
<option value="originals">Stake Originals</option>
<option value="slots">Slots</option>
</select>
<button id="reload" class="secondary">Actualiser</button>
</div>
<div id="games" class="games"></div>
<div class="actions">
<button id="more" class="secondary" hidden>Charger plus</button>
</div>
</section>

<p class="small">Application expérimentale non officielle. Aucun pari ni mouvement de fonds n'est effectué.</p>
</main>

<script>
const $=id=>document.getElementById(id);
let apiToken="",games=[],cursor=null,more=false,busy=false;
const endpoint="/api/games";

const query=\`query CasinoGames($first: Int, $after: String, $categorySlug: String) {
 casinoGames(first: $first, after: $after, categorySlug: $categorySlug) {
  edges { node { id name slug provider { name } thumb category { name slug } } }
  pageInfo { hasNextPage endCursor }
 }
}\`;

function status(t,c=""){
 $("status").textContent=t;
 $("status").className="status "+c;
}

async function fetchGames(reset=true){
 if(busy)return;
 if(!apiToken){status("Entre ton API Token.","error");return;}

 busy=true;
 $("connect").disabled=$("reload").disabled=$("more").disabled=true;

 if(reset){
  games=[];
  cursor=null;
  $("games").innerHTML="";
 }

 status("Connexion via Cloudflare…");

 try{
  const r=await fetch(endpoint,{
   method:"POST",
   headers:{
    "content-type":"application/json",
    "x-stake-token":apiToken
   },
   body:JSON.stringify({
    first:50,
    after:reset?null:cursor,
    categorySlug:$("category").value||null
   })
  });

  const d=await r.json().catch(()=>({}));

  if(!r.ok)throw Error(d.message||\`Réponse HTTP \${r.status}\`);
  if(d.errors?.length)throw Error(d.errors.map(x=>x.message).join(" · "));

  const result=d.data?.casinoGames;

  if(!result)throw Error("Réponse API inattendue : Stake ne renvoie pas le catalogue attendu.");

  games.push(...(result.edges||[]).map(x=>x.node));
  cursor=result.pageInfo?.endCursor||null;
  more=!!result.pageInfo?.hasNextPage;

  $("catalogue").hidden=false;
  render();
  $("more").hidden=!more;
  status(\`\${games.length} jeu(x) chargé(s).\`,"ok");

 }catch(e){
  status(e.message||"Erreur inconnue.","error");
 }finally{
  busy=false;
  $("connect").disabled=$("reload").disabled=$("more").disabled=false;
 }
}

function render(){
 const q=$("search").value.trim().toLowerCase();

 const list=games.filter(g=>
  [g.name,g.provider?.name,g.category?.name]
  .some(x=>String(x||"").toLowerCase().includes(q))
 );

 $("count").textContent=\`\${list.length}/\${games.length} jeux\`;
 $("games").innerHTML="";

 if(!list.length){
  $("games").innerHTML='<div class="empty" style="grid-column:1/-1">Aucun jeu trouvé.</div>';
  return;
 }

 list.forEach(g=>{
  const card=document.createElement("article");
  card.className="game";

  const im=document.createElement("div");
  im.className="thumb";

  if(g.thumb){
   const img=document.createElement("img");
   img.loading="lazy";
   img.src=g.thumb;
   img.alt="";
   img.onerror=()=>im.innerHTML='<span class="placeholder">🎮</span>';
   im.append(img);
  }else{
   im.innerHTML='<span class="placeholder">🎮</span>';
  }

  const info=document.createElement("div");
  info.className="info";

  const n=document.createElement("div");
  n.className="name";
  n.textContent=g.name||"Jeu sans nom";

  const p=document.createElement("div");
  p.className="provider";
  p.textContent=g.provider?.name||g.category?.name||"Stake";

  info.append(n,p);
  card.append(im,info);
  $("games").append(card);
 });
}

$("connect").onclick=()=>{
 apiToken=$("token").value.trim();
 fetchGames(true);
};

$("clear").onclick=()=>{
 apiToken="";
 $("token").value="";
 games=[];
 $("catalogue").hidden=true;
 $("games").innerHTML="";
 status("Jeton effacé de la page.");
};

$("reload").onclick=()=>fetchGames(true);
$("more").onclick=()=>fetchGames(false);
$("search").oninput=render;
$("category").onchange=()=>fetchGames(true);
$("token").onkeydown=e=>{
 if(e.key==="Enter")$("connect").click();
};
</script>
</body>
</html>`;

const QUERY = \`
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
    pageInfo { hasNextPage endCursor }
  }
}\`;

function json(data,status=200){
 return new Response(JSON.stringify(data),{
  status,
  headers:{
   "content-type":"application/json; charset=utf-8",
   "cache-control":"no-store, private",
   "x-content-type-options":"nosniff"
  }
 });
}

export default {
 async fetch(request){
  const url=new URL(request.url);

  if(url.pathname==="/api/games"){
   if(request.method!=="POST"){
    return json({message:"Méthode non autorisée."},405);
   }

   const token=request.headers.get("x-stake-token");

   if(!token||token.length<10||token.length>8192){
    return json({message:"Jeton API manquant ou invalide."},401);
   }

   let body;
   try{
    body=await request.json();
   }catch{
    return json({message:"Requête JSON invalide."},400);
   }

   const first=Math.min(Math.max(Number(body.first)||50,1),100);
   const after=typeof body.after==="string"?body.after:null;
   const categorySlug=typeof body.categorySlug==="string"?body.categorySlug:null;

   try{
    const upstream=await fetch(STAKE_GRAPHQL,{
     method:"POST",
     headers:{
      "content-type":"application/json",
      "x-access-token":token,
      "accept":"application/json"
     },
     body:JSON.stringify({
      operationName:"CasinoGames",
      query:QUERY,
      variables:{first,after,categorySlug}
     })
    });

    const payload=await upstream.json().catch(()=>({}));

    if(!upstream.ok){
     return json({
      message:payload?.message||\`Stake a répondu HTTP \${upstream.status}.\`
     },502);
    }

    if(payload.errors?.length){
     return json({
      message:payload.errors.map(e=>e.message||"Erreur GraphQL").join(" · ")
     },502);
    }

    const result=payload.data?.casinoGames;

    if(!result){
     return json({
      message:"Stake n'a pas renvoyé le catalogue attendu. L'API peut avoir changé."
     },502);
    }

    // Format attendu par l'interface : d.data.casinoGames
    return json({
     data:{
      casinoGames:result
     }
    });

   }catch(error){
    return json({
     message:"Erreur de connexion à Stake : "+(error.message||"connexion impossible")
    },502);
   }
  }

  if(request.method!=="GET"){
   return new Response("Not found",{status:404});
  }

  return new Response(PAGE,{
   headers:{
    "content-type":"text/html; charset=utf-8",
    "cache-control":"no-store"
   }
  });
 }
};
