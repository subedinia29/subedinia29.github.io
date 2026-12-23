/*
 * EDIT THIS FILE to change what's on the street.
 *
 * Each building: 
 *   sign   the words painted over the shop
 *   slug   its web address: index.html#/<slug>
 *   title, about   shown inside (about: one string per paragraph)
 *   image  optional picture, e.g. "../../assets/projects/journey.jpg"
 *   imageAlt  what the picture shows, for people who can't see it
 *   links  optional buttons, e.g. [{ text: "Play it", url: "https://..." }]
 * A building with no `about` shows the "still being set up" note.
 *
 * The rest (door, plates, wall) is where things sit in the street picture;
 * leave it alone unless the art changes.
 *   door    x of the middle of the door
 *   area    [left, right] of the building
 *   plates  [x, y, width, height, day color, night color, text color]
 */
window.PORTFOLIO = {
  title: "Portfolio",

  // Which doll walks the street: "parisienne", "babydoll" or "lilac"
  look: "parisienne",

  buildings: [
    { slug: "no-1", sign: "Nº 1", title: "No. 1", wall: "#cdebdf",
      door: 127, area: [0, 158], plates: [[10, 302, 138, 22, "#bfe6d4", "#758692", "#6b4a3c"]] },
    { slug: "journey", sign: "Journey", title: "Journey", wall: "#cdebdf",
      image: "../../assets/projects/journey.jpg",
      imageAlt: "The princess standing outside her pink house in a field of tall grass",
      about: [
        "A study game I made for myself. You play a princess in a huge field of tall grass, and you catch wild Pokémon by answering questions.",
        "The Pokémon you catch help you clear land, grow food and build a village. The questions cover French, Japanese, computer science and the Mac terminal, and there's a short lesson whenever you don't know an answer.",
      ],
      door: 327, area: [162, 370], plates: [[262, 304, 89, 13, "#d4af5a", "#675834", "#4a3320"]] },
    { slug: "no-3", sign: "Nº 3", title: "No. 3", wall: "#f6c5d6",
      door: 642, area: [440, 694], plates: [[512, 179, 110, 23, "#f5c3d2", "#786269", "#6b4a3c"]] },
    { slug: "no-4", sign: "Nº 4", title: "No. 4", wall: "#cdebdf",
      door: 798, area: [696, 824], plates: [[710, 303, 99, 16, "#f6eadb", "#f6eadb", "#4d7a68"]] },
    { slug: "no-5", sign: "Nº 5", title: "No. 5", wall: "#dccbf0",
      door: 1018, area: [826, 1081], plates: [
        [866, 295, 70, 11, "#cfe8d8", "#69746d", "#6b4a3c"],
        [986, 280, 64, 16, "#fffaf5", "#7f7d7b", "#6b4a3c"]] },
    { slug: "no-6", sign: "Nº 6", title: "No. 6", wall: "#f7e7a9",
      door: 1293, area: [1144, 1327], plates: [[1162, 250, 150, 33, "#fffaf5", "#7f7d7b", "#6b4a3c"]] },
    { slug: "no-7", sign: "Nº 7", title: "No. 7", wall: "#cfe6f4",
      door: 1567, area: [1386, 1626], plates: [[1442, 261, 148, 20, "#fffaf5", "#7f7d7b", "#6b4a3c"]] },
    { slug: "no-8", sign: "Nº 8", title: "No. 8", wall: "#cfe6f4",
      door: 1826, area: [1636, 1870], plates: [[1696, 253, 160, 29, "#556f8c", "#2c3744", "#fbf1df"]] },
    { slug: "no-9", sign: "Nº 9", title: "No. 9", wall: "#f7e7a9",
      door: 2006, area: [1897, 2117], plates: [[1930, 313, 152, 18, "#a9765a", "#715555", "#fbf1df"]] },
    { slug: "no-10", sign: "Nº 10", title: "No. 10", wall: "#f6c5d6",
      door: 2344, area: [2178, 2378], plates: [[2193, 278, 170, 20, "#f8f0e3", "#f8f0e3", "#6b4a3c"]] },
    { slug: "no-11", sign: "Nº 11", title: "No. 11", wall: "#dccbf0",
      door: 2506, area: [2382, 2540], plates: [[2397, 287, 128, 19, "#f8f0e3", "#f8f0e3", "#6b4a3c"]] },
    { slug: "no-12", sign: "Nº 12", title: "No. 12", wall: "#f6c5d6",
      door: 2708, area: [2595, 2742], plates: [[2611, 281, 116, 19, "#f8f0e3", "#f8f0e3", "#6b4a3c"]] },
  ],
};
