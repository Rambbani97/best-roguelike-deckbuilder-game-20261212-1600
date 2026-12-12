// Combat rendering for Orchard of Iron (DOM + inline SVG).
import { CARD_BY_ID, RELIC_BY_ID, cardEffectiveStats, cardDisplayName } from "./cards.js";
import { ENEMY_DEFS, intentDisplay } from "./enemies.js";
import { effectiveCardCost } from "./combat.js";
import { currentFloorNumber } from "./state.js";
import { RARITY_COLORS } from "./config.js";
function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
export function enemySvg(enemy, size) {
  const def = ENEMY_DEFS[enemy.defId];
  const body = def.bodyColor;
  const accent = def.accentColor;
  const s = size || 150;
  let inner = "";
  if (def.shape === "apple") {
    inner = `<circle cx="75" cy="88" r="48" fill="${body}"/><circle cx="75" cy="88" r="30" fill="none" stroke="${accent}" stroke-width="7" stroke-dasharray="10 7"/><circle cx="75" cy="88" r="10" fill="${accent}"/><path d="M75 42 Q84 22 102 18" stroke="#3a6b2e" stroke-width="7" fill="none"/><ellipse cx="104" cy="20" rx="14" ry="7" fill="#5fae3f"/><circle cx="60" cy="80" r="6" fill="#241a12"/><circle cx="90" cy="80" r="6" fill="#241a12"/><path d="M62 102 Q75 110 88 102" stroke="#241a12" stroke-width="5" fill="none"/>`;
  } else if (def.shape === "pumpkin") {
    inner = `<ellipse cx="75" cy="92" rx="56" ry="44" fill="${body}"/><ellipse cx="75" cy="92" rx="34" ry="44" fill="none" stroke="${accent}" stroke-width="5"/><rect x="66" y="34" width="18" height="18" rx="4" fill="#3a6b2e"/><circle cx="75" cy="86" r="16" fill="#241a12"/><circle cx="75" cy="86" r="8" fill="${accent}"/><rect x="60" y="112" width="30" height="10" rx="5" fill="#241a12"/>`;
  } else if (def.shape === "sprinkler") {
    inner = `<rect x="52" y="78" width="46" height="52" rx="10" fill="${body}"/><rect x="68" y="46" width="14" height="34" fill="${accent}"/><circle cx="75" cy="42" r="12" fill="${accent}"/><path d="M40 30 Q30 14 20 24 M110 30 Q120 14 130 24 M75 22 Q75 6 66 2" stroke="${accent}" stroke-width="5" fill="none"/><circle cx="64" cy="98" r="5" fill="#241a12"/><circle cx="86" cy="98" r="5" fill="#241a12"/>`;
  } else if (def.shape === "vine") {
    inner = `<path d="M30 130 Q30 70 70 78 Q115 86 108 50" stroke="${body}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="110" cy="44" r="18" fill="${body}"/><circle cx="104" cy="40" r="4" fill="#241a12"/><path d="M124 48 L140 44" stroke="#c94f42" stroke-width="4"/><ellipse cx="52" cy="92" rx="14" ry="7" fill="${accent}"/><ellipse cx="88" cy="70" rx="12" ry="6" fill="${accent}"/>`;
  } else if (def.shape === "can") {
    inner = `<rect x="44" y="58" width="62" height="72" rx="12" fill="${body}"/><path d="M106 76 L132 60 L138 74 L112 92" fill="${accent}"/><path d="M52 58 Q75 34 98 58" stroke="${accent}" stroke-width="7" fill="none"/><circle cx="64" cy="88" r="6" fill="#241a12"/><circle cx="88" cy="88" r="6" fill="#241a12"/><rect x="62" y="108" width="26" height="8" rx="4" fill="#241a12"/>`;
  } else if (def.shape === "berry") {
    inner = `<circle cx="75" cy="92" r="44" fill="${body}"/><circle cx="58" cy="76" r="10" fill="${accent}" opacity="0.7"/><circle cx="92" cy="104" r="8" fill="${accent}" opacity="0.7"/><path d="M75 50 L75 34 M75 34 L92 26" stroke="#3a6b2e" stroke-width="6"/><circle cx="62" cy="90" r="6" fill="#241a12"/><circle cx="88" cy="90" r="6" fill="#241a12"/><path d="M60 112 L90 112" stroke="#241a12" stroke-width="5"/>`;
  } else if (def.shape === "bramble") {
    inner = `<circle cx="75" cy="92" r="46" fill="${body}"/><path d="M40 70 L22 44 M110 70 L128 44 M75 48 L75 20 M48 118 L30 134 M102 118 L120 134" stroke="${body}" stroke-width="9" stroke-linecap="round"/><circle cx="60" cy="86" r="7" fill="#f2c96b"/><circle cx="90" cy="86" r="7" fill="#f2c96b"/><circle cx="75" cy="108" r="8" fill="${accent}"/><path d="M54 122 Q75 112 96 122" stroke="#241a12" stroke-width="5" fill="none"/>`;
  } else if (def.shape === "reaper") {
    inner = `<rect x="48" y="66" width="54" height="62" rx="12" fill="${body}"/><circle cx="75" cy="48" r="20" fill="${accent}"/><circle cx="68" cy="46" r="4" fill="#241a12"/><circle cx="82" cy="46" r="4" fill="#241a12"/><path d="M102 84 Q134 60 128 30" stroke="#c9973f" stroke-width="7" fill="none"/><path d="M128 30 Q112 44 104 44 Q120 50 128 30" fill="#d8d8d8"/><circle cx="75" cy="94" r="12" fill="none" stroke="${accent}" stroke-width="5"/>`;
  } else {
    inner = `<rect x="34" y="58" width="82" height="74" rx="14" fill="${body}"/><circle cx="75" cy="94" r="24" fill="none" stroke="${accent}" stroke-width="8" stroke-dasharray="12 8"/><circle cx="75" cy="94" r="10" fill="${accent}"/><path d="M75 58 L75 26 M52 40 Q75 14 98 40" stroke="#3a6b2e" stroke-width="8" fill="none"/><ellipse cx="75" cy="18" rx="16" ry="8" fill="#5fae3f"/><circle cx="56" cy="74" r="5" fill="#241a12"/><circle cx="94" cy="74" r="5" fill="#241a12"/><rect x="28" y="132" width="94" height="10" rx="5" fill="#241a12"/>`;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 150 150" aria-hidden="true">${inner}</svg>`;
}
export function playerSvg(size) {
  const s = size || 130;
  return `<svg width="${s}" height="${s}" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="44" r="22" fill="#f2d7b0"/><path d="M50 40 Q75 10 100 40 L100 30 Q75 14 50 30 Z" fill="#c9973f"/><rect x="52" y="66" width="46" height="56" rx="12" fill="#2e5d22"/><rect x="52" y="66" width="46" height="14" rx="7" fill="#c9973f"/><path d="M98 78 L126 58" stroke="#f2d7b0" stroke-width="10" stroke-linecap="round"/><path d="M126 58 L140 44" stroke="#d8d8d8" stroke-width="7" stroke-linecap="round"/><rect x="60" y="122" width="12" height="20" fill="#241a12"/><rect x="80" y="122" width="12" height="20" fill="#241a12"/></svg>`;
}
export function statusBadgesHtml(entity, isPlayer) {
  const badges = [];
  if (entity.bark > 0 || (isPlayer && entity.playerBark > 0)) badges.push(`<span class="status-badge bark-badge">🛡 ${isPlayer ? entity.playerBark : entity.bark}</span>`);
  if (entity.rust > 0) badges.push(`<span class="status-badge rust-badge">Rust ${entity.rust}</span>`);
  if (entity.cracked > 0) badges.push(`<span class="status-badge cracked-badge">Cracked ${entity.cracked}</span>`);
  if (entity.wilted > 0) badges.push(`<span class="status-badge wilted-badge">Wilted ${entity.wilted}</span>`);
  if (entity.fertilized > 0) badges.push(`<span class="status-badge fert-badge">Fertilized ${entity.fertilized}</span>`);
  if (isPlayer) {
    if (entity.playerCracked > 0) badges.push(`<span class="status-badge cracked-badge">Cracked ${entity.playerCracked}</span>`);
    if (entity.playerWilted > 0) badges.push(`<span class="status-badge wilted-badge">Wilted ${entity.playerWilted}</span>`);
    if (entity.playerFertilized > 0) badges.push(`<span class="status-badge fert-badge">Fertilized ${entity.playerFertilized}</span>`);
  }
  return badges.length ? `<div class="status-row">${badges.join("")}</div>` : "";
}
export function hudHtml(state) {
  const combat = state.combat;
  const floor = currentFloorNumber(state);
  const relicIcons = state.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return relic ? `<span class="relic-icon" title="${escapeHtml(relic.name)}: ${escapeHtml(relic.text)}">${relic.icon}</span>` : "";
  }).join("");
  const hpPercent = Math.max(0, Math.min(100, (state.playerHp / state.playerMaxHp) * 100));
  const bark = combat ? combat.playerBark : 0;
  const sapText = combat ? combat.sap + "/" + combat.maxSap : "3/3";
  const deckCount = combat ? combat.drawPile.length : state.deck.length;
  const discardCount = combat ? combat.discardPile.length : 0;
  return `<header class="hud">
    <div class="hud-group hud-hp"><span class="hud-label">❤ HP</span><span class="hud-value">${state.playerHp}/${state.playerMaxHp}</span><span class="hp-bar"><span class="hp-fill" style="width:${hpPercent}%"></span></span></div>
    <div class="hud-group"><span class="hud-label">🛡 Bark</span><span class="hud-value">${bark}</span></div>
    <div class="sap-orb" title="Sap (energy)"><span class="sap-orb-value">${sapText}</span><span class="sap-orb-label">SAP</span></div>
    <div class="hud-group"><span class="hud-label">🃏 Deck</span><span class="hud-value">${deckCount}</span></div>
    <div class="hud-group"><span class="hud-label">♻ Discard</span><span class="hud-value">${discardCount}</span></div>
    <div class="hud-group"><span class="hud-label">🌰 Seeds</span><span class="hud-value">${state.seeds}</span></div>
    <div class="hud-group"><span class="hud-label">Floor</span><span class="hud-value">${floor}</span></div>
    <div class="relic-row" title="Relics">${relicIcons || '<span class="relic-empty">No relics yet</span>'}</div>
  </header>`;
}
export function cardHtml(state, instance, handIndex, options) {
  const opts = options || {};
  const def = CARD_BY_ID[instance.cardId];
  const stats = cardEffectiveStats(instance);
  const cost = opts.fixedCost !== undefined ? opts.fixedCost : (state.combat ? effectiveCardCost(state, instance) : stats.cost);
  const affordable = opts.affordable !== undefined ? opts.affordable : (!state.combat || state.combat.sap >= cost);
  const selected = state.combat && state.combat.selectedHandIndex === handIndex;
  const rarityColor = RARITY_COLORS[def.rarity] || "#ccc";
  const kindLabel = def.kind === "attack" ? "Attack" : def.kind === "power" ? "Power" : "Skill";
  const classes = ["game-card", "rarity-" + def.rarity, affordable ? "affordable" : "unaffordable", selected ? "selected" : "", opts.large ? "card-large" : ""].join(" ");
  const dataAttrs = opts.dataAction ? ` data-action="${opts.dataAction}" data-index="${handIndex}"` : (handIndex >= 0 ? ` data-action="select-card" data-index="${handIndex}"` : "");
  return `<div class="${classes}"${dataAttrs} style="--rarity:${rarityColor}">
    <div class="card-top"><span class="card-cost">${cost}</span><span class="card-name">${escapeHtml(cardDisplayName(instance))}</span></div>
    <div class="card-art">${def.icon}</div>
    <div class="card-kind">${kindLabel} · ${def.rarity}${stats.exhaust ? " · Compost" : ""}</div>
    <div class="card-text">${escapeHtml(stats.text)}</div>
    ${handIndex >= 0 && !opts.hideHotkey ? `<div class="card-hotkey">${handIndex + 1}</div>` : ""}
  </div>`;
}
export function combatHtml(state) {
  const combat = state.combat;
  const enemiesHtml = combat.enemies.map((enemy) => {
    const intent = intentDisplay(enemy.intent);
    const hpPercent = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    const isTargeted = combat.targetedEnemyUid === enemy.uid && enemy.alive;
    const flashClass = enemy.flashTicks > 0 ? " enemy-flash" : "";
    const deadClass = enemy.alive ? "" : " enemy-dead";
    const intentClass = enemy.intent ? "intent-" + enemy.intent.kind : "";
    return `<div class="enemy${flashClass}${deadClass}${isTargeted ? " enemy-targeted" : ""}" data-action="target-enemy" data-uid="${enemy.uid}">
      ${enemy.alive ? `<div class="intent-badge ${intentClass}"><span class="intent-icon">${intent.icon}</span><span class="intent-text">${escapeHtml(intent.text)}</span><span class="intent-sub">${escapeHtml(intent.sub)}</span></div>` : `<div class="intent-badge intent-dead"><span class="intent-text">PRUNED</span></div>`}
      <div class="enemy-art">${enemySvg(enemy, enemy.defId === "heartwood_engine" ? 200 : 150)}</div>
      <div class="enemy-name">${escapeHtml(enemy.name)}</div>
      <div class="enemy-hp-bar"><span class="enemy-hp-fill" style="width:${hpPercent}%"></span><span class="enemy-hp-text">${enemy.hp}/${enemy.maxHp}</span></div>
      ${statusBadgesHtml(enemy, false)}
      ${isTargeted ? `<div class="target-marker">▼ TARGET</div>` : ""}
    </div>`;
  }).join("");
  const handHtml = combat.hand.map((instance, index) => {
    const total = combat.hand.length;
    const mid = (total - 1) / 2;
    const angle = (index - mid) * 5;
    const lift = Math.abs(index - mid) * 4;
    return `<div class="hand-slot" style="transform: rotate(${angle}deg) translateY(${lift}px)">${cardHtml(state, instance, index)}</div>`;
  }).join("");
  const powersHtml = combat.powers.length
    ? `<div class="powers-row">${combat.powers.map((p) => `<span class="power-badge">✦ ${escapeHtml(p.name)} active</span>`).join("")}</div>`
    : "";
  const floatersHtml = combat.floaters.map((f) => `<div class="floater floater-${f.kind}" data-target="${f.targetUid}">${escapeHtml(f.text)}</div>`).join("");
  const hint = combat.selectedHandIndex >= 0
    ? "Card selected — click an enemy to play it, or click the card again to cancel."
    : "Click a card, then click an enemy. Keys 1–5 select, E ends turn, M opens map.";
  return `<div class="screen combat-screen">
    ${hudHtml(state)}
    <div class="combat-arena">
      <div class="player-side">
        <div class="player-art">${playerSvg(140)}</div>
        <div class="player-name">Gardener-Knight</div>
        ${statusBadgesHtml(combat, true)}
        ${powersHtml}
      </div>
      <div class="enemies-side">${enemiesHtml}</div>
      <div class="floaters-layer">${floatersHtml}</div>
    </div>
    <div class="combat-hint">${escapeHtml(hint)}</div>
    <div class="hand-row">${handHtml || '<div class="hand-empty">No cards in hand</div>'}</div>
    <button class="end-turn-button" data-action="end-turn">END TURN (E)</button>
    <div class="turn-indicator">Turn ${combat.turn} · ${combat.phase === "player" ? "Your move" : "Enemy move"}</div>
  </div>`;
}
