// Run-map rendering for Orchard of Iron.
import { findNodeById, reachableNodeIds } from "./mapgen.js";
import { hudHtml } from "./render.js";
export const NODE_ICONS = {
  battle: "⚔",
  elite: "👑",
  rest: "🔥",
  shop: "🛒",
  treasure: "🎁",
  event: "❓",
  boss: "🌳",
};
export const NODE_NAMES = {
  battle: "Battle",
  elite: "Elite",
  rest: "Rest",
  shop: "Shop",
  treasure: "Treasure",
  event: "Event",
  boss: "The Heartwood Engine",
};
export function mapHtml(state) {
  const map = state.map;
  const reachable = new Set(reachableNodeIds(map, state.currentNodeId));
  const width = 980;
  const height = 464;
  const padX = 64;
  const padTop = 62;
  const padBottom = 34;
  function nodeXY(node) {
    return {
      x: padX + node.x * (width - padX * 2),
      y: height - padBottom - node.y * (height - padTop - padBottom),
    };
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
        lines += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" class="${isActivePath ? "map-line-active" : "map-line"}"/>`;
      }
    }
  }
  let nodes = "";
  for (const row of map.rows) {
    for (const node of row) {
      const pos = nodeXY(node);
      const isCurrent = node.id === state.currentNodeId;
      const isReachable = reachable.has(node.id);
      const classes = ["map-node", "node-" + node.type, isCurrent ? "node-current" : "", isReachable ? "node-reachable" : "", node.visited ? "node-visited" : ""].join(" ");
      const radius = node.type === "boss" ? 30 : 21;
      const action = isReachable ? ` data-action="choose-node" data-node="${node.id}"` : "";
      nodes += `<g class="${classes}"${action} transform="translate(${pos.x},${pos.y})">
        <circle r="${radius}" class="node-circle"/>
        <text class="node-icon" text-anchor="middle" dy="7">${NODE_ICONS[node.type]}</text>
        ${isCurrent ? `<text class="node-you" text-anchor="middle" dy="${radius + 18}">YOU</text>` : ""}
        ${node.type === "boss" ? `<text class="node-boss-label" text-anchor="middle" dy="-${radius + 10}">THE HEARTWOOD ENGINE</text>` : ""}
      </g>`;
    }
  }
  const legend = Object.keys(NODE_ICONS).map((type) => `<span class="legend-item">${NODE_ICONS[type]} ${NODE_NAMES[type]}</span>`).join("");
  return `<div class="screen map-screen">
    ${hudHtml(state)}
    <h2 class="screen-title">Choose your path through the orchard</h2>
    <p class="screen-subtitle">Glowing nodes can be entered. Climb to the boss at the top.</p>
    <div class="map-wrap">
      <svg class="map-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${lines}${nodes}</svg>
    </div>
    <div class="map-legend">${legend}</div>
  </div>`;
}
