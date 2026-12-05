import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const baseUrl = process.env.MONZ_QA_URL || "http://127.0.0.1:4173";
const output = resolve(process.env.MONZ_QA_OUTPUT || "../outputs/storefront-visual-qa");
const chrome = process.env.MONZ_CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const themes = ["form-field", "still-form", "room-object", "daily-ritual", "northline-supply", "arc-alloy", "motion-practice", "made-nearby"];
await mkdir(join(output, "states"), { recursive: true });
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const results = [];

async function open(theme, pageType, width) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 1000 } });
  await page.goto(`${baseUrl}/?storefront-qa=1&theme=${theme}&page=${pageType}`, { waitUntil: "domcontentloaded" });
  const handle = await page.waitForSelector("iframe[data-qa-theme]");
  const frame = await handle.contentFrame();
  if (!frame) throw new Error("Missing QA iframe");
  await frame.waitForSelector("[data-theme-id]", { timeout: 20_000 });
  return { page, frame };
}

for (const theme of themes) {
  for (const width of [1440, 390]) {
    {
      const { page, frame } = await open(theme, "product", width);
      const select = frame.locator("select[data-option]").first();
      await select.selectOption({ index: 1 });
      await frame.locator("[data-cart-add]").click();
      const count = await frame.locator("[data-cart-count]").first().textContent();
      const status = await frame.locator("[data-commerce-status]").textContent();
      await page.screenshot({ path: join(output, "states", `${theme}__product-selected-added__${width}.png`) });
      results.push({ theme, state: "product-selected-added", width, passed: count === "1" && /added/i.test(status || ""), count, status });
      await page.close();
    }
    {
      const { page, frame } = await open(theme, "search", width);
      await frame.locator('input[name="q"]').fill("zzzz-no-result");
      await frame.locator('input[name="q"]').press("Enter");
      const count = await frame.locator("[data-result-count]").textContent();
      const emptyVisible = await frame.locator("[data-results-empty]").isVisible();
      await page.screenshot({ path: join(output, "states", `${theme}__search-empty__${width}.png`) });
      results.push({ theme, state: "search-empty", width, passed: count === "0 products" && emptyVisible, count, emptyVisible });
      await page.close();
    }
    if (width === 390) {
      const { page, frame } = await open(theme, "home", width);
      await frame.locator(".sv-menu-button").click();
      const expanded = await frame.locator(".sv-menu").evaluate((node) => node.matches(":popover-open"));
      await page.screenshot({ path: join(output, "states", `${theme}__mobile-menu-open__${width}.png`) });
      results.push({ theme, state: "mobile-menu-open", width, passed: expanded });
      await page.close();
    }
  }
}
await browser.close();
const report = { generatedAt: new Date().toISOString(), expected: 40, captured: results.length, passed: results.filter((entry) => entry.passed).length, failed: results.filter((entry) => !entry.passed).length, results };
await writeFile(join(output, "key-states-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report));
if (report.failed || report.captured !== report.expected) process.exitCode = 1;
