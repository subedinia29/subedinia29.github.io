/** Three little gold stars around the bow or the rose, for a finished street. */
export const Sparks = () => (
  <span className="sparks" aria-hidden="true">
    {[0, 1, 2].map((i) => <svg key={i} viewBox="-13 -13 26 26"><path d="M0-13C1.5-3 3-1.5 13 0 3 1.5 1.5 3 0 13-1.5 3-3 1.5-13 0-3-1.5-1.5-3 0-13Z" fill="#e9a860" /></svg>)}
  </span>
);
