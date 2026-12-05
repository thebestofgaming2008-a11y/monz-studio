import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(process.env.MONZ_QA_OUTPUT || "../outputs/storefront-visual-qa");
const chrome = process.env.MONZ_CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const themes = [
  ["form-field", "Form & Field"],
  ["still-form", "Still Form"],
  ["room-object", "Room / Object"],
  ["daily-ritual", "Daily Ritual"],
  ["northline-supply", "Northline Supply"],
  ["arc-alloy", "Arc & Alloy"],
  ["motion-practice", "Motion Practice"],
  ["made-nearby", "Made Nearby"],
];
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1680, height: 1000 } });
for (const pageType of ["home", "product"]) {
  for (const width of [1440, 390]) {
    const cards = await Promise.all(themes.map(async ([id, name]) => {
      const bytes = await readFile(join(root, "viewport", `${id}__${pageType}__${width}.png`));
      return `<article><h2>${name}</h2><img src="data:image/png;base64,${bytes.toString("base64")}" alt="${name} ${pageType} at ${width}px"></article>`;
    }));
    await page.setContent(`<!doctype html><html><style>body{margin:0;padding:24px;background:#e8e9ed;color:#151922;font:16px Arial,sans-serif}h1{margin:0 0 24px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;align-items:start}article{background:white;padding:10px;border-radius:8px;box-shadow:0 2px 10px #0001}h2{font-size:16px;margin:0 0 8px}img{display:block;width:100%;height:auto;border:1px solid #d8dbe2}</style><body><h1>${pageType} comparison · ${width}px</h1><div class="grid">${cards.join("")}</div></body></html>`, { waitUntil: "load" });
    await page.screenshot({ path: join(root, `comparison-${pageType}-${width}.png`), fullPage: true });
  }
}
await browser.close();
