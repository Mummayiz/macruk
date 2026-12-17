const puppeteer = require("puppeteer-core");

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: "new",
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  const baseUrl = process.env.MACRUK_BASE_URL || "http://127.0.0.1:8099/";
  const base = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const paths = ["index.html", "shop.html", "categories.html", "product.html?id=halo-lamp", "custom-printing.html", "services.html", "lab.html", "videos.html", "about.html", "contact.html", "checkout.html", "account.html", "track.html", "admin.html"];

  for (const width of [390, 360, 320]) {
    await page.setViewport({ width, height: 844, deviceScaleFactor: 1 });
    for (const path of paths) {
      await page.goto(base + path, { waitUntil: "domcontentloaded" });
      const result = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      if (result.scroll > result.width + 1) throw new Error("Horizontal overflow at " + width + "px on " + path + ": " + JSON.stringify(result));
    }
  }

  await page.setViewport({ width: 320, height: 844 });
  await page.goto(base + "shop.html", { waitUntil: "networkidle0" });
  await page.click("#filtersToggle");
  const opened = await page.$eval("#filters", (e) => e.classList.contains("is-open"));
  const scrimVisible = await page.$eval("#filtersScrim", (e) => getComputedStyle(e).display !== "none");
  const closeLayout = await page.$eval("#filtersClose", (e) => ({ display: getComputedStyle(e).display, rect: e.getBoundingClientRect().toJSON(), z: getComputedStyle(e).zIndex }));
  await page.click("#filtersClose");
  const closed = await page.$eval("#filters", (e) => !e.classList.contains("is-open"));
  await page.goto(base + "index.html");
  await page.click('[data-open="menu"]');
  const menu = await page.$eval("#drawerBody", (e) => e.innerText);
  const mobileRoutes = menu.includes("Account") && menu.includes("Saved items");
  await browser.close();
  console.log(JSON.stringify({ widths: [390, 360, 320], filterOpens: opened, scrimVisible, closeLayout, filterCloses: closed, mobileRoutes, errors }, null, 2));
  if (!opened || !scrimVisible || !closed || !mobileRoutes || errors.length) process.exit(1);
})().catch((error) => { console.error(error); process.exit(1); });
