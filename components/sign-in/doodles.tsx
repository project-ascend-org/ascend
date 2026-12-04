import type { CSSProperties, ReactNode } from "react";

// Faded line drawings of learning things behind the sign-in form. Lines keep
// the same width at every size, so the drawings read as one set.

const accent = { stroke: "var(--doodle-accent)" };
const accentFill = { fill: "var(--doodle-accent)", stroke: "none" };
const fill = { fill: "var(--doodle)", stroke: "none" };

type Art = { viewBox?: string; art: ReactNode };

const drawings = {
  plane: {
    viewBox: "0 0 96 64",
    art: (
      <>
        <path
          {...accent}
          strokeDasharray="1 7"
          d="M4 58 C18 58 28 52 36 44 C42 38 50 34 52 40 C54 46 46 50 42 46 C38 42 44 30 63 25"
        />
        <path d="M91 5 L80 37 L73.6 22.8 L59 16.5 Z" />
        <path d="M91 5 L73.6 22.8" />
      </>
    ),
  },
  rocket: {
    art: (
      <>
        <path d="M24 4 C31 9 34 18 32 32 H16 C14 18 17 9 24 4 Z" />
        <circle cx="24" cy="17" r="3.5" />
        <path d="M16.5 24 L10 31 V36 L16 32" />
        <path d="M31.5 24 L38 31 V36 L32 32" />
        <path d="M19.5 32 L20.5 35.5 H27.5 L28.5 32" />
        <path {...accent} d="M21.5 39 Q24 47 26.5 39" />
      </>
    ),
  },
  bulb: {
    art: (
      <>
        <path d="M18 33 C13 29 11 25 11 20 C11 12.8 16.8 7 24 7 C31.2 7 37 12.8 37 20 C37 25 35 29 30 33 V36 H18 Z" />
        <path d="M19 40 H29" />
        <path d="M21 44 H27" />
        <path d="M21 33 V26 L24 28.5 L27 26 V33" />
        <g {...accent}>
          <path d="M24 3.5 V0.5" />
          <path d="M12.5 8.5 L10.5 6.5" />
          <path d="M35.5 8.5 L37.5 6.5" />
          <path d="M7.5 20 H4.5" />
          <path d="M40.5 20 H43.5" />
        </g>
      </>
    ),
  },
  globe: {
    art: (
      <>
        <circle cx="24" cy="20" r="13" />
        <ellipse cx="24" cy="20" rx="5.5" ry="13" />
        <path d="M11 20 H37" />
        <path d="M13.5 13.5 H34.5" />
        <path d="M13.5 26.5 H34.5" />
        <path d="M8.5 25 A16 16 0 0 0 39.5 25" />
        <path d="M24 36 V43" />
        <path {...accent} d="M16 44 H32" />
      </>
    ),
  },
  atom: {
    art: (
      <>
        <ellipse cx="24" cy="24" rx="20" ry="7.5" />
        <ellipse
          cx="24"
          cy="24"
          rx="20"
          ry="7.5"
          transform="rotate(60 24 24)"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="20"
          ry="7.5"
          transform="rotate(-60 24 24)"
        />
        <circle {...accentFill} cx="24" cy="24" r="2.75" />
      </>
    ),
  },
  pencil: {
    art: (
      <>
        <path d="M10 19 H36 L44 24 L36 29 H10 Z" />
        <path d="M36 19 V29" />
        <path d="M13 19 V29" />
        <path d="M10 19 H6 A3 3 0 0 0 3 22 V26 A3 3 0 0 0 6 29 H10" />
        <path {...accentFill} d="M41 22.2 L44 24 L41 25.8 Z" />
      </>
    ),
  },
  book: {
    art: (
      <>
        <path d="M24 13 C19 9.5 11 9 4 11 V38 C11 36 19 36.5 24 40 C29 36.5 37 36 44 38 V11 C37 9 29 9.5 24 13 Z" />
        <path d="M24 13 V40" />
        <g {...accent}>
          <path d="M9 18 C12.5 17.2 16 17.4 19 18.5" />
          <path d="M9 24 C12.5 23.2 16 23.4 19 24.5" />
          <path d="M9 30 C12.5 29.2 16 29.4 19 30.5" />
          <path d="M39 18 C35.5 17.2 32 17.4 29 18.5" />
          <path d="M39 24 C35.5 23.2 32 23.4 29 24.5" />
        </g>
      </>
    ),
  },
  flask: {
    art: (
      <>
        <path d="M18.5 6 H29.5" />
        <path d="M21 6 V18 L10 38.5 C8.6 41.2 10.5 44 13.5 44 H34.5 C37.5 44 39.4 41.2 38 38.5 L27 18 V6" />
        <path d="M14 31 C18 29.5 21 32.5 24 31 C27 29.5 30 32.5 34 31" />
        <circle {...accent} cx="19.5" cy="38" r="1.8" />
        <circle {...accent} cx="27.5" cy="38.5" r="1.3" />
        <circle {...accent} cx="24" cy="34.5" r="1" />
      </>
    ),
  },
  cap: {
    art: (
      <>
        <path d="M24 9 L45 18 L24 27 L3 18 Z" />
        <path d="M12 22 V31 C12 34.5 18 36 24 36 C30 36 36 34.5 36 31 V22" />
        <path d="M45 18 V29" />
        <circle {...accentFill} cx="45" cy="31.5" r="2.25" />
      </>
    ),
  },
  question: {
    art: (
      <>
        <path d="M10 7 H38 A6 6 0 0 1 44 13 V29 A6 6 0 0 1 38 35 H21 L12 43 V35 H10 A6 6 0 0 1 4 29 V13 A6 6 0 0 1 10 7 Z" />
        <path
          {...accent}
          d="M19 17 C19 13.5 21.5 12 24 12 C26.5 12 29 13.5 29 16.5 C29 20.5 24 20.5 24 24.5"
        />
        <circle {...accentFill} cx="24" cy="29" r="1.5" />
      </>
    ),
  },
  pi: {
    art: (
      <>
        <path d="M8 17 C9 14 11 13 14 13 H41" />
        <path d="M19 13 C19 23 17 31 12 37" />
        <path d="M31 13 V31 C31 35 33 37 37 35.5" />
      </>
    ),
  },
  root: {
    art: (
      <>
        <path d="M4 27 L9 24.5 L15 39 L23 9 H45" />
        <path {...accent} d="M28 19 L38 31" />
        <path {...accent} d="M38 19 L28 31" />
      </>
    ),
  },
  sigma: {
    art: <path d="M36 12 V9 H12 L25 24 L12 39 H36 V36" />,
  },
  magnifier: {
    art: (
      <>
        <circle cx="20" cy="20" r="13" />
        <path d="M29.5 29.5 L42 42" strokeWidth="3.5" />
        <path {...accent} d="M13 17 A8 8 0 0 1 17 12.5" />
      </>
    ),
  },
  planet: {
    art: (
      <g transform="rotate(-18 24 24)">
        <ellipse {...accent} cx="24" cy="24" rx="21" ry="6.5" />
        <circle cx="24" cy="24" r="11" fill="var(--background)" />
        <path {...accent} d="M3 24 A21 6.5 0 0 0 45 24" />
      </g>
    ),
  },
  compass: {
    art: (
      <>
        <path d="M24 3 V7" />
        <circle cx="24" cy="10" r="3" />
        <path d="M22.2 12.5 L12 41" />
        <path d="M25.8 12.5 L33 33" />
        <path d="M33 33 L35.5 40" />
        <path
          {...accent}
          strokeDasharray="1 5"
          d="M6 44 C16 47.5 32 47.5 42 43"
        />
      </>
    ),
  },
  ruler: {
    art: (
      <>
        <rect x="3" y="17" width="42" height="14" rx="2" />
        <path d="M9 17 V24 M15 17 V21 M21 17 V24 M27 17 V21 M33 17 V24 M39 17 V21" />
      </>
    ),
  },
  dna: {
    art: (
      <>
        <path d="M15 4 C15 14 33 14 33 24 C33 34 15 34 15 44" />
        <path d="M33 4 C33 14 15 14 15 24 C15 34 33 34 33 44" />
        <path
          {...accent}
          d="M18 10 H30 M18 18 H30 M16.5 24 H31.5 M18 30 H30 M18 38 H30"
        />
      </>
    ),
  },
  sprout: {
    art: (
      <>
        <path d="M24 44 V26" />
        <path d="M24 32 C15 32 9 26 9 18 C17 18 24 23 24 32 Z" />
        <path d="M24 26 C24 16 30 9 40 9 C40 19 33 26 24 26 Z" />
        <path {...accent} d="M14 44 H34" />
      </>
    ),
  },
  clock: {
    art: (
      <>
        <circle cx="24" cy="24" r="19" />
        <path d="M24 13 V24 L31 28" />
        <path {...accent} d="M24 7 V9 M41 24 H39 M24 41 V39 M7 24 H9" />
      </>
    ),
  },
  chart: {
    art: (
      <>
        <path d="M6 5 V42 H44" />
        <path d="M11 34 L19 24 L27 29 L39 13" />
        <circle {...accentFill} cx="19" cy="24" r="2.25" />
        <circle {...accentFill} cx="27" cy="29" r="2.25" />
        <circle {...accentFill} cx="39" cy="13" r="2.25" />
      </>
    ),
  },
  calculator: {
    art: (
      <>
        <rect x="11" y="4" width="26" height="40" rx="4" />
        <rect x="15.5" y="8.5" width="17" height="8" rx="1.5" />
        {[23, 29.5, 36].flatMap((cy) =>
          [17.5, 24, 30.5].map((cx) => (
            <circle key={`${cx}-${cy}`} {...fill} cx={cx} cy={cy} r="1.6" />
          )),
        )}
      </>
    ),
  },
  mountain: {
    art: (
      <>
        <path d="M3 42 L18 18 L25 28 L31 21 L45 42 Z" />
        <path d="M18 18 V6" />
        <path {...accent} d="M18 6 L27 9.5 L18 13" />
      </>
    ),
  },
  notebook: {
    art: (
      <>
        <rect x="9" y="7" width="30" height="37" rx="3" />
        <path d="M15 4 V10 M21 4 V10 M27 4 V10 M33 4 V10" />
        <path {...accent} d="M15 20 H33 M15 27 H33 M15 34 H27" />
      </>
    ),
  },
  abacus: {
    art: (
      <>
        <rect x="5" y="7" width="38" height="34" rx="2" />
        <path d="M5 18 H43 M5 30 H43" />
        <path d="M9 41 V45 M39 41 V45" />
        {[
          [11, 18],
          [16, 18],
          [29, 18],
          [16, 30],
          [27, 30],
          [32, 30],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} {...accentFill} cx={cx} cy={cy} r="2.6" />
        ))}
      </>
    ),
  },
  setSquare: {
    art: (
      <>
        <path d="M6 42 V6 L42 42 Z" />
        <path d="M13 35 V23 L25 35 Z" />
        <path {...accent} d="M6 14 H10 M6 22 H9 M6 30 H10" />
      </>
    ),
  },
  hexagon: {
    art: (
      <>
        <path d="M24 6 L39.6 15 V33 L24 42 L8.4 33 V15 Z" />
        <circle {...accent} cx="24" cy="24" r="9" />
      </>
    ),
  },
  chat: {
    art: (
      <>
        <path d="M24 6 C35.6 6 44 13 44 22 C44 31 35.6 38 24 38 C21.5 38 19.2 37.7 17 37 L7 42 L10 33.5 C6.3 30.5 4 26.5 4 22 C4 13 12.4 6 24 6 Z" />
        <circle {...accentFill} cx="15" cy="22" r="2.25" />
        <circle {...accentFill} cx="24" cy="22" r="2.25" />
        <circle {...accentFill} cx="33" cy="22" r="2.25" />
      </>
    ),
  },
  hourglass: {
    art: (
      <>
        <path d="M13 5 H35 M13 43 H35" />
        <path d="M16 5 C16 16 22 19 24 24 C22 29 16 32 16 43" />
        <path d="M32 5 C32 16 26 19 24 24 C26 29 32 32 32 43" />
        <path
          {...accent}
          d="M19 39 C20.5 35 22.5 33.5 24 33 C25.5 33.5 27.5 35 29 39 Z"
        />
      </>
    ),
  },
  magnet: {
    art: (
      <>
        <path d="M10 6 V24 A14 14 0 0 0 38 24 V6 H30 V24 A6 6 0 0 1 18 24 V6 Z" />
        <path {...accent} d="M10 13 H18 M30 13 H38" />
      </>
    ),
  },
  sparkle: {
    art: (
      <path
        {...accent}
        d="M24 6 C25 19 29 23 42 24 C29 25 25 29 24 42 C23 29 19 25 6 24 C19 23 23 19 24 6 Z"
      />
    ),
  },
  chevron: {
    viewBox: "0 0 24 24",
    art: <path {...accent} d="M5 16 L12 7 L19 16" />,
  },
  plus: {
    viewBox: "0 0 24 24",
    art: <path {...accent} d="M12 5 V19 M5 12 H19" />,
  },
  dot: {
    viewBox: "0 0 24 24",
    art: <circle {...accentFill} cx="12" cy="12" r="4" />,
  },
} satisfies Record<string, Art>;

