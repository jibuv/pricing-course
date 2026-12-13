/**
 * chrome_info.js — "More info": a panel over the right of the stage with a
 * fuller explanation of the page on screen, for when the caption's few words
 * are not enough. It holds focus while open; Escape or its button closes it.
 */

/**
 * Normalise a scene's or beat's `more` into a title and paragraphs.
 *
 * @param {string|{title?: string, text: string|string[]}|undefined} more
 * @param {string} fallbackTitle Used when `more` names no title.
 * @returns {{title: string, paragraphs: string[]}|null} Null when there is nothing to show.
 */
export function chromeInfoContent(more, fallbackTitle) {
  if (!more) return null;
  const body = typeof more === "string" ? more : more.text;
  const paragraphs = (Array.isArray(body) ? body : String(body).split(/\n\s*\n/)).map((p) => p.trim()).filter(Boolean);
  if (!paragraphs.length) return null;
  return { title: (typeof more === "object" && more.title) || fallbackTitle, paragraphs };
}

/**
 * Build the panel, hidden.
 *
 * @param {HTMLElement} root The controls' root.
 * @param {{onOpen: () => void, onClose: () => void}} hooks Pause and resume around it.
 * @returns {{show: (content: {title: string, paragraphs: string[]}) => void, hide: () => void, isOpen: () => boolean}}
 */
export function chromeInfoCreate(root, hooks) {
  const panel = document.createElement("div");
  panel.className = "chrome-info chrome-info-hidden";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-label", "More about this page");
  const heading = document.createElement("h2");
  heading.className = "chrome-info-title";
  const body = document.createElement("div");
  body.className = "chrome-info-body";
  const close = document.createElement("button");
  close.type = "button";
  close.className = "chrome-info-close";
  close.textContent = "Close · Esc";
  // The picture may need the side the panel covers: the learner can swap sides.
  const swap = document.createElement("button");
  swap.type = "button";
  swap.className = "chrome-info-swap";
  swap.textContent = "⇆ Other side";
  swap.setAttribute("aria-label", "Move this panel to the other side of the picture");
  swap.addEventListener("click", () => panel.classList.toggle("chrome-info-left"));
  const actions = document.createElement("div");
  actions.className = "chrome-info-actions";
  actions.append(swap, close);
  panel.append(heading, body, actions);
  root.appendChild(panel);
  let open = false;
  let returnFocus = null;

  const hide = () => {
    if (!open) return;
    open = false;
    panel.classList.add("chrome-info-hidden");
    if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
    hooks.onClose();
  };
  close.addEventListener("click", hide);
  return {
    show(content) {
      heading.textContent = content.title;
      body.replaceChildren(...content.paragraphs.map((text) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        return paragraph;
      }));
      if (!open) {
        returnFocus = document.activeElement;
        hooks.onOpen();
      }
      open = true;
      panel.classList.remove("chrome-info-hidden");
      body.scrollTop = 0;
      close.focus();
    },
    hide,
    isOpen: () => open,
  };
}
