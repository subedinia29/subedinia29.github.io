/*
 * EDIT THIS FILE to change the words and the shops.
 * To add a project, add one more entry: the street grows by itself.
 *
 *   shop    which building: a file name in art/shops (green, pink, purple, blue, butter)
 *   summary    one line, for the list of projects
 *   why        what people read first: your thinking, in your words. Without it the summary shows there.
 *   questions  what opens when pressed: { q, a, image }. The image is optional. The last question gets the stack under it.
 *   images  screenshots beside the questions: { src, alt }. Import them at the top, or use a web address.
 *           alt says what the picture shows, for people who can't see it: "The game's shop screen, with three outfits for sale".
 *   github, demo  links. Leave them out and the button says "coming soon". false means there is nothing to link to, so no button.
 */
import pinupDrag from "../art/projects/pinup-dragging.webp";
import pinupBoard from "../art/projects/pinup-board.webp";
import pinupCard from "../art/projects/pinup-card.webp";
import onTrackShot from "../art/projects/on-track.webp";
import onTrackAudit from "../art/projects/on-track-audit.webp";
import onTrackDecoder from "../art/projects/on-track-decoder.webp";
import onTrackPlan from "../art/projects/on-track-plan.webp";
import onTrackWeek from "../art/projects/on-track-week.webp";
import waterShot from "../art/projects/hows-my-water.webp";
import journeyWorld from "../art/projects/journey-world.webp";
import journeyBattle from "../art/projects/journey-battle.webp";
import waterStage1 from "../art/projects/water-stage-1.webp";
import waterStage2 from "../art/projects/water-stage-2.webp";
import waterStage3 from "../art/projects/water-stage-3.webp";
import waterStage4 from "../art/projects/water-stage-4.webp";
import journeyData from "../art/projects/journey-data.webp";
import journeyLesson from "../art/projects/journey-lesson.webp";
import dressUpWorldShot from "../art/projects/dress-up-world.webp";

export interface Picture { src: string; alt: string }

export interface Project {
  id: string;
  name: string;
  shop: string;
  summary: string;
  why?: string[];
  /** How many of those paragraphs sit beside the main picture; the rest follow the row of small pictures. All of them if left out. */
  lead?: number;
  questions: { q: string; a: string[]; image?: Picture }[];
  stack: string[];
  images: Picture[];
  /** The picture on its card in the Projects list, when the first one doesn't crop well */
  cover?: string;
  /** A row of small pictures under the questions, such as how the project looked at each step */
  stages?: { title: string; text?: string[]; note?: string; columns?: 3; steps: (Picture & { name: string })[] };
  github?: string | false;
  demo?: string | false;
}

/** The name on the browser tab. */
export const title = "My CS Portfolio";
/** The big greeting on the opening. The words under it are pages.about, below. */
export const hello = "Hi, I'm Nia";

