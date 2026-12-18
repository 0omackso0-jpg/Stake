
const ORIGINALS = [
  ["Dice", "stake-dice", "🎲"],
  ["Mines", "stake-mines", "💣"],
  ["Plinko", "stake-plinko", "🔴"],
  ["Keno", "stake-keno", "🎯"],
  ["Limbo", "stake-limbo", "🚀"],
  ["Hilo", "stake-hilo", "🃏"],
  ["Crash", "stake-crash", "📈"],
  ["Moles", "stake-moles", "🐹"],
  ["Chicken", "stake-chicken", "🐔"],
  ["Packs", "stake-packs", "📦"],
  ["Slide", "stake-slide", "🛝"],
  ["Pump", "stake-pump", "🎈"],
  ["Darts", "stake-darts", "🎯"],
  ["Drill", "stake-drill", "⛏️"],
  ["Snakes", "stake-snakes", "🐍"],
  ["Flip", "stake-flip", "🪙"],
  ["Cases", "stake-cases", "🧰"],
  ["Dragon Tower", "stake-dragon-tower", "🐉"],
  ["Primedice", "primedice", "🎲"],
  ["Bars", "stake-bars", "🍒"],
  ["Rock Paper Scissors", "stake-rock-paper-scissors", "✊"],
  ["Tarot", "stake-tarot", "🔮"],
  ["Wheel", "stake-wheel", "🎡"],
  ["Diamonds", "stake-diamonds", "💎"],
  ["Blackjack", "stake-blackjack", "🂡"],
  ["Tome of Life", "stake-tome-of-life", "📖"],
  ["Scarab Spin", "stake-scarab-spin", "🪲"],
  ["Roulette", "stake-roulette", "🎡"],
  ["Video Poker", "stake-video-poker", "♠️"],
  ["Baccarat", "stake-baccarat", "🃏"],
  ["Blue Samurai", "stake-blue-samurai", "⚔️"]
];

const PAGE = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101311">
<title>Stake Connect</title>

<style>
:root {
  color-scheme: dark;
  --bg: #101311;
  --panel: #1b211d;
  --line: #303a33;
  --muted: #9aa69e;
  --green: #00e701;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: #f4f7f4;
  font: 15px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

header {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #101311ee;
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
}

.top {
  max-width: 1000px;
  margin: auto;
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 22px;
  font-weight: 900;
}

.logo span {
  color: var(--green);
}

.pill {
  font-size: 12px;
  color: #c6d1c9;
  background: #263029;
  border: 1px solid #354239;
  border-radius: 20px;
  padding: 6px 10px;
}

main {
  max-width: 1000px;
  margin: auto;
  padding: 20px 14px 40px;
}

h1 {
  font-size: 25px;
  margin: 4px 0;
}

.sub {
  color: var(--muted);
  margin: 0 0 18px;
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

input {
  flex: 1;
  min-width: 0;
  border: 1px solid #3b473f;
  background: #171d19;
  color: white;
  border-radius: 10px;
  padding: 13px;
  font-size: 15px;
  outline: none;
}

input:focus {
  border-color: var(--green);
}

.count {
  align-self: center;
  white-space: nowrap;
  color: var(--muted);
  font-size: 12px;
}

.games {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
  gap: 12px;
}

.card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 13px;
  overflow: hidden;
  min-width: 0;
}

.art {
  height: 105px;
  background: linear-gradient(145deg, #26352b, #171e19);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 43px;
}

.info {
  padding: 10px;
}

.name {
  font-weight: 800;
  font-size: 14px;
  min-height: 39px;
}

button {
  width: 100%;
  border: 0;
  border-radius: 9px;
  background: var(--green);
  color: #061006;
  font-weight: 850;
  padding: 11px;
  font-size: 14px;
  cursor: pointer;
}

.note {
  font-size: 12px;
  color: var(--muted);
  margin-top: 22px;
  text-align: center;
}

#player {
  position: fixed;
  inset: 0;
  background: #080b09;
  z-index: 10;
  display: none;
  flex-direction: column;
}

.playerbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #171d19;
  border-bottom: 1px solid var(--line);
}

