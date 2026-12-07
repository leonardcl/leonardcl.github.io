// ── Site-wide content. Edit freely — everything here is plain text. ──

export const site = {
  name: "Leonard Christopher Limanjaya",
  shortName: "leonardcl",
  role: "engineer & founder",
  // Hero kicker: a plain role line. The motto is the footer's 悟 · 修 · 成.
  // On a phone the location drops to its own line, without the dot.
  kicker: "robotics & AI engineer",
  location: "South Korea",
  // The first thing every visitor reads: what he does, in facts from this page.
  tagline:
    "Robotics software engineer at WaveAI, working on navigation and person-following for a trolley robot. My research is reinforcement learning when the agent can only see part of the world (SIGHT, ACM TIST 2026). I also run ProjekinAja, a software studio.",
  email: "leonardchristopher002@gmail.com",
  github: "https://github.com/leonardcl",
  linkedin: "https://id.linkedin.com/in/leonardcl",
  scholar: "https://scholar.google.com/citations?user=EZZXGykAAAAJ",
  // Shown as a single mono line under the hero — the old "Expertise" cards, distilled.
  capabilities: [
    "machine learning",
    "reinforcement learning",
    "robotics · ROS2",
    "LLM · RAG",
    "computer vision",
    "embedded · IoT",
  ],
};

// ── About: a short bio, then the tools and where they were used. ──
export const about = {
  lead: "I research reinforcement learning and build robots that have to work outside the lab. Through ProjekinAja I also ship AI products.",
  bio: [
    "I learn by building. I try to understand a system properly, then push it somewhere it hasn't been.",
    "I write Python, C/C++, JavaScript and TypeScript. I used reinforcement learning for SIGHT, the Mario agents and a stock-trading benchmark, LLMs with RAG for SKYRAG and Pic2Plate, and computer vision for DingDong and a CCTV safety system. Smart Garden and the trolley's control board are my embedded and IoT work. I also use ROS2, Gazebo, UR3 and OpenAI Gym, and know PLC and industrial automation.",
  ],
};

// ── "Now / Building" — what you're actively working on. Keep to 2–3 items. ──
export type NowItem = {
  label: string; // mono kicker, e.g. "founder" / "engineer"
  title: string;
  description: string;
  link?: string;
};

export const now: NowItem[] = [
  {
    label: "founder",
    title: "ProjekinAja",
    description:
      "An AI-native build studio — I design and ship software products end-to-end, turning ideas into working systems with small, fast teams.",
  },
  {
    label: "engineer",
    title: "Robotics Software @ WaveAI",
    description:
      "Autonomous navigation, object detection, and person-following algorithms — robotic software that works outside the lab.",
  },
];
