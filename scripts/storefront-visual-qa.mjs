import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const baseUrl = process.env.MONZ_QA_URL || "http://127.0.0.1:4173";
const chrome = process.env.MONZ_CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const output = resolve(process.env.MONZ_QA_OUTPUT || "../outputs/storefront-visual-qa");
const themes = [
  "form-field",
  "still-form",
  "room-object",
  "daily-ritual",
  "northline-supply",
  "arc-alloy",
  "motion-practice",
  "made-nearby",
];
const pages = [
  "home",
  "collection",
  "product",
  "search",
  "cart",
  "content",
  "about",
  "contact",
  "faq",
  "shipping",
  "returns",
  "not-found",
  "campaign",
];
const viewports = [
  [1440, 1000],
  [1024, 900],
  [768, 900],
  [390, 844],
  [320, 700],
];
const cases = themes.flatMap((theme) =>
  pages.flatMap((page) =>
    viewports.map(([width, height]) => ({ theme, page, width, height })),
  ),
);

await mkdir(join(output, "full"), { recursive: true });
await mkdir(join(output, "viewport"), { recursive: true });
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const results = [];
let completed = 0;

async function inspect(entry, worker) {
  const page = await worker.newPage();
  await page.setViewportSize({ width: entry.width, height: entry.height });
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  const id = `${entry.theme}__${entry.page}__${entry.width}`;
  try {
    await page.goto(`${baseUrl}/?storefront-qa=1&theme=${entry.theme}&page=${entry.page}`, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });
    const frameHandle = await page.waitForSelector("iframe[data-qa-theme]", { timeout: 20_000 });
    const frame = await frameHandle.contentFrame();
    if (!frame) throw new Error("QA iframe did not create a document.");
    await frame.waitForSelector("[data-theme-id]", { timeout: 20_000 });
    await frame.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.complete ? Promise.resolve() : new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      })));
    });
    const metrics = await frame.evaluate(() => {
      const visible = (element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
      };
      const controls = [...document.querySelectorAll("a,button,input,select,summary")].filter(visible);
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.src),
        h1Count: document.querySelectorAll("h1").length,
        emptyControls: controls.filter((element) => !((element.getAttribute("aria-label") || element.textContent || element.getAttribute("placeholder") || "").trim())).length,
        smallTargets: controls.filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width < 44 || rect.height < 44;
        }).map((element) => ({ tag: element.tagName, text: (element.textContent || element.getAttribute("aria-label") || "").trim().slice(0, 40), width: Math.round(element.getBoundingClientRect().width), height: Math.round(element.getBoundingClientRect().height) })),
      };
    });
    await page.screenshot({ path: join(output, "viewport", `${id}.png`) });
    await frame.locator("body").screenshot({ path: join(output, "full", `${id}.png`) });
    const failures = [];
    if (metrics.scrollWidth > metrics.clientWidth + 1) failures.push(`horizontal overflow ${metrics.scrollWidth - metrics.clientWidth}px`);
    if (metrics.brokenImages.length) failures.push(`${metrics.brokenImages.length} broken image(s)`);
    if (metrics.h1Count !== 1) failures.push(`expected one h1, found ${metrics.h1Count}`);
    if (metrics.emptyControls) failures.push(`${metrics.emptyControls} unnamed control(s)`);
    results.push({ id, ...entry, metrics, consoleErrors, failures, passed: failures.length === 0 && consoleErrors.length === 0 });
  } catch (error) {
    results.push({ id, ...entry, failures: [error instanceof Error ? error.message : String(error)], consoleErrors, passed: false });
  } finally {
    await page.close();
    completed += 1;
    if (completed % 20 === 0 || completed === cases.length) console.log(`QA ${completed}/${cases.length}`);
  }
}

const contexts = await Promise.all(Array.from({ length: 4 }, () => browser.newContext()));
await Promise.all(contexts.map(async (context, workerIndex) => {
  for (let index = workerIndex; index < cases.length; index += contexts.length) {
    await inspect(cases[index], context);
  }
}));
await Promise.all(contexts.map((context) => context.close()));
await browser.close();
results.sort((a, b) => a.id.localeCompare(b.id));
const report = {
  generatedAt: new Date().toISOString(),
  build: process.env.MONZ_QA_BUILD || "local-development",
  baseUrl,
  expectedCases: 520,
  capturedCases: results.length,
  passed: results.filter((entry) => entry.passed).length,
  failed: results.filter((entry) => !entry.passed).length,
  results,
};
await writeFile(join(output, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ output, expectedCases: report.expectedCases, capturedCases: report.capturedCases, passed: report.passed, failed: report.failed }));
if (report.failed) process.exitCode = 1;
