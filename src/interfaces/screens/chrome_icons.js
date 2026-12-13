/**
 * chrome_icons.js — the film controls' icons, drawn as inline SVG paths on a
 * 24-unit grid, and the small helper that builds a labelled button with one.
 * Every button carries an `aria-label` and a tooltip that shows on hover and
 * keyboard focus.
 */

const chromeIconNamespace = "http://www.w3.org/2000/svg";

/** Icon name to its paths (`d` strings) on the 24 x 24 grid. */
export const chromeIconPaths = {
  shelf: ["M4 5h4v14H4z", "M10 5h4v14h-4z", "M16.5 5.5l3.5 1-3.5 13-3.5-1z"],
  previous: ["M6 5v14", "M19 5L9 12l10 7z"],
  play: ["M7 4l13 8-13 8z"],
  pause: ["M6 4h4v16H6z", "M14 4h4v16h-4z"],
  replay: ["M12 5a7 7 0 1 1-6.3 4", "M5 3v6h6"],
  following: ["M18 5v14", "M5 5l10 7-10 7z"],
  motion: ["M3 12h4l3-7 4 14 3-7h4"],
  step: ["M4 6h7v12H4z", "M14 12h7", "M18 8l3 4-3 4"],
  info: ["M12 3a9 9 0 1 0 0.01 0z", "M12 11v6", "M12 7.5v.5"],
};

/**
 * Draw an icon into a button.
 *
 * @param {string} name A key of `chromeIconPaths`.
 * @returns {SVGSVGElement} The icon.
 */
export function chromeIcon(name) {
  const svg = document.createElementNS(chromeIconNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "chrome-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  for (const d of chromeIconPaths[name]) {
    const path = document.createElementNS(chromeIconNamespace, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}

/**
 * A control button: icon, accessible name, tooltip.
 *
 * @param {HTMLElement} parent Where to put it.
 * @param {string} icon A key of `chromeIconPaths`.
 * @param {string} label Accessible name and tooltip text.
 * @param {() => void} onPress What it does.
 * @param {string} [extraClass] Extra class for styling.
 * @returns {{node: HTMLButtonElement, setIcon: (name: string) => void, setLabel: (text: string) => void}}
 */
export function chromeButton(parent, icon, label, onPress, extraClass = "") {
  const node = document.createElement("button");
  node.type = "button";
  node.className = `chrome-button ${extraClass}`.trim();
  node.appendChild(chromeIcon(icon));
  const tip = document.createElement("span");
  tip.className = "chrome-tip";
  tip.setAttribute("role", "tooltip");
  node.appendChild(tip);
  const setLabel = (text) => {
    node.setAttribute("aria-label", text);
    tip.textContent = text;
  };
  setLabel(label);
  node.addEventListener("click", onPress);
  parent.appendChild(node);
  return {
    node,
    setIcon(name) {
      node.replaceChild(chromeIcon(name), node.firstChild);
    },
    setLabel,
  };
}
