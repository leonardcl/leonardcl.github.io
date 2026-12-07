// Proves every hero constellation edge stays attached to its two nodes while
// the pointer moves: at 6 cursor points (two of them on nodes, so lit and
// brightened edges are included) each line's endpoints must lie within 1.5 px
// of a node centre. Optional screenshots and a recording go to the folder
// given as the first argument. Run after `npm run build`:
//   node scripts/check-constellation-edges.mjs [out-dir]
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const out = process.argv[2];
const PORT = 5872, B = `http://localhost:${PORT}`;
const srv = spawn("node_modules/.bin/vite", ["preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
for (let i = 0; i < 60; i++) {
  if (await fetch(B).then((r) => r.text(), () => "").then((t) => t.includes("Skill map"))) break;
  await new Promise((r) => setTimeout(r, 200));
}
const POINTS = [[300, 300], [1250, 250], [1300, 700], [700, 750], "Robotics", "Gazebo"];
const check = () => {
  const svg = document.querySelector('svg[aria-label^="Skill map"]');
  const scale = svg.getScreenCTM().a; // viewBox unit -> CSS px
  const centres = [...svg.querySelectorAll("g > circle")].map((c) => [+c.getAttribute("cx"), +c.getAttribute("cy")]);
  const off = (x, y) => Math.min(...centres.map(([cx, cy]) => Math.hypot(cx - x, cy - y))) * scale;
  const lines = [...svg.querySelectorAll("line")];
  const worst = Math.max(...lines.map((l) => Math.max(off(+l.getAttribute("x1"), +l.getAttribute("y1")), off(+l.getAttribute("x2"), +l.getAttribute("y2")))));
  // A dashed line can show a piece floating mid-edge even when its endpoints are right.
  const dashed = lines.filter((l) => l.getAttribute("stroke-dasharray") || l.style.strokeDasharray).length;
  return { lines: lines.length, worst, dashed };
};
const browser = await chromium.launch();
let failed = 0;
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...(out ? { recordVideo: { dir: out, size: { width: 1440, height: 900 } } } : {}) });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.goto(B + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(3600); // the entrance cascade
  for (const [i, pt] of POINTS.entries()) {
    if (typeof pt === "string") {
      const box = await page.locator('svg[aria-label^="Skill map"] text', { hasText: pt }).first().boundingBox();
      await page.mouse.move(box.x - 12, box.y + box.height / 2, { steps: 12 });
    } else await page.mouse.move(pt[0], pt[1], { steps: 25 });
    await page.waitForTimeout(500);
    for (let k = 0; k < 5; k++) {
      const r = await page.evaluate(check);
      const ok = r.worst <= 1.5 && r.dashed === 0;
      if (!ok) failed++;
      if (k === 0) console.log(`${ok ? "PASS" : "FAIL"} point ${i + 1} ${JSON.stringify(pt)}: ${r.lines} edges, worst endpoint ${r.worst.toFixed(2)} px from its node, ${r.dashed} dashed`);
      await page.waitForTimeout(120);
    }
    if (out && [0, 2, 4].includes(i)) await page.screenshot({ path: `${out}/hero-cursor-${i + 1}.png` });
  }
  console.log("console errors:", errs.length ? errs : "none");
  const v = page.video();
  await ctx.close();
  if (v) { await v.saveAs(`${out}/hero-recording.webm`); await v.delete(); }
} finally {
  await browser.close();
  srv.kill();
}
console.log(failed ? `${failed} sample(s) had a detached edge` : "every edge stayed on its nodes");
process.exit(failed ? 1 : 0);
