import type { CSSProperties, ReactNode } from "react";

// The line drawings behind the sign-in form, on a 48-unit grid unless a
// drawing sets its own. Animated parts carry a class from doodles.css.

const accent = { stroke: "var(--doodle-accent)" };
const accentFill = { fill: "var(--doodle-accent)", stroke: "none" };
const fill = { fill: "var(--doodle)", stroke: "none" };

// Staggers a part's animation. --dx is how far a part slides.
function order(i: number, dx?: number): CSSProperties {
  return {
    "--i": i,
    ...(dx !== undefined && { "--dx": `${dx}px` }),
  } as CSSProperties;
}

export type Drawing = { viewBox?: string; art: ReactNode };

export const drawings = {
  plane: {
    viewBox: "0 0 96 64",
    art: (
      <>
        <path
          {...accent}
          className="doodle-plane-trail"
          strokeDasharray="1 7"
          d="M4 58 C18 58 28 52 36 44 C42 38 50 34 52 40 C54 46 46 50 42 46 C38 42 44 30 63 25"
        />
        <g className="doodle-plane-fly">
          <path d="M91 5 L80 37 L73.6 22.8 L59 16.5 Z" />
          <path d="M91 5 L73.6 22.8" />
        </g>
      </>
    ),
  },
  rocket: {
    art: (
      <g className="doodle-rocket-launch">
        <path d="M24 4 C31 9 34 18 32 32 H16 C14 18 17 9 24 4 Z" />
        <circle cx="24" cy="17" r="3.5" />
        <path d="M16.5 24 L10 31 V36 L16 32" />
        <path d="M31.5 24 L38 31 V36 L32 32" />
        <path d="M19.5 32 L20.5 35.5 H27.5 L28.5 32" />
        <path
          {...accent}
          className="doodle-rocket-flame"
          d="M21.5 39 Q24 47 26.5 39"
        />
      </g>
    ),
  },
  bulb: {
    art: (
      <>
        <circle
          {...accentFill}
          className="doodle-bulb-glow"
          cx="24"
          cy="20"
          r="11"
        />
        <path d="M18 33 C13 29 11 25 11 20 C11 12.8 16.8 7 24 7 C31.2 7 37 12.8 37 20 C37 25 35 29 30 33 V36 H18 Z" />
        <path d="M19 40 H29" />
        <path d="M21 44 H27" />
        <path d="M21 33 V26 L24 28.5 L27 26 V33" />
        <g {...accent} className="doodle-bulb-rays">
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
        <g className="doodle-globe-turn">
          <circle cx="24" cy="20" r="13" />
          <ellipse
            className="doodle-globe-meridian"
            cx="24"
            cy="20"
            rx="5.5"
            ry="13"
          />
          <path d="M11 20 H37" />
          <path d="M13.5 13.5 H34.5" />
          <path d="M13.5 26.5 H34.5" />
        </g>
        <path d="M8.5 25 A16 16 0 0 0 39.5 25" />
        <path d="M24 36 V43" />
        <path {...accent} d="M16 44 H32" />
      </>
    ),
  },
  atom: {
    art: (
      <>
        <g className="doodle-atom-orbits">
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
        </g>
        <circle
          {...accentFill}
          className="doodle-atom-core"
          cx="24"
          cy="24"
          r="2.75"
        />
      </>
    ),
  },
  pencil: {
    art: (
      <>
        <path
          {...accent}
          className="doodle-pencil-line"
          d="M28 34 C31 30 34 38 37 34 C40 30 43 38 46 34 C49 30 52 38 55 34"
        />
        <g className="doodle-pencil-write">
          <path d="M10 19 H36 L44 24 L36 29 H10 Z" />
          <path d="M36 19 V29" />
          <path d="M13 19 V29" />
          <path d="M10 19 H6 A3 3 0 0 0 3 22 V26 A3 3 0 0 0 6 29 H10" />
          <path {...accentFill} d="M41 22.2 L44 24 L41 25.8 Z" />
        </g>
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
        <path
          className="doodle-book-page"
          fill="var(--background)"
          d="M24 13 C29 9.5 37 9 44 11 V38 C37 36 29 36.5 24 40 Z"
        />
      </>
    ),
  },
  flask: {
    art: (
      <>
        <path d="M18.5 6 H29.5" />
        <path d="M21 6 V18 L10 38.5 C8.6 41.2 10.5 44 13.5 44 H34.5 C37.5 44 39.4 41.2 38 38.5 L27 18 V6" />
        <path
          className="doodle-flask-liquid"
          d="M14 31 C18 29.5 21 32.5 24 31 C27 29.5 30 32.5 34 31"
        />
        <g {...accent}>
          <circle
            className="doodle-flask-bubble"
            style={order(0, 4)}
            cx="19.5"
            cy="38"
            r="1.8"
          />
          <circle
            className="doodle-flask-bubble"
            style={order(1, -3)}
            cx="27.5"
            cy="38.5"
            r="1.3"
          />
          <circle
            className="doodle-flask-bubble"
            style={order(2, 0)}
            cx="24"
            cy="34.5"
            r="1"
          />
        </g>
      </>
    ),
  },
  cap: {
    art: (
      <g className="doodle-cap-toss">
        <path d="M24 9 L45 18 L24 27 L3 18 Z" />
        <path d="M12 22 V31 C12 34.5 18 36 24 36 C30 36 36 34.5 36 31 V22" />
        <path d="M45 18 V29" />
        <circle {...accentFill} cx="45" cy="31.5" r="2.25" />
      </g>
    ),
  },
  question: {
    art: (
      <g className="doodle-question-pop">
        <path d="M10 7 H38 A6 6 0 0 1 44 13 V29 A6 6 0 0 1 38 35 H21 L12 43 V35 H10 A6 6 0 0 1 4 29 V13 A6 6 0 0 1 10 7 Z" />
        <path
          {...accent}
          className="doodle-question-mark"
          d="M19 17 C19 13.5 21.5 12 24 12 C26.5 12 29 13.5 29 16.5 C29 20.5 24 20.5 24 24.5"
        />
        <path {...accent} className="doodle-question-bang" d="M24 12 V24" />
        <circle {...accentFill} cx="24" cy="29" r="1.5" />
      </g>
    ),
  },
  pi: {
    art: (
      <g className="doodle-tumble">
        <path d="M8 17 C9 14 11 13 14 13 H41" />
        <path d="M19 13 C19 23 17 31 12 37" />
        <path d="M31 13 V31 C31 35 33 37 37 35.5" />
      </g>
    ),
  },
  root: {
    art: (
      <>
        <path d="M4 27 L9 24.5 L15 39 L23 9 H45" />
        <g {...accent} className="doodle-spin">
          <path d="M28 19 L38 31" />
          <path d="M38 19 L28 31" />
        </g>
      </>
    ),
  },
  sigma: {
    art: (
      <path className="doodle-tumble" d="M36 12 V9 H12 L25 24 L12 39 H36 V36" />
    ),
  },
  magnifier: {
    art: (
      <g className="doodle-magnifier-search">
        <circle cx="20" cy="20" r="13" />
        <path d="M29.5 29.5 L42 42" strokeWidth="3.5" />
        <path
          {...accent}
          className="doodle-magnifier-glint"
          d="M13 17 A8 8 0 0 1 17 12.5"
        />
      </g>
    ),
  },
  planet: {
    art: (
      <>
        <g transform="rotate(-18 24 24)">
          <g className="doodle-planet-tilt">
            <ellipse {...accent} cx="24" cy="24" rx="21" ry="6.5" />
            <circle cx="24" cy="24" r="11" fill="var(--background)" />
            <path {...accent} d="M3 24 A21 6.5 0 0 0 45 24" />
          </g>
        </g>
        <g className="doodle-planet-moon">
          <circle {...accentFill} cx="24" cy="2" r="2" />
        </g>
      </>
    ),
  },
  compass: {
    art: (
      <>
        <g className="doodle-compass-swing">
          <path d="M24 3 V7" />
          <circle cx="24" cy="10" r="3" />
          <path d="M22.2 12.5 L12 41" />
          <path d="M25.8 12.5 L33 33" />
          <path d="M33 33 L35.5 40" />
        </g>
        <path
          {...accent}
          className="doodle-compass-arc"
          strokeDasharray="1 5"
          d="M6 44 C16 47.5 32 47.5 42 43"
        />
      </>
    ),
  },
  ruler: {
    art: (
      <g className="doodle-ruler-slide">
        <rect x="3" y="17" width="42" height="14" rx="2" />
        {[9, 15, 21, 27, 33, 39].map((x, i) => (
          <path
            key={x}
            className="doodle-ruler-tick"
            style={order(i)}
            d={`M${x} 17 V${i % 2 ? 21 : 24}`}
          />
        ))}
      </g>
    ),
  },
  dna: {
    art: (
      <g className="doodle-dna-twist">
        <path d="M15 4 C15 14 33 14 33 24 C33 34 15 34 15 44" />
        <path d="M33 4 C33 14 15 14 15 24 C15 34 33 34 33 44" />
        <path
          {...accent}
          d="M18 10 H30 M18 18 H30 M16.5 24 H31.5 M18 30 H30 M18 38 H30"
        />
      </g>
    ),
  },
  sprout: {
    art: (
      <>
        <g className="doodle-sprout-grow">
          <path d="M24 44 V26" />
          <path
            className="doodle-sprout-leaf-left"
            d="M24 32 C15 32 9 26 9 18 C17 18 24 23 24 32 Z"
          />
          <path
            className="doodle-sprout-leaf-right"
            d="M24 26 C24 16 30 9 40 9 C40 19 33 26 24 26 Z"
          />
        </g>
        <path {...accent} d="M14 44 H34" />
      </>
    ),
  },
  clock: {
    art: (
      <>
        <circle cx="24" cy="24" r="19" />
        <path className="doodle-clock-minute" d="M24 13 V24" />
        <path className="doodle-clock-hour" d="M24 24 L31 28" />
        <path {...accent} d="M24 7 V9 M41 24 H39 M24 41 V39 M7 24 H9" />
      </>
    ),
  },
  chart: {
    art: (
      <>
        <path d="M6 5 V42 H44" />
        <path className="doodle-chart-line" d="M11 34 L19 24 L27 29 L39 13" />
        {[
          [19, 24],
          [27, 29],
          [39, 13],
        ].map(([cx, cy], i) => (
          <circle
            key={cx}
            {...accentFill}
            className="doodle-chart-dot"
            style={order(i)}
            cx={cx}
            cy={cy}
            r="2.25"
          />
        ))}
      </>
    ),
  },
  calculator: {
    art: (
      <>
        <rect x="11" y="4" width="26" height="40" rx="4" />
        <rect x="15.5" y="8.5" width="17" height="8" rx="1.5" />
        {[23, 29.5, 36].flatMap((cy, row) =>
          [17.5, 24, 30.5].map((cx, column) => (
            <circle
              key={`${cx}-${cy}`}
              {...fill}
              className="doodle-calc-key"
              // Keys light up in a scattered order, like someone typing.
              style={order([4, 0, 7, 2, 8, 5, 1, 6, 3][row * 3 + column])}
              cx={cx}
              cy={cy}
              r="1.6"
            />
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
        <path
          {...accent}
          className="doodle-mountain-flag"
          d="M18 6 L27 9.5 L18 13"
        />
      </>
    ),
  },
  notebook: {
    art: (
      <>
        <rect x="9" y="7" width="30" height="37" rx="3" />
        <path d="M15 4 V10 M21 4 V10 M27 4 V10 M33 4 V10" />
        <g {...accent}>
          <path className="doodle-note-line" style={order(0)} d="M15 20 H33" />
          <path className="doodle-note-line" style={order(1)} d="M15 27 H33" />
          <path className="doodle-note-line" style={order(2)} d="M15 34 H27" />
        </g>
      </>
    ),
  },
  abacus: {
    art: (
      <>
        <rect x="5" y="7" width="38" height="34" rx="2" />
        <path d="M5 18 H43 M5 30 H43" />
        <path d="M9 41 V45 M39 41 V45" />
        <circle {...accentFill} cx="11" cy="18" r="2.6" />
        <circle {...accentFill} cx="16" cy="18" r="2.6" />
        <circle
          {...accentFill}
          className="doodle-abacus-bead"
          style={order(0, -7)}
          cx="29"
          cy="18"
          r="2.6"
        />
        <circle
          {...accentFill}
          className="doodle-abacus-bead"
          style={order(1, 5)}
          cx="16"
          cy="30"
          r="2.6"
        />
        <circle {...accentFill} cx="27" cy="30" r="2.6" />
        <circle {...accentFill} cx="32" cy="30" r="2.6" />
      </>
    ),
  },
  setSquare: {
    art: (
      <g className="doodle-spin">
        <path d="M6 42 V6 L42 42 Z" />
        <path d="M13 35 V23 L25 35 Z" />
        <path {...accent} d="M6 14 H10 M6 22 H9 M6 30 H10" />
      </g>
    ),
  },
  hexagon: {
    art: (
      <g className="doodle-spin">
        <path d="M24 6 L39.6 15 V33 L24 42 L8.4 33 V15 Z" />
        <circle {...accent} cx="24" cy="24" r="9" />
      </g>
    ),
  },
  chat: {
    art: (
      <>
        <path d="M24 6 C35.6 6 44 13 44 22 C44 31 35.6 38 24 38 C21.5 38 19.2 37.7 17 37 L7 42 L10 33.5 C6.3 30.5 4 26.5 4 22 C4 13 12.4 6 24 6 Z" />
        {[15, 24, 33].map((cx, i) => (
          <circle
            key={cx}
            {...accentFill}
            className="doodle-chat-dot"
            style={order(i)}
            cx={cx}
            cy="22"
            r="2.25"
          />
        ))}
      </>
    ),
  },
  hourglass: {
    art: (
      <g className="doodle-hourglass-flip">
        <path d="M13 5 H35 M13 43 H35" />
        <path d="M16 5 C16 16 22 19 24 24 C22 29 16 32 16 43" />
        <path d="M32 5 C32 16 26 19 24 24 C26 29 32 32 32 43" />
        <path
          {...accent}
          d="M19 39 C20.5 35 22.5 33.5 24 33 C25.5 33.5 27.5 35 29 39 Z"
        />
      </g>
    ),
  },
  magnet: {
    art: (
      <>
        <g className="doodle-magnet">
          <path d="M10 6 V24 A14 14 0 0 0 38 24 V6 H30 V24 A6 6 0 0 1 18 24 V6 Z" />
          <path {...accent} d="M10 13 H18 M30 13 H38" />
        </g>
        <g {...accent}>
          <path
            className="doodle-magnet-field"
            style={order(0)}
            d="M14 3 C14 -4 34 -4 34 3"
          />
          <path
            className="doodle-magnet-field"
            style={order(1)}
            d="M12 0 C12 -11 36 -11 36 0"
          />
        </g>
      </>
    ),
  },
  sparkle: {
    art: (
      <path
        {...accent}
        className="doodle-twinkle"
        d="M24 6 C25 19 29 23 42 24 C29 25 25 29 24 42 C23 29 19 25 6 24 C19 23 23 19 24 6 Z"
      />
    ),
  },
  chevron: {
    viewBox: "0 0 24 24",
    art: <path {...accent} className="doodle-hop" d="M5 16 L12 7 L19 16" />,
  },
  plus: {
    viewBox: "0 0 24 24",
    art: <path {...accent} className="doodle-spin" d="M12 5 V19 M5 12 H19" />,
  },
  dot: {
    viewBox: "0 0 24 24",
    art: (
      <circle {...accentFill} className="doodle-pulse" cx="12" cy="12" r="4" />
    ),
  },
} satisfies Record<string, Drawing>;

export type DrawingName = keyof typeof drawings;
