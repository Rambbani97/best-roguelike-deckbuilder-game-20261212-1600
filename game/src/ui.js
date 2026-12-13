// Non-combat screens for Orchard of Iron: title, reward, rest, shop, treasure, event, endings.
import { GAME_TITLE, GAME_SUBTITLE } from "./config.js";
import { CARD_BY_ID, CARD_DEFS, RELIC_BY_ID, RELIC_DEFS, cardDisplayName, rollRewardCards } from "./cards.js";
import { ENEMY_DEFS } from "./enemies.js";
import { hudHtml, cardHtml, playerSvg, relicIconSvg, arenaBackdropSvg, synergyTag, cardArtSvg } from "./render.js";
import { currentFloorNumber } from "./state.js";
function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
export function titleHtml(state) {
  return `<div class="screen title-screen has-backdrop">
    <div class="screen-backdrop">${arenaBackdropSvg()}</div>
    <div class="title-art">${playerSvg(180)}</div>
    <h1 class="game-title">${escapeHtml(GAME_TITLE)}</h1>
    <p class="game-subtitle">${escapeHtml(GAME_SUBTITLE)}</p>
    <div class="how-to">
      <p><strong>How to play:</strong> You are a gardener-knight pruning a mechanical orchard.</p>
      <p>Each turn you draw 5 cards and gain 3 Sap. Click a card, then click an enemy to play it.</p>
      <p>Watch enemy intent badges — they show the next attack. Grow Bark to block, spread Rust, and climb the map.</p>
      <p>Defeat <strong>The Heartwood Engine</strong> at the top to win the run — at half HP it cracks into <strong>Phase II</strong>. Keys: 1–5 cards, E end turn, M map.</p>
      <p>${CARD_DEFS.length} cards · ${Object.keys(ENEMY_DEFS).length} foes · ${RELIC_DEFS.length} relics · a 13-floor branching orchard.</p>
    </div>
    <button class="big-button" data-action="start-run">▶ START RUN</button>
    <p class="title-seed">Seed ${state.seed} · A new seed is used for every new run.</p>
  </div>`;
}
export function rewardHtml(state) {
  const reward = state.pendingReward;
  if (!reward) return `<div class="screen"><p>No reward pending.</p></div>`;
  const cards = reward.cards.map((instance, index) => cardHtml(state, instance, index, { large: true, dataAction: "take-reward", hideHotkey: true, affordable: true })).join("");
  const relic = reward.relicId ? RELIC_BY_ID[reward.relicId] : null;
  // Honest deck-synergy summary counted from the player's actual deck, so the
  // reward choice reads as deckbuilding rather than three isolated cards.
  const tagCounts = {};
  for (const instance of state.deck) {
    const tag = synergyTag(CARD_BY_ID[instance.cardId]);
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  }
  const synergyLine = Object.keys(tagCounts)
    .filter((tag) => tag !== "Utility")
    .sort((a, b) => tagCounts[b] - tagCounts[a])
    .slice(0, 4)
    .map((tag) => tag + " ×" + tagCounts[tag])
    .join(" · ");
  // Honest content counts, read straight from the game data.
  const contentLine = CARD_DEFS.length + " cards · " + Object.keys(ENEMY_DEFS).length + " foes · " + RELIC_DEFS.length + " relics";
  const rarityCounts = {};
  for (const instance of state.deck) {
    const rarity = CARD_BY_ID[instance.cardId].rarity;
    rarityCounts[rarity] = (rarityCounts[rarity] || 0) + 1;
  }
  const rarityLine = ["starter", "common", "uncommon", "rare"]
    .filter((r) => rarityCounts[r])
    .map((r) => r + " ×" + rarityCounts[r])
    .join(" · ");
  const ownedRelics = state.relics.map((id) => RELIC_BY_ID[id]).filter(Boolean);
  const relicsOwnedHtml = ownedRelics.length
    ? ownedRelics.map((r) => `<span class="owned-relic">${relicIconSvg(r.id, 30)} ${escapeHtml(r.name)}</span>`).join("")
    : '<span class="owned-relic-none">No relics yet — elites and treasure hold them.</span>';
  const deckStrip = state.deck.map((instance) => {
    const def = CARD_BY_ID[instance.cardId];
    return `<span class="deck-tile rarity-tile-${def.rarity}" title="${escapeHtml(cardDisplayName(instance))}">${cardArtSvg(instance.cardId)}<span class="deck-tile-cost">${def.cost}</span></span>`;
  }).join("");
  return `<div class="screen reward-screen has-backdrop">
    <div class="screen-backdrop">${arenaBackdropSvg()}</div>
    ${hudHtml(state)}
    <h2 class="screen-title reward-title">Victory! Choose a reward</h2>
    <p class="screen-subtitle reward-subtitle">+${reward.seedsGained} Seeds collected. Pick 1 card to add to your deck (${state.deck.length} cards), or skip.</p>
    ${synergyLine ? `<p class="deck-synergy">Your deck: ${escapeHtml(synergyLine)}</p>` : ""}
    ${relic ? `<div class="relic-banner"><span class="relic-banner-icon">${relicIconSvg(relic.id, 40)}</span><span><strong>New relic: ${escapeHtml(relic.name)}</strong> — ${escapeHtml(relic.text)}</span></div>` : ""}
    <div class="reward-cards">${cards}</div>
    <div class="deck-strip-panel">
      <div class="deck-strip-head"><span class="deck-strip-title">Your deck (${state.deck.length})</span><span class="deck-strip-meta">${escapeHtml(rarityLine)}</span><span class="content-counts">${escapeHtml(contentLine)}</span></div>
      <div class="deck-strip">${deckStrip}</div>
      <div class="relics-owned"><span class="relics-owned-label">Relics owned:</span> ${relicsOwnedHtml}</div>
    </div>
    <button class="big-button secondary reward-skip" data-action="skip-reward">Skip card</button>
  </div>`;
}
export function restHtml(state) {
  const healAmount = Math.floor(state.playerMaxHp * 0.3);
  const upgradeOptions = state.deck.map((instance, index) => {
    if (instance.upgraded) return "";
    return `<button class="list-button" data-action="rest-upgrade" data-index="${index}">Graft ${escapeHtml(cardDisplayName(instance))} → stronger (+)</button>`;
  }).join("");
  return `<div class="screen rest-screen">
    ${hudHtml(state)}
    <h2 class="screen-title">Rest beneath the iron boughs</h2>
    <p class="screen-subtitle">HP ${state.playerHp}/${state.playerMaxHp}. Choose one:</p>
    <div class="choice-row">
      <button class="big-button" data-action="rest-heal">Rest — heal ${healAmount} HP</button>
    </div>
    <h3 class="section-heading">…or graft (upgrade) one card:</h3>
    <div class="upgrade-list">${upgradeOptions || "<p>Every card is already upgraded.</p>"}</div>
  </div>`;
}
export function buildShopStock(state) {
  const cards = rollRewardCards(state.rng, 3).map((instance) => ({
    instance,
    price: CARD_BY_ID[instance.cardId].rarity === "rare" ? 120 : CARD_BY_ID[instance.cardId].rarity === "uncommon" ? 75 : 50,
    sold: false,
  }));
  return { cards, removePrice: 75, removeUsed: false };
}
export function shopHtml(state) {
  const stock = state.shopStock;
  if (!stock) return `<div class="screen"><p>Shop is closed.</p></div>`;
  const cards = stock.cards.map((item, index) => {
    const afford = state.seeds >= item.price && !item.sold;
    return `<div class="shop-item">${cardHtml(state, item.instance, index, { large: true, hideHotkey: true, affordable: afford })}
      <button class="buy-button" data-action="shop-buy" data-index="${index}" ${afford ? "" : "disabled"}>${item.sold ? "SOLD" : "Buy — " + item.price + " Seeds"}</button></div>`;
  }).join("");
  const removeOptions = state.deck.map((instance, index) => `<button class="list-button" data-action="shop-remove" data-index="${index}" ${state.seeds >= stock.removePrice && !stock.removeUsed ? "" : "disabled"}>Remove ${escapeHtml(cardDisplayName(instance))} (${stock.removePrice} Seeds)</button>`).join("");
  return `<div class="screen shop-screen">
    ${hudHtml(state)}
    <h2 class="screen-title">The Seed Merchant</h2>
    <p class="screen-subtitle">You have ${state.seeds} Seeds. Deck: ${state.deck.length} cards.</p>
    <div class="reward-cards">${cards}</div>
    <h3 class="section-heading">Thin your deck (remove one card):</h3>
    <div class="upgrade-list">${removeOptions}</div>
    <button class="big-button secondary" data-action="leave-shop">Leave shop → Map</button>
  </div>`;
}
export function treasureHtml(state) {
  const relic = state.pendingRelic ? RELIC_BY_ID[state.pendingRelic] : null;
  return `<div class="screen treasure-screen">
    ${hudHtml(state)}
    <h2 class="screen-title">Treasure in the hollow trunk</h2>
    ${relic ? `<div class="relic-banner big"><span class="relic-banner-icon">${relicIconSvg(relic.id, 44)}</span><span><strong>${escapeHtml(relic.name)}</strong><br/>${escapeHtml(relic.text)}</span></div>` : `<p>You found 60 Seeds instead.</p>`}
    <button class="big-button" data-action="take-treasure">Take it → Map</button>
  </div>`;
}
export const EVENT_DEFS = [
  {
    id: "old_well",
    title: "The Brass Well",
    text: "A brass well hums with sap. Drinking might mend you — or rust your joints.",
    choices: [
      { label: "Drink deep (heal 12 HP)", effect: "heal12" },
      { label: "Fill your pouch (+40 Seeds, take 6 damage)", effect: "seeds40hurt6" },
      { label: "Walk away", effect: "nothing" },
    ],
  },
  {
    id: "strange_sapling",
    title: "A Strange Sapling",
    text: "A sapling grows gears instead of leaves. Its fruit pulses with Sap.",
    choices: [
      { label: "Eat the fruit (gain a random card)", effect: "randomcard" },
      { label: "Prune it for parts (+50 Seeds)", effect: "seeds50" },
      { label: "Water it (heal 8 HP)", effect: "heal8" },
    ],
  },
  {
    id: "broken_cart",
    title: "The Broken Cart",
    text: "A merchant cart lies overturned. Helping costs time; looting costs conscience.",
    choices: [
      { label: "Help repair (heal 10 HP, +20 Seeds)", effect: "heal10seeds20" },
      { label: "Take a tool (upgrade a random card)", effect: "upgraderandom" },
      { label: "Leave it", effect: "nothing" },
    ],
  },
];
export function eventHtml(state) {
  const event = state.eventChoice;
  if (!event) return `<div class="screen"><p>Nothing happens.</p></div>`;
  const choices = event.choices.map((choice, index) => `<button class="big-button choice-button" data-action="event-choice" data-index="${index}">${escapeHtml(choice.label)}</button>`).join("");
  return `<div class="screen event-screen">
    ${hudHtml(state)}
    <h2 class="screen-title">${escapeHtml(event.title)}</h2>
    <p class="event-text">${escapeHtml(event.text)}</p>
    ${state.message ? `<p class="event-result">${escapeHtml(state.message)}</p>` : ""}
    <div class="choice-column">${choices}</div>
  </div>`;
}
function runSummaryHtml(state, won) {
  const deckList = state.deck.map((instance) => `<span class="deck-chip">${escapeHtml(cardDisplayName(instance))}</span>`).join("");
  const relicList = state.relics.map((id) => RELIC_BY_ID[id] ? escapeHtml(RELIC_BY_ID[id].name) : id).join(", ") || "none";
  return `<div class="run-summary">
    <div class="summary-grid">
      <div><span class="summary-label">Floors cleared</span><span class="summary-value">${state.floorsCleared}</span></div>
      <div><span class="summary-label">Battles won</span><span class="summary-value">${state.battlesWon}</span></div>
      <div><span class="summary-label">Cards played</span><span class="summary-value">${state.cardsPlayedTotal}</span></div>
      <div><span class="summary-label">Final floor</span><span class="summary-value">${currentFloorNumber(state)}</span></div>
      <div><span class="summary-label">Seeds</span><span class="summary-value">${state.seeds}</span></div>
      <div><span class="summary-label">Relics</span><span class="summary-value small">${relicList}</span></div>
    </div>
    <h3 class="section-heading">Final deck (${state.deck.length} cards)</h3>
    <div class="deck-list">${deckList}</div>
  </div>`;
}
export function victoryHtml(state) {
  return `<div class="screen end-screen victory-screen">
    <h1 class="end-title">THE ORCHARD BLOOMS AGAIN</h1>
    <p class="screen-subtitle">The Heartwood Engine falls silent. New green shoots push through the gears.</p>
    ${runSummaryHtml(state, true)}
    <button class="big-button" data-action="new-run">▶ NEW RUN</button>
  </div>`;
}
export function defeatHtml(state) {
  return `<div class="screen end-screen defeat-screen">
    <h1 class="end-title">THE GARDENER FALLS</h1>
    <p class="screen-subtitle">The machine orchard reclaims another knight. The seeds remember you.</p>
    ${runSummaryHtml(state, false)}
    <button class="big-button" data-action="new-run">▶ NEW RUN</button>
  </div>`;
}
