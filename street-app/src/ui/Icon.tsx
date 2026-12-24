const shapes = {
  projects: <path d="m12 3.5 9 4.5-9 4.5L3 8zM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5" />,
  about: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c0-4 3.3-6 7.5-6s7.5 2 7.5 6z" />,
  resume: <path d="M5 3.5h10l4 4v13H5zM15 3.5v4h4M8.5 11.5h7M8.5 14.5h7M8.5 17.5h4" />,
  contact: <path d="M3 5.5h18v13H3zM3.5 6l8.5 7 8.5-7" />,
  left: <path d="M19 12H5M11 6l-6 6 6 6" />,
  right: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};
export type IconName = keyof typeof shapes;
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>
);

export const Rose = () => (
  <svg className="rose" viewBox="0 0 360 60" fill="none" aria-hidden="true">
    <path d="M2 30h54M304 30h54" stroke="#e58aa9" strokeWidth="1.5" strokeLinecap="round" />
    <g stroke="#b9a184" strokeWidth="1.5"><path d="M140 34c-20 6-40 2-62-10M220 34c20 6 40 2 62-10" /></g>
    <g fill="#b7a98a"><path d="M140 40c-14 12-28 10-34 6 8-10 20-14 34-6ZM118 34c-10-2-14-12-12-18 10 2 14 10 12 18ZM96 30c-8 8-18 6-22 2 6-6 14-8 22-2ZM220 40c14 12 28 10 34 6-8-10-20-14-34-6ZM242 34c10-2 14-12 12-18-10 2-14 10-12 18ZM264 30c8 8 18 6 22 2-6-6-14-8-22-2Z" /></g>
    <g fill="#f4a9c0" stroke="#dd7c9c" strokeWidth="1.2">
      <path d="M150 34c-12-10-2-26 10-22 4-12 34-12 38 0 14-4 22 12 12 22 6 14-12 22-22 16-6 8-20 8-24 0-12 4-24-6-14-16Z" />
      <path d="M160 32c-6-14 10-22 20-18 12-4 24 6 18 18-2 12-34 14-38 0Z" fill="#f8c3d2" /><path d="M170 30c-2-8 6-12 11-9 7-2 12 4 9 9-2 7-17 8-20 0Z" fill="#f4a9c0" /><path d="M175 27c3-4 9-3 10 1" />
    </g>
  </svg>
);
