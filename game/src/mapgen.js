// Branching run-map generation for Orchard of Iron.
import { MAP_ROWS } from "./config.js";
export function generateRunMap(rng) {
  const rows = [];
  const totalRows = MAP_ROWS;
  for (let row = 0; row < totalRows; row++) {
    const isBossRow = row === totalRows - 1;
    const isFirstRow = row === 0;
    let count;
    if (isBossRow) count = 1;
    else if (isFirstRow) count = 3;
    else count = rng.nextInt(2, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      let type = "battle";
      if (isBossRow) type = "boss";
      else if (isFirstRow) type = "battle";
      else if (row === totalRows - 2) type = "rest";
      else {
        const roll = rng.nextFloat();
        if (roll < 0.42) type = "battle";
        else if (roll < 0.55) type = "elite";
        else if (roll < 0.67) type = "rest";
        else if (roll < 0.79) type = "shop";
        else if (roll < 0.89) type = "treasure";
        else type = "event";
      }
      // Column slots spread nodes across the map width for every row size,
      // so 2-node rows sit mid-map instead of hugging the edges.
      const slots = count === 1 ? [0.5] : count === 2 ? [0.32, 0.68] : count === 3 ? [0.18, 0.5, 0.82] : [0.12, 0.38, 0.62, 0.88];
      nodes.push({
        id: "r" + row + "c" + col,
        row,
        col,
        type,
        x: slots[col] + (rng.nextFloat() - 0.5) * 0.03,
        y: row / (totalRows - 1),
        next: [],
        visited: false,
      });
    }
    rows.push(nodes);
  }
  // Guarantee at least one shop and one treasure in the middle rows.
  const middle = rows.slice(2, totalRows - 3).flat();
  if (!middle.some((n) => n.type === "shop") && middle.length) rng.pick(middle).type = "shop";
  if (!middle.some((n) => n.type === "treasure") && middle.length) rng.pick(middle).type = "treasure";
  // Connect each node to 1-2 nodes in the next row (nearest columns).
  for (let row = 0; row < totalRows - 1; row++) {
    const current = rows[row];
    const nextRow = rows[row + 1];
    for (const node of current) {
      const sorted = nextRow.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const links = rng.chance(0.55) && sorted.length > 1 ? 2 : 1;
      for (let i = 0; i < links; i++) {
        if (!node.next.includes(sorted[i].id)) node.next.push(sorted[i].id);
      }
    }
    // Ensure every next-row node is reachable from at least one parent.
    for (const target of nextRow) {
      const hasParent = current.some((n) => n.next.includes(target.id));
      if (!hasParent) {
        const nearest = current.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, totalRows };
}
export function findNodeById(map, nodeId) {
  for (const row of map.rows) {
    for (const node of row) if (node.id === nodeId) return node;
  }
  return null;
}
export function reachableNodeIds(map, currentNodeId) {
  if (!currentNodeId) return map.rows[0].map((n) => n.id);
  const node = findNodeById(map, currentNodeId);
  return node ? node.next.slice() : [];
}
