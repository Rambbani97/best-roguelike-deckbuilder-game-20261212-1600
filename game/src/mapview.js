// Run-map rendering for Orchard of Iron.
import { findNodeById, reachableNodeIds } from "./mapgen.js";
import { hudHtml } from "./render.js";
export const NODE_NAMES = {
  battle: "Battle",
  elite: "Elite",
  rest: "Rest",
  shop: "Shop",
  treasure: "Treasure",
  event: "Event",
  boss: "The Heartwood Engine",
};
// Node glyphs drawn as SVG paths inside a 24x24 box centered on (0,0).
function nodeGlyph(type) {
  const ink = "#241a12";
  const glyphs = {
    battle: `<path d="M-7 7 L7 -7 M7 -7 L2.5 -7 M7 -7 L7 -2.5 M-7 7 L-9.5 9.5 M-4.5 4.5 L-7.5 1.5 M7 7 L-7 -7 M-7 -7 L-2.5 -7 M-7 -7 L-7 -2.5 M7 7 L9.5 9.5 M4.5 4.5 L7.5 1.5" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    elite: `<path d="M-8 6 L-9 -4 L-4 1 L0 -7 L4 1 L9 -4 L8 6 Z" fill="#8a6a13"/><rect x="-8" y="7" width="16" height="3" rx="1.5" fill="#8a6a13"/>`,
    rest: `<path d="M0 -9 Q6 -2 5 3 Q4 8 0 8 Q-4 8 -5 3 Q-6 -2 0 -9 Z" fill="#c94f42"/><path d="M0 -3 Q3 1 2 4 Q1 7 0 7 Q-1 7 -2 4 Q-3 1 0 -3 Z" fill="#f2c96b"/>`,
    shop: `<path d="M-8 -6 L-5 -6 L-3 5 L8 5 L10 -3 L-4 -3" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-2" cy="9" r="2.2" fill="${ink}"/><circle cx="7" cy="9" r="2.2" fill="${ink}"/>`,
    treasure: `<rect x="-8" y="-3" width="16" height="11" rx="2" fill="#8a5a2e"/><path d="M-8 -3 Q0 -11 8 -3 Z" fill="#a9713f"/><rect x="-2" y="-6" width="4" height="7" rx="1.5" fill="#f2c96b"/>`,
    event: `<text class="node-icon-text" text-anchor="middle" dy="7">?</text>`,
    boss: `<path d="M-2 10 L-1 -2 L1 -2 L2 10 Z" fill="#4a2c14"/><path d="M0 -2 Q-7 -6 -8 -11 M0 -2 Q7 -6 8 -11 M0 -2 L0 -12" stroke="#4a2c14" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="0" cy="-13" r="5" fill="none" stroke="#2e5d22" stroke-width="3.4" stroke-dasharray="3.4 2.8"/><circle cx="-8" cy="-12" r="3.4" fill="none" stroke="#2e5d22" stroke-width="2.6" stroke-dasharray="2.4 2"/><circle cx="8" cy="-12" r="3.4" fill="none" stroke="#2e5d22" stroke-width="2.6" stroke-dasharray="2.4 2"/>`,
  };
  return glyphs[type] || glyphs.battle;
}
function legendIconSvg(type) {
  return `<svg class="legend-icon-svg" width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true">${nodeGlyph(type)}</svg>`;
}
export function mapHtml(state) {
  const map = state.map;
  const reachable = new Set(reachableNodeIds(map, state.currentNodeId));
  const width = 1000;
  const height = 508;
  const padX = 72;
  const padTop = 54;
  const padBottom = 12;
  const totalRows = map.totalRows;
  // Row Y positions: extra gap below the boss row so the big boss node never
  // touches the row beneath it; remaining rows share the rest evenly.
  const bossGap = 50;
  const restSpan = height - padTop - padBottom - bossGap;
  const rowStep = restSpan / (totalRows - 2);
  function rowY(row) {
    if (row === totalRows - 1) return padTop;
    return padTop + bossGap + (totalRows - 2 - row) * rowStep;
  }
  function nodeXY(node) {
    return {
      x: padX + node.x * (width - padX * 2),
      y: rowY(node.row),
    };
  }
  // Faint alternating row bands + floor labels down the left edge.
  let bands = "";
  for (let row = 0; row < totalRows; row++) {
    const y = rowY(row);
    if (row % 2 === 0) bands += `<rect x="8" y="${(y - rowStep / 2).toFixed(1)}" width="${width - 16}" height="${rowStep.toFixed(1)}" class="map-row-band"/>`;
    bands += `<text class="map-floor-label" x="20" y="${(y + 4).toFixed(1)}">F${row + 1}</text>`;
  }
  let lines = "";
  for (const row of map.rows) {
    for (const node of row) {
      const from = nodeXY(node);
      for (const nextId of node.next) {
        const target = findNodeById(map, nextId);
        if (!target) continue;
        const to = nodeXY(target);
        const isActivePath = node.id === state.currentNodeId && reachable.has(nextId);
        const isTraveled = node.visited && target.visited;
        const cls = isActivePath ? "map-line-active" : isTraveled ? "map-line-traveled" : "map-line";
        const marker = isActivePath ? ` marker-end="url(#mapArrow)"` : "";
        lines += `<line x1="${from.x.toFixed(1)}" y1="${from.y.toFixed(1)}" x2="${to.x.toFixed(1)}" y2="${to.y.toFixed(1)}" class="${cls}"${marker}/>`;
      }
    }
  }
  let nodes = "";
  for (const row of map.rows) {
    for (const node of row) {
      const pos = nodeXY(node);
      const isCurrent = node.id === state.currentNodeId;
      const isReachable = reachable.has(node.id);
      const classes = ["map-node", "node-" + node.type, isCurrent ? "node-current" : "", isReachable ? "node-reachable" : "", node.visited && !isCurrent ? "node-visited" : ""].join(" ");
      const radius = node.type === "boss" ? 28 : 18;
      const action = isReachable ? ` data-action="choose-node" data-node="${node.id}"` : "";
      const glyphScale = node.type === "boss" ? 1.85 : 1.45;
      const youDir = pos.x > width - 150 ? -1 : 1;
      const youPin = isCurrent
        ? `<g class="node-you-pill" transform="translate(${youDir * (radius + 40)},0)"><path d="M${-youDir * 33} -6 L${-youDir * 45} 0 L${-youDir * 33} 6 Z" class="node-you-bg"/><rect x="-33" y="-13" width="66" height="26" rx="13" class="node-you-bg"/><text class="node-you" text-anchor="middle" dy="5.5">YOU</text></g>`
        : "";
      nodes += `<g class="${classes}"${action} transform="translate(${pos.x.toFixed(1)},${pos.y.toFixed(1)})">
        ${isReachable ? `<circle r="${radius + 13}" class="node-glow-outer"/><circle r="${radius + 7}" class="node-glow"/>` : ""}
        ${node.type === "boss" ? `<circle r="${radius + 7}" class="node-boss-ring"/>` : ""}
        ${isCurrent ? `<circle r="${radius + 5}" class="node-current-ring"/>` : ""}
        <circle r="${radius}" class="node-circle"/>
        <g transform="scale(${glyphScale})">${nodeGlyph(node.type)}</g>
        ${youPin}
        ${node.type === "boss" ? `<text class="node-boss-label" text-anchor="middle" dy="-${radius + 14}">THE HEARTWOOD ENGINE</text>` : ""}
      </g>`;
    }
  }
  const legend = Object.keys(NODE_NAMES).map((type) => `<span class="legend-item node-legend-${type}">${legendIconSvg(type)} ${NODE_NAMES[type]}</span>`).join("");
  return `<div class="screen map-screen">
    ${hudHtml(state)}
    <h2 class="screen-title map-title">Choose your path through the orchard</h2>
    <p class="screen-subtitle map-subtitle">Glowing nodes can be entered. Climb to the boss at the top.</p>
    <div class="map-wrap">
      <svg class="map-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><defs><marker id="mapArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#f2c96b"/></marker></defs>${bands}${lines}${nodes}</svg>
    </div>
    <div class="map-legend">${legend}</div>
  </div>`;
}
