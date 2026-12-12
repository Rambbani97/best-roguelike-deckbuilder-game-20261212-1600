// Mouse and keyboard input routing for Orchard of Iron.
export function attachInputHandlers(rootElement, handlers) {
  rootElement.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.getAttribute("data-action");
    const index = target.getAttribute("data-index");
    const uid = target.getAttribute("data-uid");
    const node = target.getAttribute("data-node");
    handlers.onAction(action, { index: index !== null ? parseInt(index, 10) : null, uid, node, element: target });
  });
  document.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= "1" && key <= "5") handlers.onSelectCard(parseInt(key, 10) - 1);
    else if (key === "e" || key === "E") handlers.onEndTurn();
    else if (key === "m" || key === "M") handlers.onOpenMap();
    else if (key === "Enter") handlers.onConfirm();
    else if (key === "Escape") handlers.onCancel();
  });
}
