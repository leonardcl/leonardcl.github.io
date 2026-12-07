// Proves the footer's levitation stays on one axis while the pointer moves:
// at 4 cursor points over the footer (springs settled, sampled 6 times as the
// hand sways and the ring breathes) the ring's centre x must be within 2 px of
// the globe's centre x, and no dot of the thumb may come within 2 px of the
// ring. Optional screenshots (1440 at each point, 390) and a recording go to
// the folder given as the first argument. Run after `npm run build`:
//   node scripts/check-ring-alignment.mjs [out-dir]
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const out = process.argv[2];
const PORT = 5873, B = `http://localhost:${PORT}`;
const srv = spawn("node_modules/.bin/vite", ["preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
for (let i = 0; i < 60; i++) {
  if (await fetch(B).then((r) => r.ok, () => false)) break;
  await new Promise((r) => setTimeout(r, 200));
}

// Fractions of the footer's box: top-left, top-right, bottom-right, bottom-left.
const POINTS = [[0.05, 0.08], [0.95, 0.1], [0.95, 0.6], [0.08, 0.6]];

const measure = () => {
  const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const [gx] = centre(document.querySelector(".hand-globe canvas").getBoundingClientRect());
  // The front half of the ring: its box runs from the ring's centre line down.
  const f = document.querySelector(".hand-globe .lev-ring-front").getBoundingClientRect();
  const ring = { x: f.left + f.width / 2, y: f.top, rx: f.width / 2, ry: f.height };
  // The thumb: hand dots above the knuckles and right of the cup (hand-local units).
  const thumb = [...document.querySelectorAll(".hand-globe .hand-sway > circle")]
    .filter((c) => +c.getAttribute("cx") > 138 && +c.getAttribute("cy") < 190)
    .map((c) => centre(c.getBoundingClientRect()));
  let gap = Infinity;
  for (let k = 0; k < 720; k++) {
    const a = (k / 720) * Math.PI * 2;
    const ex = ring.x + ring.rx * Math.cos(a), ey = ring.y + ring.ry * Math.sin(a);
    for (const [x, y] of thumb) gap = Math.min(gap, Math.hypot(x - ex, y - ey));
  }
  return { gx, rx: ring.x, dx: Math.abs(gx - ring.x), gap, thumbDots: thumb.length };
};

const browser = await chromium.launch();
let failed = 0;
try {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ...(out ? { recordVideo: { dir: out, size: { width: 1440, height: 900 } } } : {}),
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.goto(B + "/", { waitUntil: "networkidle" });
  // Scroll down to the footer at a steady pace, so the recording shows the rise.
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const from = Math.max(0, total - 1400);
  await page.evaluate((y) => window.scrollTo(0, y), from);
  await page.waitForTimeout(400);
  for (let y = from; y <= total; y += 40) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(32);
  }
  await page.waitForTimeout(1500);
  const box = await page.locator("footer").boundingBox();
  const vis = { top: Math.max(box.y, 0), bottom: Math.min(box.y + box.height, 900) };
  for (const [i, [fx, fy]] of POINTS.entries()) {
    const x = box.x + box.width * fx, y = vis.top + (vis.bottom - vis.top) * fy;
    await page.mouse.move(x, y, { steps: 30 });
    await page.waitForTimeout(1200); // springs settle
    let worst = { dx: 0, gap: Infinity };
    for (let k = 0; k < 6; k++) {
      const r = await page.evaluate(measure);
      worst = { dx: Math.max(worst.dx, r.dx), gap: Math.min(worst.gap, r.gap), dots: r.thumbDots };
      await page.waitForTimeout(350); // the hand sways over 4.2 s
    }
    const ok = worst.dx <= 2 && worst.gap >= 2 && worst.dots > 20;
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"} point ${i + 1} (${fx}, ${fy}): globe vs ring centre x off by ${worst.dx.toFixed(2)} px; thumb ${worst.gap.toFixed(1)} px from the ring (${worst.dots} thumb dots)`);
    if (out) await page.locator(".hand-globe").screenshot({ path: `${out}/footer-1440-point-${i + 1}.png` });
  }
  // Drag the globe for the recording (it must not follow the link).
  if (out) {
    const g = await page.locator(".hand-globe canvas").boundingBox();
    await page.mouse.move(g.x + g.width * 0.3, g.y + g.height / 2, { steps: 10 });
    await page.mouse.down();
    await page.mouse.move(g.x + g.width * 0.8, g.y + g.height / 2, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(1800);
    if (new URL(page.url()).pathname !== "/") { console.log("FAIL a drag followed the link"); failed++; }
  }
  console.log("console errors:", errs.length ? errs : "none");
  if (errs.length) failed++;
  const v = page.video();
  await ctx.close();
  if (v) { await v.saveAs(`${out}/footer-recording.webm`); await v.delete(); }

  if (out) {
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await phone.goto(B + "/", { waitUntil: "networkidle" });
    await phone.evaluate(() => document.querySelector(".hand-globe").scrollIntoView({ block: "center", behavior: "instant" }));
    await phone.waitForTimeout(2500);
    const r = await phone.evaluate(measure);
    const ok = r.dx <= 2 && r.gap >= 2;
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"} 390 phone: centre x off by ${r.dx.toFixed(2)} px; thumb ${r.gap.toFixed(1)} px from the ring`);
    await phone.locator(".hand-globe").screenshot({ path: `${out}/footer-390.png` });
    await phone.close();
  }
} finally {
  await browser.close();
  srv.kill();
}
console.log(failed ? `${failed} check(s) failed` : "the ring stays centred under the globe and clear of the thumb");
process.exit(failed ? 1 : 0);
