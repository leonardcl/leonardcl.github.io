// Captures the footer globe's first frame into public/globe-still.webp, the
// image the server-rendered page shows until the canvas draws. Run after a
// change to globeCanvas.ts: npm run build && node scripts/capture-globe-still.mjs
// (needs sharp, e.g. npm i --no-save sharp).
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import sharp from "sharp";

const srv = spawn("node_modules/.bin/vite", ["preview", "--port", "4799", "--strictPort"], { stdio: "ignore" });
const B = "http://localhost:4799";
for (let i = 0; i < 50 && !(await fetch(B).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 200));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(B + "/", { waitUntil: "networkidle" });
  await page.locator(".globe-canvas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const url = await page.evaluate(() => document.querySelector(".globe-canvas").toDataURL("image/png"));
  await sharp(Buffer.from(url.split(",")[1], "base64")).resize(280, 280).webp({ quality: 82 }).toFile("public/globe-still.webp");
  console.log("wrote public/globe-still.webp");
} finally {
  await browser.close();
  srv.kill();
}
