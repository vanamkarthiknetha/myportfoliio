// Usage: node screenshot.js <baseUrl> <outDir> [extraSectionId ...]
// Needs playwright-core resolvable (install it in a scratch dir) and Chrome at
// the default Windows path, or set CHROME_PATH.
const { chromium } = require("playwright-core");
const fs = require("fs");

const [base = "http://localhost:4173", out = "shots", ...extra] = process.argv.slice(2);
const SECTIONS = ["experience", "projects", "code", "stack", "scale", "skills", "shipped", "writing", "activity", "contact", ...extra];
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const scrollTo = (page, id) =>
  page.evaluate((i) => {
    const el = document.getElementById(i);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 64, behavior: "instant" });
  }, id);

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  const errors = [];

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => errors.push(`desktop: ${e.message}`));
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${out}/d00-hero.png` });

  for (const [i, id] of SECTIONS.entries()) {
    await scrollTo(page, id);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${out}/d${String(i + 1).padStart(2, "0")}-${id}.png` });
  }

  for (const p of [0.05, 0.35, 0.6, 0.9]) {
    await page.evaluate((p) => {
      const track = document.querySelector('#how-it-works [style*="300vh"]');
      if (!track) return;
      const card = track.firstElementChild;
      const top = track.getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: top - 80 + (track.offsetHeight - card.offsetHeight) * p, behavior: "instant" });
    }, p);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/how-${p}.png` });
  }

  for (const path of ["/blog/", "/nope"]) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/page${path.replace(/\W+/g, "-")}.png`, fullPage: path === "/blog/" });
  }

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  m.on("pageerror", (e) => errors.push(`mobile: ${e.message}`));
  await m.goto(`${base}/`, { waitUntil: "networkidle" });
  await m.waitForTimeout(1800);
  await m.screenshot({ path: `${out}/m00-hero.png` });
  for (const id of ["experience", "how-it-works", "scale", "contact"]) {
    await scrollTo(m, id);
    await m.waitForTimeout(2200);
    await m.screenshot({ path: `${out}/m-${id}.png` });
  }
  console.log("mobile scrollWidth:", await m.evaluate(() => document.documentElement.scrollWidth));
  console.log(errors.length ? `PAGE ERRORS:\n${errors.join("\n")}` : "No page errors.");
  await browser.close();
})();
