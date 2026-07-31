// Scrape every js_table page with Playwright and sum all numbers in all tables.
// The tables are rendered client-side (script.js -> table.js -> seedrandom), so a real
// browser is required; fetching the HTML alone returns an empty <div id="table">.

const { chromium } = require("playwright");

const SEEDS = [87, 88, 89, 90, 91, 92, 93, 94, 95, 96];
const URL = (seed) => `https://sanand0.github.io/tdsdata/js_table/?seed=${seed}`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let total = 0;

  for (const seed of SEEDS) {
    const url = URL(seed);
    await page.goto(url, { waitUntil: "networkidle" });
    // table.js pulls seedrandom from a CDN, so wait for cells to actually exist
    await page.waitForSelector("table td", { timeout: 60000 });

    const { sum, cells } = await page.$$eval("table td", (tds) => {
      let sum = 0;
      let cells = 0;
      for (const td of tds) {
        const value = parseFloat(td.textContent.trim());
        if (Number.isFinite(value)) {
          sum += value;
          cells += 1;
        }
      }
      return { sum, cells };
    });

    console.log(`seed=${seed} cells=${cells} sum=${sum}`);
    total += sum;
  }

  await browser.close();

  console.log("=".repeat(40));
  console.log(`TOTAL SUM OF ALL NUMBERS IN ALL TABLES: ${total}`);
  console.log(`Total: ${total}`);
  console.log("=".repeat(40));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
