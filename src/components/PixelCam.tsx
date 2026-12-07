import { cameraError } from "./v2/cameraError";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Nav from "./v2/Nav";
import PageTitle from "./v2/PageTitle";
import FooterV2 from "./v2/FooterV2";
import PageMeta from "./v2/PageMeta";

/**
 * Pixel Camera — your webcam, redrawn in the site's visual language.
 * The feed is sampled on a coarse grid; each cell becomes a square or a
 * mono digit (0/1), toned bone→periwinkle→ultramarine by brightness —
 * the same digitization effect as the footer's hand.
 * Everything stays in the browser; nothing is recorded or sent anywhere.
 */

export default function PixelCam() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pixelSize, setPixelSize] = useState(12);
  const [mode, setMode] = useState<"squares" | "digits" | "mixed" | "contrast">("contrast");
  const [invert, setInvert] = useState(false);
  const [digitRatio, setDigitRatio] = useState(75); // % of cells drawn as digits in mixed mode
  const opts = useRef({ pixelSize, mode, invert, digitRatio });
  opts.current = { pixelSize, mode, invert, digitRatio };

  const [starting, setStarting] = useState(false);

  // The open stream lives in its own ref: on unmount React has already cleared
  // videoRef, so reading the stream from the video element would miss it.
  const streamRef = useRef<MediaStream | null>(null);
  const alive = useRef(true);
  const release = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const start = async () => {
    setError(null);
    setStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      // Left the page while the permission prompt was open.
      if (!alive.current) return release();
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setRunning(true);
    } catch (e) {
      // Startup can fail after the camera opened: release it, never leave it running.
      release();
      setError(cameraError(e) ?? "The camera didn't start. Reload the page and press start again.");
    } finally {
      setStarting(false);
    }
  };

  const stop = () => {
    release();
    setRunning(false);
  };

  // Release the camera on unmount, which also covers every route change.
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stop();
    };
  }, []);

  // After a failure the start button is enabled again: put keyboard focus on it for a retry.
  const startRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (error) startRef.current?.focus();
  }, [error]);

  // Render loop
  useEffect(() => {
    if (!running) return;
    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;
    const buf = document.createElement("canvas");
    const bctx = buf.getContext("2d", { willReadFrequently: true })!;
    let raf = 0;

    const tick = () => {
      const { pixelSize, mode, invert, digitRatio } = opts.current;
      const w = wrap.clientWidth - 2;
      const h = Math.floor((w * 3) / 4);
      if (canvas.width !== w) { canvas.width = w; canvas.height = h; }

      const cols = Math.max(8, Math.floor(w / pixelSize));
      const rows = Math.max(6, Math.floor(h / pixelSize));
      buf.width = cols;
      buf.height = rows;
      // mirror like a mirror should
      bctx.save();
      bctx.translate(cols, 0);
      bctx.scale(-1, 1);
      bctx.drawImage(video, 0, 0, cols, rows);
      bctx.restore();
      const data = bctx.getImageData(0, 0, cols, rows).data;

      ctx.fillStyle = "#FAF9F5";
      ctx.fillRect(0, 0, w, h);
      const cw = w / cols;
      const ch = h / rows;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${Math.floor(ch * 0.9)}px "JetBrains Mono", monospace`;

      // pass 1: luminance grid (needed for contrast detection)
      const lums = new Float32Array(rows * cols);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          let lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          if (invert) lum = 1 - lum;
          lums[r * cols + c] = lum;
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lum = lums[r * cols + c];
          const dark = 1 - lum; // 0 = bright, 1 = dark
          if (dark < 0.18) continue; // bright cells stay bone — negative space
          // tone: periwinkle → ultramarine → ink by darkness
          const tone =
            dark > 0.78 ? "#191918" : dark > 0.55 ? "#3538CD" : dark > 0.35 ? "#8A8FF2" : "#C9CCF8";
          const seed = ((r * 73856093) ^ (c * 19349663)) >>> 0;
          // local contrast: how different is this cell from its right/down neighbors?
          const right = c + 1 < cols ? lums[r * cols + c + 1] : lum;
          const down = r + 1 < rows ? lums[(r + 1) * cols + c] : lum;
          const edge = Math.abs(lum - right) + Math.abs(lum - down);
          const asDigit =
            mode === "digits"
              ? true
              : mode === "squares"
              ? false
              : mode === "contrast"
              ? edge > 0.14 // edges & detail become digits; flat areas stay squares
              : seed % 100 < digitRatio;
          ctx.fillStyle = seed % 61 === 0 ? "#D6336C" : tone; // rare blush bit
          if (asDigit) {
            ctx.fillText(String(seed % 2), c * cw + cw / 2, r * ch + ch / 2);
          } else {
            const s = cw * (0.35 + dark * 0.55);
            ctx.fillRect(c * cw + (cw - s) / 2, r * ch + (ch - s) / 2, s, s);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const btn =
    "font-mono text-xs px-3 py-2 border border-line text-ink hover:border-accent hover:text-accent transition-colors bg-bone";

  return (
    <div className="min-h-screen min-h-dvh bg-bone text-ink font-sans">
      <PageMeta title={"Pixel Camera"} description={"Your webcam redrawn as pixels and binary digits, entirely in the browser. Nothing is recorded or sent anywhere."} path={"/pixel-cam"} />
      <Nav />
      <main className="max-w-site mx-auto px-6 sm:px-10 pt-32 pb-24">
        <div className="mb-10">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rotate-45 bg-blush" />
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-inkmuted">
              playground · see yourself digitized
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <PageTitle className="mt-4 font-display text-4xl sm:text-6xl text-ink font-medium leading-tight">
            Pixel <em className="font-light text-blush">camera</em>
          </PageTitle>
          <p className="mt-4 max-w-2xl text-inkmuted leading-relaxed">
            Your webcam, redrawn as this site's pixels and binary digits.
            Everything runs locally in your browser — nothing is recorded,
            stored, or sent anywhere.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div ref={wrapRef} className={`md:col-span-2 border border-line overflow-hidden bg-bone relative ${running ? "" : "min-h-[380px]"}`}>
            <video ref={videoRef} className="hidden" playsInline muted />
            <canvas ref={canvasRef} className="block w-full" />
            {!running && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="font-mono text-sm text-inkmuted" aria-live="polite">{starting ? "opening camera…" : "camera is off"}</p>
                <button
                  ref={startRef}
                  className="font-mono text-xs px-5 py-2.5 border border-ink bg-ink text-bone hover:bg-accent hover:border-accent transition-colors disabled:opacity-50"
                  onClick={start}
                  disabled={starting}
                >
                  start camera ▸
                </button>
                {error && <p role="alert" className="max-w-sm font-mono text-xs text-ink leading-relaxed">{error}</p>}
              </div>
            )}
          </div>

          <div className="border border-line p-5 bg-bone h-fit">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-inkmuted mb-4">
              controls
            </p>
            <div className="space-y-4">
              <div className="flex gap-2">
                {running ? (
                  <button className={btn} onClick={stop}>stop camera</button>
                ) : (
                  <button className={btn} onClick={start} disabled={starting}>start camera</button>
                )}
              </div>
              <div>
                <div className="font-mono text-xs text-inkmuted mb-1.5">{`pixel size = ${pixelSize}px`}</div>
                <input
                  type="range" min={6} max={28} step={1} value={pixelSize}
                  onChange={(e) => setPixelSize(Number(e.target.value))}
                  className="w-full h-[3px] rounded-full appearance-none cursor-pointer accent-[#3538CD]"
                  style={{ background: `linear-gradient(to right, #3538CD 0%, #3538CD ${((pixelSize - 6) / 22) * 100}%, #E6E4DC ${((pixelSize - 6) / 22) * 100}%, #E6E4DC 100%)` }}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(["contrast", "mixed", "squares", "digits"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`font-mono text-xs px-3 py-1.5 border transition-colors ${
                      mode === m ? "border-accent text-accent" : "border-line text-inkmuted hover:text-ink"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {mode === "mixed" && (
                <div>
                  <div className="font-mono text-xs text-inkmuted mb-1.5">{`digits = ${digitRatio}% · squares = ${100 - digitRatio}%`}</div>
                  <input
                    type="range" min={0} max={100} step={5} value={digitRatio}
                    onChange={(e) => setDigitRatio(Number(e.target.value))}
                    className="w-full h-[3px] rounded-full appearance-none cursor-pointer accent-[#3538CD]"
                    style={{ background: `linear-gradient(to right, #3538CD 0%, #3538CD ${digitRatio}%, #E6E4DC ${digitRatio}%, #E6E4DC 100%)` }}
                  />
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <label className="font-mono text-xs text-inkmuted">invert</label>
                <input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} className="accent-[#3538CD]" />
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-line text-xs text-inkmuted space-y-1.5 leading-relaxed">
              <p>Bright areas stay bone (negative space); shadows become ink, midtones ultramarine — with the occasional blush bit.</p>\n              <p><b>contrast</b> mode: edges and detail render as digits, flat areas as squares — the numbers trace your features.</p>
              <p>Want your hands to make sound instead? <Link viewTransition to="/play-the-air" className="text-ink underline underline-offset-2 hover:text-accent">Play the air</Link> uses the same webcam, on your device.</p>
            </div>
          </div>
        </div>
      </main>
      <FooterV2 />
    </div>
  );
}
