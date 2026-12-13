// Card definitions for Orchard of Iron.
// kind: attack | skill | power. target: enemy | all | self | none
// Effects are resolved in combat.js from these fields.
export const CARD_DEFS = [
  { id: "pruning_shear", name: "Pruning Shear", cost: 1, kind: "attack", target: "enemy", rarity: "starter", icon: "✂", damage: 6, text: "Deal 6 damage.", up: { damage: 9, text: "Deal 9 damage." } },
  { id: "bark_plate", name: "Bark Plate", cost: 1, kind: "skill", target: "self", rarity: "starter", icon: "🛡", block: 5, text: "Gain 5 Bark.", up: { block: 8, text: "Gain 8 Bark." } },
  { id: "thorn_volley", name: "Thorn Volley", cost: 1, kind: "attack", target: "enemy", rarity: "common", icon: "🌵", damage: 4, hits: 2, text: "Deal 4 damage twice.", up: { damage: 6, text: "Deal 6 damage twice." } },
  { id: "iron_trellis", name: "Iron Trellis", cost: 1, kind: "skill", target: "self", rarity: "common", icon: "🧱", block: 8, text: "Gain 8 Bark.", up: { block: 12, text: "Gain 12 Bark." } },
  { id: "seed_scatter", name: "Seed Scatter", cost: 1, kind: "attack", target: "all", rarity: "common", icon: "🌰", damage: 5, text: "Deal 5 damage to ALL enemies.", up: { damage: 8, text: "Deal 8 damage to ALL enemies." } },
  { id: "rust_dust", name: "Rust Dust", cost: 1, kind: "skill", target: "enemy", rarity: "common", icon: "🍂", rust: 4, text: "Apply 4 Rust. Rust deals damage each turn.", up: { rust: 6, text: "Apply 6 Rust." } },
  { id: "cracked_pot", name: "Cracked Pot", cost: 1, kind: "skill", target: "enemy", rarity: "common", icon: "🏺", cracked: 2, text: "Apply 2 Cracked (+50% damage taken).", up: { cracked: 3, text: "Apply 3 Cracked." } },
  { id: "vine_lash", name: "Vine Lash", cost: 1, kind: "attack", target: "enemy", rarity: "common", icon: "🌿", damage: 3, hits: 3, text: "Deal 3 damage 3 times.", up: { damage: 4, text: "Deal 4 damage 3 times." } },
  { id: "mulch_shield", name: "Mulch Shield", cost: 1, kind: "skill", target: "self", rarity: "common", icon: "🍂", block: 7, fertilized: 1, text: "Gain 7 Bark. Gain 1 Fertilized.", up: { block: 10, fertilized: 2, text: "Gain 10 Bark. Gain 2 Fertilized." } },
  { id: "wilt_spray", name: "Wilt Spray", cost: 0, kind: "skill", target: "enemy", rarity: "common", icon: "💧", wilted: 2, text: "Apply 2 Wilted. Wilted enemies deal 25% less damage.", up: { wilted: 3, text: "Apply 3 Wilted." } },
  { id: "sap_tap", name: "Sap Tap", cost: 0, kind: "skill", target: "self", rarity: "common", icon: "🫧", sap: 1, draw: 1, text: "Gain 1 Sap. Draw 1 card.", up: { sap: 1, draw: 2, text: "Gain 1 Sap. Draw 2 cards." } },
  { id: "quick_graft", name: "Quick Graft", cost: 1, kind: "skill", target: "self", rarity: "common", icon: "🌱", draw: 2, text: "Draw 2 cards.", up: { draw: 3, text: "Draw 3 cards." } },
  { id: "hedge_wall", name: "Hedge Wall", cost: 2, kind: "skill", target: "self", rarity: "common", icon: "🌿", block: 11, text: "Gain 11 Bark.", up: { block: 15, text: "Gain 15 Bark." } },
  { id: "sawblade_arc", name: "Sawblade Arc", cost: 2, kind: "attack", target: "enemy", rarity: "uncommon", icon: "⚙", damage: 14, text: "Deal 14 damage.", up: { damage: 19, text: "Deal 19 damage." } },
  { id: "bramble_burst", name: "Bramble Burst", cost: 2, kind: "attack", target: "all", rarity: "uncommon", icon: "💥", damage: 9, text: "Deal 9 damage to ALL enemies.", up: { damage: 13, text: "Deal 13 damage to ALL enemies." } },
  { id: "corrode_blade", name: "Corrode Blade", cost: 1, kind: "attack", target: "enemy", rarity: "uncommon", icon: "🗡", damage: 5, rust: 3, text: "Deal 5 damage. Apply 3 Rust.", up: { damage: 8, rust: 4, text: "Deal 8 damage. Apply 4 Rust." } },
  { id: "rust_reaper", name: "Rust Reaper", cost: 1, kind: "attack", target: "enemy", rarity: "uncommon", icon: "☠", damage: 4, perRust: 2, text: "Deal 4, plus 2 per Rust on target.", up: { damage: 6, perRust: 3, text: "Deal 6, plus 3 per Rust." } },
  { id: "harvest_strike", name: "Harvest Strike", cost: 1, kind: "attack", target: "enemy", rarity: "uncommon", icon: "🌾", damage: 8, killSap: 1, killDraw: 1, text: "Deal 8 damage. If this kills, gain 1 Sap and draw 1.", up: { damage: 12, text: "Deal 12 damage. If this kills, gain 1 Sap and draw 1." } },
  { id: "fertilizer", name: "Fertilizer", cost: 1, kind: "skill", target: "self", rarity: "uncommon", icon: "✨", fertilized: 2, text: "Gain 2 Fertilized. Fertilized adds damage to attacks.", up: { fertilized: 3, text: "Gain 3 Fertilized." } },
  { id: "rain_barrel", name: "Rain Barrel", cost: 1, kind: "skill", target: "self", rarity: "uncommon", icon: "🌧", block: 6, draw: 1, text: "Gain 6 Bark. Draw 1 card.", up: { block: 9, draw: 1, text: "Gain 9 Bark. Draw 1 card." } },
  { id: "sap_surge", name: "Sap Surge", cost: 0, kind: "skill", target: "self", rarity: "uncommon", icon: "⚡", sap: 2, exhaust: true, text: "Gain 2 Sap. Compost.", up: { sap: 3, text: "Gain 3 Sap. Compost." } },
  { id: "gear_grinder", name: "Gear Grinder", cost: 2, kind: "attack", target: "enemy", rarity: "uncommon", icon: "⚙", damage: 6, hits: 2, rust: 2, text: "Deal 6 damage twice. Apply 2 Rust.", up: { damage: 8, rust: 3, text: "Deal 8 damage twice. Apply 3 Rust." } },
  { id: "bramble_snare", name: "Bramble Snare", cost: 1, kind: "skill", target: "enemy", rarity: "uncommon", icon: "🪤", wilted: 2, cracked: 1, text: "Apply 2 Wilted and 1 Cracked.", up: { wilted: 3, cracked: 2, text: "Apply 3 Wilted and 2 Cracked." } },
  { id: "field_dressing", name: "Field Dressing", cost: 1, kind: "skill", target: "self", rarity: "uncommon", icon: "❤", heal: 6, exhaust: true, text: "Heal 6 HP. Compost.", up: { heal: 10, text: "Heal 10 HP. Compost." } },
  { id: "compost_surge", name: "Compost Surge", cost: 2, kind: "skill", target: "self", rarity: "rare", icon: "♻", block: 10, draw: 2, sap: 1, exhaust: true, text: "Gain 10 Bark, 1 Sap. Draw 2. Compost.", up: { block: 14, draw: 3, text: "Gain 14 Bark, 1 Sap. Draw 3. Compost." } },
  { id: "greenhouse", name: "Greenhouse", cost: 2, kind: "power", target: "self", rarity: "rare", icon: "🏡", power: "greenhouse", text: "Power: at start of your turn, gain 4 Bark.", up: { text: "Power: at start of your turn, gain 6 Bark.", powerAmount: 6 } },
  { id: "sun_lamp", name: "Sun Lamp", cost: 1, kind: "power", target: "self", rarity: "rare", icon: "☀", power: "sunlamp", text: "Power: your attacks deal +2 damage.", up: { text: "Power: your attacks deal +3 damage.", powerAmount: 3 } },
  { id: "heartwood_saw", name: "Heartwood Saw", cost: 3, kind: "attack", target: "enemy", rarity: "rare", icon: "🪚", damage: 24, text: "Deal 24 damage.", up: { damage: 32, text: "Deal 32 damage." } },
  { id: "pollen_storm", name: "Pollen Storm", cost: 2, kind: "attack", target: "all", rarity: "rare", icon: "🌪", damage: 7, rust: 3, text: "Deal 7 to ALL enemies. Apply 3 Rust.", up: { damage: 10, rust: 4, text: "Deal 10 to ALL. Apply 4 Rust." } },
  { id: "deep_roots", name: "Deep Roots", cost: 2, kind: "power", target: "self", rarity: "rare", icon: "🌳", power: "deeproots", text: "Power: at end of your turn, heal 2 HP.", up: { text: "Power: at end of your turn, heal 3 HP.", powerAmount: 3 } },
  { id: "orchard_wrath", name: "Orchard Wrath", cost: 2, kind: "attack", target: "enemy", rarity: "rare", icon: "🔥", damage: 10, perRust: 3, text: "Deal 10 damage, plus 3 per Rust.", up: { damage: 13, perRust: 4, text: "Deal 13 damage, plus 4 per Rust." } },
  { id: "second_spring", name: "Second Spring", cost: 1, kind: "skill", target: "self", rarity: "rare", icon: "💧", heal: 4, draw: 2, exhaust: true, text: "Heal 4 HP. Draw 2 cards. Compost.", up: { heal: 7, text: "Heal 7 HP. Draw 2 cards. Compost." } },
];
export const CARD_BY_ID = {};
for (const def of CARD_DEFS) CARD_BY_ID[def.id] = def;
export function makeCardInstance(cardId, upgraded) {
  return { cardId, upgraded: !!upgraded };
}
export function cardDisplayName(instance) {
  const def = CARD_BY_ID[instance.cardId];
  return def.name + (instance.upgraded ? "+" : "");
}
export function cardEffectiveStats(instance) {
  const def = CARD_BY_ID[instance.cardId];
  if (!instance.upgraded) return def;
  return Object.assign({}, def, def.up || {});
}
export function startingDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCardInstance("pruning_shear"));
  for (let i = 0; i < 4; i++) deck.push(makeCardInstance("bark_plate"));
  deck.push(makeCardInstance("rust_dust"));
  return deck;
}
export function rewardPoolIds() {
  return CARD_DEFS.filter((c) => c.rarity !== "starter").map((c) => c.id);
}
export function rollRewardCards(rng, count) {
  const pool = rewardPoolIds();
  const weighted = [];
  for (const id of pool) {
    const r = CARD_BY_ID[id].rarity;
    const w = r === "rare" ? 2 : r === "uncommon" ? 4 : 6;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = [];
  const used = new Set();
  let guard = 0;
  while (chosen.length < count && guard < 200) {
    guard++;
    const id = rng.pick(weighted);
    if (used.has(id)) continue;
    used.add(id);
    chosen.push(makeCardInstance(id, false));
  }
  return chosen;
}
export const RELIC_DEFS = [
  { id: "brass_nozzle", name: "Brass Nozzle", icon: "🔩", text: "Gain +1 Sap on the first turn of each combat." },
  { id: "seed_pouch", name: "Seed Pouch", icon: "👝", text: "Gain 25 extra Seeds after each battle." },
  { id: "mending_sap", name: "Mending Sap", icon: "🧴", text: "Heal 3 HP after each battle won." },
  { id: "first_sprout", name: "First Sprout", icon: "🌱", text: "The first card you play each combat costs 0 Sap." },
  { id: "thick_bark", name: "Thick Bark Charm", icon: "🪵", text: "Start each combat with 6 Bark." },
  { id: "sharp_edge", name: "Sharpened Edge", icon: "🔪", text: "Your first attack each turn deals +3 damage." },
  { id: "wide_brim", name: "Wide-Brim Hat", icon: "👒", text: "Draw +1 card on the first turn of each combat." },
  { id: "rusty_bell", name: "Rusty Bell", icon: "🔔", text: "Enemies start each combat with 2 Rust." },
  { id: "iron_gloves", name: "Iron Gloves", icon: "🧤", text: "Gain 1 Fertilized at the start of each combat." },
];
export const RELIC_BY_ID = {};
for (const r of RELIC_DEFS) RELIC_BY_ID[r.id] = r;