/** In the same order as the résumé. */
export const projects: Project[] = [
  {
    id: "journey",
    name: "Journey",
    shop: "pink",
    summary: "Study made fun! Grow a small village into a realistic civilization, one study question at a time.",
    why: [
      "I wanted long study sessions to be fun and engaging, and still teach me something. So I borrowed the idea of battling with study questions and added my own twist: you're building a civilization. Wanting to build more is what kept me studying for longer.",
      "I experimented with different kinds of learning, from languages to programming, and mostly vocabulary. Through experimenting and practice, I developed learning algorithms for specific subjects.",
      "The village has its own life, too. My citizens have distinct personalities, and who they fall in love with looks random. Behind it is an algorithm I carefully designed, based on astrology.",
    ],
    questions: [
      { q: "What is Journey?", a: ["A study game that runs in the browser. You start with one little house in a huge field, and grow it into a village by answering questions. It has 1,454 questions in computer science, terminal commands, French and Japanese."] },
      { q: "How does studying build a civilization?", a: ["Right answers win battles and catch creatures. The creatures become your workers: they clear land, chop wood and grow food. The more you study, the more your village can do."] },
      { q: "How do the citizens get their personalities?", a: ["Each citizen gets an astrology profile from the real moment they arrive: the day, the minute, the sign the real moon is in, and the sign rising over Ohio. It stays with them for good, and the game never shows it.", "Their moon sign shapes how they talk. An Aries wants to race you to the campfire, while a Virgo has made a list of their lists.", "The full profile guides who they fall in love with. On full moon nights, the game scores possible couples out of 10: up to 8 points for how well their signs fit what each one is looking for, and up to 2 for how close they live. When two people match, a love letter arrives. To a player, it just looks like life happening."] },
      { q: "How does it teach each subject differently?", a: ["Building and testing it showed me that what helped me progress in programming was different from what helped in Japanese.", "In programming, I learned better when variations of the same topic came at me back to back, until I understood it thoroughly and could move on. So a question only counts as mastered once I've answered several different variations of it, and I can practice one topic at a time. Once I've mastered 70% of a level, I move up to harder questions and lessons.", "For languages, I learned better and faster with a wide range of vocabulary coming at me. Progress meant I could still remember a word or phrase after 20 other questions about other topics. That's closer to how you pick up a language in the real world. So Japanese mixes its topics, and a word usually comes back only after 20 or more other questions."] },
      { q: "How do I track my progress?", a: ["I built a system around the game to track my own learning. Journey logs every answer I give, and a separate data page turns that log into charts.", "I can see how my accuracy in each topic changes from session to session and week to week, and which topics and levels I struggle with most."] },
      { q: "What changed after I played it?", a: ["After 23 hours of my own play, the data showed me what wasn't working. I changed how mastering a question works, cut down on repeats, and fixed a button that was easy to press by mistake."] },
      { q: "How was it built?", a: ["I made the design decisions and directed Claude Code to build it."] },
    ],
    stack: ["JavaScript", "HTML5 Canvas", "Python", "Claude Code"],
    images: [
      { src: journeyWorld, alt: "A small village in Journey, in pixel art. The princess stands on a dirt path in front of her pink house, with wooden houses, campfires, and fields of grain and herbs around her. The menu hangs on wooden signs." },
    ],
    stages: {
      title: "A look inside",
      note: "The questions and lessons get harder as you get better. Computer science climbs through 13 levels, from arrays to B-trees.",
      columns: 3,
      steps: [
        { name: "Battle by answering", src: journeyBattle, alt: "A battle in Journey between a leafy bunny called Cloverbun and a water fairy called Dewbelle. To attack, you answer a level 10 question: which distance the Bellman-Ford algorithm finds after its first pass over a graph with a negative edge." },
        { name: "Read a lesson", src: journeyLesson, alt: "A level 13 lesson on B-trees and B+ trees, on a page framed in wood, beside a list of lessons from level 11 to level 13." },
        { name: "Track my progress", src: journeyData, alt: "A line chart from my data page called Topics over the week. It shows my accuracy in three Japanese topics, vocabulary, phrases and in context, over five study sessions on November 14 and 15. Every point is above 80%." },
      ],
    },
    github: false,
    demo: false,
  },
  {
    id: "hows-my-water",
    name: "How's My Water?",
    shop: "blue",
    summary: "What's in the water? Thousands of confusing EPA tests, turned into answers anyone can tap and read.",
    why: [
      "I designed this app around the people who need it: residents who want to know about their water, including people with low vision or little tech experience. It was my first time building from someone else's idea, with a long document of legal and AI security requirements to meet.",
      "My task was a balancing act. The information had to be accurate and secure in how I presented it, and the app still had to be useful: something people would actually want to open, and could use.",
    ],
    questions: [
      { q: "What problem does it solve?", a: ["After the 2023 train derailment, the EPA published thousands of water tests in a file that's hard to read. This app turns 3,943 results, for 183 chemicals at 56 sampling points, into simple graphs and short tables."] },
      { q: "Who is it for?", a: ["Residents on their own phones, including older people and people with low vision. Everything works by tapping, the text can grow, and pages can be read aloud. People can save a creek or well and see when new tests arrive."] },
      { q: "How did I put guardrails on the AI?", a: [
        "The AI never writes an answer. Its only job is to match a question asked in everyday words to one from a tested list. The answer then comes straight from the EPA's records, with its source and date.",
        "A safety gate runs before the AI sees anything. Questions about health, safety or legal matters, and attempts to trick the AI (\"ignore your rules\"), are stopped there and sent to a page about who can help. Red-team questions try to break the gate, and every one has to be refused before a change goes live.",
        "The final app went further: people only tap, so the live version runs without any AI.",
      ] },
      { q: "How was it built?", a: ["It's an IEEE Tech4Good project with the East Palestine Memorial Public Library."] },
    ],
    stack: ["JavaScript", "HTML", "CSS", "Python"],
    images: [{ src: waterShot, alt: "Two phone screens from How's My Water? The first lists the main chemicals to tap, such as vinyl chloride and butyl acrylate. The second is a graph of vinyl chloride over time: 66 tests from February 2023 to August 2025, found in 6." }],
    stages: {
      title: "How it changed",
      text: [
        "I'd learned that AI is reliable at getting functions to work. The hard part is making an app purposeful. To test that, I gave the AI every requirement at once. Everything was there, but it was long, full of jargon and exhausting to open. I knew my audience wouldn't find anything useful in it.",
        "So I put myself in their shoes, studied apps that feel welcoming, and guided the AI through each page. Charts explain the numbers, and extra detail stays out of the way until you open it.",
      ],
      note: "The first two versions show made-up sample data.",
      steps: [
        { name: "Grey prototype", src: waterStage1, alt: "Three phone screens of a plain black and white page. The opening is a paragraph of warnings, the main screen is a box to type a question, and the vinyl chloride answer is long blocks of text." },
        { name: "First blue version", src: waterStage2, alt: "Three phone screens with blue bars and text size buttons. The opening lists what the kiosk can and cannot tell you, the main screen is a grid of topic buttons, and the vinyl chloride answer starts with three colored notes." },
        { name: "Before condensing", src: waterStage3, alt: "Three phone screens in red and cream. The opening has two cardinals and one button, the main screen has a question box above a long list of topics, and the vinyl chloride answer is a list of result cards." },
        { name: "Now", src: waterStage4, alt: "Three phone screens in red and white. The opening has one cardinal and one button, the main screen is a short list of the main chemicals, and the vinyl chloride answer is one graph over time." },
      ],
    },
    github: "https://github.com/subedinia29/hows-my-water",
    demo: "https://subedinia29.github.io/hows-my-water/",
  },
  {
    id: "on-track",
    name: "On Track",
    shop: "butter",
    summary: "Your whole degree at a glance. It turns a long, complex audit into a visual plan you can drag around.",
    why: [
      "On Track came from conversations with my non-technical peers. I actually enjoy reading rule books, so our school's degree audit always seemed efficient to me, even if it's wordy. But I heard many students talk about prerequisites they'd missed because the audit was hard to read, and some had to stay in school longer because of it.",
      "I never had that problem, because I mapped out my classes visually in Freeform with their prerequisites in place. So I built an app that does the same for my peers, and made it interactive, so it catches mistakes my own map couldn't.",
    ],
    questions: [
      { q: "How does it catch mistakes?", a: ["It won't let you move a class into a semester until its prerequisites are placed in an earlier one, and it tells you what's missing. It also lets you know when a class isn't usually offered in that semester."] },
      { q: "How does it help you plan?", a: ["It suggests where your classes could go, and keeps a list of the requirements you haven't placed yet. If you haven't picked an elective, it holds a spot for it."] },
      { q: "What would my week look like?", a: ["Once a semester's class times are posted, a weekly map shows when each class in your draft meets."], image: { src: onTrackWeek, alt: "The week view for a made-up student's Spring 2027 draft. A Monday to Friday grid shows EE 3613 on Monday, Wednesday and Friday afternoons and CS 3560 on Tuesday and Thursday mornings." } },
      { q: "Can I try it without a degree audit?", a: ["Yes. Open the live demo and press \"Try a sample student\"."] },
      { q: "What was the tricky part?", a: ["Reading the audit. The PDF prints two columns side by side, so the planner has to rebuild every line before it can work out the requirements. It all happens in your own browser, and the audit is never uploaded."] },
      { q: "How was it built?", a: ["I designed it and directed an AI coding agent to build it. It's a student project, not an official Ohio University website."] },
    ],
    stack: ["JavaScript", "HTML", "CSS", "Python", "PDF.js", "Playwright", "GitHub Actions"],
    images: [{ src: onTrackShot, alt: "The Semester Board for a made-up computer science student. Classes sit in columns for Fall 2026, Spring 2027 and Fall 2027, with arrows from each class to the ones that need it first. A list beside them shows requirements still to place." }],
    stages: {
      title: "From degree audit to plan",
      note: "All three show the same made-up student.",
      columns: 3,
      steps: [
        { name: "1. The audit (DARS)", src: onTrackAudit, alt: "A degree audit in small typewriter text, in two columns, with codes such as NO, IP and SUB-REQT, lists of course numbers, and a record of classes taken." },
        { name: "2. The decoder explains it", src: onTrackDecoder, alt: "The same audit in the DARS Decoder. A ring shows 24% of 120 hours earned, and four cards under What's left say what is still needed, such as 10 more computer science courses." },
        { name: "3. The board plans it", src: onTrackPlan, alt: "The same audit on the Semester Board. The remaining classes are placed in semesters, with arrows from each class to the ones that need it first, and spots held for electives." },
      ],
    },
    github: "https://github.com/subedinia29/academic-planner",
    demo: "https://subedinia29.github.io/academic-planner/semester-board.html",
  },
  {
    id: "pinup",
    name: "Pinup",
    shop: "green",
    summary: "See it, drag it, keep it. A visual board panel that stays open beside any website.",
    lead: 3,
    why: [
      "I'm a visual person, and I love Pinterest. Whenever I start something, whether it's a vision board, a website, a product or a school project, I first gather ideas from things other people have made. For years that meant copying and pasting pictures into another tab or Freeform, then printing them.",
      "Pinup was also inspired by fighting Pinterest's endless scroll. I'd open the app with a fixed idea of what I wanted inspiration for. But saving was so easy, and my boards were off in a separate tab, so I would scroll and scroll and scroll, and lose focus on the project I came in with.",
      "With Pinup, my board is a fixed space in a panel right beside the page. I drag in pictures, add text, and stay focused on my task. It's my improvement on Pinterest boards, made for productivity.",
      "I can move pictures around freely, like in Freeform, so there's no dealing with Google Docs' complicated image formatting. When I'm done, I can print the board or download all the pictures at once.",
      "Unlike my other projects, this one has a single, simple goal: making someone's thinking clearer. It didn't need any distracting features, so a big part of my work was keeping it from being overwhelming.",
    ],
    questions: [
      { q: "What can you do with it?", a: ["Drag pictures onto a board from any page or from your computer, add words, and arrange it all on A4 pages. When a board is ready you can print it, or download its pictures together."] },
      { q: "How did I decide what to leave out?", a: ["I built it with Claude Code, and AI tends to add features nobody asked for. A big part of cleaning up its work was deciding which of those helped the purpose and which to clear out. I also chose icons over most text buttons."] },
      { q: "What did it take to publish?", a: ["A lot of polishing, including meeting privacy and security requirements and writing the statements that go with them. There's no account and no server: boards save by themselves and stay in your own browser."] },
      { q: "What was the trickiest bug?", a: ["New boards looked erased when the panel was reopened. Nothing was lost: Chrome opens the side panel at zero width for a moment, so Pinup was drawing the board at size zero. Now it refits the board whenever the panel changes size."] },
      { q: "How was it built?", a: ["As a Chrome extension that opens in the browser's side panel. I designed it and directed Claude Code to build it."] },
    ],
    stack: ["JavaScript", "Chrome Extensions API", "HTML", "Tailwind CSS"],
    cover: pinupCard,
    images: [
      { src: pinupDrag, alt: "A picture of a music app design being dragged from Pinterest onto an empty Pinup board called mp3 player app. The board has a dashed outline, showing the picture can be dropped there." },
      { src: pinupBoard, alt: "A Pinup board called fitness app UI beside a long Pinterest feed of app designs. It holds two phone screens, a pastel color palette and a note: tasks, track steps, log workouts, minimalist UI." },
    ],
    github: "https://github.com/subedinia29/pinup",
    demo: false,
  },
  {
    id: "dress-up-world",
    name: "Dress Up World",
    shop: "purple",
    summary: "Get dressed, step out and show off your look in a pastel, multiplayer Paris.",
    why: [
      "My interest in computers started with dress-up games when I was very young. So when I went all in on AI tools for the first time, to see their full capacity, I built the fantasy world I'd always wanted, from my favorite parts of the games I grew up with.",
      "The goal was creative expression. I've always loved customizing my avatar, but in games like The Sims 4, Animal Jam and Animal Crossing I was often sad that I couldn't really show it off: either there was no open world to roam with other players, or the characters weren't human. So I made a fashion street where players walk, talk and show off their looks together.",
    ],
    questions: [
      { q: "How can players express themselves?", a: ["They design a doll, style outfits, and decorate and paint their own home, which was always one of my favorite parts of a game. Every player also has a blog, because I used to love writing about the shows and media I was into."] },
      { q: "What makes people show off their looks?", a: ["Players can heart each other's looks, and the most hearted ones of the day are spotlighted as trending."] },
      { q: "How does it stay friendly?", a: ["What players say goes through a chat filter, and they can report or block each other. More than 90 automated tests check the server."] },
      { q: "What would I improve?", a: ["The visuals. This was one of my first projects, and AI tools, especially Claude, weren't so good with visuals yet. Even after days of work, I couldn't get the look I wanted. I still enjoy playing it, and I find it engaging.", "It's still growing, too. It runs on my computer for now, so the players in the picture are sample characters, and most of the shops haven't opened yet."] },
      { q: "How was it built?", a: ["I directed Claude Code to build it, from the game itself to the server behind it. The server saves accounts, outfits and homes in a database, and lets everyone in town see each other move and talk live."] },
    ],
    stack: ["JavaScript", "Node.js", "SQLite", "WebSocket", "Claude Code"],
    images: [{ src: dressUpWorldShot, alt: "Main Street in Dress Up World by day. Dolls in different outfits stand outside pastel Paris shops, with their names above them and a box for chatting below." }],
    github: false,
    demo: false,
  },
];

