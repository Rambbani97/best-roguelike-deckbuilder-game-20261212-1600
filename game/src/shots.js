// Deterministic screenshot scenes for Orchard of Iron (?shot=combat|map|reward|boss).
import { createNewRun } from "./state.js";
import { startCombat } from "./combat.js";
import { makeCardInstance } from "./cards.js";
import { createEnemyInstance, advanceIntent } from "./enemies.js";
export const SHOT_SEED = 20261212;
function enrichRunForShots(state) {
  state.playerHp = 58;
  state.seeds = 164;
  state.relics = ["brass_nozzle", "thick_bark", "sharp_edge", "rusty_bell"];
  state.deck = state.deck.concat([
    makeCardInstance("thorn_volley"),
    makeCardInstance("seed_scatter"),
    makeCardInstance("sawblade_arc", true),
    makeCardInstance("greenhouse"),
    makeCardInstance("heartwood_saw"),
    makeCardInstance("rust_reaper"),
    makeCardInstance("sap_surge"),
    makeCardInstance("cracked_pot"),
    makeCardInstance("pollen_storm"),
    makeCardInstance("sun_lamp"),
    makeCardInstance("corrode_blade"),
    makeCardInstance("deep_roots"),
    makeCardInstance("vine_lash"),
    makeCardInstance("gear_grinder"),
    makeCardInstance("orchard_wrath"),
  ]);
  state.floorsCleared = 5;
  state.battlesWon = 5;
  state.cardsPlayedTotal = 41;
}
export function buildShotState(shotName) {
  const state = createNewRun(SHOT_SEED);
  enrichRunForShots(state);
  if (shotName === "map") {
    // Walk a coherent path along real edges so the traveled route highlights.
    const byId = {};
    for (const row of state.map.rows) for (const n of row) byId[n.id] = n;
    let node = state.map.rows[0][Math.min(1, state.map.rows[0].length - 1)];
    node.visited = true;
    for (let step = 0; step < 5; step++) {
      const nexts = node.next.map((id) => byId[id]).filter(Boolean);
      if (!nexts.length) break;
      nexts.sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
      node = nexts[0];
      node.visited = true;
    }
    state.currentNodeId = node.id;
    state.screen = "map";
    return state;
  }
  if (shotName === "reward") {
    state.pendingReward = {
      cards: [makeCardInstance("heartwood_saw"), makeCardInstance("pollen_storm"), makeCardInstance("compost_surge")],
      seedsGained: 27,
      relicId: "mending_sap",
    };
    state.screen = "reward";
    return state;
  }
  if (shotName === "boss") {
    startCombat(state, "boss");
    const combat = state.combat;
    combat.turn = 7;
    combat.sap = 3;
    combat.maxSap = 3;
    combat.playerBark = 9;
    combat.playerFertilized = 2;
    combat.firstAttackUsed = true;
    combat.cardsPlayedThisTurn = 1;
    combat.powers = [{ powerId: "greenhouse", amount: 4, name: "Greenhouse" }, { powerId: "sunlamp", amount: 2, name: "Sun Lamp" }];
    const boss = combat.enemies[0];
    // Phase II staging: 63/150 HP (42%) with the cracked red core, the
    // Phase II banner, and the Phase II multi-hit intent 14×2.
    boss.hp = 63;
    boss.phase = 2;
    boss.phase2Triggered = true;
    boss.patternIndex = 1;
    boss.bark = 8;
    boss.fertilized = 2;
    boss.rust = 5;
    boss.cracked = 2;
    boss.intent = { kind: "attack", amount: 14, hits: 2, label: "Attack 14×2" };
    combat.phaseBanner = "PHASE II";
    // Burst + Power hand (deliberately different from the cover's Rust combo):
    // Deep Roots (2, Power), Heartwood Saw (3) selected with a live
    // 42-damage preview, Sap Surge (0) to fund it, Gear Grinder, Mulch Shield.
    combat.hand = [
      makeCardInstance("deep_roots"),
      makeCardInstance("heartwood_saw"),
      makeCardInstance("sap_surge"),
      makeCardInstance("gear_grinder"),
      makeCardInstance("mulch_shield"),
    ];
    combat.drawPile = state.deck.slice(0, 7);
    combat.discardPile = state.deck.slice(7, 11);
    combat.floaters = [{ id: "shot-boss", targetUid: boss.uid, text: "-15", kind: "damage", bornAt: Date.now() }];
    combat.targetedEnemyUid = boss.uid;
    combat.selectedHandIndex = 1;
    state.currentNodeId = state.map.rows[state.map.rows.length - 1][0].id;
    return state;
  }
  // Default: combat cover scene — the Rust combo mid-payoff against three
  // enemies with three different intents. Rust Dust and Bark Plate were just
  // played (floaters + discard); Rust Reaper is selected on the primed target
  // and the live preview shows the lethal payoff.
  startCombat(state, "battle");
  const combat = state.combat;
  combat.enemies = [
    createEnemyInstance("gear_apple", state.rng, 3),
    createEnemyInstance("pumpkin_turret", state.rng, 3),
    createEnemyInstance("spore_shroom", state.rng, 3),
  ];
  combat.enemies[0].hp = 24;
  combat.enemies[0].rust = 6;
  combat.enemies[0].cracked = 2;
  combat.enemies[0].intent = { kind: "attack", amount: 9, label: "Attack 9" };
  combat.enemies[1].hp = 34;
  combat.enemies[1].bark = 6;
  combat.enemies[1].intent = { kind: "charge", label: "Charging…" };
  combat.enemies[2].hp = 26;
  combat.enemies[2].intent = { kind: "debuff", status: "wilted", amount: 1, label: "Apply Wilted" };
  combat.turn = 4;
  combat.sap = 3;
  combat.maxSap = 3;
  combat.playerBark = 5;
  combat.playerFertilized = 1;
  combat.firstAttackUsed = true;
  combat.cardsPlayedThisTurn = 2;
  combat.powers = [{ powerId: "sunlamp", amount: 2, name: "Sun Lamp" }];
  combat.hand = [
    makeCardInstance("sap_surge"),
    makeCardInstance("rust_reaper"),
    makeCardInstance("vine_lash"),
    makeCardInstance("pollen_storm"),
    makeCardInstance("heartwood_saw"),
  ];
  combat.drawPile = state.deck.slice(0, 6);
  combat.discardPile = state.deck.slice(6, 11);
  combat.floaters = [
    { id: "shot-1", targetUid: combat.enemies[0].uid, text: "Rust +4", kind: "status", bornAt: Date.now() },
    { id: "shot-2", targetUid: "player", text: "Bark +5", kind: "block", bornAt: Date.now() },
  ];
  combat.targetedEnemyUid = combat.enemies[0].uid;
  combat.selectedHandIndex = 1;
  state.currentNodeId = state.map.rows[2][0].id;
  return state;
}
export function parseShotParam(search) {
  const params = new URLSearchParams(search || "");
  const shot = params.get("shot");
  if (shot === "combat" || shot === "map" || shot === "reward" || shot === "boss") return shot;
  return null;
}
export function parseSeedParam(search) {
  const params = new URLSearchParams(search || "");
  const raw = params.get("seed");
  if (raw === null) return null;
  const value = parseInt(raw, 10);
  return Number.isFinite(value) ? value : null;
}
