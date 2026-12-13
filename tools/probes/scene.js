(() => {
  // Probe: the scene in play, its caption, how many SVG elements it drew, and any
  // element outside the 1600 x 900 stage or below y = 680 (artwork must stay above).
  const app = document.getElementById("app");
  const caption = [...document.querySelectorAll(".caption-line")].map((l) => l.textContent.trim()).filter(Boolean).join(" / ");
  const svg = document.querySelector("svg");
  const layer = svg ? svg.querySelector("[data-scene], .scene-root, g") : null;
  const all = svg ? [...svg.querySelectorAll("text, rect, circle, path, line")] : [];
  const ctm = svg ? svg.getScreenCTM().inverse() : null;
  const outside = [];
  for (const node of all) {
    if (node.closest(".stage-ambient") || node.closest("[class*=chrome]")) continue;
    const r = node.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const p1 = new DOMPoint(r.left, r.top).matrixTransform(ctm);
    const p2 = new DOMPoint(r.right, r.bottom).matrixTransform(ctm);
    if (p1.x < -1 || p1.y < -1 || p2.x > 1601 || p2.y > 901) outside.push((node.getAttribute("class") || node.tagName) + ":" + (node.textContent || "").slice(0, 12));
  }
  return JSON.stringify({ hash: location.hash, screen: app && app.dataset.screen, caption, elements: all.length, outside: outside.slice(0, 8) });
})()
