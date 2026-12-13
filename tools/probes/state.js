(() => {
  // Probe for tools/browser_check.mjs: the address hash, the screen the app is
  // showing, and the caption text on screen, as one JSON string.
  const app = document.getElementById("app");
  const caption = [...document.querySelectorAll(".caption-line")]
    .map((line) => line.textContent.trim())
    .filter(Boolean)
    .join(" / ");
  return JSON.stringify({ hash: location.hash, screen: app ? app.dataset.screen : null, caption });
})()
