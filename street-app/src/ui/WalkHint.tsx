import type { Ref } from "react";
import { Icon } from "./Icon";

/** "press → to see my projects" and a loopy arrow over the person's head, until they first walk. The street's own label says the same to screen readers. */
export const WalkHint = ({ ref, gone, onWalk }: { ref: Ref<HTMLDivElement>; gone: boolean; onWalk: () => void }) => (
  <div ref={ref} className="hint-at" aria-hidden="true">
    <div className={"hint" + (gone ? " gone" : "")}>
      <span className="keys">press</span><span className="taps">tap</span><span className="key" onClick={onWalk}><Icon name="right" /></span>to see my projects
      <svg viewBox="0 0 150 60" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 52C18 16 52 6 72 22 90 38 66 54 58 38 50 18 92 4 134 34M118 34l18 2-4-18" />
      </svg>
    </div>
  </div>
);
