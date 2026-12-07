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

// ── About: his short bio, then the four domains, each with proof on this page. ──
export type Proof = { label: string; href: string };
export type Domain = { title: string; note: string; proofs: Proof[] };

export const about: { bio: string[]; expertise: Domain[] } = {
  bio: [
    "I live where robotics, machine learning, and AI meet — researching reinforcement learning, shipping AI products, and building robots that work outside the lab.",
    "I learn by building. Every project, paper, and late-night experiment feeds the same loop: understand a system deeply, then push it somewhere it hasn't been.",
  ],
  expertise: [
    {
      title: "Software Development",
      note: "Python, C/C++, JavaScript & TypeScript — functional and OOP, from research code to the products my studio ships and the demos you can try on this page.",
      proofs: [
        { label: "LUMINA", href: "#work-lumina" },
        { label: "the playground", href: "#playground" },
      ],
    },
    {
      title: "Artificial Intelligence",
      note: "Computer vision, reinforcement learning, LLMs and RAG — and a benchmark of reinforcement learning for stock trading.",
      proofs: [
        { label: "SIGHT, ACM TIST 2026", href: "#publications" },
        { label: "SKYRAG", href: "#work-skyrag" },
      ],
    },
    {
      title: "Robot Development",
      note: "UR3, ROS2, Gazebo, OpenAI Gym — and navigation and person-following for WaveAI's trolley robot, tuned on the real hardware.",
      proofs: [
        { label: "WaveAI", href: "#experience" },
        { label: "Batara's Magician arm", href: "#work-batara" },
      ],
    },
    {
      title: "Electrical Engineering",
      note: "Embedded software, IoT, industrial automation, and PLC — including the trolley's ESP32 control board, designed in KiCad.",
      proofs: [
        { label: "the trolley board", href: "#experience" },
        { label: "Smart Garden", href: "#work-smart-garden-iot" },
      ],
    },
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
