// Proves both camera demos stop every webcam track when you leave them.
// getUserMedia is mocked with a canvas stream whose tracks count stop() calls,
// and the MediaPipe CDN module is replaced by a stub, so no camera or network
// is needed. Run after `npm run build`: node scripts/check-camera-cleanup.mjs
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const PORT = 4791;
const BASE = `http://localhost:${PORT}`;
const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const mockCamera = () => {
  window.__tracks = [];
  navigator.mediaDevices.getUserMedia = async () => {
    const c = Object.assign(document.createElement("canvas"), { width: 640, height: 480 });
    c.getContext("2d").fillRect(0, 0, 640, 480);
    const stream = c.captureStream(10);
    for (const t of stream.getTracks()) {
      const rec = { stops: 0 };
      window.__tracks.push(rec);
      const stop = t.stop.bind(t);
      t.stop = () => { rec.stops++; stop(); };
    }
    return stream;
  };
};
const stubMediaPipe = `export const FilesetResolver = { forVisionTasks: async () => ({}) };
export const HandLandmarker = { createFromOptions: async () => ({
  detectForVideo: () => ({ landmarks: [], handedness: [], handednesses: [] }), close() {} }) };`;

const cases = [
  { demo: "/pixel-cam", leave: "link", link: 'a[href="/play-the-air"]' },
  { demo: "/pixel-cam", leave: "back" },
  { demo: "/play-the-air", leave: "link", link: 'a[href="/"]' },
  { demo: "/play-the-air", leave: "back" },
];

const server = spawn("node_modules/.bin/vite", ["preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
let failed = 0;
try {
  for (let i = 0; i < 50; i++) {
    if (await fetch(BASE).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const browser = await chromium.launch();
  for (const c of cases) {
    const page = await browser.newPage();
    await page.addInitScript(mockCamera);
    await page.route(`${MP}**`, (r) => r.fulfill({
      contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: stubMediaPipe,
    }));
    // Land on home first so history back leaves the demo inside the app.
    await page.goto(BASE + "/");
    await page.evaluate((p) => { history.pushState({}, "", p); dispatchEvent(new PopStateEvent("popstate")); }, c.demo);
    await page.getByRole("button", { name: /^start/i }).first().click();
    await page.waitForFunction(() => window.__tracks.length > 0 && !document.querySelector('[role="alert"]'), null, { timeout: 15000 });
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => window.__tracks.map((t) => t.stops));
    if (c.leave === "link") await page.locator(c.link).first().click();
    else await page.goBack();
    await page.waitForFunction((d) => location.pathname !== d, c.demo);
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => window.__tracks.map((t) => t.stops));
    const where = await page.evaluate(() => location.pathname);
    const ok = before.every((s) => s === 0) && after.length > 0 && after.every((s) => s >= 1);
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"} ${c.demo} left by ${c.leave} to ${where}: ${after.length} track(s), stop() calls while running ${JSON.stringify(before)}, after leaving ${JSON.stringify(after)}`);
    await page.close();
  }
  await browser.close();
} finally {
  server.kill();
}
console.log(failed ? `${failed} case(s) left the camera on` : "every track was stopped");
process.exit(failed ? 1 : 0);
