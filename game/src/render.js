// Combat rendering for Orchard of Iron (DOM + inline SVG).
import { CARD_BY_ID, RELIC_BY_ID, cardEffectiveStats, cardDisplayName } from "./cards.js";
import { ENEMY_DEFS, intentDisplay } from "./enemies.js";
import { effectiveCardCost } from "./combat.js";
import { currentFloorNumber } from "./state.js";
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
      ${angryEyes(75, 90, 13)}
      <path d="M62 110 L69 104 L75 110 L81 104 L88 110" stroke="#241a12" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <ellipse cx="96" cy="40" rx="11" ry="5" fill="#5fae3f" transform="rotate(24 96 40)"/>`;
  } else if (def.shape === "bramble") {
    inner = `${contactShadow(75, 138, 50)}
      <path d="M38 74 L18 46 M112 74 L132 46 M75 50 L75 18 M44 116 L24 134 M106 116 L126 134 M56 56 L44 30 M94 56 L106 30" stroke="#2e5d22" stroke-width="9" stroke-linecap="round"/>
      <circle cx="75" cy="92" r="48" fill="${body}"/>
      <circle cx="75" cy="92" r="48" fill="none" stroke="#1e4214" stroke-width="4"/>
      <path d="M42 76 Q75 60 108 76 M40 106 Q75 92 110 106" stroke="#2e5d22" stroke-width="6" fill="none"/>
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
  } else {
    // The Heartwood Engine — giant mechanical tree.
    inner = `${contactShadow(75, 140, 54)}
      <path d="M56 132 Q46 142 34 142 M94 132 Q104 142 116 142" stroke="#4a2c14" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M58 134 L64 66 L86 66 L92 134 Z" fill="${body}"/>
      <path d="M58 134 L64 66 L86 66 L92 134 Z" fill="none" stroke="#4a2c14" stroke-width="4"/>
      <path d="M66 120 Q72 96 68 76 M84 122 Q80 98 83 78" stroke="#6e4420" stroke-width="4" fill="none"/>
      <path d="M64 72 Q40 58 30 38 M86 72 Q110 58 120 38 M75 66 L75 34" stroke="#4a2c14" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${gearRing(30, 32, 13, 9, "#5fae3f", 8)}
      ${gearRing(120, 32, 13, 9, "#5fae3f", 8)}
      ${gearRing(75, 22, 15, 10, "#8fd95e", 9)}
      <circle cx="30" cy="32" r="4" fill="#c9973f"/><circle cx="120" cy="32" r="4" fill="#c9973f"/><circle cx="75" cy="22" r="5" fill="#c9973f"/>
      ${gearRing(75, 102, 17, 10, "#c9973f", 8)}
      <circle cx="75" cy="102" r="10" fill="#8fd95e"/>
      <circle cx="75" cy="102" r="10" fill="none" stroke="#2e5d22" stroke-width="3"/>
      <circle cx="72" cy="99" r="3" fill="#eaffd8"/>
      <circle cx="66" cy="84" r="4" fill="#f2c96b"/><circle cx="84" cy="84" r="4" fill="#f2c96b"/>
      <path d="M58 78 L70 82 M92 78 L80 82" stroke="#241a12" stroke-width="4" stroke-linecap="round"/>
      <path d="M64 124 L86 124" stroke="#241a12" stroke-width="4" stroke-linecap="round"/>
      <path d="M92 96 Q104 92 106 82" stroke="#8a9ba8" stroke-width="5" fill="none"/>
      <circle cx="107" cy="79" r="4" fill="#8a9ba8"/>
      <circle cx="64" cy="130" r="3" fill="#c9973f"/><circle cx="86" cy="130" r="3" fill="#c9973f"/>`;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 150 150" aria-hidden="true">${inner}</svg>`;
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
    <path d="M96 66 Q112 58 118 46" stroke="#2e5d22" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M116 50 L134 30 M118 44 L138 40" stroke="#d8dee6" stroke-width="6" stroke-linecap="round"/>
    <circle cx="118" cy="47" r="4.5" fill="#c9973f"/>
    <path d="M112 54 Q120 62 128 56 M114 50 Q122 56 130 48" stroke="#7a5230" stroke-width="4" fill="none" stroke-linecap="round"/>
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
  return `<svg class="arena-backdrop-svg" viewBox="0 0 1240 360" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#6f9a4a"/><stop offset="0.45" stop-color="#476b32"/><stop offset="0.75" stop-color="#2c421e"/><stop offset="1" stop-color="#1d2c12"/>
      </linearGradient>
      <radialGradient id="sunG" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.95"/><stop offset="0.4" stop-color="#f2c96b" stop-opacity="0.45"/><stop offset="1" stop-color="#f2c96b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="1240" height="360" fill="url(#skyG)"/>
    <circle cx="1060" cy="52" r="120" fill="url(#sunG)"/>
    <circle cx="1060" cy="52" r="30" fill="#ffe9a8" opacity="0.9"/>
    <ellipse cx="220" cy="46" rx="120" ry="16" fill="rgba(247,236,210,0.16)"/>
    <ellipse cx="620" cy="30" rx="150" ry="13" fill="rgba(247,236,210,0.12)"/>
    ${tree(90, 216, 1.15, "rgba(24,38,14,0.55)", "rgba(24,38,14,0.55)")}
    ${tree(300, 210, 0.9, "rgba(24,38,14,0.45)", "rgba(24,38,14,0.45)")}
    ${tree(560, 214, 1.05, "rgba(24,38,14,0.5)", "rgba(24,38,14,0.5)")}
    ${tree(830, 208, 0.85, "rgba(24,38,14,0.45)", "rgba(24,38,14,0.45)")}
    ${tree(1130, 214, 1.1, "rgba(24,38,14,0.55)", "rgba(24,38,14,0.55)")}
    ${tree(180, 226, 1.5, "rgba(16,26,8,0.75)", "rgba(16,26,8,0.75)")}
    ${tree(470, 222, 1.25, "rgba(16,26,8,0.65)", "rgba(16,26,8,0.65)")}
    ${tree(980, 224, 1.4, "rgba(16,26,8,0.7)", "rgba(16,26,8,0.7)")}
    <rect x="0" y="216" width="1240" height="144" fill="#33220f"/>
    <rect x="0" y="216" width="1240" height="10" fill="#5a7d33"/>
    <rect x="0" y="226" width="1240" height="6" fill="#476b32"/>
    <path d="M0 252 L1240 252 M0 288 L1240 288 M0 324 L1240 324" stroke="rgba(0,0,0,0.35)" stroke-width="4"/>
    <path d="M120 226 L110 360 M420 226 L430 360 M740 226 L730 360 M1040 226 L1050 360" stroke="rgba(0,0,0,0.25)" stroke-width="4"/>
    <ellipse cx="180" cy="238" rx="150" ry="14" fill="rgba(0,0,0,0.22)"/>
    <ellipse cx="700" cy="238" rx="230" ry="15" fill="rgba(0,0,0,0.22)"/>
    <path d="M60 224 L66 208 M78 224 L82 210 M1150 224 L1156 208 M1168 224 L1172 210 M640 224 L646 210" stroke="#8fd95e" stroke-width="4" stroke-linecap="round"/>
    ${gearRing(340, 306, 16, 9, "rgba(201,151,63,0.5)", 8)}
    ${gearRing(900, 322, 12, 8, "rgba(201,151,63,0.4)", 7)}
    <circle cx="340" cy="306" r="4" fill="rgba(201,151,63,0.5)"/>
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
  return `<svg class="intent-icon-svg" width="28" height="28" viewBox="0 0 30 30" aria-hidden="true">${paths[kind] || paths.attack}</svg>`;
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
    cracked_pot: `<path d="M40 30 L80 30 L74 70 Q60 76 46 70 Z" fill="#b07a45"/><path d="M40 30 L80 30 L74 70 Q60 76 46 70 Z" fill="none" stroke="#5d3a16" stroke-width="3.5"/><rect x="36" y="22" width="48" height="10" rx="3" fill="#8a5a2e"/><path d="M58 32 L52 44 L62 52 L54 66" stroke="${ink}" stroke-width="3.5" fill="none"/><path d="M60 22 Q58 12 50 10 M62 22 Q66 12 74 12" stroke="#5fae3f" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    wilt_spray: `<rect x="48" y="34" width="22" height="38" rx="6" fill="#5b8fa8"/><path d="M52 34 L52 24 L74 18 L76 26 L62 30 L62 34" fill="#33586b"/><path d="M80 16 L96 10 M82 24 L98 24 M80 32 L94 40" stroke="#7fd4f2" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="12" r="3" fill="#7fd4f2"/><circle cx="102" cy="26" r="3" fill="#7fd4f2"/><circle cx="98" cy="42" r="3" fill="#7fd4f2"/>`,
    sap_tap: `<path d="M46 74 L50 14 L70 14 L74 74 Z" fill="#8a5a2e"/><path d="M56 66 Q60 40 57 22 M66 68 Q64 44 67 24" stroke="#5d3a16" stroke-width="3" fill="none"/><path d="M70 40 L88 44 L88 52 L70 50" fill="#8a9ba8"/><path d="M88 54 Q94 64 88 70 Q82 64 88 54 Z" fill="#8fd95e"/><path d="M88 70 Q88 76 84 76" stroke="#8fd95e" stroke-width="3" fill="none"/>`,
    quick_graft: `<path d="M60 74 L60 36" stroke="#7a5230" stroke-width="8" stroke-linecap="round"/><path d="M60 40 L78 22" stroke="#2e5d22" stroke-width="6" stroke-linecap="round"/><rect x="52" y="38" width="18" height="10" rx="3" fill="#f2c96b" transform="rotate(-24 61 43)"/><ellipse cx="84" cy="18" rx="11" ry="5.5" fill="#5fae3f" transform="rotate(-24 84 18)"/><ellipse cx="44" cy="30" rx="10" ry="5" fill="#5fae3f" transform="rotate(20 44 30)"/><path d="M60 74 Q48 78 40 74 M60 74 Q72 78 80 74" stroke="#5d3a16" stroke-width="4" fill="none"/>`,
    hedge_wall: `<rect x="26" y="34" width="68" height="38" rx="10" fill="#2e5d22"/><circle cx="38" cy="34" r="11" fill="#3f7d2e"/><circle cx="60" cy="30" r="12" fill="#3f7d2e"/><circle cx="82" cy="34" r="11" fill="#3f7d2e"/><circle cx="46" cy="52" r="4" fill="#8fd95e"/><circle cx="72" cy="58" r="4" fill="#8fd95e"/><circle cx="60" cy="46" r="3.5" fill="#c94f42"/><circle cx="84" cy="50" r="3" fill="#c94f42"/>`,
    sawblade_arc: `<path d="M26 60 A40 40 0 0 1 94 26" stroke="#d8dee6" stroke-width="10" fill="none"/><path d="M26 60 A40 40 0 0 1 94 26" stroke="#8a9ba8" stroke-width="10" fill="none" stroke-dasharray="6 7"/><circle cx="30" cy="62" r="7" fill="#c9973f"/><path d="M84 20 L98 12 M90 30 L104 28" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`,
    bramble_burst: `<path d="M60 44 L34 20 M60 44 L60 12 M60 44 L86 20 M60 44 L24 46 M60 44 L96 46 M60 44 L38 70 M60 44 L82 70" stroke="#2e5d22" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="44" r="12" fill="#3f7d2e"/><circle cx="60" cy="44" r="12" fill="none" stroke="#1e4214" stroke-width="3"/><circle cx="56" cy="40" r="3" fill="#c94f42"/><circle cx="66" cy="48" r="3" fill="#c94f42"/>`,
    corrode_blade: `<path d="M34 70 L80 18 Q90 10 92 8 Q90 28 72 48 L46 74 Z" fill="#d8dee6"/><path d="M34 70 L46 74 L40 80 L30 76 Z" fill="#7a5230"/><circle cx="70" cy="34" r="5" fill="#c96a2e"/><circle cx="58" cy="48" r="4" fill="#a8541e"/><path d="M70 40 Q74 50 70 56" stroke="#c96a2e" stroke-width="3.5" fill="none"/>`,
    rust_reaper: `<path d="M44 76 Q52 44 78 26" stroke="#7a5230" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 26 Q62 40 48 38 Q66 48 78 26 Z" fill="#d8dee6"/><circle cx="66" cy="34" r="4" fill="#c96a2e"/><circle cx="56" cy="40" r="3" fill="#a8541e"/><path d="M34 74 L48 74" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`,
    harvest_strike: `<path d="M52 74 L56 34 M64 74 L64 30 M76 74 L72 34" stroke="#e8a81c" stroke-width="5" stroke-linecap="round"/><ellipse cx="54" cy="28" rx="6" ry="10" fill="#f2c96b"/><ellipse cx="64" cy="24" rx="6" ry="10" fill="#f2c96b"/><ellipse cx="74" cy="28" rx="6" ry="10" fill="#f2c96b"/><path d="M28 52 L92 34" stroke="#d8dee6" stroke-width="6" stroke-linecap="round"/><path d="M28 52 L92 34" stroke="#8a9ba8" stroke-width="2" stroke-linecap="round"/>`,
    fertilizer: `<path d="M60 72 L60 46" stroke="#2e5d22" stroke-width="6" stroke-linecap="round"/><path d="M60 50 Q44 48 42 32 Q58 34 60 50 M60 44 Q74 38 76 24 Q62 30 60 44" fill="#5fae3f"/><path d="M34 20 L36 28 L44 30 L36 32 L34 40 L32 32 L24 30 L32 28 Z" fill="#f2c96b"/><path d="M88 44 L90 50 L96 52 L90 54 L88 60 L86 54 L80 52 L86 50 Z" fill="#f2c96b"/><path d="M44 74 Q60 68 76 74" stroke="#7a5230" stroke-width="5" fill="none"/>`,
    rain_barrel: `<path d="M40 34 L80 34 L76 72 L44 72 Z" fill="#8a5a2e"/><path d="M40 34 L80 34 L76 72 L44 72 Z" fill="none" stroke="#4a2c14" stroke-width="3"/><path d="M42 48 L78 48 M44 62 L76 62" stroke="#5d6b78" stroke-width="5"/><path d="M48 12 L44 24 M62 10 L58 22 M76 12 L72 24" stroke="#7fd4f2" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="34" rx="20" ry="4" fill="#7fd4f2"/>`,
    sap_surge: `<path d="M60 12 Q78 34 78 50 A18 18 0 1 1 42 50 Q42 34 60 12 Z" fill="#5fae3f"/><path d="M60 12 Q78 34 78 50 A18 18 0 1 1 42 50 Q42 34 60 12 Z" fill="none" stroke="#2e5d22" stroke-width="3"/><path d="M64 30 L52 50 L60 50 L56 66 L72 44 L63 44 Z" fill="#f2c96b"/>`,
    field_dressing: `<path d="M60 70 Q28 50 34 28 Q38 16 52 20 Q60 24 60 32 Q60 24 68 20 Q82 16 86 28 Q92 50 60 70 Z" fill="#e0543e"/><rect x="54" y="34" width="12" height="26" rx="3" fill="#f7ecd2"/><rect x="47" y="41" width="26" height="12" rx="3" fill="#f7ecd2"/>`,
    compost_surge: `<path d="M34 66 Q40 44 60 44 Q80 44 86 66 Z" fill="#5d3a16"/><path d="M44 52 Q52 40 60 48 M62 50 Q70 42 76 50" stroke="#2e5d22" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M42 30 A20 20 0 0 1 74 22 M74 22 L74 12 M74 22 L64 22 M78 40 A20 20 0 0 1 46 48 M46 48 L46 58 M46 48 L56 48" stroke="#2e9d5c" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    greenhouse: `<path d="M30 72 L30 40 L60 20 L90 40 L90 72 Z" fill="rgba(191,232,245,0.75)"/><path d="M30 72 L30 40 L60 20 L90 40 L90 72 Z M60 20 L60 72 M30 52 L90 52" stroke="#33586b" stroke-width="3.5" fill="none"/><path d="M60 72 L60 56" stroke="#2e5d22" stroke-width="5" stroke-linecap="round"/><ellipse cx="52" cy="52" rx="8" ry="4" fill="#5fae3f" transform="rotate(-20 52 52)"/><ellipse cx="68" cy="52" rx="8" ry="4" fill="#5fae3f" transform="rotate(20 68 52)"/>`,
    sun_lamp: `<circle cx="60" cy="40" r="15" fill="#f2c96b"/><path d="M60 14 L60 8 M36 40 L30 40 M84 40 L90 40 M42 22 L38 18 M78 22 L82 18" stroke="#e8a81c" stroke-width="4.5" stroke-linecap="round"/><path d="M48 58 L72 58 L68 72 L52 72 Z" fill="#5d6b78"/><path d="M60 40 L60 58" stroke="#8a6a13" stroke-width="4"/>`,
    heartwood_saw: `<ellipse cx="44" cy="58" rx="20" ry="13" fill="#a9713f"/><ellipse cx="44" cy="58" rx="12" ry="7" fill="none" stroke="#5d3a16" stroke-width="2.5"/><ellipse cx="44" cy="58" rx="5" ry="3" fill="none" stroke="#5d3a16" stroke-width="2"/><path d="M52 44 L96 20 L100 30 L58 54 Z" fill="#d8dee6"/><path d="M58 54 L100 30" stroke="#8a9ba8" stroke-width="4" stroke-dasharray="5 5"/><rect x="92" y="14" width="16" height="12" rx="4" fill="#7a5230" transform="rotate(-24 100 20)"/>`,
    pollen_storm: `<path d="M38 20 Q78 14 84 29 Q64 34 44 28 Q66 40 78 52 Q58 60 42 52 Q60 66 70 74" stroke="#e8a81c" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="34" cy="30" r="4" fill="#f2c96b"/><circle cx="90" cy="42" r="4" fill="#f2c96b"/><circle cx="48" cy="64" r="3.5" fill="#f2c96b"/><circle cx="84" cy="66" r="3" fill="#e8a81c"/>`,
    deep_roots: `<path d="M60 46 L60 28 M60 33 Q44 26 38 17 M60 33 Q76 26 82 17 M60 28 L60 16" stroke="#4a2c14" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="38" cy="18" r="7" fill="#5fae3f"/><circle cx="82" cy="18" r="7" fill="#5fae3f"/><circle cx="60" cy="16" r="7" fill="#8fd95e"/><path d="M60 46 Q48 58 38 62 M60 46 Q60 62 54 74 M60 46 Q72 58 82 62 M60 46 Q66 62 70 72" stroke="#7a5230" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M28 46 L92 46" stroke="#5d3a16" stroke-width="3" stroke-dasharray="5 5"/>`,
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
    const isBoss = enemy.defId === "heartwood_engine";
    return `<div class="enemy${flashClass}${deadClass}${isTargeted ? " enemy-targeted" : ""}${isBoss ? " enemy-boss" : ""}" data-action="target-enemy" data-uid="${enemy.uid}">
      ${enemy.alive ? `<div class="intent-badge ${intentClass}">${intentIconSvg(enemy.intent ? enemy.intent.kind : "attack")}<span class="intent-text">${escapeHtml(intent.text)}</span><span class="intent-sub">${escapeHtml(intent.sub)}</span></div>` : `<div class="intent-badge intent-dead"><span class="intent-text">PRUNED</span></div>`}
      <div class="enemy-art">${enemySvg(enemy, isBoss ? 162 : 152)}</div>
      <div class="enemy-name">${escapeHtml(enemy.name)}</div>
      <div class="enemy-hp-bar"><span class="enemy-hp-fill" style="width:${hpPercent}%"></span><span class="enemy-hp-text">${enemy.hp}/${enemy.maxHp}</span></div>
      ${statusBadgesHtml(enemy, false)}
      ${isTargeted ? `<div class="target-marker">▼ TARGET</div>` : ""}
    </div>`;
  }).join("");
  const handHtml = combat.hand.map((instance, index) => {
    const total = combat.hand.length;
    const mid = (total - 1) / 2;
    const angle = (index - mid) * 3.2;
    const lift = Math.abs(index - mid) * 3;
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
    <div class="combat-hint">${escapeHtml(hint)}</div>
    <div class="combat-arena">
      <div class="arena-backdrop">${arenaBackdropSvg()}</div>
      <div class="player-side">
        <div class="player-art">${playerSvg(152)}</div>
        <div class="player-name">Gardener-Knight</div>
        ${statusBadgesHtml(combat, true)}
        ${powersHtml}
      </div>
      <div class="enemies-side">${enemiesHtml}</div>
      <div class="floaters-layer">${floatersHtml}</div>
    </div>
    <div class="hand-row">${handHtml || '<div class="hand-empty">No cards in hand</div>'}</div>
    <button class="end-turn-button" data-action="end-turn">END TURN (E)</button>
    <div class="turn-indicator">Turn ${combat.turn} · ${combat.phase === "player" ? "Your move" : "Enemy move"}</div>
  </div>`;
}
