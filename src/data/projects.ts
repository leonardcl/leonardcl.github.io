import skyragFigure from "../assets/work/skyrag-figure.webp";
import pic2platePipeline from "../assets/work/pic2plate-pipeline.webp";
import rlRetroInput from "../assets/work/rl-retro-input.webp";
import dingdongCover from "../assets/dingdongCover.webp";
import smartGardenRig from "../assets/work/smart-garden-rig.webp";

export type Project = {
  title: string;
  description: string;
  link: string;
  image: string;
  alt: string; // what the picture shows
  figure: string; // the mono "fig." caption: where the picture comes from
  tags: string[];
  year: string;
};

// Curated order, strongest work first. Every picture is a real artifact of
// the project: a figure from its paper or report, a screenshot or a photo.
export const projects: Project[] = [
  {
    title: "SKYRAG",
    description:
      "A keyword-separated RAG system that generates personalized learning paths with LLMs — built to kill hallucination and irrelevance in educational retrieval. Published in IEEE Access.",
    link: "https://github.com/leonardcl/skyrag",
    image: skyragFigure,
    alt: "Figure 2 of the SKYRAG paper: the naïve RAG pipeline on the left, SKYRAG's keyword retrieval on the right.",
    figure: "paper figure 2 · naïve RAG beside SKYRAG",
    tags: ["LLM", "RAG", "education"],
    year: "2024",
  },
  {
    title: "Pic2Plate",
    description:
      "Point a camera at your ingredients, get a recipe. Vision-language ingredient detection + retrieval-augmented recipe generation, with nutrition and dietary preferences built in. Published in Sensors (MDPI).",
    link: "https://github.com/leonardcl/pic2plate",
    image: pic2platePipeline,
    alt: "The Pic2Plate pipeline: a photo and a prompt go to ingredient recognition, an ingredient list, a RAG system, and the chosen recipes.",
    figure: "the pipeline, photo to recipe",
    tags: ["vision-language", "RAG", "recommendation"],
    year: "2024",
  },
  {
    title: "Reinforcement Learning Retro",
    description:
      "Teaching agents to beat Super Mario Bros and Felix the Cat with DQN and A2C — a hands-on study of what actually makes deep RL converge.",
    link: "https://github.com/leonardcl/reinforcement-learning-retro",
    image: rlRetroInput,
    alt: "A Super Mario Bros frame and, beside it, the same frame turned grey, cropped and stacked four deep as the agent's input.",
    figure: "the agent's input, four greyed frames",
    tags: ["reinforcement learning", "DQN", "A2C"],
    year: "2024",
  },
  {
    title: "DingDong — Student Engagement Analysis",
    description:
      "Real-time emotion and behavior detection over webcam to measure student engagement in online classes. Desktop app, OpenCV pipeline.",
    link: "https://github.com/leonardcl/dingdong-fer",
    image: dingdongCover,
    alt: "The DingDong desktop app recognising Leonard's face and reading the expression as neutral.",
    figure: "the app, reading my own face",
    tags: ["emotion recognition", "OpenCV", "desktop"],
    year: "2024",
  },
  {
    title: "Smart Garden IoT",
    description:
      "Soil, temperature, and light sensing with automated irrigation and lighting — ESP32 hardware, web dashboard, and an Android app.",
    link: "https://github.com/leonardcl/smart-garden",
    image: smartGardenRig,
    alt: "The Smart Garden breadboard: a microcontroller, a temperature and humidity sensor, a traffic-light LED module and a potentiometer, wired with jumper cables.",
    figure: "the breadboard rig, December 2020",
    tags: ["IoT", "ESP32", "Android"],
    year: "2024",
  },
];
