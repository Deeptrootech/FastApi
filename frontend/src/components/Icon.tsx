import type { CSSProperties } from "react";

const paths = {
  projects: "M3 7h7l2 2h9v11H3z M3 7V4h7l2 3",
  issues: "M12 8v5m0 3h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  account: "M20 21v-2a7 7 0 0 0-14 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  plus: "M12 5v14M5 12h14",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  close: "m6 6 12 12M6 18 18 6",
  logout: "M9 4H4v16h5m5-13 5 5-5 5m-6-5h11",
  check: "m5 12 4 4L19 6",
  menu: "M4 6h16M4 12h16M4 18h16",
} as const;
export default function Icon({ name, style }: { name: keyof typeof paths; style?: CSSProperties }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={paths[name]} /></svg>;
}
