// Orchard of Iron — main loop, screen routing, and node resolution.
import { createNewRun, gainRelic, randomUnownedRelic } from "./state.js";
import { startCombat, playCard, endPlayerTurn, claimRewardCard, skipReward, canPlayCard } from "./combat.js";
import { combatHtml } from "./render.js";
import { mapHtml } from "./mapview.js";
import { titleHtml, rewardHtml, restHtml, shopHtml, treasureHtml, eventHtml, victoryHtml, defeatHtml, buildShopStock, EVENT_DEFS } from "./ui.js";
import { findNodeById } from "./mapgen.js";
import { makeCardInstance, rollRewardCards } from "./cards.js";
import { attachInputHandlers } from "./input.js";
import { buildShotState, parseShotParam, parseSeedParam, SHOT_SEED } from "./shots.js";
import { sounds } from "./audio.js";
const root = document.getElementById("game-root");
const shotName = parseShotParam(window.location.search);
const seedParam = parseSeedParam(window.location.search);
let state;
let isShotMode = false;
if (shotName) {
  state = buildShotState(shotName);
  isShotMode = true;
  document.body.classList.add("shot-mode");
} else {
  const seed = seedParam !== null ? seedParam : (Date.now() % 2147483647);
  state = createNewRun(seed);
  state.screen = "title";
}
function render() {
  let html = "";
  if (state.screen === "title") html = titleHtml(state);
  else if (state.screen === "map") html = mapHtml(state);
  else if (state.screen === "combat") html = combatHtml(state);
  else if (state.screen === "reward") html = rewardHtml(state);
  else if (state.screen === "rest") html = restHtml(state);
  else if (state.screen === "shop") html = shopHtml(state);
  else if (state.screen === "treasure") html = treasureHtml(state);
  else if (state.screen === "event") html = eventHtml(state);
  else if (state.screen === "victory") html = victoryHtml(state);
  else if (state.screen === "defeat") html = defeatHtml(state);
  else html = titleHtml(state);
  root.innerHTML = html;
  positionFloaters();
}
function positionFloaters() {
  const floaters = root.querySelectorAll(".floater");
  const seenPerTarget = {};
  floaters.forEach((el) => {
    const targetUid = el.getAttribute("data-target");
    let anchor = null;
    if (targetUid === "player") anchor = root.querySelector(".player-side");
    else anchor = root.querySelector(`[data-uid="${targetUid}"]`);
    if (!anchor) return;
    const arena = root.querySelector(".combat-arena");
    if (!arena) return;
    const art = anchor.querySelector(".enemy-art, .player-art") || anchor;
    const aRect = art.getBoundingClientRect();
    const arenaRect = arena.getBoundingClientRect();
    const stackIndex = seenPerTarget[targetUid] || 0;
    seenPerTarget[targetUid] = stackIndex + 1;
    // Upper-right of an enemy sprite, clear of the face; player floaters sit
    // left of the sprite below the turn indicator, and boss floaters drop
    // below the Phase II banner. Stack repeats downward.
    const isBossAnchor = anchor.classList && anchor.classList.contains("enemy-boss");
    el.style.left = (targetUid === "player" ? aRect.left - arenaRect.left + 198 : aRect.right - arenaRect.left - 58) + "px";
    el.style.top = (aRect.top - arenaRect.top + (targetUid === "player" ? 84 : isBossAnchor ? 104 : 12) + stackIndex * 34) + "px";
  });
}
function enterNode(nodeId) {
  const node = findNodeById(state.map, nodeId);
  if (!node) return;
  node.visited = true;
  state.currentNodeId = nodeId;
  state.message = "";
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    startCombat(state, node.type);
  } else if (node.type === "rest") {
    state.screen = "rest";
  } else if (node.type === "shop") {
    state.shopStock = buildShopStock(state);
    state.screen = "shop";
  } else if (node.type === "treasure") {
    state.pendingRelic = randomUnownedRelic(state);
    if (!state.pendingRelic) state.seeds += 60;
    state.screen = "treasure";
  } else if (node.type === "event") {
    state.eventChoice = state.rng.pick(EVENT_DEFS);
    state.screen = "event";
  }
  render();
}
function applyEventEffect(effect) {
  if (effect === "heal12") { state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 12); state.message = "The sap mends your wounds. +12 HP."; }
  else if (effect === "seeds40hurt6") { state.seeds += 40; state.playerHp = Math.max(1, state.playerHp - 6); state.message = "+40 Seeds, but your joints ache (-6 HP)."; }
  else if (effect === "randomcard") { const card = rollRewardCards(state.rng, 1)[0]; state.deck.push(card); state.message = "A new card joins your deck!"; }
  else if (effect === "seeds50") { state.seeds += 50; state.message = "+50 Seeds from spare parts."; }
  else if (effect === "heal8") { state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 8); state.message = "The sapling glows kindly. +8 HP."; }
  else if (effect === "heal10seeds20") { state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 10); state.seeds += 20; state.message = "+10 HP and +20 Seeds. The merchant thanks you."; }
  else if (effect === "upgraderandom") {
    const candidates = state.deck.map((c, i) => ({ c, i })).filter((x) => !x.c.upgraded);
    if (candidates.length) { const pick = state.rng.pick(candidates); state.deck[pick.i].upgraded = true; state.message = "One of your cards was grafted stronger!"; }
    else state.message = "Every card is already grafted.";
  } else state.message = "You move on.";
}
async function selectAndMaybePlay(handIndex) {
  const combat = state.combat;
  const instance = combat.hand[handIndex];
  if (!instance) return;
  const { cardEffectiveStats } = await import("./cards.js");
  const stats = cardEffectiveStats(instance);
  if (stats.target !== "enemy") {
    const result = playCard(state, handIndex, null);
    if (result.ok) render();
    return;
  }
  if (combat.selectedHandIndex === handIndex) {
    const result = playCard(state, handIndex, combat.targetedEnemyUid);
    if (result.ok) render();
    return;
  }
  combat.selectedHandIndex = handIndex;
  sounds.click();
  render();
}
function onAction(action, payload) {
  if (action === "start-run") { sounds.click(); state.screen = "map"; render(); return; }
  if (action === "new-run") {
    const seed = (Date.now() % 2147483647) + Math.floor(Math.random() * 100000);
    state = createNewRun(seed);
    state.screen = "map";
    render();
    return;
  }
  if (action === "choose-node") { sounds.click(); enterNode(payload.node); return; }
  if (action === "select-card") { if (payload.index !== null) selectAndMaybePlay(payload.index); return; }
  if (action === "target-enemy") {
    const combat = state.combat;
    if (!combat) return;
    combat.targetedEnemyUid = payload.uid;
    if (combat.selectedHandIndex >= 0) {
      const result = playCard(state, combat.selectedHandIndex, payload.uid);
      if (result.ok) { render(); return; }
    }
    sounds.click();
    render();
    return;
  }
  if (action === "end-turn") { endPlayerTurn(state); render(); return; }
  if (action === "take-reward") { claimRewardCard(state, payload.index); sounds.reward(); render(); return; }
  if (action === "skip-reward") { skipReward(state); render(); return; }
  if (action === "rest-heal") { state.playerHp = Math.min(state.playerMaxHp, state.playerHp + Math.floor(state.playerMaxHp * 0.3)); sounds.reward(); state.screen = "map"; render(); return; }
  if (action === "rest-upgrade") { if (state.deck[payload.index]) state.deck[payload.index].upgraded = true; sounds.reward(); state.screen = "map"; render(); return; }
  if (action === "shop-buy") {
    const item = state.shopStock.cards[payload.index];
    if (item && !item.sold && state.seeds >= item.price) { state.seeds -= item.price; item.sold = true; state.deck.push(item.instance); sounds.reward(); }
    render();
    return;
  }
  if (action === "shop-remove") {
    if (!state.shopStock.removeUsed && state.seeds >= state.shopStock.removePrice && state.deck[payload.index]) {
      state.seeds -= state.shopStock.removePrice;
      state.shopStock.removeUsed = true;
      state.deck.splice(payload.index, 1);
      sounds.reward();
    }
    render();
    return;
  }
  if (action === "leave-shop") { state.shopStock = null; state.screen = "map"; render(); return; }
  if (action === "take-treasure") { if (state.pendingRelic) gainRelic(state, state.pendingRelic); state.pendingRelic = null; sounds.reward(); state.screen = "map"; render(); return; }
  if (action === "event-choice") {
    const choice = state.eventChoice.choices[payload.index];
    applyEventEffect(choice.effect);
    sounds.reward();
    state.eventChoice = null;
    state.screen = "map";
    render();
    return;
  }
}
attachInputHandlers(root, {
  onAction,
  onSelectCard(handIndex) {
    if (state.screen !== "combat" || !state.combat) return;
    if (state.combat.hand[handIndex]) selectAndMaybePlay(handIndex);
  },
  onEndTurn() { if (state.screen === "combat") { endPlayerTurn(state); render(); } },
  onOpenMap() { if (state.screen === "combat") { /* map is view-only during combat */ } },
  onConfirm() { if (state.screen === "title") { state.screen = "map"; render(); } },
  onCancel() { if (state.combat) { state.combat.selectedHandIndex = -1; render(); } },
});
window.__orchardState = () => state;
window.__orchardRender = render;
window.__orchardEnterNode = enterNode;
render();
// Fade floaters out over time (disabled in shot mode for determinism).
if (!isShotMode) {
  setInterval(() => {
    if (state.combat && state.combat.floaters.length) {
      const now = Date.now();
      const before = state.combat.floaters.length;
      state.combat.floaters = state.combat.floaters.filter((f) => now - f.bornAt < 1400);
      let flashChanged = false;
      for (const enemy of state.combat.enemies) { if (enemy.flashTicks > 0) { enemy.flashTicks -= 1; flashChanged = true; } }
      if (state.combat.floaters.length !== before || flashChanged) render();
    }
  }, 300);
}
