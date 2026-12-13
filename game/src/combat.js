// Turn-based combat logic for Orchard of Iron.
import { HAND_SIZE, BASE_SAP } from "./config.js";
import { cardEffectiveStats, rollRewardCards } from "./cards.js";
import { ENEMY_DEFS, NORMAL_ENEMY_IDS, ELITE_ENEMY_IDS, createEnemyInstance, advanceIntent } from "./enemies.js";
import { hasRelic, currentFloorNumber, randomUnownedRelic, gainRelic } from "./state.js";
import { sounds } from "./audio.js";
export function startCombat(state, nodeType) {
  const rng = state.rng;
  const floor = currentFloorNumber(state);
  let enemyIds = [];
  if (nodeType === "boss") enemyIds = ["heartwood_engine"];
  else if (nodeType === "elite") enemyIds = [rng.pick(ELITE_ENEMY_IDS)];
  else {
    const count = floor <= 2 ? rng.nextInt(1, 2) : rng.nextInt(1, 3);
    for (let i = 0; i < count; i++) enemyIds.push(rng.pick(NORMAL_ENEMY_IDS));
  }
  const enemies = enemyIds.map((id) => createEnemyInstance(id, rng, floor));
  for (const enemy of enemies) {
    advanceIntent(enemy);
    if (hasRelic(state, "rusty_bell")) enemy.rust += 2;
  }
  const drawPile = rng.shuffle(state.deck.slice());
  state.combat = {
    nodeType,
    enemies,
    drawPile,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    sap: BASE_SAP,
    maxSap: BASE_SAP,
    playerBark: hasRelic(state, "thick_bark") ? 6 : 0,
    playerFertilized: hasRelic(state, "iron_gloves") ? 1 : 0,
    playerCracked: 0,
    playerWilted: 0,
    powers: [],
    turn: 1,
    cardsPlayedThisTurn: 0,
    firstCardFreeUsed: false,
    firstAttackUsed: false,
    selectedHandIndex: -1,
    targetedEnemyUid: enemies[0] ? enemies[0].uid : null,
    floaters: [],
    phaseBanner: null,
    log: [],
    phase: "player",
    victory: false,
    defeat: false,
  };
  beginPlayerTurn(state, true);
  state.screen = "combat";
  return state.combat;
}
export function effectiveCardCost(state, instance) {
  const combat = state.combat;
  const stats = cardEffectiveStats(instance);
  if (hasRelic(state, "first_sprout") && combat && !combat.firstCardFreeUsed && combat.turn >= 1 && combat.cardsPlayedThisTurn === 0 && combat._combatCardsPlayed === 0) return 0;
  return stats.cost;
}
export function drawCards(state, count) {
  const combat = state.combat;
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = state.rng.shuffle(combat.discardPile.slice());
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}
function beginPlayerTurn(state, isFirstTurn) {
  const combat = state.combat;
  combat.phase = "player";
  combat.cardsPlayedThisTurn = 0;
  combat.firstAttackUsed = false;
  if (isFirstTurn) combat._combatCardsPlayed = 0;
  let sap = BASE_SAP;
  if (isFirstTurn && hasRelic(state, "brass_nozzle")) sap += 1;
  combat.maxSap = sap;
  combat.sap = sap;
  if (!isFirstTurn) combat.playerBark = 0;
  for (const power of combat.powers) {
    if (power.powerId === "greenhouse") combat.playerBark += power.amount;
  }
  let drawCount = HAND_SIZE;
  if (isFirstTurn && hasRelic(state, "wide_brim")) drawCount += 1;
  drawCards(state, drawCount);
  combat.selectedHandIndex = -1;
}
function addFloater(state, targetUid, text, kind) {
  state.combat.floaters.push({ id: Math.random().toString(36).slice(2), targetUid, text, kind: kind || "damage", bornAt: Date.now() });
}
// Boss Phase II: at or below half HP the Heartwood Engine cracks open once,
// gains Bark and Fertilized, and switches to its Phase II intent pattern.
export function checkBossPhaseTransition(state, enemy) {
  const def = ENEMY_DEFS[enemy.defId];
  if (!def || def.tier !== "boss" || !enemy.alive || enemy.phase2Triggered) return false;
  if (enemy.hp > enemy.maxHp / 2) return false;
  enemy.phase = 2;
  enemy.phase2Triggered = true;
  enemy.patternIndex = 0;
  enemy.bark += 8;
  enemy.fertilized += 2;
  advanceIntent(enemy);
  state.combat.phaseBanner = "PHASE II";
  addFloater(state, enemy.uid, "PHASE II!", "kill");
  sounds.phaseShift();
  return true;
}
function applyDamageToEnemy(state, enemy, rawDamage, sourceLabel) {
  const combat = state.combat;
  let damage = rawDamage;
  if (enemy.cracked > 0) damage = Math.floor(damage * 1.5);
  let remaining = damage;
  if (enemy.bark > 0) {
    const absorbed = Math.min(enemy.bark, remaining);
    enemy.bark -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) addFloater(state, enemy.uid, "Bark " + absorbed, "block");
  }
  if (remaining > 0) {
    enemy.hp -= remaining;
    addFloater(state, enemy.uid, "-" + remaining, "damage");
    enemy.flashTicks = 6;
    sounds.hit();
  }
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.hp = 0;
    enemy.alive = false;
    addFloater(state, enemy.uid, "PRUNED!", "kill");
  } else {
    checkBossPhaseTransition(state, enemy);
  }
  return damage;
}
function applyDamageToPlayer(state, rawDamage) {
  const combat = state.combat;
  let damage = rawDamage;
  if (combat.playerCracked > 0) damage = Math.floor(damage * 1.5);
  let remaining = damage;
  if (combat.playerBark > 0) {
    const absorbed = Math.min(combat.playerBark, remaining);
    combat.playerBark -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) addFloater(state, "player", "Bark " + absorbed, "block");
  }
  if (remaining > 0) {
    state.playerHp -= remaining;
    addFloater(state, "player", "-" + remaining, "damage");
    sounds.hurt();
  }
  if (state.playerHp <= 0) {
    state.playerHp = 0;
    combat.defeat = true;
    combat.phase = "ended";
  }
  return damage;
}
function livingEnemies(state) {
  return state.combat.enemies.filter((e) => e.alive);
}
function checkCombatEnd(state) {
  const combat = state.combat;
  if (combat.defeat) return true;
  if (livingEnemies(state).length === 0) {
    combat.victory = true;
    combat.phase = "ended";
    return true;
  }
  return false;
}
export function canPlayCard(state, handIndex) {
  const combat = state.combat;
  if (!combat || combat.phase !== "player") return false;
  const instance = combat.hand[handIndex];
  if (!instance) return false;
  return combat.sap >= effectiveCardCost(state, instance);
}
export function playCard(state, handIndex, targetUid) {
  const combat = state.combat;
  if (!combat || combat.phase !== "player") return { ok: false, reason: "not-player-turn" };
  const instance = combat.hand[handIndex];
  if (!instance) return { ok: false, reason: "no-card" };
  const stats = cardEffectiveStats(instance);
  const cost = effectiveCardCost(state, instance);
  if (combat.sap < cost) return { ok: false, reason: "not-enough-sap" };
  let target = null;
  if (stats.target === "enemy") {
    target = combat.enemies.find((e) => e.uid === (targetUid || combat.targetedEnemyUid) && e.alive) || livingEnemies(state)[0];
    if (!target) return { ok: false, reason: "no-target" };
  }
  combat.sap -= cost;
  if (hasRelic(state, "first_sprout") && combat._combatCardsPlayed === 0) combat.firstCardFreeUsed = true;
  combat._combatCardsPlayed += 1;
  combat.cardsPlayedThisTurn += 1;
  state.cardsPlayedTotal += 1;
  combat.hand.splice(handIndex, 1);
  combat.selectedHandIndex = -1;
  sounds.playCard();
  const powerBonus = combat.powers.filter((p) => p.powerId === "sunlamp").reduce((sum, p) => sum + p.amount, 0);
  const isAttack = stats.kind === "attack";
  let killedAny = false;
  function dealHits(enemy) {
    const hits = stats.hits || 1;
    let perHit = (stats.damage || 0) + combat.playerFertilized + powerBonus;
    if (stats.perRust) perHit += stats.perRust * enemy.rust;
    if (isAttack && hasRelic(state, "sharp_edge") && !combat.firstAttackUsed) perHit += 3;
    for (let h = 0; h < hits; h++) {
      if (!enemy.alive) break;
      const wasAlive = enemy.alive;
      applyDamageToEnemy(state, enemy, perHit, stats.name);
      if (wasAlive && !enemy.alive) killedAny = true;
    }
    if (stats.rust && enemy.alive) { enemy.rust += stats.rust; addFloater(state, enemy.uid, "Rust +" + stats.rust, "status"); }
    if (stats.cracked && enemy.alive) { enemy.cracked += stats.cracked; addFloater(state, enemy.uid, "Cracked +" + stats.cracked, "status"); }
    if (stats.wilted && enemy.alive) { enemy.wilted += stats.wilted; addFloater(state, enemy.uid, "Wilted +" + stats.wilted, "status"); }
  }
  if (stats.target === "enemy" && target) dealHits(target);
  else if (stats.target === "all") { for (const enemy of livingEnemies(state)) dealHits(enemy); }
  if (isAttack) combat.firstAttackUsed = true;
  if (stats.block) { combat.playerBark += stats.block; addFloater(state, "player", "Bark +" + stats.block, "block"); sounds.block(); }
  if (stats.sap) { combat.sap += stats.sap; addFloater(state, "player", "Sap +" + stats.sap, "sap"); }
  if (stats.draw) drawCards(state, stats.draw);
  if (stats.fertilized) { combat.playerFertilized += stats.fertilized; addFloater(state, "player", "Fertilized +" + stats.fertilized, "status"); }
  if (stats.heal) { state.playerHp = Math.min(state.playerMaxHp, state.playerHp + stats.heal); addFloater(state, "player", "+" + stats.heal + " HP", "heal"); }
  if (stats.kind === "power" && stats.power) {
    const amount = stats.powerAmount || (stats.power === "greenhouse" ? 4 : stats.power === "sunlamp" ? 2 : 2);
    combat.powers.push({ powerId: stats.power, amount, name: stats.name });
    addFloater(state, "player", stats.name + " active!", "status");
  }
  if (killedAny && (stats.killSap || stats.killDraw)) {
    if (stats.killSap) combat.sap += stats.killSap;
    if (stats.killDraw) drawCards(state, stats.killDraw);
    addFloater(state, "player", "Harvest bonus!", "heal");
  }
  if (stats.exhaust) combat.exhaustPile.push(instance);
  else if (stats.kind !== "power") combat.discardPile.push(instance);
  if (checkCombatEnd(state)) finishCombatVictory(state);
  return { ok: true };
}
function executeEnemyIntent(state, enemy) {
  const combat = state.combat;
  const intent = enemy.intent;
  if (!intent || !enemy.alive) return;
  const def = ENEMY_DEFS[enemy.defId];
  if (def.growsBark) enemy.bark += def.growsBark;
  if (intent.kind === "attack") {
    let amount = intent.amount + enemy.fertilized;
    if (enemy.wilted > 0) amount = Math.floor(amount * 0.75);
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      applyDamageToPlayer(state, amount);
      if (combat.defeat) return;
    }
  } else if (intent.kind === "defend") {
    enemy.bark += intent.amount;
    addFloater(state, enemy.uid, "Bark +" + intent.amount, "block");
  } else if (intent.kind === "buff") {
    enemy.fertilized += intent.amount;
    addFloater(state, enemy.uid, "Fertilized +" + intent.amount, "status");
  } else if (intent.kind === "debuff") {
    if (intent.status === "wilted") combat.playerWilted += intent.amount;
    if (intent.status === "cracked") combat.playerCracked += intent.amount;
    addFloater(state, "player", intent.status === "wilted" ? "Wilted!" : "Cracked!", "status");
  } else if (intent.kind === "summon") {
    if (livingEnemies(state).length < 3) {
      const summoned = createEnemyInstance(intent.summonId, state.rng, currentFloorNumber(state));
      advanceIntent(summoned);
      combat.enemies.push(summoned);
      addFloater(state, summoned.uid, "Summoned!", "status");
    }
  }
  advanceIntent(enemy);
}
export function endPlayerTurn(state) {
  const combat = state.combat;
  if (!combat || combat.phase !== "player") return { ok: false };
  combat.phase = "enemy";
  for (const power of combat.powers) {
    if (power.powerId === "deeproots") {
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + power.amount);
      addFloater(state, "player", "+" + power.amount + " HP", "heal");
    }
  }
  // Rust ticks at start of enemy phase.
  for (const enemy of livingEnemies(state)) {
    if (enemy.rust > 0) {
      enemy.hp -= enemy.rust;
      addFloater(state, enemy.uid, "Rust -" + enemy.rust, "damage");
      enemy.rust = Math.max(0, enemy.rust - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; enemy.alive = false; addFloater(state, enemy.uid, "PRUNED!", "kill"); }
      else checkBossPhaseTransition(state, enemy);
    }
  }
  if (checkCombatEnd(state)) { finishCombatVictory(state); return { ok: true }; }
  for (const enemy of livingEnemies(state)) {
    executeEnemyIntent(state, enemy);
    if (combat.defeat) break;
  }
  if (combat.defeat) {
    state.runOver = true;
    state.runWon = false;
    state.screen = "defeat";
    sounds.lose();
    return { ok: true };
  }
  if (checkCombatEnd(state)) { finishCombatVictory(state); return { ok: true }; }
  for (const enemy of combat.enemies) {
    if (enemy.cracked > 0) enemy.cracked -= 1;
    if (enemy.wilted > 0) enemy.wilted -= 1;
  }
  if (combat.playerCracked > 0) combat.playerCracked -= 1;
  if (combat.playerWilted > 0) combat.playerWilted -= 1;
  combat.discardPile.push.apply(combat.discardPile, combat.hand);
  combat.hand = [];
  combat.turn += 1;
  beginPlayerTurn(state, false);
  return { ok: true };
}
function finishCombatVictory(state) {
  const combat = state.combat;
  if (!combat.victory) return;
  state.battlesWon += 1;
  state.floorsCleared += 1;
  let seedsGained = combat.nodeType === "elite" ? 45 : combat.nodeType === "boss" ? 120 : state.rng.nextInt(15, 30);
  if (hasRelic(state, "seed_pouch")) seedsGained += 25;
  state.seeds += seedsGained;
  if (hasRelic(state, "mending_sap")) state.playerHp = Math.min(state.playerMaxHp, state.playerHp + 3);
  sounds.win();
  if (combat.nodeType === "boss") {
    state.runWon = true;
    state.runOver = true;
    state.screen = "victory";
    return;
  }
  state.pendingReward = {
    cards: rollRewardCards(state.rng, 3),
    seedsGained,
    relicId: combat.nodeType === "elite" ? randomUnownedRelic(state) : null,
  };
  state.screen = "reward";
}
export function claimRewardCard(state, rewardIndex) {
  if (!state.pendingReward) return false;
  if (rewardIndex >= 0 && state.pendingReward.cards[rewardIndex]) {
    state.deck.push(state.pendingReward.cards[rewardIndex]);
  }
  if (state.pendingReward.relicId) gainRelic(state, state.pendingReward.relicId);
  state.pendingReward = null;
  state.screen = "map";
  return true;
}
export function skipReward(state) {
  if (!state.pendingReward) return false;
  if (state.pendingReward.relicId) gainRelic(state, state.pendingReward.relicId);
  state.pendingReward = null;
  state.screen = "map";
  return true;
}
