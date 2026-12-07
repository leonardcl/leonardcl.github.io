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
  video?: { webm: string; mp4: string }; // a silent loop; `image` is its poster
  diagram?: boolean; // a paper figure: shown whole, on white, so its text reads
  tags: string[];
  year: string;
};

// Curated order, strongest work first. Every picture is a real artifact of
// the project: a figure from its paper or report, a screenshot or a photo.
export const projects: Project[] = [
  // His two companies' products come first: they are his current work.
  // Their loops sit in public/work/. LUMINA: a wide loop rendered from his
  // Nova5 cinematic film (Blender), Dobot Nova5 meshes and URDF from
  // Dobot-Arm/TCP-IP-ROS-6AXis @0924e785, dobot_description, MIT licence.
  // Batara: the raw takes of his Magician demo film.
  {
    title: "LUMINA",
    description:
      "The LUMINA Robot Booth is a camera on a robot arm that moves around your guests: slow-motion film and multi-angle photos for weddings and events in Surabaya. There is also a photo card booth. Guests get their photos and short clips on their phones by QR code, with no app, and AI photo styles are optional. I built it through my studio, ProjekinAja.",
    link: "https://luminaworks.id",
    image: "/work/lumina-loop-poster.webp",
    video: { webm: "/work/lumina-loop.webm", mp4: "/work/lumina-loop.mp4" },
    alt: "A 3D render of the LUMINA Robot Booth's arm, a Dobot Nova5 carrying a cinema camera, moving on a round platform in a dark studio.",
    figure: "the arm and its camera, a 3D render from the LUMINA film",
    tags: ["robot arm", "event booth", "QR delivery"],
    year: "2026",
  },
  {
    title: "Batara",
    description:
      "A block-coding platform where learners go from blocks to AI, robotics and hardware. The editor is built on Scratch, and the same blocks drive a Dobot Magician robot arm on screen or the real one. Made by ProjekinAja, PT Surya Sarana Dinamika (SSD) and Petra.",
    link: "https://batara.projects.petra.ac.id",
    image: "/work/batara-loop-poster.webp",
    video: { webm: "/work/batara-loop.webm", mp4: "/work/batara-loop.mp4" },
    alt: "The Batara editor running a stack of pick-and-place blocks, and beside it the 3D Magician arm lifting a grey cube and carrying it across.",
    figure: "the editor and the 3D arm, from my demo film",
    tags: ["block coding", "Scratch", "robotics"],
    year: "2026",
  },
  {
    title: "SKYRAG",
    description:
      "A keyword-separated RAG system that writes personal learning paths with an LLM. It pulls out the keywords first and retrieves courses for each one, and it is designed to suggest courses that exist and stay on topic. Published in IEEE Access.",
    link: "https://github.com/leonardcl/skyrag",
    image: skyragFigure,
    alt: "Figure 2 of the SKYRAG paper: the naïve RAG pipeline on the left, SKYRAG's keyword retrieval on the right.",
    figure: "paper figure 2 · naïve RAG beside SKYRAG",
    diagram: true,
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
    diagram: true,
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
    diagram: true,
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
