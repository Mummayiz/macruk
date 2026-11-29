const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ROOT = "D:\\macruk";
const OUT_IMG = path.join(ROOT, "assets", "img", "products");
const OUT_VID = path.join(ROOT, "assets", "video");
const FRAMES = path.join(ROOT, "tools", "render", "frames");

const ALL = ["halo-lamp", "grid-organizer", "pebble-box", "orbit-keychain", "dock-keychain", "terra-planter"];

const mode = process.argv[2] || "stills";
const only = process.argv.slice(3);
const ids = only.length ? only : ALL;

const LAUNCH = {
  executablePath: CHROME,
  headless: "new",
  args: [
    "--no-sandbox",
    "--disable-gpu",
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--allow-file-access-from-files",
    "--force-device-scale-factor=1",
    "--hide-scrollbars",
  ],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openScene(browser, id, view, w, h) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const url = `file:///D:/macruk/tools/render/scene.html?p=${id}&view=${view}&w=${w}&h=${h}`;
  await page.goto(url, { waitUntil: "load", timeout: 30000 });
  await page.waitForFunction("window.__ready === true", { timeout: 30000 });
  await sleep(350);
  if (errors.length) throw new Error(id + " -> " + errors.join(" | "));
  return page;
}

(async () => {
  fs.mkdirSync(OUT_IMG, { recursive: true });
  fs.mkdirSync(OUT_VID, { recursive: true });
  const browser = await puppeteer.launch(LAUNCH);

  if (mode === "stills") {
    for (const id of ids) {
      for (const view of ["hero", "detail"]) {
        const page = await openScene(browser, id, view, 1200, 1500);
        const meta = await page.evaluate("window.__meta()");
        const file = path.join(OUT_IMG, `${id}${view === "detail" ? "-2" : ""}.jpg`);
        await page.screenshot({ type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: 1200, height: 1500 } });
        fs.writeFileSync(file, await page.screenshot({ type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: 1200, height: 1500 } }));
        console.log(`${id} [${view}] ${Math.round(meta.size[0] * 100) / 100} x ${Math.round(meta.size[1] * 100) / 100} -> ${path.basename(file)}`);
        await page.close();
      }
    }
  }

  if (mode === "video") {
    const W = 900, H = 1125, N = 72;
    for (const id of ids) {
      const dir = path.join(FRAMES, id);
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });
      const page = await openScene(browser, id, "hero", W, H);
      for (let i = 0; i < N; i++) {
        await page.evaluate((t) => window.__frame(t), i / N);
        await page.screenshot({
          path: path.join(dir, `f${String(i).padStart(3, "0")}.png`),
          clip: { x: 0, y: 0, width: W, height: H },
        });
        if (i % 12 === 0) process.stdout.write(`  ${id} ${i}/${N}\n`);
      }
      await page.close();
      console.log(`${id}: ${N} frames`);
    }
  }

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
