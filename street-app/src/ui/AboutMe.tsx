import { about } from "../content";
import photo from "../../art/nia.webp";

/** *Stars* around words make them stand out. */
const strong = (t: string) => t.split("*").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

/** The about me: a few lines, technologies and a photo. */
export function AboutMe() {
  return (
    <div className="about">
      <img src={photo} alt="Nia, smiling, in front of a pink background" />
      <div className="about-text">
        {about.intro.map((t) => <p key={t}>{strong(t)}</p>)}
        <p id="tech">Here are some technologies I work with:</p>
        <ul aria-labelledby="tech">{about.tech.map((t) => <li key={t}>{t}</li>)}</ul>
        <p>{about.free}</p>
      </div>
    </div>
  );
}
