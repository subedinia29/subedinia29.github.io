/*
 * EDIT THIS FILE to change the words and the shops.
 * To add a project, add one more entry: the street grows by itself.
 *
 *   shop    which building: a file name in art/shops (green, pink, purple, blue, butter)
 *   images  screenshots: { src, alt }. Import them at the top, or use a web address.
 *           alt says what the picture shows, for people who can't see it: "The game's shop screen, with three outfits for sale".
 *   github, demo  links. Leave them out and the button says "coming soon". demo: false means there is no demo, so no button.
 */
import pinupShot from "../art/projects/pinup.webp";
import plannerShot from "../art/projects/academic-planner.webp";
import waterShot from "../art/projects/hows-my-water.webp";

export interface Project {
  id: string;
  name: string;
  shop: string;
  summary: string;
  description: string[];
  stack: string[];
  images: { src: string; alt: string }[];
  github?: string;
  demo?: string | false;
}

const sample = ["This is sample text. The story of the project goes here: what it is, who it's for, and what was hard about it."];

/** The name on the browser tab. */
export const title = "My CS Portfolio";
/** The big greeting on the opening. The words under it are pages.about, below. */
export const hello = "Hi, I'm Nia";

export const projects: Project[] = [
  {
    id: "pinup",
    name: "Pinup",
    shop: "green",
    summary: "A Chrome extension that keeps a moodboard open beside any website.",
    description: [
      "Drag pictures onto a board from any page or from your computer, add words, and arrange it all on A4 pages. When a board is ready you can print it, or download its pictures together.",
      "There's no account and no server. Boards save by themselves and stay in your own browser.",
      "One tricky bug made new boards look erased when the panel was reopened. Nothing was lost: Chrome opens the side panel at zero width for a moment, so Pinup was drawing the board at size zero. Now it refits the board whenever the panel changes size.",
    ],
    stack: ["JavaScript", "Chrome Extensions API", "HTML", "Tailwind CSS"],
    images: [{ src: pinupShot, alt: "Pinup open beside a website of spring pictures. Its board, called tokyo trip, holds photos of cherry blossoms, Tokyo streets, a matcha drink and a pink suitcase, under the words tokyo in spring." }],
    github: "https://github.com/subedinia29/pinup",
    demo: false,
  },
  {
    id: "hows-my-water",
    name: "How's My Water?",
    shop: "blue",
    summary: "A phone app that helps people in East Palestine, Ohio find and read official water test results.",
    description: [
      "After the 2023 train derailment, the EPA published thousands of water tests in a file that's hard to read. This app turns 3,943 results, for 183 chemicals at 56 sampling points, into simple graphs and short tables. It's an IEEE Tech4Good project with the East Palestine Memorial Public Library.",
      "It's made for residents on their own phones, including older people and people with low vision. Everything works by tapping, the text can grow, and pages can be read aloud. People can save a creek or well and see when new tests arrive.",
      "The hard part was being careful. The app never says whether water is safe. Every answer shows its source and date, and questions about health or legal matters go to a page about who can help.",
    ],
    stack: ["JavaScript", "HTML", "CSS", "Python"],
    images: [{ src: waterShot, alt: "Two phone screens from How's My Water? The first lists the main chemicals to tap, such as vinyl chloride and butyl acrylate. The second is a graph of vinyl chloride over time: 66 tests from February 2023 to August 2025, found in 6." }],
    github: "https://github.com/subedinia29/hows-my-water",
    demo: "https://subedinia29.github.io/hows-my-water/",
  },
  {
    id: "academic-planner",
    name: "Academic Planner",
    shop: "butter",
    summary: "Turns an Ohio University degree audit into a semester-by-semester plan you can drag around.",
    description: [
      "Import the PDF of your degree audit, called a DARS, and it builds a starter schedule from the classes you still need. Then you drag classes between semesters to make it your own. If a move breaks a prerequisite or clashes with another class, it tells you why. No degree audit? Open the live demo and press \"Try a sample student\".",
      "A second page, the DARS Decoder, explains the same audit in plain English: what's done, what's left, and what to watch for. The audit is read in your own browser and never uploaded.",
      "The tricky part was reading the audit. The PDF prints two columns side by side, so the planner has to rebuild every line before it can work out the requirements. It's a student project, not an official Ohio University website.",
    ],
    stack: ["JavaScript", "HTML", "CSS", "Python", "PDF.js"],
    images: [{ src: plannerShot, alt: "The Semester Board for a made-up computer science student. Classes sit in columns for Fall 2026, Spring 2027 and Fall 2027, with arrows from each class to the ones that need it first. A list beside them shows requirements still to place." }],
    github: "https://github.com/subedinia29/academic-planner",
    demo: "https://subedinia29.github.io/academic-planner/semester-board.html",
  },
  { id: "game", name: "Game Project", shop: "pink", summary: "One line about this project.", description: sample, stack: ["Language", "Framework", "Tool"], images: [] },
  { id: "fashion", name: "Fashion Project", shop: "purple", summary: "One line about this project.", description: sample, stack: ["Language", "Framework", "Tool"], images: [] },
];

interface Page { title: string; text: string[]; /** Without a link a button says "coming soon". */ buttons?: { label: string; link?: string }[] }

export const pages: Record<"about" | "resume" | "contact", Page> = {
  about: { title: "About", text: [
    "I'm a computer science student and a curious, analytical creative. I design and build simple, efficient tools around the people who use them.",
    "Creativity and user experience come first in my work. I believe tech should be concise and purposeful, so if a feature gets in the way, I leave it out.",
  ] },
  resume: { title: "Résumé", text: ["Sample text. A short summary of your education, experience and skills goes here."], buttons: [{ label: "Download PDF" }] },
  contact: { title: "Contact", text: ["See my code on GitHub, or message me on LinkedIn."], buttons: [
    { label: "GitHub", link: "https://github.com/subedinia29" },
    { label: "LinkedIn" },
  ] },
};