.playerbar strong {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.playerbar button {
  width: auto;
  padding: 9px 14px;
  background: #303a33;
  color: white;
}

#frame {
  border: 0;
  width: 100%;
  height: 100%;
  background: white;
  flex: 1;
}

.hint {
  padding: 10px 14px;
  color: #d4ddd6;
  background: #202921;
  font-size: 12px;
  text-align: center;
}

@media(max-width:520px) {
  .games {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .art {
    height: 100px;
  }

  .top {
    padding: 12px;
  }

  .logo {
    font-size: 19px;
  }
}
</style>
</head>

<body>

<header>
  <div class="top">
    <div class="logo">STAKE<span>.</span> CONNECT</div>
    <div class="pill">31 Originals</div>
  </div>
</header>

<main>

<h1>Stake Originals</h1>
<p class="sub">Retrouve les jeux officiels dans une seule interface.</p>

<div class="toolbar">
  <input id="search" type="search" placeholder="Rechercher un jeu…">
  <div class="count" id="count">31 jeux</div>
</div>

<div class="games" id="games"></div>

<p class="note">
  Application indépendante non officielle.
  Les jeux et les mises restent entièrement gérés par Stake.
</p>

</main>

<section id="player" aria-label="Lecteur de jeu">

  <div class="playerbar">
    <strong id="playing">Jeu Stake</strong>
    <button id="openExternal">Ouvrir sur Stake</button>
    <button id="close">Fermer</button>
  </div>

  <div class="hint" id="hint">
    Si Stake refuse l’affichage intégré, utilise « Ouvrir sur Stake ».
  </div>

  <iframe
    id="frame"
    title="Jeu officiel Stake"
    allow="fullscreen; autoplay; clipboard-read; clipboard-write"
    referrerpolicy="strict-origin-when-cross-origin">
  </iframe>

</section>

<script>

const originals = ${JSON.stringify(ORIGINALS)};

const games = document.getElementById("games");
const search = document.getElementById("search");
const count = document.getElementById("count");
const player = document.getElementById("player");
const frame = document.getElementById("frame");

let currentUrl = "";

function officialUrl(slug) {
  return "https://stake.com/casino/games/" + encodeURIComponent(slug);
}

function render() {

  const q = search.value.trim().toLowerCase();

  const filtered = originals.filter(g =>
    g[0].toLowerCase().includes(q)
  );

  count.textContent =
    filtered.length + " / " + originals.length + " jeux";

  games.replaceChildren();

  for (const game of filtered) {

    const card = document.createElement("article");
    card.className = "card";

    const art = document.createElement("div");
    art.className = "art";
    art.textContent = game[2];

    const info = document.createElement("div");
    info.className = "info";

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = game[0];

    const btn = document.createElement("button");
    btn.textContent = "Jouer";

    btn.addEventListener("click", () => launch(game));

    info.append(name, btn);
    card.append(art, info);
    games.append(card);
  }
}

function launch(game) {

  currentUrl = officialUrl(game[1]);

  document.getElementById("playing").textContent = game[0];

  player.style.display = "flex";

  frame.src = currentUrl;

  document.getElementById("hint").textContent =
    "Chargement de la page officielle. Si elle est bloquée, ouvre-la avec le bouton ci-dessus.";
}

document.getElementById("openExternal").addEventListener("click", () => {
  if (currentUrl) {
    window.open(currentUrl, "_blank", "noopener");
  }
});

document.getElementById("close").addEventListener("click", () => {
  frame.src = "about:blank";
  player.style.display = "none";
});

search.addEventListener("input", render);

render();

</script>

</body>
</html>`;

export default {
  async fetch(request) {

    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (url.pathname !== "/" && url.pathname !== "/index.html") {
      return new Response("Not Found", { status: 404 });
    }

    return new Response(request.method === "HEAD" ? null : PAGE, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin"
      }
    });
  }
};
