import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/wght.css";
import "./styles.css";
import { App } from "./App";
import { countVisits } from "./visits";

createRoot(document.getElementById("root")!).render(<App />);

countVisits();
