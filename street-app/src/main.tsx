import { createRoot } from "react-dom/client";
import "@fontsource/charm/latin-400.css";
import "@fontsource/alegreya-sans/latin-400.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-ext-400.css";
import "./styles.css";
import { App } from "./App";
import { countVisits } from "./visits";

createRoot(document.getElementById("root")!).render(<App />);

countVisits();
