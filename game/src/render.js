// Combat rendering for Orchard of Iron (DOM + inline SVG).
import { CARD_BY_ID, RELIC_BY_ID, cardEffectiveStats, cardDisplayName } from "./cards.js";
import { ENEMY_DEFS, intentDisplay } from "./enemies.js";
import { effectiveCardCost } from "./combat.js";
import { currentFloorNumber, hasRelic } from "./state.js";
import { RARITY_COLORS, RARITY_TINTS } from "./config.js";
function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
// ---------- shared SVG bits ----------
function gearRing(cx, cy, r, teeth, color, width) {
  const dash = (2 * Math.PI * r) / teeth;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${(dash * 0.55).toFixed(1)} ${(dash * 0.45).toFixed(1)}"/>`;
}
function angryEyes(cx, cy, gap, color) {
  const c = color || "#241a12";
  return `<circle cx="${cx - gap}" cy="${cy}" r="5" fill="${c}"/><circle cx="${cx + gap}" cy="${cy}" r="5" fill="${c}"/><path d="M${cx - gap - 8} ${cy - 11} L${cx - gap + 6} ${cy - 6} M${cx + gap + 8} ${cy - 11} L${cx + gap - 6} ${cy - 6}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
}
function contactShadow(cx, cy, rx) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="8" fill="rgba(10,6,2,0.45)"/>`;
}
// Status overlays drawn on the sprite itself so Rust/Cracked/Charge read at a
// glance, not only in the badge row. Positions are per body shape.
const BODY_CENTER = {
  apple: [75, 92], pumpkin: [75, 96], sprinkler: [75, 102], vine: [72, 96],
  can: [74, 100], berry: [75, 98], bramble: [75, 98], reaper: [74, 100], engine: [75, 104],
  beetle: [75, 96], shroom: [75, 100], owl: [75, 92],
};
function statusOverlaySvg(enemy) {
  const def = ENEMY_DEFS[enemy.defId];
  const [cx, cy] = BODY_CENTER[def.shape] || [75, 96];
  let out = "";
  if (enemy.intent && enemy.intent.kind === "charge") {
    out += `<circle cx="${cx}" cy="${cy - 6}" r="58" fill="rgba(242,201,107,0.16)"/><circle cx="${cx}" cy="${cy - 6}" r="58" fill="none" stroke="rgba(242,201,107,0.55)" stroke-width="3" stroke-dasharray="7 9"/>
      <path d="M${cx - 52} ${cy - 44} l6 10 l-8 2 l7 9" stroke="#f2c96b" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${cx + 50} ${cy - 38} l-6 10 l8 2 l-7 9" stroke="#f2c96b" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (enemy.rust > 0) {
    out += `<circle cx="${cx - 26}" cy="${cy + 18}" r="8" fill="#c96a2e" opacity="0.85"/><circle cx="${cx + 28}" cy="${cy + 14}" r="6.5" fill="#a8541e" opacity="0.85"/>
      <circle cx="${cx + 8}" cy="${cy + 30}" r="5" fill="#c96a2e" opacity="0.8"/>
      <path d="M${cx - 26} ${cy + 25} q1 9 -1 14 M${cx + 28} ${cy + 20} q1 8 -1 12" stroke="#a8541e" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
  if (enemy.cracked > 0) {
    out += `<path d="M${cx - 22} ${cy - 16} L${cx - 8} ${cy - 4} L${cx + 2} ${cy - 10} L${cx + 16} ${cy + 2} M${cx - 8} ${cy - 4} L${cx - 12} ${cy + 8}" stroke="#241a12" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  }
  return out;
}
export function enemySvg(enemy, size) {
  const def = ENEMY_DEFS[enemy.defId];
  const body = def.bodyColor;
  const accent = def.accentColor;
  const s = size || 168;
  let inner = "";
  if (def.shape === "apple") {
    inner = `${contactShadow(75, 138, 44)}
      <path d="M75 30 Q86 12 104 10" stroke="#4a2c14" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="108" cy="14" rx="15" ry="7" fill="#5fae3f" transform="rotate(-18 108 14)"/>
      <circle cx="75" cy="86" r="50" fill="${body}"/>
      <circle cx="75" cy="86" r="50" fill="none" stroke="#7e2418" stroke-width="4"/>
      <ellipse cx="55" cy="62" rx="14" ry="9" fill="rgba(255,255,255,0.35)" transform="rotate(-24 55 62)"/>
      <path d="M36 66 A44 44 0 0 1 58 44" stroke="rgba(255,220,190,0.65)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M96 122 A44 44 0 0 1 70 132" stroke="rgba(90,20,10,0.5)" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${gearRing(75, 86, 34, 12, "#8a9ba8", 11)}
      <circle cx="75" cy="86" r="21" fill="#a33a2c"/>
      <circle cx="75" cy="86" r="21" fill="none" stroke="#5d4a22" stroke-width="3"/>
      ${angryEyes(75, 80, 11)}
      <path d="M62 98 L69 92 L75 98 L81 92 L88 98" stroke="#241a12" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <circle cx="40" cy="104" r="3.5" fill="#5d4a22"/><circle cx="110" cy="104" r="3.5" fill="#5d4a22"/><circle cx="75" cy="126" r="3.5" fill="#5d4a22"/>`;
  } else if (def.shape === "pumpkin") {
    inner = `${contactShadow(75, 138, 48)}
      <path d="M40 128 L34 140 M110 128 L116 140" stroke="#4a2c14" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="75" cy="90" rx="56" ry="46" fill="${body}"/>
      <ellipse cx="75" cy="90" rx="38" ry="46" fill="none" stroke="#a85a18" stroke-width="5"/>
      <ellipse cx="75" cy="90" rx="56" ry="46" fill="none" stroke="#7e4410" stroke-width="4"/>
      <ellipse cx="52" cy="66" rx="12" ry="7" fill="rgba(255,255,255,0.3)" transform="rotate(-20 52 66)"/>
      <path d="M28 76 A52 42 0 0 1 52 52" stroke="rgba(255,224,170,0.6)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M104 118 A52 42 0 0 1 76 132" stroke="rgba(110,58,8,0.5)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M66 46 Q75 30 88 34 L84 48 Z" fill="#3a6b2e"/>
      <rect x="58" y="76" width="34" height="26" rx="6" fill="#5d4a22"/>
      <circle cx="75" cy="89" r="13" fill="#241a12"/>
      <circle cx="75" cy="89" r="7" fill="#0d0d0d"/>
      <circle cx="71" cy="85" r="2.5" fill="#8a9ba8"/>
      ${angryEyes(75, 64, 17)}
      <path d="M54 118 L64 112 L75 118 L86 112 L96 118" stroke="#241a12" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <circle cx="38" cy="100" r="3.5" fill="#5d4a22"/><circle cx="112" cy="100" r="3.5" fill="#5d4a22"/>
      ${gearRing(112, 52, 10, 8, "#8a9ba8", 6)}`;
  } else if (def.shape === "sprinkler") {
    inner = `${contactShadow(75, 138, 40)}
      <path d="M30 34 Q20 16 8 22 M120 34 Q130 16 142 22 M58 20 Q54 6 44 4 M92 20 Q96 6 106 4" stroke="#7fd4f2" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="12" cy="30" r="3.5" fill="#7fd4f2"/><circle cx="138" cy="30" r="3.5" fill="#7fd4f2"/><circle cx="75" cy="12" r="3.5" fill="#7fd4f2"/>
      <rect x="50" y="74" width="50" height="56" rx="12" fill="${body}"/>
      <rect x="50" y="74" width="50" height="56" rx="12" fill="none" stroke="#33586b" stroke-width="4"/>
      <rect x="66" y="44" width="18" height="34" fill="#8a9ba8"/>
      <circle cx="75" cy="40" r="14" fill="#c9973f"/>
      <circle cx="75" cy="40" r="14" fill="none" stroke="#7a5a16" stroke-width="3"/>
      <circle cx="69" cy="36" r="2.5" fill="#241a12"/><circle cx="81" cy="36" r="2.5" fill="#241a12"/><circle cx="75" cy="46" r="2.5" fill="#241a12"/>
      <path d="M104 92 a12 12 0 1 1 -0.1 0 M104 80 L104 104 M92 92 L116 92" stroke="#c94f42" stroke-width="5" fill="none"/>
      ${angryEyes(75, 96, 12)}
      <path d="M64 114 Q75 108 86 114" stroke="#241a12" stroke-width="4" fill="none"/>
      <rect x="58" y="128" width="34" height="8" rx="4" fill="#33586b"/>`;
  } else if (def.shape === "vine") {
    inner = `${contactShadow(72, 138, 48)}
      <path d="M26 132 Q24 84 62 82 Q104 80 100 52" stroke="${body}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M26 132 Q24 84 62 82 Q104 80 100 52" stroke="#2e5d22" stroke-width="17" fill="none" stroke-linecap="round" stroke-dasharray="3 14" opacity="0.5"/>
      <path d="M44 108 L34 96 M66 84 L60 70 M90 74 L88 58" stroke="#2e5d22" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="40" cy="118" rx="13" ry="6" fill="${accent}" transform="rotate(-24 40 118)"/>
      <ellipse cx="82" cy="88" rx="12" ry="6" fill="${accent}" transform="rotate(18 82 88)"/>
      <circle cx="104" cy="44" r="19" fill="${body}"/>
      <circle cx="104" cy="44" r="19" fill="none" stroke="#2e5d22" stroke-width="3"/>
      <circle cx="98" cy="40" r="4" fill="#241a12"/>
      <path d="M92 32 L102 36" stroke="#241a12" stroke-width="4" stroke-linecap="round"/>
      <path d="M116 50 L128 46 L120 56 Z" fill="#f7ecd2"/>
      <path d="M120 44 L138 40 M138 40 L146 34 M138 40 L147 45" stroke="#c94f42" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  } else if (def.shape === "can") {
    inner = `${contactShadow(75, 138, 46)}
      <path d="M104 78 L134 56 L142 72 L112 96 Z" fill="#6b7d8c"/>
      <ellipse cx="138" cy="63" rx="9" ry="13" fill="#c9973f" transform="rotate(38 138 63)"/>
      <circle cx="142" cy="84" r="3" fill="#7fd4f2"/><circle cx="134" cy="92" r="3" fill="#7fd4f2"/>
      <rect x="42" y="56" width="64" height="76" rx="13" fill="${body}"/>
      <rect x="42" y="56" width="64" height="76" rx="13" fill="none" stroke="#4c5a66" stroke-width="4"/>
      <path d="M50 56 Q74 30 98 56" stroke="#c9973f" stroke-width="8" fill="none"/>
      <rect x="42" y="84" width="64" height="10" fill="#c9973f" opacity="0.85"/>
      <ellipse cx="58" cy="68" rx="10" ry="6" fill="rgba(255,255,255,0.35)" transform="rotate(-18 58 68)"/>
      ${angryEyes(74, 104, 13)}
      <rect x="62" y="118" width="24" height="7" rx="3.5" fill="#241a12"/>
      <circle cx="52" cy="124" r="3" fill="#4c5a66"/><circle cx="96" cy="124" r="3" fill="#4c5a66"/>`;
  } else if (def.shape === "berry") {
    inner = `${contactShadow(75, 138, 42)}
      <path d="M75 44 Q78 30 90 24" stroke="#3a6b2e" stroke-width="6" fill="none"/>
      <path d="M90 24 Q96 14 104 18 M90 24 Q86 12 78 12" stroke="#c9973f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="106" cy="20" r="3" fill="#f2c96b"/><circle cx="76" cy="10" r="2.5" fill="#f2c96b"/>
      <circle cx="75" cy="92" r="46" fill="${body}"/>
      <circle cx="75" cy="92" r="46" fill="none" stroke="#4c2f6e" stroke-width="4"/>
      <circle cx="46" cy="66" r="13" fill="#8a5fc0"/>
      <circle cx="106" cy="72" r="11" fill="#8a5fc0"/>
      <circle cx="56" cy="74" r="9" fill="${accent}" opacity="0.55"/>
      <ellipse cx="60" cy="64" rx="10" ry="6" fill="rgba(255,255,255,0.35)" transform="rotate(-22 60 64)"/>
      <path d="M38 78 A42 42 0 0 1 58 54" stroke="rgba(240,214,255,0.55)" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${angryEyes(75, 90, 13)}
      <path d="M62 110 L69 104 L75 110 L81 104 L88 110" stroke="#241a12" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <ellipse cx="96" cy="40" rx="11" ry="5" fill="#5fae3f" transform="rotate(24 96 40)"/>`;
  } else if (def.shape === "bramble") {
    inner = `${contactShadow(75, 138, 50)}
      <path d="M38 74 L18 46 M112 74 L132 46 M75 50 L75 18 M44 116 L24 134 M106 116 L126 134 M56 56 L44 30 M94 56 L106 30" stroke="#2e5d22" stroke-width="9" stroke-linecap="round"/>
      <circle cx="75" cy="92" r="48" fill="${body}"/>
      <circle cx="75" cy="92" r="48" fill="none" stroke="#1e4214" stroke-width="4"/>
      <path d="M42 76 Q75 60 108 76 M40 106 Q75 92 110 106" stroke="#2e5d22" stroke-width="6" fill="none"/>
      <path d="M36 76 A44 44 0 0 1 58 52" stroke="rgba(190,255,160,0.4)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="52" cy="66" r="6" fill="${accent}"/><circle cx="100" cy="62" r="5" fill="${accent}"/><circle cx="108" cy="112" r="5" fill="${accent}"/>
      <circle cx="59" cy="88" r="7" fill="#f2c96b"/><circle cx="91" cy="88" r="7" fill="#f2c96b"/>
      <circle cx="59" cy="88" r="3" fill="#241a12"/><circle cx="91" cy="88" r="3" fill="#241a12"/>
      <path d="M48 78 L66 84 M102 78 L84 84" stroke="#1e4214" stroke-width="5" stroke-linecap="round"/>
      <path d="M56 118 L66 110 L75 118 L84 110 L94 118" stroke="#f7ecd2" stroke-width="4.5" fill="none" stroke-linejoin="round"/>
      ${gearRing(75, 34, 9, 8, "#8a9ba8", 5)}`;
  } else if (def.shape === "reaper") {
    inner = `${contactShadow(75, 138, 44)}
      <path d="M100 92 Q136 66 130 28" stroke="#7a5230" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M130 28 Q112 48 98 46 Q118 56 130 28 Z" fill="#d8dee6"/>
      <path d="M130 28 Q112 48 98 46" stroke="#8a9ba8" stroke-width="3" fill="none"/>
      <rect x="46" y="66" width="56" height="64" rx="13" fill="${body}"/>
      <rect x="46" y="66" width="56" height="64" rx="13" fill="none" stroke="#3d2f57" stroke-width="4"/>
      <path d="M50 66 Q74 34 98 66 L92 52 Q74 40 56 52 Z" fill="#3d2f57"/>
      <circle cx="74" cy="54" r="15" fill="#e8dcc0"/>
      <circle cx="68" cy="52" r="3.5" fill="#241a12"/><circle cx="80" cy="52" r="3.5" fill="#241a12"/>
      <path d="M66 62 L82 62" stroke="#241a12" stroke-width="3"/>
      ${gearRing(74, 94, 13, 9, accent, 7)}
      <circle cx="74" cy="94" r="5" fill="${accent}"/>
      <rect x="56" y="116" width="36" height="7" rx="3.5" fill="#3d2f57"/>
      <circle cx="54" cy="76" r="3" fill="#f2c96b"/><circle cx="94" cy="76" r="3" fill="#f2c96b"/>`;
  } else if (def.shape === "beetle") {
    inner = `${contactShadow(75, 138, 50)}
      <path d="M34 104 L16 122 M40 118 L26 136 M116 104 L134 122 M110 118 L124 136 M36 84 L18 78 M114 84 L132 78" stroke="#2c3842" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="75" cy="94" rx="52" ry="44" fill="${body}"/>
      <ellipse cx="75" cy="94" rx="52" ry="44" fill="none" stroke="#2c3842" stroke-width="4"/>
      <path d="M75 52 L75 136" stroke="#2c3842" stroke-width="4"/>
      <path d="M40 72 Q75 60 110 72 M38 112 Q75 100 112 112" stroke="#2c3842" stroke-width="4" fill="none"/>
      <path d="M34 82 A48 40 0 0 1 58 56" stroke="rgba(255,255,255,0.4)" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${gearRing(75, 94, 22, 10, "#c9973f", 9)}
      <circle cx="75" cy="94" r="11" fill="#f2c96b"/>
      <circle cx="75" cy="94" r="5" fill="#8a6a13"/>
      <circle cx="52" cy="62" r="4" fill="#c9973f"/><circle cx="98" cy="62" r="4" fill="#c9973f"/><circle cx="48" cy="124" r="4" fill="#c9973f"/><circle cx="102" cy="124" r="4" fill="#c9973f"/>
      <path d="M58 44 Q50 28 36 24 M92 44 Q100 28 114 24" stroke="#2c3842" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="23" r="4.5" fill="#e0543e"/><circle cx="116" cy="23" r="4.5" fill="#e0543e"/>
      <circle cx="63" cy="48" r="6" fill="#f2c96b"/><circle cx="87" cy="48" r="6" fill="#f2c96b"/>
      <circle cx="63" cy="48" r="2.8" fill="#241a12"/><circle cx="87" cy="48" r="2.8" fill="#241a12"/>
      <path d="M56 38 L68 43 M94 38 L82 43" stroke="#241a12" stroke-width="4" stroke-linecap="round"/>
      <path d="M60 128 L68 122 L75 128 L82 122 L90 128" stroke="#f7ecd2" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
  } else if (def.shape === "shroom") {
    inner = `${contactShadow(75, 138, 46)}
      <circle cx="34" cy="40" r="4" fill="rgba(247,236,210,0.75)"/><circle cx="118" cy="34" r="3.5" fill="rgba(247,236,210,0.75)"/><circle cx="104" cy="56" r="2.8" fill="rgba(247,236,210,0.7)"/><circle cx="44" cy="58" r="2.8" fill="rgba(247,236,210,0.7)"/>
      <path d="M56 136 L60 88 L90 88 L94 136 Z" fill="#e8dcc0"/>
      <path d="M56 136 L60 88 L90 88 L94 136 Z" fill="none" stroke="#8a7a52" stroke-width="3.5"/>
      <path d="M75 92 L75 132 M64 96 Q66 112 64 128 M86 96 Q84 112 86 128" stroke="#c9b98a" stroke-width="3.5" fill="none"/>
      <path d="M22 88 Q26 40 75 36 Q124 40 128 88 Q75 100 22 88 Z" fill="${body}"/>
      <path d="M22 88 Q26 40 75 36 Q124 40 128 88 Q75 100 22 88 Z" fill="none" stroke="#7e2f4e" stroke-width="4"/>
      <path d="M30 82 A48 46 0 0 1 58 46" stroke="rgba(255,255,255,0.4)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="62" r="8" fill="${accent}" opacity="0.9"/><circle cx="96" cy="56" r="6.5" fill="${accent}" opacity="0.9"/><circle cx="76" cy="74" r="5" fill="${accent}" opacity="0.85"/><circle cx="112" cy="74" r="4.5" fill="${accent}" opacity="0.85"/>
      ${gearRing(75, 48, 10, 8, "#c9973f", 6)}
      <circle cx="75" cy="48" r="3.5" fill="#8a6a13"/>
      ${angryEyes(75, 106, 12)}
      <path d="M63 124 L70 118 L75 124 L80 118 L87 124" stroke="#241a12" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <path d="M58 128 Q46 132 42 140 M92 128 Q104 132 108 140" stroke="#8a7a52" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  } else if (def.shape === "owl") {
    inner = `${contactShadow(75, 138, 46)}
      <path d="M32 78 Q10 92 14 118 Q28 104 38 104 Z" fill="#6e5226"/>
      <path d="M118 78 Q140 92 136 118 Q122 104 112 104 Z" fill="#6e5226"/>
      <path d="M24 100 Q32 94 38 96 M126 100 Q118 94 112 96" stroke="#4a3612" stroke-width="3.5" fill="none"/>
      <ellipse cx="75" cy="92" rx="44" ry="48" fill="${body}"/>
      <ellipse cx="75" cy="92" rx="44" ry="48" fill="none" stroke="#4a3612" stroke-width="4"/>
      <ellipse cx="75" cy="104" rx="28" ry="30" fill="#e8dcc0"/>
      <path d="M52 96 Q75 88 98 96 M54 112 Q75 104 96 112 M60 126 Q75 120 90 126" stroke="#b09a68" stroke-width="3.5" fill="none"/>
      <path d="M38 52 L48 30 L58 46 M112 52 L102 30 L92 46" stroke="#4a3612" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="58" cy="66" r="14" fill="#f7ecd2"/>
      <circle cx="92" cy="66" r="14" fill="#f7ecd2"/>
      <circle cx="58" cy="66" r="14" fill="none" stroke="#c9973f" stroke-width="3.5"/>
      <circle cx="92" cy="66" r="14" fill="none" stroke="#c9973f" stroke-width="3.5"/>
      <circle cx="58" cy="66" r="6" fill="#e0543e"/><circle cx="92" cy="66" r="6" fill="#e0543e"/>
      <circle cx="58" cy="66" r="2.6" fill="#241a12"/><circle cx="92" cy="66" r="2.6" fill="#241a12"/>
      <path d="M44 52 L68 60 M106 52 L82 60" stroke="#241a12" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M68 80 L82 80 L75 90 Z" fill="#e8a81c"/>
      ${gearRing(75, 116, 11, 9, "#c9973f", 6)}
      <circle cx="75" cy="116" r="4" fill="#8a6a13"/>
      <path d="M62 138 L58 146 M75 140 L75 148 M88 138 L92 146" stroke="#e8a81c" stroke-width="4.5" stroke-linecap="round"/>`;
  } else {
    // The Heartwood Engine — giant mechanical tree with a glowing core.
    // Phase II: the core cracks open, glows red, and the gear petals flare.
    const phase2 = enemy.phase === 2;
    const coreGlow = phase2 ? "rgba(224,84,62,0.30)" : "rgba(143,217,94,0.10)";
    const coreFill = phase2 ? "#ff6b57" : "#8fd95e";
    const coreInner = phase2 ? "#ffe3c2" : "#eaffd8";
    const eyeFill = phase2 ? "#ff6b57" : "#f2c96b";
    inner = `${contactShadow(75, 141, 60)}
      <circle cx="75" cy="76" r="66" fill="${coreGlow}"/>
      ${phase2 ? `<circle cx="75" cy="102" r="38" fill="rgba(224,84,62,0.30)"/><path d="M75 70 L64 90 L78 102 L66 122 M78 102 L94 114 M64 90 L48 98 M75 70 L86 84" stroke="#ff6b57" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 30 L12 12 M122 30 L138 12 M75 14 L75 -2 M48 32 L34 14 M102 32 L116 14" stroke="#ff6b57" stroke-width="4.5" stroke-linecap="round"/><path d="M40 128 L30 142 M110 128 L120 142" stroke="#e0543e" stroke-width="4" stroke-linecap="round"/>` : ""}
      <path d="M54 132 Q42 144 26 144 M96 132 Q108 144 124 144 M62 136 Q58 144 48 146 M88 136 Q92 144 102 146" stroke="#4a2c14" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M56 136 L62 62 L88 62 L94 136 Z" fill="${body}"/>
      <path d="M56 136 L62 62 L88 62 L94 136 Z" fill="none" stroke="#4a2c14" stroke-width="4"/>
      <path d="M64 128 Q70 98 66 74 M86 130 Q81 100 84 76 M75 132 Q74 112 75 96" stroke="#6e4420" stroke-width="4" fill="none"/>
      <ellipse cx="67" cy="88" rx="4" ry="7" fill="none" stroke="#6e4420" stroke-width="2.5"/>
      <path d="M62 70 Q36 56 26 34 M88 70 Q114 56 124 34 M75 62 L75 30 M68 64 Q54 50 50 36 M82 64 Q96 50 100 36" stroke="#4a2c14" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M30 44 Q28 58 33 66 M120 44 Q122 58 117 66 M52 46 Q50 56 54 62" stroke="#2e5d22" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="34" cy="68" rx="6" ry="3.5" fill="#5fae3f" transform="rotate(-24 34 68)"/>
      <ellipse cx="116" cy="68" rx="6" ry="3.5" fill="#5fae3f" transform="rotate(24 116 68)"/>
      ${gearRing(26, 28, 14, 9, "#5fae3f", 8)}
      ${gearRing(124, 28, 14, 9, "#5fae3f", 8)}
      ${gearRing(50, 30, 10, 8, "#8fd95e", 7)}
      ${gearRing(100, 30, 10, 8, "#8fd95e", 7)}
      ${gearRing(75, 18, 16, 10, "#8fd95e", 9)}
      <circle cx="26" cy="28" r="4" fill="#c9973f"/><circle cx="124" cy="28" r="4" fill="#c9973f"/><circle cx="75" cy="18" r="5" fill="#c9973f"/>
      <circle cx="50" cy="30" r="3" fill="#c9973f"/><circle cx="100" cy="30" r="3" fill="#c9973f"/>
      <path d="M75 84 L75 74 M62 90 L55 84 M88 90 L95 84 M60 104 L51 104 M90 104 L99 104" stroke="rgba(234,255,216,0.7)" stroke-width="3" stroke-linecap="round"/>
      ${gearRing(75, 102, phase2 ? 27 : 19, 10, phase2 ? "#e0543e" : "#c9973f", 9)}
      <circle cx="75" cy="102" r="${phase2 ? 16 : 12}" fill="${coreFill}"/>
      <circle cx="75" cy="102" r="${phase2 ? 16 : 12}" fill="none" stroke="${phase2 ? "#8a2013" : "#2e5d22"}" stroke-width="3"/>
      <circle cx="75" cy="102" r="${phase2 ? 8 : 6}" fill="${coreInner}"/>
      <circle cx="71" cy="100" r="2.5" fill="#fff"/>
      ${phase2 ? `<path d="M68 96 L74 104 L69 112 M82 98 L77 105 L83 111" stroke="#8a2013" stroke-width="2.8" fill="none" stroke-linecap="round"/>` : ""}
      <circle cx="65" cy="84" r="5" fill="${eyeFill}"/><circle cx="85" cy="84" r="5" fill="${eyeFill}"/>
      <circle cx="65" cy="84" r="2" fill="#241a12"/><circle cx="85" cy="84" r="2" fill="#241a12"/>
      <path d="M56 76 L70 81 M94 76 L80 81" stroke="#241a12" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M63 126 L87 126 M68 122 L68 130 M75 122 L75 130 M82 122 L82 130" stroke="#241a12" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M94 98 Q108 94 110 82" stroke="#8a9ba8" stroke-width="5" fill="none"/>
      <circle cx="111" cy="79" r="4.5" fill="#8a9ba8"/>
      <path d="M56 104 Q44 100 42 90" stroke="#8a9ba8" stroke-width="5" fill="none"/>
      <circle cx="41" cy="87" r="4.5" fill="#8a9ba8"/>
      <circle cx="63" cy="133" r="3" fill="#c9973f"/><circle cx="87" cy="133" r="3" fill="#c9973f"/>`;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 150 150" aria-hidden="true">${inner}${statusOverlaySvg(enemy)}</svg>`;
}
export function playerSvg(size) {
  const s = size || 168;
  return `<svg width="${s}" height="${s}" viewBox="0 0 150 150" aria-hidden="true">
    ${contactShadow(75, 140, 40)}
    <path d="M58 96 L50 138 L64 138 L68 104 Z" fill="#3a2a18"/>
    <path d="M92 96 L100 138 L86 138 L82 104 Z" fill="#3a2a18"/>
    <path d="M48 138 L66 138 L66 144 L46 144 Z" fill="#241a12"/>
    <path d="M84 138 L102 138 L104 144 L84 144 Z" fill="#241a12"/>
    <path d="M52 62 L98 62 L94 102 L56 102 Z" fill="#2e5d22"/>
    <path d="M52 62 L98 62 L94 102 L56 102 Z" fill="none" stroke="#1e4214" stroke-width="3"/>
    <path d="M56 66 L94 66 L92 84 L58 84 Z" fill="#c9973f"/>
    <path d="M56 66 L94 66 L92 84 L58 84 Z" fill="none" stroke="#7a5a16" stroke-width="3"/>
    <circle cx="75" cy="75" r="6" fill="#8fd95e" stroke="#7a5a16" stroke-width="2.5"/>
    <rect x="54" y="94" width="42" height="8" rx="3" fill="#7a5230"/>
    <rect x="88" y="96" width="13" height="12" rx="3" fill="#a9713f"/>
    <path d="M54 66 Q38 78 36 96" stroke="#2e5d22" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M30 78 L46 78 L44 104 Q38 112 32 104 Z" fill="#8a5a2e"/>
    <path d="M30 78 L46 78 L44 104 Q38 112 32 104 Z" fill="none" stroke="#4a2c14" stroke-width="3"/>
    <path d="M38 82 L38 104 M33 88 Q38 92 43 88" stroke="#4a2c14" stroke-width="2.5" fill="none"/>
    <path d="M54 62 Q36 70 28 60 Q36 84 52 88 Z" fill="#c94f42"/>
    <path d="M96 66 Q114 56 120 42" stroke="#2e5d22" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M118 46 L138 24 M120 40 L142 34" stroke="#d8dee6" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M118 46 L138 24 M120 40 L142 34" stroke="#8a9ba8" stroke-width="2" stroke-linecap="round"/>
    <circle cx="120" cy="43" r="4.5" fill="#c9973f"/>
    <path d="M114 52 Q122 60 130 54 M116 48 Q124 54 132 46" stroke="#7a5230" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M104 30 Q120 14 140 16 M108 40 Q122 28 138 28" stroke="rgba(247,236,210,0.65)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M56 68 L70 68 L68 82 L58 82 Z" fill="rgba(255,255,255,0.28)"/>
    <circle cx="75" cy="42" r="17" fill="#f2d7b0"/>
    <circle cx="69" cy="42" r="2.6" fill="#241a12"/><circle cx="81" cy="42" r="2.6" fill="#241a12"/>
    <path d="M69 50 Q75 54 81 50" stroke="#241a12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M56 34 Q75 14 94 34 L96 28 Q75 10 54 28 Z" fill="#c9973f"/>
    <ellipse cx="75" cy="35" rx="27" ry="5.5" fill="#a97e2c"/>
    <ellipse cx="92" cy="24" rx="8" ry="4" fill="#5fae3f" transform="rotate(-20 92 24)"/>
    <path d="M60 58 Q75 64 90 58 L88 66 Q75 70 62 66 Z" fill="#f2c96b"/>
  </svg>`;
}
// ---------- backdrop ----------
export function arenaBackdropSvg() {
  const tree = (x, y, s, color, gear) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-4 0 L-2 -34 L2 -34 L4 0 Z" fill="${color}"/><path d="M0 -30 Q-16 -44 -20 -58 M0 -30 Q16 -44 20 -58 M0 -34 L0 -56" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>${gearRing(0, -62, 13, 9, gear, 7)}<circle cx="0" cy="-62" r="3.5" fill="${color}"/></g>`;
  const canopyTree = (x, y, s, color, gear) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-4 0 L-2 -30 L2 -30 L4 0 Z" fill="${color}"/><circle cx="0" cy="-48" r="21" fill="${color}"/><circle cx="-17" cy="-38" r="13" fill="${color}"/><circle cx="17" cy="-38" r="13" fill="${color}"/>${gearRing(0, -48, 9, 8, gear, 6)}<circle cx="0" cy="-48" r="2.8" fill="${color}"/></g>`;
  const pineTree = (x, y, s, color) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-3 0 L-2 -18 L2 -18 L3 0 Z" fill="${color}"/><path d="M0 -74 L15 -44 L8 -44 L19 -24 L-19 -24 L-8 -44 L-15 -44 Z" fill="${color}"/></g>`;
  const pollen = [[150, 88, 3], [262, 58, 2.4], [398, 96, 2.8], [512, 66, 2.2], [604, 110, 3], [716, 72, 2.4], [828, 100, 2.8], [940, 62, 2.2], [1022, 120, 3], [1150, 90, 2.4], [86, 132, 2.2], [452, 138, 2.4], [772, 140, 2.2], [1108, 150, 2.6], [330, 120, 2], [660, 44, 2.6], [210, 156, 2.2], [880, 158, 2.2]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8" opacity="0.55"/>`).join("");
  const leaves = [[238, 118, -24], [560, 92, 18], [812, 126, -14], [1086, 108, 22], [420, 152, 12], [980, 168, -20]]
    .map(([x, y, rot]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3.4" fill="rgba(143,217,94,0.5)" transform="rotate(${rot} ${x} ${y})"/>`).join("");
  return `<svg class="arena-backdrop-svg" viewBox="0 0 1240 360" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7fa856"/><stop offset="0.4" stop-color="#527a38"/><stop offset="0.72" stop-color="#2f4720"/><stop offset="1" stop-color="#1d2c12"/>
      </linearGradient>
      <radialGradient id="sunG" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.95"/><stop offset="0.4" stop-color="#f2c96b" stop-opacity="0.45"/><stop offset="1" stop-color="#f2c96b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vigG" cx="0.5" cy="0.42" r="0.75">
        <stop offset="0.62" stop-color="rgba(10,6,2,0)"/><stop offset="1" stop-color="rgba(10,6,2,0.34)"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="1240" height="360" fill="url(#skyG)"/>
    <path d="M1060 52 L760 216 L880 216 Z" fill="rgba(255,233,168,0.10)"/>
    <path d="M1060 52 L980 216 L1064 216 Z" fill="rgba(255,233,168,0.12)"/>
    <path d="M1060 52 L430 216 L540 216 Z" fill="rgba(255,233,168,0.06)"/>
    <circle cx="1060" cy="52" r="130" fill="url(#sunG)"/>
    <circle cx="1060" cy="52" r="30" fill="#ffe9a8" opacity="0.92"/>
    <ellipse cx="220" cy="44" rx="125" ry="15" fill="rgba(247,236,210,0.17)"/>
    <ellipse cx="610" cy="28" rx="155" ry="12" fill="rgba(247,236,210,0.12)"/>
    <ellipse cx="900" cy="40" rx="95" ry="11" fill="rgba(247,236,210,0.10)"/>
    <path d="M0 196 Q220 158 470 188 Q760 220 1020 182 Q1150 166 1240 182 L1240 216 L0 216 Z" fill="rgba(58,92,40,0.55)"/>
    <path d="M0 210 Q300 182 640 204 Q980 226 1240 200 L1240 216 L0 216 Z" fill="rgba(38,62,26,0.6)"/>
    ${canopyTree(120, 212, 0.95, "rgba(30,48,18,0.5)", "rgba(30,48,18,0.5)")}
    ${pineTree(268, 210, 0.9, "rgba(30,48,18,0.45)")}
    ${tree(404, 212, 0.9, "rgba(30,48,18,0.5)", "rgba(30,48,18,0.5)")}
    ${canopyTree(588, 210, 1.05, "rgba(30,48,18,0.48)", "rgba(30,48,18,0.48)")}
    ${pineTree(742, 212, 0.8, "rgba(30,48,18,0.42)")}
    ${tree(878, 210, 0.85, "rgba(30,48,18,0.46)", "rgba(30,48,18,0.46)")}
    ${canopyTree(1148, 212, 1.0, "rgba(30,48,18,0.52)", "rgba(30,48,18,0.52)")}
    ${pollen}
    ${leaves}
    ${tree(196, 228, 1.55, "rgba(16,26,8,0.78)", "rgba(16,26,8,0.78)")}
    ${canopyTree(486, 226, 1.3, "rgba(16,26,8,0.66)", "rgba(16,26,8,0.66)")}
    ${pineTree(700, 228, 1.15, "rgba(16,26,8,0.6)")}
    ${tree(1002, 226, 1.45, "rgba(16,26,8,0.72)", "rgba(16,26,8,0.72)")}
    ${canopyTree(64, 230, 1.15, "rgba(16,26,8,0.7)", "rgba(16,26,8,0.7)")}
    <rect x="0" y="216" width="1240" height="144" fill="#33220f"/>
    <rect x="0" y="216" width="1240" height="10" fill="#5a7d33"/>
    <rect x="0" y="226" width="1240" height="6" fill="#476b32"/>
    <path d="M0 250 Q310 242 620 250 Q930 258 1240 250 M0 286 Q310 278 620 286 Q930 294 1240 286 M0 322 Q310 314 620 322 Q930 330 1240 322" stroke="rgba(0,0,0,0.35)" stroke-width="4" fill="none"/>
    <path d="M120 226 L110 360 M420 226 L430 360 M740 226 L730 360 M1040 226 L1050 360" stroke="rgba(0,0,0,0.22)" stroke-width="4"/>
    <ellipse cx="185" cy="240" rx="155" ry="14" fill="rgba(255,233,168,0.07)"/>
    <ellipse cx="720" cy="240" rx="250" ry="15" fill="rgba(255,233,168,0.07)"/>
    <ellipse cx="185" cy="242" rx="140" ry="12" fill="rgba(0,0,0,0.22)"/>
    <ellipse cx="720" cy="242" rx="235" ry="13" fill="rgba(0,0,0,0.22)"/>
    <path d="M56 226 L63 208 M76 226 L81 210 M96 226 L100 212 M1146 226 L1153 208 M1166 226 L1171 210 M636 226 L643 210 M660 226 L665 212 M352 226 L358 212" stroke="#8fd95e" stroke-width="4" stroke-linecap="round"/>
    <path d="M150 226 L157 210 M470 226 L476 211 M820 226 L827 209 M1080 226 L1086 212" stroke="#8fd95e" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="185" cy="238" rx="118" ry="13" fill="rgba(90,125,51,0.55)"/>
    <ellipse cx="720" cy="238" rx="205" ry="14" fill="rgba(90,125,51,0.5)"/>
    <ellipse cx="185" cy="240" rx="118" ry="13" fill="none" stroke="rgba(201,151,63,0.4)" stroke-width="2.5"/>
    <ellipse cx="720" cy="240" rx="205" ry="14" fill="none" stroke="rgba(201,151,63,0.35)" stroke-width="2.5"/>
    ${gearRing(340, 308, 16, 9, "rgba(201,151,63,0.5)", 8)}
    ${gearRing(905, 324, 12, 8, "rgba(201,151,63,0.4)", 7)}
    ${gearRing(560, 336, 9, 8, "rgba(201,151,63,0.32)", 6)}
    <circle cx="340" cy="308" r="4" fill="rgba(201,151,63,0.5)"/>
    <ellipse cx="238" cy="300" rx="12" ry="5" fill="rgba(138,155,168,0.35)"/>
    <ellipse cx="1020" cy="292" rx="10" ry="4.5" fill="rgba(138,155,168,0.3)"/>
    <path d="M18 0 Q26 44 16 84 Q30 62 44 66 Q28 96 34 128" stroke="rgba(16,26,8,0.8)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M1222 0 Q1214 44 1224 84 Q1210 62 1196 66 Q1212 96 1206 128" stroke="rgba(16,26,8,0.8)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="30" cy="72" rx="10" ry="5" fill="rgba(16,26,8,0.75)" transform="rotate(-24 30 72)"/>
    <ellipse cx="1210" cy="72" rx="10" ry="5" fill="rgba(16,26,8,0.75)" transform="rotate(24 1210 72)"/>
    <ellipse cx="40" cy="116" rx="9" ry="4.5" fill="rgba(16,26,8,0.7)" transform="rotate(18 40 116)"/>
    <ellipse cx="1200" cy="116" rx="9" ry="4.5" fill="rgba(16,26,8,0.7)" transform="rotate(-18 1200 116)"/>
    ${gearRing(64, 330, 24, 10, "rgba(12,8,3,0.65)", 11)}
    ${gearRing(1180, 330, 24, 10, "rgba(12,8,3,0.65)", 11)}
    <circle cx="64" cy="330" r="6" fill="rgba(12,8,3,0.65)"/>
    <circle cx="1180" cy="330" r="6" fill="rgba(12,8,3,0.65)"/>
    <circle cx="420" cy="84" r="2.6" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="690" cy="118" r="2.4" fill="#ffe9a8" opacity="0.55"/>
    <circle cx="980" cy="86" r="2.6" fill="#ffe9a8" opacity="0.6"/>
    <rect x="0" y="0" width="1240" height="360" fill="url(#vigG)"/>
  </svg>`;
}
// ---------- icons ----------
export function intentIconSvg(kind) {
  const paths = {
    attack: `<path d="M8 22 L22 8 M22 8 L17 8 M22 8 L22 13 M8 22 L5 25 M11 19 L8 16" stroke="#8a2013" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    defend: `<path d="M15 4 L25 8 L25 16 Q25 23 15 27 Q5 23 5 16 L5 8 Z" fill="#5b8fa8" stroke="#1e4a7a" stroke-width="2.5"/>`,
    buff: `<path d="M15 26 L15 8 M7 15 L15 6 L23 15" stroke="#2e5d22" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    debuff: `<path d="M15 4 L15 22 M7 15 L15 24 L23 15" stroke="#5a3a8a" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    charge: `<path d="M17 3 L8 17 L14 17 L12 27 L22 12 L16 12 Z" fill="#e8a81c" stroke="#8a6a13" stroke-width="2"/>`,
    summon: `<circle cx="15" cy="15" r="11" fill="#f2c96b" stroke="#8a5a13" stroke-width="2.5"/><path d="M15 9 L15 21 M9 15 L21 15" stroke="#8a5a13" stroke-width="3" stroke-linecap="round"/>`,
  };
  return `<svg class="intent-icon-svg" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">${paths[kind] || paths.attack}</svg>`;
}
export function relicIconSvg(relicId, size) {
  const s = size || 34;
  const art = {
    brass_nozzle: `<path d="M14 30 L18 12 L24 12 L28 30 Z" fill="#c9973f"/><rect x="16" y="6" width="10" height="7" rx="2" fill="#8a6a13"/><path d="M12 34 L30 34" stroke="#7fd4f2" stroke-width="3" stroke-linecap="round"/>`,
    seed_pouch: `<path d="M12 14 Q21 8 30 14 L33 30 Q21 38 9 30 Z" fill="#a9713f"/><path d="M13 14 Q21 20 29 14" stroke="#5d3a16" stroke-width="3" fill="none"/><circle cx="21" cy="26" r="4" fill="#f2c96b"/>`,
    mending_sap: `<rect x="15" y="12" width="12" height="22" rx="4" fill="#7fd4f2"/><rect x="18" y="6" width="6" height="7" fill="#33586b"/><path d="M21 19 L21 29 M16 24 L26 24" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
    first_sprout: `<path d="M21 36 L21 20" stroke="#2e5d22" stroke-width="4" stroke-linecap="round"/><path d="M21 22 Q10 20 9 8 Q21 10 21 22 M21 18 Q30 14 31 4 Q21 8 21 18" fill="#5fae3f"/><path d="M10 37 Q21 32 32 37" stroke="#7a5230" stroke-width="4" fill="none"/>`,
    thick_bark: `<ellipse cx="21" cy="21" rx="13" ry="12" fill="#a9713f"/><ellipse cx="21" cy="21" rx="8" ry="7" fill="none" stroke="#5d3a16" stroke-width="2.5"/><ellipse cx="21" cy="21" rx="3.5" ry="3" fill="none" stroke="#5d3a16" stroke-width="2"/>`,
    sharp_edge: `<path d="M8 34 L28 10 Q34 6 35 5 Q34 18 24 28 L14 36 Z" fill="#d8dee6"/><path d="M8 34 L14 36 L10 39 L5 36 Z" fill="#7a5230"/>`,
    wide_brim: `<ellipse cx="21" cy="24" rx="17" ry="5" fill="#c9973f"/><path d="M12 24 Q13 10 21 10 Q29 10 30 24 Z" fill="#e8b73a"/><path d="M12 22 L30 22" stroke="#2e5d22" stroke-width="3.5"/>`,
    rusty_bell: `<path d="M21 8 Q30 12 30 22 L33 30 L9 30 L12 22 Q12 12 21 8 Z" fill="#c96a2e"/><circle cx="21" cy="34" r="3.5" fill="#8a4a16"/><circle cx="21" cy="6" r="3" fill="#8a4a16"/>`,
    iron_gloves: `<path d="M13 34 L13 18 Q13 12 18 12 L18 9 Q18 6 21 6 Q24 6 24 9 L24 12 Q29 12 29 18 L29 34 Z" fill="#8a9ba8"/><rect x="11" y="32" width="20" height="5" rx="2" fill="#5d6b78"/>`,
  };
  return `<svg width="${s}" height="${s}" viewBox="0 0 42 42" aria-hidden="true">${art[relicId] || art.first_sprout}</svg>`;
}
function hudIconSvg(kind) {
  const art = {
    hp: `<path d="M8 13 Q2 8 4.5 4 Q6.5 1.5 8 4 Q9.5 1.5 11.5 4 Q14 8 8 13 Z" fill="#e0543e"/>`,
    bark: `<path d="M8 1.5 L13 3.5 L13 8 Q13 12 8 14.5 Q3 12 3 8 L3 3.5 Z" fill="#8ec9ff"/>`,
    deck: `<rect x="3" y="3" width="9" height="11" rx="1.5" fill="#f7ecd2"/><rect x="5.5" y="1.5" width="9" height="11" rx="1.5" fill="#c9973f"/>`,
    discard: `<path d="M13 8 A5 5 0 1 1 11 3.5 M11 1 L11 5 L7.5 4.5" stroke="#d9c9a3" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    seeds: `<path d="M8 14 Q3 10 5 4 Q8 1.5 11 4 Q13 10 8 14 Z" fill="#e8a81c"/><path d="M8 3 Q8 1 10 0.5" stroke="#5fae3f" stroke-width="1.8" fill="none"/>`,
    floor: `<path d="M3 13 L3 10 L7 10 L7 7 L11 7 L11 4 L14 4" stroke="#8fd95e" stroke-width="2" fill="none"/>`,
  };
  return `<svg class="hud-icon-svg" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${art[kind] || ""}</svg>`;
}
// ---------- card art ----------
function artWrap(kind, inner) {
  const bg = kind === "attack" ? ["#f6c98a", "#e88a4a"] : kind === "power" ? ["#d9c2f2", "#8a6ac0"] : ["#b9e2a0", "#5fae3f"];
  return `<svg class="card-art-svg" viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ag-${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs><rect x="0" y="0" width="120" height="84" fill="url(#ag-${kind})"/><circle cx="60" cy="42" r="30" fill="rgba(255,255,255,0.28)"/><ellipse cx="60" cy="76" rx="34" ry="5" fill="rgba(36,26,18,0.25)"/>${inner}</svg>`;
}
export function cardArtSvg(cardId) {
  const def = CARD_BY_ID[cardId];
  const kind = def ? def.kind : "skill";
  const ink = "#241a12";
  const arts = {
    pruning_shear: `<path d="M44 62 L76 26 M76 62 L44 26" stroke="#d8dee6" stroke-width="7" stroke-linecap="round"/><path d="M44 62 L76 26 M76 62 L44 26" stroke="#8a9ba8" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="44" r="5" fill="#c9973f"/><path d="M40 66 Q34 74 40 78 Q48 80 50 70 M80 66 Q86 74 80 78 Q72 80 70 70" stroke="#7a5230" stroke-width="5" fill="none"/>`,
    bark_plate: `<path d="M60 14 L84 24 L84 46 Q84 64 60 74 Q36 64 36 46 L36 24 Z" fill="#8a5a2e"/><path d="M60 14 L84 24 L84 46 Q84 64 60 74 Q36 64 36 46 L36 24 Z" fill="none" stroke="#4a2c14" stroke-width="3.5"/><path d="M48 28 Q52 44 48 60 M62 24 Q66 44 62 64 M74 28 Q76 42 73 56" stroke="#5d3a16" stroke-width="3" fill="none"/><ellipse cx="60" cy="40" rx="6" ry="9" fill="#a9713f"/>`,
    thorn_volley: `<path d="M24 66 Q56 40 92 22" stroke="#2e5d22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 56 L30 40 M58 46 L50 28 M76 34 L70 16" stroke="#2e5d22" stroke-width="6" stroke-linecap="round"/><path d="M96 20 L106 14 M92 30 L104 28" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="34" cy="68" rx="10" ry="5" fill="#5fae3f" transform="rotate(-20 34 68)"/>`,
    iron_trellis: `<path d="M34 74 L34 16 M52 74 L52 16 M70 74 L70 16 M88 74 L88 16 M28 30 L94 30 M28 48 L94 48 M28 66 L94 66" stroke="#5d6b78" stroke-width="5" stroke-linecap="round"/><path d="M34 74 Q52 52 70 60 Q88 66 88 34" stroke="#2e5d22" stroke-width="5" fill="none"/><ellipse cx="58" cy="54" rx="9" ry="4.5" fill="#5fae3f" transform="rotate(-18 58 54)"/><ellipse cx="84" cy="42" rx="9" ry="4.5" fill="#5fae3f" transform="rotate(20 84 42)"/>`,
    seed_scatter: `<path d="M28 24 Q34 12 44 14 L46 28 Q36 34 28 24 Z" fill="#a9713f"/><path d="M48 26 Q66 34 78 50 M52 20 Q74 24 90 36 M50 34 Q64 46 70 62" stroke="#7a5230" stroke-width="3" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/><circle cx="80" cy="52" r="5" fill="#5d3a16"/><circle cx="92" cy="38" r="5" fill="#5d3a16"/><circle cx="71" cy="64" r="5" fill="#5d3a16"/><circle cx="98" cy="56" r="4" fill="#5d3a16"/>`,
    rust_dust: `<path d="M40 20 Q52 34 44 48 Q30 40 40 20 Z" fill="#c96a2e"/><path d="M74 14 Q88 26 82 42 Q66 36 74 14 Z" fill="#a8541e"/><path d="M58 44 Q70 54 64 68 Q50 60 58 44 Z" fill="#e08a3e"/><circle cx="34" cy="62" r="3" fill="#c96a2e"/><circle cx="92" cy="58" r="3" fill="#c96a2e"/><circle cx="84" cy="70" r="2.5" fill="#a8541e"/>`,
    cracked_pot: `<path d="M36 32 L84 32 L77 72 Q60 79 43 72 Z" fill="#b07a45"/><path d="M36 32 L84 32 L77 72 Q60 79 43 72 Z" fill="none" stroke="#5d3a16" stroke-width="3.5"/><rect x="32" y="23" width="56" height="11" rx="3" fill="#8a5a2e"/><path d="M60 34 L52 47 L64 55 L54 70 M52 47 L44 52 M64 55 L73 60" stroke="#e0543e" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 34 L52 47 L64 55 L54 70" stroke="#241a12" stroke-width="2" fill="none"/><path d="M60 23 Q57 11 48 8 M62 23 Q67 11 76 10" stroke="#5fae3f" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="46" cy="44" rx="6" ry="10" fill="rgba(255,255,255,0.22)" transform="rotate(-10 46 44)"/>`,
    wilt_spray: `<rect x="48" y="34" width="22" height="38" rx="6" fill="#5b8fa8"/><path d="M52 34 L52 24 L74 18 L76 26 L62 30 L62 34" fill="#33586b"/><path d="M80 16 L96 10 M82 24 L98 24 M80 32 L94 40" stroke="#7fd4f2" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="12" r="3" fill="#7fd4f2"/><circle cx="102" cy="26" r="3" fill="#7fd4f2"/><circle cx="98" cy="42" r="3" fill="#7fd4f2"/>`,
    sap_tap: `<path d="M46 74 L50 14 L70 14 L74 74 Z" fill="#8a5a2e"/><path d="M56 66 Q60 40 57 22 M66 68 Q64 44 67 24" stroke="#5d3a16" stroke-width="3" fill="none"/><path d="M70 40 L88 44 L88 52 L70 50" fill="#8a9ba8"/><path d="M88 54 Q94 64 88 70 Q82 64 88 54 Z" fill="#8fd95e"/><path d="M88 70 Q88 76 84 76" stroke="#8fd95e" stroke-width="3" fill="none"/>`,
    quick_graft: `<path d="M60 74 L60 36" stroke="#7a5230" stroke-width="8" stroke-linecap="round"/><path d="M60 40 L78 22" stroke="#2e5d22" stroke-width="6" stroke-linecap="round"/><rect x="52" y="38" width="18" height="10" rx="3" fill="#f2c96b" transform="rotate(-24 61 43)"/><ellipse cx="84" cy="18" rx="11" ry="5.5" fill="#5fae3f" transform="rotate(-24 84 18)"/><ellipse cx="44" cy="30" rx="10" ry="5" fill="#5fae3f" transform="rotate(20 44 30)"/><path d="M60 74 Q48 78 40 74 M60 74 Q72 78 80 74" stroke="#5d3a16" stroke-width="4" fill="none"/>`,
    hedge_wall: `<rect x="26" y="34" width="68" height="38" rx="10" fill="#2e5d22"/><circle cx="38" cy="34" r="11" fill="#3f7d2e"/><circle cx="60" cy="30" r="12" fill="#3f7d2e"/><circle cx="82" cy="34" r="11" fill="#3f7d2e"/><circle cx="46" cy="52" r="4" fill="#8fd95e"/><circle cx="72" cy="58" r="4" fill="#8fd95e"/><circle cx="60" cy="46" r="3.5" fill="#c94f42"/><circle cx="84" cy="50" r="3" fill="#c94f42"/>`,
    sawblade_arc: `<path d="M26 60 A40 40 0 0 1 94 26" stroke="#d8dee6" stroke-width="10" fill="none"/><path d="M26 60 A40 40 0 0 1 94 26" stroke="#8a9ba8" stroke-width="10" fill="none" stroke-dasharray="6 7"/><circle cx="30" cy="62" r="7" fill="#c9973f"/><path d="M84 20 L98 12 M90 30 L104 28" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`,
    bramble_burst: `<path d="M60 44 L34 20 M60 44 L60 12 M60 44 L86 20 M60 44 L24 46 M60 44 L96 46 M60 44 L38 70 M60 44 L82 70" stroke="#2e5d22" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="44" r="12" fill="#3f7d2e"/><circle cx="60" cy="44" r="12" fill="none" stroke="#1e4214" stroke-width="3"/><circle cx="56" cy="40" r="3" fill="#c94f42"/><circle cx="66" cy="48" r="3" fill="#c94f42"/>`,
    corrode_blade: `<path d="M32 72 L82 16 Q93 8 95 6 Q93 29 73 50 L44 76 Z" fill="#d8dee6"/><path d="M32 72 L82 16 Q93 8 95 6 Q93 29 73 50 L44 76 Z" fill="none" stroke="#8a9ba8" stroke-width="2.5"/><path d="M32 72 L44 76 L38 82 L27 78 Z" fill="#7a5230"/><path d="M48 62 L80 26" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/><circle cx="72" cy="33" r="6" fill="#c96a2e"/><circle cx="58" cy="49" r="4.5" fill="#a8541e"/><circle cx="80" cy="46" r="3.5" fill="#c96a2e"/><path d="M72 39 Q76 50 72 57 M58 53 Q61 61 58 66" stroke="#c96a2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    rust_reaper: `<path d="M40 78 Q48 42 80 22" stroke="#7a5230" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M80 22 Q58 42 40 38 Q62 54 80 22 Z" fill="#d8dee6"/><path d="M80 22 Q58 42 40 38" stroke="#8a9ba8" stroke-width="3" fill="none"/><path d="M72 30 Q60 40 50 40" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.85"/><circle cx="66" cy="34" r="5" fill="#c96a2e"/><circle cx="54" cy="42" r="3.5" fill="#a8541e"/><path d="M66 39 q1 7 -1 11" stroke="#a8541e" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="88" cy="52" r="3" fill="#c96a2e"/><circle cx="96" cy="64" r="2.5" fill="#a8541e"/><path d="M30 76 L46 76" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/><path d="M86 30 Q96 22 104 24" stroke="rgba(36,26,18,0.5)" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    harvest_strike: `<path d="M52 74 L56 34 M64 74 L64 30 M76 74 L72 34" stroke="#e8a81c" stroke-width="5" stroke-linecap="round"/><ellipse cx="54" cy="28" rx="6" ry="10" fill="#f2c96b"/><ellipse cx="64" cy="24" rx="6" ry="10" fill="#f2c96b"/><ellipse cx="74" cy="28" rx="6" ry="10" fill="#f2c96b"/><path d="M28 52 L92 34" stroke="#d8dee6" stroke-width="6" stroke-linecap="round"/><path d="M28 52 L92 34" stroke="#8a9ba8" stroke-width="2" stroke-linecap="round"/>`,
    fertilizer: `<path d="M60 72 L60 46" stroke="#2e5d22" stroke-width="6" stroke-linecap="round"/><path d="M60 50 Q44 48 42 32 Q58 34 60 50 M60 44 Q74 38 76 24 Q62 30 60 44" fill="#5fae3f"/><path d="M34 20 L36 28 L44 30 L36 32 L34 40 L32 32 L24 30 L32 28 Z" fill="#f2c96b"/><path d="M88 44 L90 50 L96 52 L90 54 L88 60 L86 54 L80 52 L86 50 Z" fill="#f2c96b"/><path d="M44 74 Q60 68 76 74" stroke="#7a5230" stroke-width="5" fill="none"/>`,
    rain_barrel: `<path d="M40 34 L80 34 L76 72 L44 72 Z" fill="#8a5a2e"/><path d="M40 34 L80 34 L76 72 L44 72 Z" fill="none" stroke="#4a2c14" stroke-width="3"/><path d="M42 48 L78 48 M44 62 L76 62" stroke="#5d6b78" stroke-width="5"/><path d="M48 12 L44 24 M62 10 L58 22 M76 12 L72 24" stroke="#7fd4f2" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="34" rx="20" ry="4" fill="#7fd4f2"/>`,
    sap_surge: `<path d="M60 8 Q82 34 82 52 A22 20 0 1 1 38 52 Q38 34 60 8 Z" fill="#5fae3f"/><path d="M60 8 Q82 34 82 52 A22 20 0 1 1 38 52 Q38 34 60 8 Z" fill="none" stroke="#2e5d22" stroke-width="3"/><path d="M66 28 L50 52 L60 52 L54 70 L74 44 L63 44 Z" fill="#f2c96b"/><path d="M66 28 L50 52 L60 52 L54 70 L74 44 L63 44 Z" fill="none" stroke="#8a6a13" stroke-width="2"/><ellipse cx="50" cy="40" rx="5" ry="9" fill="rgba(255,255,255,0.35)" transform="rotate(-16 50 40)"/><circle cx="28" cy="62" r="3.5" fill="#8fd95e"/><circle cx="94" cy="60" r="3.5" fill="#8fd95e"/><circle cx="88" cy="30" r="2.8" fill="#8fd95e"/>`,
    field_dressing: `<path d="M60 70 Q28 50 34 28 Q38 16 52 20 Q60 24 60 32 Q60 24 68 20 Q82 16 86 28 Q92 50 60 70 Z" fill="#e0543e"/><rect x="54" y="34" width="12" height="26" rx="3" fill="#f7ecd2"/><rect x="47" y="41" width="26" height="12" rx="3" fill="#f7ecd2"/>`,
    compost_surge: `<path d="M28 68 Q34 46 60 46 Q86 46 92 68 Z" fill="#5d3a16"/><path d="M28 68 Q34 46 60 46 Q86 46 92 68 Z" fill="none" stroke="#3a2410" stroke-width="3"/><path d="M36 60 Q48 52 60 58 Q72 52 84 60" stroke="#7a5230" stroke-width="4" fill="none"/><circle cx="46" cy="64" r="3" fill="#a9713f"/><circle cx="72" cy="63" r="2.6" fill="#a9713f"/><path d="M60 48 L60 34" stroke="#2e5d22" stroke-width="5" stroke-linecap="round"/><path d="M60 38 Q48 36 46 26 Q58 28 60 38 M60 34 Q70 30 72 21 Q61 25 60 34" fill="#5fae3f"/><path d="M38 26 Q34 18 40 13 M82 28 Q86 20 80 15" stroke="rgba(247,236,210,0.75)" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M34 40 A26 22 0 0 1 62 18 M62 18 L62 9 M62 18 L53 18 M86 44 A26 22 0 0 1 58 66 M58 66 L58 75 M58 66 L67 66" stroke="#2e9d5c" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    greenhouse: `<path d="M30 72 L30 40 L60 20 L90 40 L90 72 Z" fill="rgba(191,232,245,0.75)"/><path d="M30 72 L30 40 L60 20 L90 40 L90 72 Z M60 20 L60 72 M30 52 L90 52" stroke="#33586b" stroke-width="3.5" fill="none"/><path d="M60 72 L60 56" stroke="#2e5d22" stroke-width="5" stroke-linecap="round"/><ellipse cx="52" cy="52" rx="8" ry="4" fill="#5fae3f" transform="rotate(-20 52 52)"/><ellipse cx="68" cy="52" rx="8" ry="4" fill="#5fae3f" transform="rotate(20 68 52)"/>`,
    sun_lamp: `<circle cx="60" cy="40" r="15" fill="#f2c96b"/><path d="M60 14 L60 8 M36 40 L30 40 M84 40 L90 40 M42 22 L38 18 M78 22 L82 18" stroke="#e8a81c" stroke-width="4.5" stroke-linecap="round"/><path d="M48 58 L72 58 L68 72 L52 72 Z" fill="#5d6b78"/><path d="M60 40 L60 58" stroke="#8a6a13" stroke-width="4"/>`,
    heartwood_saw: `<ellipse cx="36" cy="60" rx="22" ry="14" fill="#a9713f"/><ellipse cx="36" cy="60" rx="14" ry="8.5" fill="none" stroke="#5d3a16" stroke-width="2.5"/><ellipse cx="36" cy="60" rx="6.5" ry="3.8" fill="none" stroke="#5d3a16" stroke-width="2"/><path d="M44 46 L96 18 L102 30 L52 58 Z" fill="#d8dee6"/><path d="M44 46 L96 18 L102 30 L52 58 Z" fill="none" stroke="#8a9ba8" stroke-width="2.5"/><path d="M52 58 L60 50 L66 56 L74 46 L80 52 L88 42 L94 48 L102 30" stroke="#5d6b78" stroke-width="3.5" fill="none" stroke-linejoin="round"/><path d="M56 50 L92 30" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/><rect x="94" y="10" width="17" height="13" rx="4" fill="#7a5230" transform="rotate(-24 102 16)"/><path d="M50 38 Q62 28 76 26 M56 44 Q68 36 80 34" stroke="rgba(36,26,18,0.5)" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="48" cy="66" r="2.6" fill="#e8b73a"/><circle cx="58" cy="70" r="2.2" fill="#e8b73a"/><circle cx="42" cy="72" r="2" fill="#c9973f"/>`,
    pollen_storm: `<ellipse cx="60" cy="74" rx="30" ry="5" fill="rgba(122,82,19,0.45)"/><path d="M26 16 Q60 6 94 16 Q88 27 60 27 Q32 27 26 16 Z" fill="#f2c96b"/><path d="M32 27 Q60 20 88 27 Q82 37 60 37 Q38 37 32 27 Z" fill="#e8a81c"/><path d="M40 37 Q60 32 80 37 Q75 46 60 46 Q45 46 40 37 Z" fill="#f2c96b"/><path d="M47 46 Q60 42 73 46 Q69 54 60 54 Q51 54 47 46 Z" fill="#e8a81c"/><path d="M53 54 Q60 51 67 54 Q64 66 60 74 Q56 66 53 54 Z" fill="#c97f16"/><path d="M30 20 Q60 12 90 20 M38 32 Q60 26 82 32 M48 42 Q60 38 72 42" stroke="#8a5a13" stroke-width="2.5" fill="none"/><circle cx="22" cy="30" r="4" fill="#ffe9a8"/><circle cx="100" cy="26" r="4" fill="#ffe9a8"/><circle cx="28" cy="52" r="3.5" fill="#f2c96b"/><circle cx="94" cy="50" r="3.5" fill="#f2c96b"/><circle cx="40" cy="66" r="3" fill="#ffe9a8"/><circle cx="84" cy="64" r="3" fill="#ffe9a8"/><ellipse cx="18" cy="44" rx="7" ry="3.4" fill="#5fae3f" transform="rotate(-24 18 44)"/><ellipse cx="104" cy="40" rx="7" ry="3.4" fill="#5fae3f" transform="rotate(20 104 40)"/>`,
    deep_roots: `<path d="M60 46 L60 28 M60 33 Q44 26 38 17 M60 33 Q76 26 82 17 M60 28 L60 16" stroke="#4a2c14" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="38" cy="18" r="7" fill="#5fae3f"/><circle cx="82" cy="18" r="7" fill="#5fae3f"/><circle cx="60" cy="16" r="7" fill="#8fd95e"/><path d="M60 46 Q48 58 38 62 M60 46 Q60 62 54 74 M60 46 Q72 58 82 62 M60 46 Q66 62 70 72" stroke="#7a5230" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M28 46 L92 46" stroke="#5d3a16" stroke-width="3" stroke-dasharray="5 5"/>`,
    vine_lash: `<path d="M26 70 Q44 30 78 22 Q96 18 100 30" stroke="#2e5d22" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M26 70 Q44 30 78 22" stroke="#5fae3f" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/><path d="M52 42 L42 28 M70 30 L64 15 M88 24 L86 10" stroke="#2e5d22" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="40" cy="58" rx="10" ry="5" fill="#5fae3f" transform="rotate(-22 40 58)"/><ellipse cx="82" cy="38" rx="9" ry="4.5" fill="#5fae3f" transform="rotate(18 82 38)"/><path d="M94 44 L106 38 M92 56 L104 54" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`,
    mulch_shield: `<path d="M60 12 L86 22 L86 44 Q86 64 60 74 Q34 64 34 44 L34 22 Z" fill="#5d3a16"/><path d="M60 12 L86 22 L86 44 Q86 64 60 74 Q34 64 34 44 L34 22 Z" fill="none" stroke="#3a2410" stroke-width="3.5"/><ellipse cx="50" cy="34" rx="7" ry="4" fill="#a9713f" transform="rotate(-18 50 34)"/><ellipse cx="70" cy="50" rx="8" ry="4.5" fill="#a9713f" transform="rotate(14 70 50)"/><ellipse cx="52" cy="58" rx="6" ry="3.5" fill="#8a5a2e"/><path d="M60 38 L60 26" stroke="#2e5d22" stroke-width="4.5" stroke-linecap="round"/><path d="M60 30 Q50 28 48 20 Q58 22 60 30 M60 27 Q69 24 70 17 Q61 20 60 27" fill="#5fae3f"/>`,
    gear_grinder: `<circle cx="46" cy="42" r="21" fill="none" stroke="#8a9ba8" stroke-width="10" stroke-dasharray="8 6"/><circle cx="46" cy="42" r="9" fill="#c9973f"/><circle cx="46" cy="42" r="4" fill="#5d4a22"/><circle cx="78" cy="46" r="16" fill="none" stroke="#6b7d8c" stroke-width="8" stroke-dasharray="6.5 5"/><circle cx="78" cy="46" r="6.5" fill="#c9973f"/><path d="M40 66 Q60 74 82 64" stroke="#c96a2e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="52" cy="70" r="3" fill="#c96a2e"/><circle cx="72" cy="68" r="2.6" fill="#a8541e"/><path d="M60 30 L66 22 M64 36 L72 30" stroke="#f2c96b" stroke-width="3.5" stroke-linecap="round"/>`,
    bramble_snare: `<path d="M30 68 Q60 54 90 68" stroke="#2e5d22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M38 62 L30 46 M56 56 L52 38 M74 56 L78 38 M86 62 L94 48" stroke="#2e5d22" stroke-width="6" stroke-linecap="round"/><ellipse cx="60" cy="52" rx="26" ry="12" fill="none" stroke="#7a5230" stroke-width="5"/><path d="M60 40 L60 26" stroke="#7a5230" stroke-width="4.5" stroke-linecap="round"/><circle cx="60" cy="22" r="5" fill="#c9973f"/><circle cx="42" cy="50" r="3.5" fill="#c94f42"/><circle cx="78" cy="50" r="3.5" fill="#c94f42"/>`,
    orchard_wrath: `<circle cx="60" cy="46" r="27" fill="#c94f42"/><circle cx="60" cy="46" r="27" fill="none" stroke="#7e2418" stroke-width="3.5"/><circle cx="60" cy="46" r="18" fill="none" stroke="#8a9ba8" stroke-width="7" stroke-dasharray="6 5"/><circle cx="60" cy="46" r="9" fill="#a33a2c"/><path d="M60 19 Q66 8 78 8" stroke="#4a2c14" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M34 66 Q26 48 38 38 M86 66 Q94 48 82 38 M60 76 Q50 66 54 58 M60 76 Q70 66 66 58" stroke="#e8742a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M40 70 Q34 58 42 52 M80 70 Q86 58 78 52" stroke="#f2c96b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="52" cy="42" r="3.2" fill="#241a12"/><circle cx="68" cy="42" r="3.2" fill="#241a12"/><path d="M50 54 L57 49 L60 54 L63 49 L70 54" stroke="#241a12" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`,
    second_spring: `<path d="M34 70 Q60 60 86 70 L82 78 L38 78 Z" fill="#5d6b78"/><path d="M60 68 Q48 52 60 40 Q72 52 60 68 Z" fill="#7fd4f2"/><path d="M60 40 Q56 28 46 24 M60 40 Q64 26 76 22" stroke="#2e5d22" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="44" cy="22" rx="9" ry="4.5" fill="#5fae3f" transform="rotate(-22 44 22)"/><ellipse cx="78" cy="20" rx="9" ry="4.5" fill="#5fae3f" transform="rotate(20 78 20)"/><path d="M42 58 Q48 62 54 58 M66 58 Q72 62 78 58" stroke="#bfe8f5" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="36" cy="42" r="3" fill="#7fd4f2"/><circle cx="86" cy="40" r="3" fill="#7fd4f2"/>`,
  };
  return artWrap(kind, arts[cardId] || arts.pruning_shear);
}
// ---------- HUD / status / cards / combat ----------
export function statusBadgesHtml(entity, isPlayer) {
  const badges = [];
  if (entity.bark > 0 || (isPlayer && entity.playerBark > 0)) badges.push(`<span class="status-badge bark-badge">Bark ${isPlayer ? entity.playerBark : entity.bark}</span>`);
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
    return relic ? `<span class="relic-icon" title="${escapeHtml(relic.name)}: ${escapeHtml(relic.text)}">${relicIconSvg(id, 34)}</span>` : "";
  }).join("");
  const hpPercent = Math.max(0, Math.min(100, (state.playerHp / state.playerMaxHp) * 100));
  const bark = combat ? combat.playerBark : 0;
  const sapText = combat ? combat.sap + "/" + combat.maxSap : "3/3";
  const deckCount = combat ? combat.drawPile.length : state.deck.length;
  const discardCount = combat ? combat.discardPile.length : 0;
  return `<header class="hud">
    <div class="hud-group hud-hp"><span class="hud-label">${hudIconSvg("hp")} HP</span><span class="hud-value">${state.playerHp}/${state.playerMaxHp}</span><span class="hp-bar"><span class="hp-fill" style="width:${hpPercent}%"></span></span></div>
    <div class="hud-group"><span class="hud-label">${hudIconSvg("bark")} Bark</span><span class="hud-value">${bark}</span></div>
    <div class="sap-orb" title="Sap (energy)"><span class="sap-orb-value">${sapText}</span><span class="sap-orb-label">SAP</span></div>
    <div class="hud-group"><span class="hud-label">${hudIconSvg("deck")} Deck</span><span class="hud-value">${deckCount}</span></div>
    <div class="hud-group"><span class="hud-label">${hudIconSvg("discard")} Discard</span><span class="hud-value">${discardCount}</span></div>
    <div class="hud-group"><span class="hud-label">${hudIconSvg("seeds")} Seeds</span><span class="hud-value">${state.seeds}</span></div>
    <div class="hud-group"><span class="hud-label">${hudIconSvg("floor")} Floor</span><span class="hud-value">${floor}</span></div>
    <div class="relic-row" title="Relics">${relicIcons || '<span class="relic-empty">No relics yet</span>'}</div>
  </header>`;
}
// Short synergy label derived from the card's real effects (display only).
export function synergyTag(def) {
  if (!def) return "Utility";
  if (def.perRust || def.rust) return "Rust synergy";
  if (def.kind === "power") return "Engine";
  if ((def.hits || 1) >= 3) return "Multi-hit";
  if ((def.damage || 0) >= 14) return "Burst";
  if (def.cracked) return "Setup";
  if (def.draw || def.sap) return "Tempo";
  if ((def.block || 0) >= 8) return "Defense";
  if (def.heal) return "Sustain";
  if (def.fertilized) return "Growth";
  if (def.wilted) return "Control";
  return "Utility";
}
// Live damage preview for the selected card against one enemy. Mirrors the
// combat.js formula exactly: per-hit = damage + Fertilized + Sun Lamp bonus
// (+ perRust x Rust, +3 for an unused Sharpened Edge first attack), Cracked
// multiplies each hit by 1.5 (floored), Bark absorbs across hits.
export function previewFor(state, enemy) {
  const combat = state.combat;
  if (!combat || combat.selectedHandIndex < 0 || !enemy.alive) return null;
  const instance = combat.hand[combat.selectedHandIndex];
  if (!instance) return null;
  const stats = cardEffectiveStats(instance);
  if (stats.kind !== "attack" || !(stats.damage > 0)) {
    if (stats.target === "enemy" && combat.targetedEnemyUid === enemy.uid) {
      const parts = [];
      if (stats.rust) parts.push("Rust +" + stats.rust);
      if (stats.cracked) parts.push("Cracked +" + stats.cracked);
      if (stats.wilted) parts.push("Wilted +" + stats.wilted);
      if (parts.length) return { text: parts.join(" · "), total: 0, hpDmg: 0, lethal: false, statusOnly: true };
    }
    return null;
  }
  if (stats.target === "enemy" && combat.targetedEnemyUid !== enemy.uid) return null;
  const powerBonus = combat.powers.filter((p) => p.powerId === "sunlamp").reduce((sum, p) => sum + p.amount, 0);
  let perHit = (stats.damage || 0) + combat.playerFertilized + powerBonus;
  if (stats.perRust) perHit += stats.perRust * enemy.rust;
  if (hasRelic(state, "sharp_edge") && !combat.firstAttackUsed) perHit += 3;
  const hits = stats.hits || 1;
  let barkLeft = enemy.bark;
  let total = 0;
  let hpDmg = 0;
  for (let h = 0; h < hits; h++) {
    let d = perHit;
    if (enemy.cracked > 0) d = Math.floor(d * 1.5);
    total += d;
    const absorbed = Math.min(barkLeft, d);
    barkLeft -= absorbed;
    hpDmg += d - absorbed;
  }
  const lethal = hpDmg >= enemy.hp;
  let text = hits > 1 ? total + " dmg (" + hits + " hits)" : total + " dmg";
  if (enemy.bark > 0 && hpDmg < total) text += " · " + hpDmg + " to HP";
  if (lethal) text += " · LETHAL";
  return { text, total, hpDmg, lethal, statusOnly: false };
}
function powerEffectLabel(power) {
  if (power.powerId === "sunlamp") return "+" + power.amount + " dmg";
  if (power.powerId === "greenhouse") return "+" + power.amount + " Bark/turn";
  if (power.powerId === "deeproots") return "heal " + power.amount + "/turn";
  return "active";
}
function impactBurstSvg() {
  return `<svg class="impact-burst" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="86" fill="rgba(242,201,107,0.20)"/><path d="M110 14 L122 62 L168 30 L140 74 L196 70 L152 98 L204 124 L152 122 L182 168 L138 140 L132 196 L110 146 L88 196 L82 140 L38 168 L68 122 L16 124 L68 98 L24 70 L80 74 L52 30 L98 62 Z" fill="rgba(255,233,168,0.48)"/><path d="M58 168 L168 52" stroke="rgba(255,255,255,0.9)" stroke-width="8" stroke-linecap="round"/><path d="M70 178 L180 62" stroke="rgba(255,107,87,0.85)" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="60" r="4.5" fill="#ffe9a8"/><circle cx="182" cy="150" r="5" fill="#ffe9a8"/><circle cx="160" cy="34" r="4" fill="#fff"/><circle cx="34" cy="140" r="4" fill="#fff"/></svg>`;
}
export function cardHtml(state, instance, handIndex, options) {
  const opts = options || {};
  const def = CARD_BY_ID[instance.cardId];
  const stats = cardEffectiveStats(instance);
  const cost = opts.fixedCost !== undefined ? opts.fixedCost : (state.combat ? effectiveCardCost(state, instance) : stats.cost);
  const affordable = opts.affordable !== undefined ? opts.affordable : (!state.combat || state.combat.sap >= cost);
  const selected = state.combat && state.combat.selectedHandIndex === handIndex;
  const rarityColor = RARITY_COLORS[def.rarity] || "#ccc";
  const rarityTint = RARITY_TINTS[def.rarity] || "#f3e3c8";
  const kindLabel = def.kind === "attack" ? "Attack" : def.kind === "power" ? "Power" : "Skill";
  const classes = ["game-card", "rarity-" + def.rarity, affordable ? "affordable" : "unaffordable", selected ? "selected" : "", opts.large ? "card-large" : ""].join(" ");
  const dataAttrs = opts.dataAction ? ` data-action="${opts.dataAction}" data-index="${handIndex}"` : (handIndex >= 0 ? ` data-action="select-card" data-index="${handIndex}"` : "");
  return `<div class="${classes}"${dataAttrs} style="--rarity:${rarityColor};--rarity-tint:${rarityTint}">
    <div class="card-top"><span class="card-cost">${cost}</span><span class="card-name">${escapeHtml(cardDisplayName(instance))}</span></div>
    <div class="card-art">${cardArtSvg(instance.cardId)}</div>
    <div class="card-meta">${kindLabel} · ${def.rarity} · <span class="card-tag">${synergyTag(def).replace(" synergy", "")}</span></div>
    <div class="card-text">${escapeHtml(stats.text)}</div>
    ${handIndex >= 0 && !opts.hideHotkey ? `<div class="card-hotkey">${handIndex + 1}</div>` : ""}
  </div>`;
}
export function combatHtml(state) {
  const combat = state.combat;
  const bossEnemy = combat.enemies.find((e) => e.defId === "heartwood_engine" && e.alive);
  const bossPhase2 = !!(bossEnemy && bossEnemy.phase === 2);
  const enemiesHtml = combat.enemies.map((enemy) => {
    const intent = intentDisplay(enemy.intent);
    const hpPercent = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    const isTargeted = combat.targetedEnemyUid === enemy.uid && enemy.alive;
    const flashClass = enemy.flashTicks > 0 ? " enemy-flash" : "";
    const deadClass = enemy.alive ? "" : " enemy-dead";
    const intentClass = enemy.intent ? "intent-" + enemy.intent.kind : "";
    const isBoss = enemy.defId === "heartwood_engine";
    const preview = previewFor(state, enemy);
    const ghost = preview && preview.hpDmg > 0
      ? `<span class="preview-ghost" style="left:${Math.max(0, ((enemy.hp - preview.hpDmg) / enemy.maxHp) * 100)}%;width:${Math.min(preview.hpDmg, enemy.hp) / enemy.maxHp * 100}%"></span>`
      : "";
    const chip = preview
      ? `<div class="preview-chip${preview.lethal ? " preview-lethal" : ""}${preview.statusOnly ? " preview-status" : ""}">→ ${escapeHtml(preview.text)}</div>`
      : "";
    const phaseTick = isBoss ? `<span class="phase-tick" title="Phase II at half HP"></span>` : "";
    const phaseChip = isBoss && enemy.phase === 2 ? `<span class="phase-chip">PHASE II</span>` : "";
    return `<div class="enemy${flashClass}${deadClass}${isTargeted ? " enemy-targeted" : ""}${isBoss ? " enemy-boss" : ""}${preview && preview.lethal ? " enemy-lethal" : ""}" data-action="target-enemy" data-uid="${enemy.uid}">
      ${enemy.alive ? `<div class="intent-badge ${intentClass}">${intentIconSvg(enemy.intent ? enemy.intent.kind : "attack")}<span class="intent-text">${escapeHtml(intent.text)}</span><span class="intent-sub">${escapeHtml(intent.sub)}</span></div>` : `<div class="intent-badge intent-dead"><span class="intent-text">PRUNED</span></div>`}
      <div class="enemy-art">${isTargeted ? impactBurstSvg() : ""}${enemySvg(enemy, isBoss ? 300 : 232)}${chip}</div>
      <div class="enemy-plate">
        <div class="enemy-name">${escapeHtml(enemy.name)}${phaseChip}</div>
        <div class="enemy-hp-bar"><span class="enemy-hp-fill" style="width:${hpPercent}%"></span>${ghost}${phaseTick}<span class="enemy-hp-text">${enemy.hp}/${enemy.maxHp}</span></div>
        ${statusBadgesHtml(enemy, false)}
        ${isTargeted ? `<div class="target-marker">▼ TARGET</div>` : ""}
      </div>
    </div>`;
  }).join("");
  const handHtml = combat.hand.map((instance, index) => {
    const total = combat.hand.length;
    const mid = (total - 1) / 2;
    const angle = (index - mid) * 1.5;
    const lift = Math.abs(index - mid) * 2;
    return `<div class="hand-slot" style="transform: rotate(${angle}deg) translateY(${lift}px)">${cardHtml(state, instance, index)}</div>`;
  }).join("");
  const powersHtml = combat.powers.length
    ? `<div class="powers-row">${combat.powers.map((p) => `<span class="power-badge">✦ ${escapeHtml(p.name)} ${escapeHtml(powerEffectLabel(p))}</span>`).join("")}</div>`
    : "";
  const phaseBannerHtml = bossPhase2
    ? `<div class="phase-banner">⚠ PHASE II — THE HEARTWOOD ENGINE CRACKS OPEN ⚠</div>`
    : "";
  const floatersHtml = combat.floaters.map((f) => `<div class="floater floater-${f.kind}" data-target="${f.targetUid}">${escapeHtml(f.text)}</div>`).join("");
  let hint = "Click a card, then click an enemy. Keys 1–5 select, E ends turn, M opens map.";
  if (combat.selectedHandIndex >= 0 && combat.hand[combat.selectedHandIndex]) {
    const selDef = CARD_BY_ID[combat.hand[combat.selectedHandIndex].cardId];
    const target = combat.enemies.find((e) => e.uid === combat.targetedEnemyUid && e.alive);
    const selPreview = target ? previewFor(state, target) : null;
    if (selDef && selDef.target === "all") hint = selDef.name + " hits ALL enemies — click any enemy to play it, or click the card again to cancel.";
    else if (selDef && target && selPreview && !selPreview.statusOnly) hint = selDef.name + " → " + target.name + ": " + selPreview.text + ". Click the enemy to strike.";
    else if (selDef && target && selPreview) hint = selDef.name + " → " + target.name + ": " + selPreview.text + ". Click the enemy to apply.";
    else hint = "Card selected — click an enemy to play it, or click the card again to cancel.";
  }
  return `<div class="screen combat-screen">
    ${hudHtml(state)}
    <div class="combat-hint">${escapeHtml(hint)}</div>
    <div class="combat-arena">
      <div class="arena-backdrop">${arenaBackdropSvg()}</div>
      ${phaseBannerHtml}
      <div class="player-side">
        <div class="player-art">${playerSvg(238)}</div>
        <div class="player-plate">
          <div class="player-name">Gardener-Knight</div>
          ${statusBadgesHtml(combat, true)}
          ${powersHtml}
        </div>
      </div>
      <div class="enemies-side">${enemiesHtml}</div>
      <div class="floaters-layer">${floatersHtml}</div>
    </div>
    <div class="hand-row">${handHtml || '<div class="hand-empty">No cards in hand</div>'}</div>
    <button class="end-turn-button" data-action="end-turn">END TURN (E)</button>
    <div class="turn-indicator">Turn ${combat.turn} · ${combat.phase === "player" ? "Your move" : "Enemy move"}</div>
  </div>`;
}
