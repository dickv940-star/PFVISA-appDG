import vm from "node:vm";

const baseUrl = (process.env.PFVISA_BASE_URL || "https://dickv940-star.github.io/PFVISA-appDG/").replace(/\/$/, "") + "/";
const requiredAssets = ["index.html", "style.css", "app.js", "print.js", "install.js", "manifest.json", "sw.js", "logo-192x192.png", "logo-512x512.png"];
const failures = [];
const checked = [];

async function get(path) {
  const url = new URL(path, baseUrl);
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(path + ": HTTP " + response.status);
  const contentType = response.headers.get("content-type") || "";
  return { text: await response.text(), contentType };
}

try {
  const page = await get("index.html");
  checked.push("index.html HTTP 200");
  for (const asset of requiredAssets.slice(1)) {
    try {
      const result = await get(asset);
      checked.push(asset + " HTTP 200");
      if (["app.js", "print.js", "install.js", "sw.js"].includes(asset)) {
        new vm.Script(result.text, { filename: asset });
        checked.push(asset + " syntax OK");
      }
      if (asset === "manifest.json") JSON.parse(result.text);
    } catch (error) { failures.push(String(error)); }
  }
  for (const marker of ["photo-input", "preview-canvas", "size-preset", "download-btn"]) {
    if (!page.text.includes(marker)) failures.push("index.html missing expected feature marker: " + marker);
  }
  const printSource = await get("print.js");
  for (const marker of ["print-page", "print-size-mode", "print-recrop-size-controls"]) {
    if (!printSource.text.includes(marker)) failures.push("print.js missing expected print feature marker: " + marker);
  }
  const swSource = await get("sw.js");
  for (const asset of ["./index.html", "./style.css", "./app.js", "./print.js", "./install.js", "./manifest.json"]) {
    if (!swSource.text.includes(asset)) failures.push("Service worker app shell missing: " + asset);
  }
  if (!page.text.includes("app.js?v=") || !page.text.includes("print.js?v=")) failures.push("index.html missing versioned app/print script references");
} catch (error) { failures.push(String(error)); }

console.log("PFVISA health check: " + baseUrl);
for (const item of checked) console.log("PASS  " + item);
for (const item of failures) console.error("FAIL  " + item);
console.log("\nChecked: " + checked.length + "; failures: " + failures.length);
if (failures.length) process.exit(1);