type Drawing = keyof typeof drawings;

// Centers as percentages of the page, width at a 1366px-wide screen, and
// rotation in degrees. The middle of the page stays clear for the form.
const layout: [Drawing, number, number, number, number?][] = [
  // Left
  ["plane", 13, 14, 150],
  ["mountain", 29, 9, 54, -4],
  ["atom", 24, 27, 62, 15],
  ["bulb", 5, 33, 62, -8],
  ["pi", 15, 40, 48, -10],
  ["hexagon", 29, 45, 42, 8],
  ["notebook", 5, 55, 54, -10],
  ["abacus", 17, 57, 54, 6],
  ["globe", 28, 67, 62],
  ["book", 7, 75, 72, -8],
  ["flask", 19, 83, 56, 8],
  ["chart", 29, 89, 52],
  ["ruler", 6, 93, 72, -24],
  // Right
  ["rocket", 74, 14, 64, 35],
  ["planet", 89, 23, 72],
  ["setSquare", 71, 32, 48, -12],
  ["question", 81, 40, 60, 6],
  ["dna", 95, 46, 58, 20],
  ["root", 72, 53, 54, -6],
  ["chat", 88, 57, 56, -6],
  ["magnet", 79, 68, 46, 24],
  ["magnifier", 95, 71, 56],
  ["cap", 72, 82, 68, -10],
  ["hourglass", 85, 83, 44, 12],
  ["compass", 95, 92, 56, 12],
  ["sigma", 82, 95, 38, -8],
  // Above and below the form
  ["pencil", 43, 7, 58, -20],
  ["calculator", 59, 7, 44, 10],
  ["clock", 39, 93, 46],
  ["sprout", 60, 93, 50],
  // Small marks between the drawings
  ["sparkle", 36, 15, 22],
  ["sparkle", 68, 24, 18],
  ["sparkle", 2, 70, 16],
  ["sparkle", 97, 33, 16],
  ["sparkle", 51, 97, 14],
  ["sparkle", 22, 95, 14],
  ["chevron", 31, 34, 20],
  ["chevron", 69, 75, 22],
  ["chevron", 11, 25, 18],
  ["chevron", 82, 6, 18],
  ["plus", 31, 78, 16],
  ["plus", 67, 91, 16],
  ["plus", 88, 70, 14],
  ["plus", 68, 44, 14],
  ["dot", 23, 73, 10],
  ["dot", 84, 49, 10],
  ["dot", 50, 4, 8],
  ["dot", 10, 46, 8],
  ["dot", 31, 60, 8],
];

export function Doodles() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={
        {
          "--doodle":
            "color-mix(in oklab, var(--primary) 36%, var(--background))",
          "--doodle-accent":
            "color-mix(in oklab, var(--highlight) 60%, var(--background))",
          "--doodle-dot":
            "color-mix(in oklab, var(--primary) 16%, var(--background))",
        } as CSSProperties
      }
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle,var(--doodle-dot)_1.1px,transparent_1.6px)] [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black_65%)] bg-size-[24px_24px]" />
      <div className="absolute inset-0 hidden md:block">
        {layout.map(([name, x, y, width, rotate = 0], index) => {
          const { viewBox = "0 0 48 48", art } = drawings[name] as Art;
          return (
            <svg
              key={index}
              viewBox={viewBox}
              className="absolute h-auto [&_*]:[vector-effect:non-scaling-stroke]"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `clamp(${width * 0.85}px, ${width / 13.66}vw, ${width * 1.5}px)`,
                translate: "-50% -50%",
                rotate: `${rotate}deg`,
              }}
              fill="none"
              stroke="var(--doodle)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {art}
            </svg>
          );
        })}
      </div>
    </div>
  );
}
