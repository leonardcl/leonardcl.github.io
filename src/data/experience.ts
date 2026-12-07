/** Where a role was. `at` is [lat, lon]; a place without it is country level
 *  (no city is known), and the map lights the whole country instead. */
export type Place = { name: string; at?: [number, number] };

const BUSAN: Place = { name: "Busan, South Korea", at: [35.18, 129.08] };
const SURABAYA: Place = { name: "Surabaya, Indonesia", at: [-7.25, 112.75] };
const SOUTH_KOREA: Place = { name: "South Korea" };

export type ExperienceItem = {
  dates: string;
  title: string;
  org: string;
  points: string[];
  place?: Place; // none: not known
  tools?: string[]; // chips: only words already in `points`
};

export const career: ExperienceItem[] = [
  {
    dates: "2025 — now",
    title: "Robotics Software Engineer",
    org: "WaveAI",
    place: SOUTH_KOREA,
    tools: ["UWB", "KiCad", "ESP32", "CAN", "RS-485"],
    points: [
      "Autonomous navigation and person-following for a trolley robot, driven by UWB distance and bearing and tuned on the real hardware.",
      "Designed its control electronics in KiCad: an ESP32 board with dual UWB, CAN, RS-485 and relay outputs, taken to fab-ready Gerbers.",
      "Traced a CCTV safety system's vest-colour errors to automatic white balance fighting a yellow floor, and corrected the colour pipeline rather than the model.",
    ],
  },
  {
    dates: "2022 — 2025",
    title: "AI Research Assistant",
    org: "Dongseo University",
    place: BUSAN,
    tools: ["reinforcement learning", "retrieval-augmented"],
    points: [
      "First author of SIGHT, attention-guided state prediction for partially observable reinforcement learning, in ACM TIST (2026).",
      "Co-built two retrieval-augmented systems published as journal papers: SKYRAG in IEEE Access and Pic2Plate in Sensors.",
      "First author of a benchmark of reinforcement learning algorithms for stock trading (ICATI 2024).",
    ],
  },
  {
    dates: "2021 — now",
    title: "Programming Tutor",
    org: "IT Smart",
    tools: ["Python", "robotics", "machine vision"],
    points: [
      "Teach Python, robotics and machine vision to students from elementary school to undergraduate, with course materials I wrote.",
      "Built and run the school's online coding placement test.",
    ],
  },
  {
    dates: "2019 — 2022",
    title: "Electronics Lab Assistant",
    org: "Petra Christian University",
    place: SURABAYA,
    tools: ["electronics", "robotics", "microcontrollers", "IoT"],
    points: [
      "Ran undergraduate practicums in electronics, robotics and microcontrollers.",
      "Built and deployed IoT systems for smart devices.",
    ],
  },
];

export const education: ExperienceItem[] = [
  {
    dates: "2022 — 2025",
    title: "M.Sc, Computer Engineering",
    org: "Dongseo University",
    place: BUSAN,
    points: [
      "Specialized in reinforcement learning, computer vision, and LLMs.",
    ],
  },
  {
    dates: "2018 — 2022",
    title: "S.T., Electrical Engineering",
    org: "Petra Christian University",
    place: SURABAYA,
    points: [
      "Robotics, electronics, computer vision. Thesis: emotion monitoring for online classes.",
    ],
  },
];
