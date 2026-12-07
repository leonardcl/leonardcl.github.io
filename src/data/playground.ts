import fogClip from "../assets/playground/fog.mp4";
import fogPoster from "../assets/playground/fog.webp";
import ragClip from "../assets/playground/rag.mp4";
import ragPoster from "../assets/playground/rag.webp";
import boidsClip from "../assets/playground/boids.mp4";
import boidsPoster from "../assets/playground/boids.webp";
import gradPoster from "../assets/playground/grad.webp";
import tttPoster from "../assets/playground/ttt.webp";
import pixPoster from "../assets/playground/pix.webp";
import versePoster from "../assets/playground/verse.webp";

export type Demo = {
  path: string;
  title: string;
  kind: string; // the demo page's own eyebrow, shortened
  line: string; // one sentence, taken from the demo page's intro
  poster?: string; // a real frame of the demo
  clip?: string; // a real recording of the demo, looped
  big?: boolean; // the two tied to published research get the wide slots
  camera?: boolean;
};

// Previews are recorded from the live demos (scripted clicks, no editing
// beyond the crop and a crossfade at the loop point). Pixel camera's still
// is its real renderer fed a moving test gradient instead of a face.
export const demos: Demo[] = [
  {
    path: "/fog-of-war",
    title: "Breaking the fog",
    kind: "partial observability",
    line: "Two agents in the same foggy maze: one reacts to what it sees, the other remembers and plans. This is the problem my research works on.",
    poster: fogPoster,
    clip: fogClip,
    big: true,
  },
  {
    path: "/rag-pipeline",
    title: "Watch a RAG pipeline think",
    kind: "retrieval · tf-idf, no model",
    line: "Ask a question and watch it get tokenized, scored against my publication titles and short summaries of my projects and roles, and answered from the entries it retrieves.",
    poster: ragPoster,
    clip: ragClip,
    big: true,
  },
  {
    path: "/tictactoe-rl",
    title: "Teach it to play",
    kind: "learning from reward",
    line: "Beat the agent, let it train against itself for a few thousand games, then try again.",
    poster: tttPoster,
  },
  {
    path: "/gradient-descent",
    title: "Gradient descent",
    kind: "optimization",
    line: "Tune the learning rate and momentum and watch an optimizer find its way downhill.",
    poster: gradPoster,
  },
  {
    path: "/boids",
    title: "Boids swarm",
    kind: "emergent behavior",
    line: "A flock with no leader: three local rules, and your mouse to lead them.",
    poster: boidsPoster,
    clip: boidsClip,
  },
  {
    path: "/play-the-air",
    title: "Play the air",
    kind: "gesture and sound",
    camera: true,
    line: "Your webcam tracks 21 points per hand and turns your fingers into notes. Nothing leaves your machine.",
  },
  {
    path: "/pixel-cam",
    title: "Pixel camera",
    kind: "see yourself digitized",
    camera: true,
    line: "Your webcam, redrawn in this site's pixels and binary digits, all on your device.",
    poster: pixPoster,
  },
  {
    path: "/blessed",
    title: "Blessed",
    kind: "a verse for your day",
    line: "A King James verse to start the day, with another one a click away.",
    poster: versePoster,
  },
];
