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
      "A keyword-separated RAG system that writes personal learning paths with an LLM. It pulls out the keywords first and retrieves courses for each one, and it is designed to suggest courses that exist and stay on topic. Published in IEEE Access.",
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
      "Point a camera at your ingredients and get a recipe. A vision-language model lists the ingredients, then it retrieves matching recipes and an LLM customises them to your dietary preferences, with their nutrition. Published in Sensors (MDPI).",
    link: "https://github.com/leonardcl/pic2plate",
    image: pic2platePipeline,
    alt: "The Pic2Plate pipeline: the photo goes to ingredient recognition and becomes a list of ingredients; that list and the preference prompt go to the RAG system, which returns the chosen recipes.",
    figure: "the pipeline, photo to recipe",
    tags: ["vision-language", "RAG", "recommendation"],
    year: "2024",
  },
  {
    title: "Reinforcement Learning Retro",
    description:
      "DQN and A2C agents that learn Super Mario Bros and Felix the Cat from the screen. A hands-on study of what makes deep RL converge. Some runs used only the game's own reward; others added one that pays Mario for moving right and docks him for standing still.",
    link: "https://github.com/leonardcl/reinforcement-learning-retro",
    image: rlRetroInput,
    alt: "A Super Mario Bros frame and, beside it, the same frame turned grey, cropped and stacked four deep as the agent's input.",
    figure: "the agent's input, four greyed frames",
    tags: ["reinforcement learning", "DQN", "A2C"],
    year: "2023",
  },
  {
    title: "DingDong: student engagement analysis",
    description:
      "A desktop app that detects emotion and behavior from the webcam in real time, to measure how engaged students are in online classes. The pipeline runs on OpenCV.",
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
      "Soil moisture and temperature sensors switch the watering on their own, and the lights follow a light reading, which a potentiometer simulates on this prototype. A WeMos D1 Mini (ESP8266) runs it, with a web dashboard and an Android app.",
    link: "https://github.com/leonardcl/smart-garden",
    image: smartGardenRig,
    alt: "The Smart Garden breadboard: a WeMos D1 Mini, a temperature and humidity sensor, a traffic-light LED module and a potentiometer, wired with jumper cables.",
    figure: "the breadboard rig",
    tags: ["IoT", "ESP8266", "Android"],
    year: "2024",
  },
];
