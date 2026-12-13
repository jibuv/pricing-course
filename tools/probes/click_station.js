(async () => {
  // Probe: click the journey map's station 2, wait for the zoom, report the screen.
  const station = [...document.querySelectorAll(".map-station")].find((n) => (n.getAttribute("aria-label") || "").startsWith("2."));
  if (!station) return "no station 2";
  station.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 3500));
  const app = document.getElementById("app");
  const caption = [...document.querySelectorAll(".caption-line")].map((l) => l.textContent.trim()).join(" / ");
  return JSON.stringify({ hash: location.hash, screen: app.dataset.screen, world: app.dataset.world, caption });
})()
