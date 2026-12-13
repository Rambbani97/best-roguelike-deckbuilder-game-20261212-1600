// Enemy definitions and intent patterns for Orchard of Iron.
// Intent kinds: attack | defend | buff | debuff | charge | summon
export const ENEMY_DEFS = {
  gear_apple: {
    id: "gear_apple", name: "Gear Apple", tier: "normal", hpMin: 28, hpMax: 34,
    shape: "apple", bodyColor: "#c94f42", accentColor: "#f2c96b",
    pattern: [
      { kind: "attack", amount: 7, label: "Attack 7" },
      { kind: "attack", amount: 9, label: "Attack 9" },
      { kind: "defend", amount: 6, label: "Gain 6 Bark" },
    ],
  },
  sprinkler_imp: {
    id: "sprinkler_imp", name: "Sprinkler Imp", tier: "normal", hpMin: 24, hpMax: 30,
    shape: "sprinkler", bodyColor: "#5b8fa8", accentColor: "#bfe8f5",
    pattern: [
      { kind: "debuff", status: "wilted", amount: 1, label: "Apply Wilted" },
      { kind: "attack", amount: 6, label: "Attack 6" },
      { kind: "attack", amount: 6, label: "Attack 6" },
    ],
  },
  pumpkin_turret: {
    id: "pumpkin_turret", name: "Pumpkin Turret", tier: "normal", hpMin: 36, hpMax: 44,
    shape: "pumpkin", bodyColor: "#d97c2b", accentColor: "#7a4a1e",
    pattern: [
      { kind: "charge", label: "Charging…" },
      { kind: "attack", amount: 18, label: "Attack 18" },
      { kind: "attack", amount: 8, label: "Attack 8" },
    ],
  },
  vine_snake: {
    id: "vine_snake", name: "Vine Snake", tier: "normal", hpMin: 26, hpMax: 32,
    shape: "vine", bodyColor: "#4d8f3a", accentColor: "#a8d86a",
    pattern: [
      { kind: "attack", amount: 5, hits: 2, label: "Attack 5×2" },
      { kind: "buff", status: "fertilized", amount: 2, label: "Gain Fertilized" },
      { kind: "attack", amount: 8, label: "Attack 8" },
    ],
  },
  watering_can: {
    id: "watering_can", name: "Rogue Watering Can", tier: "normal", hpMin: 30, hpMax: 36,
    shape: "can", bodyColor: "#8a9ba8", accentColor: "#f2c96b",
    pattern: [
      { kind: "defend", amount: 8, label: "Gain 8 Bark" },
      { kind: "attack", amount: 10, label: "Attack 10" },
      { kind: "attack", amount: 7, label: "Attack 7" },
    ],
  },
  berry_bomber: {
    id: "berry_bomber", name: "Berry Bomber", tier: "normal", hpMin: 22, hpMax: 28,
    shape: "berry", bodyColor: "#7a4fa3", accentColor: "#e8a0d8",
    pattern: [
      { kind: "attack", amount: 11, label: "Attack 11" },
      { kind: "debuff", status: "cracked", amount: 1, label: "Apply Cracked" },
      { kind: "attack", amount: 7, label: "Attack 7" },
    ],
  },
  gear_beetle: {
    id: "gear_beetle", name: "Gear Beetle", tier: "normal", hpMin: 26, hpMax: 32,
    shape: "beetle", bodyColor: "#4c5a66", accentColor: "#f2c96b",
    pattern: [
      { kind: "attack", amount: 7, label: "Attack 7" },
      { kind: "defend", amount: 5, label: "Gain 5 Bark" },
      { kind: "attack", amount: 5, hits: 2, label: "Attack 5×2" },
    ],
  },
  spore_shroom: {
    id: "spore_shroom", name: "Spore Shroom", tier: "normal", hpMin: 24, hpMax: 30,
    shape: "shroom", bodyColor: "#c96a8a", accentColor: "#f7ecd2",
    pattern: [
      { kind: "debuff", status: "wilted", amount: 1, label: "Apply Wilted" },
      { kind: "attack", amount: 8, label: "Attack 8" },
      { kind: "buff", status: "fertilized", amount: 2, label: "Gain Fertilized" },
    ],
  },
  bramble_warden: {
    id: "bramble_warden", name: "Bramble Warden", tier: "elite", hpMin: 78, hpMax: 88,
    shape: "bramble", bodyColor: "#3a6b2e", accentColor: "#c94f42",
    growsBark: 5,
    pattern: [
      { kind: "attack", amount: 12, label: "Attack 12" },
      { kind: "defend", amount: 10, label: "Gain 10 Bark" },
      { kind: "attack", amount: 9, hits: 2, label: "Attack 9×2" },
      { kind: "buff", status: "fertilized", amount: 2, label: "Gain Fertilized" },
    ],
  },
  harvest_reaper_bot: {
    id: "harvest_reaper_bot", name: "Harvest Reaper Bot", tier: "elite", hpMin: 70, hpMax: 82,
    shape: "reaper", bodyColor: "#6b5a8a", accentColor: "#f2c96b",
    pattern: [
      { kind: "charge", label: "Charging…" },
      { kind: "attack", amount: 22, label: "Attack 22" },
      { kind: "summon", summonId: "gear_apple", label: "Summon help" },
      { kind: "attack", amount: 10, label: "Attack 10" },
    ],
  },
  clockwork_owl: {
    id: "clockwork_owl", name: "Clockwork Owl", tier: "elite", hpMin: 72, hpMax: 84,
    shape: "owl", bodyColor: "#8a6a3a", accentColor: "#f2c96b",
    pattern: [
      { kind: "charge", label: "Charging…" },
      { kind: "attack", amount: 20, label: "Attack 20" },
      { kind: "debuff", status: "cracked", amount: 1, label: "Apply Cracked" },
      { kind: "attack", amount: 9, hits: 2, label: "Attack 9×2" },
    ],
  },
  heartwood_engine: {
    id: "heartwood_engine", name: "The Heartwood Engine", tier: "boss", hpMin: 150, hpMax: 150,
    shape: "engine", bodyColor: "#8a5a2e", accentColor: "#8fd95e",
    pattern: [
      { kind: "attack", amount: 14, label: "Attack 14" },
      { kind: "defend", amount: 14, label: "Gain 14 Bark" },
      { kind: "charge", label: "Charging…" },
      { kind: "attack", amount: 26, label: "Attack 26" },
      { kind: "summon", summonId: "gear_apple", label: "Summon help" },
      { kind: "attack", amount: 10, hits: 2, label: "Attack 10×2" },
    ],
    // Phase II (at or below half HP): the cracked core attacks in multi-hits,
    // buffs itself, and calls help more aggressively.
    phase2Pattern: [
      { kind: "attack", amount: 14, hits: 2, label: "Attack 14×2" },
      { kind: "buff", status: "fertilized", amount: 3, label: "Gain Fertilized" },
      { kind: "attack", amount: 30, label: "Attack 30" },
      { kind: "debuff", status: "cracked", amount: 1, label: "Apply Cracked" },
      { kind: "attack", amount: 12, hits: 3, label: "Attack 12×3" },
      { kind: "summon", summonId: "gear_beetle", label: "Summon help" },
    ],
  },
};
export const NORMAL_ENEMY_IDS = ["gear_apple", "sprinkler_imp", "pumpkin_turret", "vine_snake", "watering_can", "berry_bomber", "gear_beetle", "spore_shroom"];
export const ELITE_ENEMY_IDS = ["bramble_warden", "harvest_reaper_bot", "clockwork_owl"];
let enemySerial = 0;
export function createEnemyInstance(enemyId, rng, floorNumber) {
  const def = ENEMY_DEFS[enemyId];
  const hpScale = 1 + Math.max(0, floorNumber - 1) * 0.06;
  const hp = Math.round(rng.nextInt(def.hpMin, def.hpMax) * hpScale);
  enemySerial += 1;
  return {
    uid: "enemy-" + enemySerial,
    defId: enemyId,
    name: def.name,
    maxHp: hp,
    hp,
    bark: 0,
    rust: 0,
    cracked: 0,
    wilted: 0,
    fertilized: 0,
    patternIndex: rng.nextInt(0, def.pattern.length - 1),
    intent: null,
    alive: true,
    flashTicks: 0,
    phase: 1,
    phase2Triggered: false,
  };
}
export function bossPhasePattern(enemy) {
  const def = ENEMY_DEFS[enemy.defId];
  if (enemy.phase === 2 && def.phase2Pattern) return def.phase2Pattern;
  return def.pattern;
}
export function advanceIntent(enemy) {
  const pattern = bossPhasePattern(enemy);
  enemy.intent = pattern[enemy.patternIndex % pattern.length];
  enemy.patternIndex += 1;
  return enemy.intent;
}
export function intentDisplay(intent) {
  if (!intent) return { icon: "?", text: "…" };
  if (intent.kind === "attack") {
    const hits = intent.hits || 1;
    return { icon: "⚔", text: hits > 1 ? intent.amount + "×" + hits : String(intent.amount), sub: "ATTACK" };
  }
  if (intent.kind === "defend") return { icon: "🛡", text: String(intent.amount), sub: "BARK" };
  if (intent.kind === "buff") return { icon: "⬆", text: "+" + intent.amount, sub: "BUFF" };
  if (intent.kind === "debuff") return { icon: "⬇", text: intent.status === "wilted" ? "Wilt" : "Crack", sub: "DEBUFF" };
  if (intent.kind === "charge") return { icon: "⚡", text: "!", sub: "CHARGING" };
  if (intent.kind === "summon") return { icon: "➕", text: "HELP", sub: "SUMMON" };
  return { icon: "?", text: "?", sub: "" };
}
