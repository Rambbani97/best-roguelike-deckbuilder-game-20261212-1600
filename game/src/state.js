// Run state for Orchard of Iron.
import { PLAYER_MAX_HP, STARTING_SEEDS } from "./config.js";
import { createRng } from "./random.js";
import { startingDeck } from "./cards.js";
import { generateRunMap } from "./mapgen.js";
export function createNewRun(seed) {
  const rng = createRng(seed);
  const map = generateRunMap(rng);
  return {
    seed,
    rng,
    screen: "title",
    playerHp: PLAYER_MAX_HP,
    playerMaxHp: PLAYER_MAX_HP,
    seeds: STARTING_SEEDS,
    deck: startingDeck(),
    relics: [],
    map,
    currentNodeId: null,
    floorsCleared: 0,
    cardsPlayedTotal: 0,
    battlesWon: 0,
    combat: null,
    pendingReward: null,
    pendingRelic: null,
    shopStock: null,
    eventChoice: null,
    message: "",
    runWon: false,
    runOver: false,
  };
}
export function currentFloorNumber(state) {
  if (!state.currentNodeId) return 1;
  const match = /^r(\d+)c/.exec(state.currentNodeId);
  return match ? parseInt(match[1], 10) + 1 : 1;
}
export function hasRelic(state, relicId) {
  return state.relics.includes(relicId);
}
export function gainRelic(state, relicId) {
  if (!state.relics.includes(relicId)) state.relics.push(relicId);
}
export function randomUnownedRelic(state) {
  const all = ["brass_nozzle", "seed_pouch", "mending_sap", "first_sprout", "thick_bark", "sharp_edge", "wide_brim", "rusty_bell", "iron_gloves"];
  const unowned = all.filter((id) => !state.relics.includes(id));
  if (!unowned.length) return null;
  return state.rng.pick(unowned);
}