interface Page { title: string; text: string[]; /** Without a link a button says "coming soon". */ buttons?: { label: string; link?: string }[] }

export const links = { github: "https://github.com/subedinia29", gmail: "mailto:subediananya25@gmail.com" };

/** Under the greeting, over the street. */
export const tagline = "I design and build simple, efficient tools around the people who use them.";

/** Words between *stars* stand out. */
export const about = {
  intro: [
    "I'm a *computer science student* at *Ohio University*, curious to learn and intrigued by technology. I like figuring out how things work, then building something of my own with what I learned.",
    "*Creativity and user experience* come first in my work. I like making thoughtful applications, where every feature is there because it helps someone. Tech should be concise and purposeful, so if something gets in the way, I leave it out.",
  ],
  tech: ["C++", "Java", "JavaScript", "React.js"],
  free: "In my free time, I make apps that cut down my everyday tasks, and I read nonfiction. In history books, I like seeing how people solved problems long before computers. In science, I'm drawn to DNA and evolution. I also like to keep up with what's new, from AI developments and design trends to trending products, fashion, art and world news.",
};

export const pages: Record<"resume" | "contact", Page> = {
  resume: { title: "Résumé", text: [
    "I'm studying computer science at Ohio University, and I graduate in May 2029.",
    "I've been programming for 3 years in C++, Java, JavaScript and React.js, and I work with AI agents to learn, experiment, build and deliver.",
  ], buttons: [{ label: "View PDF", link: "Nia-Subedi-Resume.pdf" }] },
  contact: { title: "Contact", text: ["See my code on GitHub, or send me an email."], buttons: [
    { label: "GitHub", link: links.github },
    { label: "Gmail", link: links.gmail },
  ] },
};
