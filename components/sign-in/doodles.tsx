"use client";

import type { CSSProperties, PointerEvent } from "react";
import "./doodles.css";
import { drawings, type Drawing, type DrawingName } from "./drawings";

// Faded line drawings of learning things behind the sign-in form. Lines keep
// the same width at every size, so the drawings read as one set. Each one
// animates when the pointer moves onto it.

// Centers as percentages of the page, width at a 1366px-wide screen, and
// rotation in degrees. The middle of the page stays clear for the form.
const layout: [DrawingName, number, number, number, number?][] = [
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

// Plays a drawing's animation once, to the end, however the pointer moves.
function play(event: PointerEvent<SVGSVGElement>) {
  const svg = event.currentTarget;
  if (svg.dataset.playing !== undefined) return;

  svg.dataset.playing = "";
  const running = svg.getAnimations({ subtree: true });
  Promise.allSettled(running.map((animation) => animation.finished)).then(
    () => delete svg.dataset.playing,
  );
}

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
          const { viewBox = "0 0 48 48", art }: Drawing = drawings[name];
          return (
            <svg
              key={index}
              viewBox={viewBox}
              className="doodle absolute h-auto [&_*]:[vector-effect:non-scaling-stroke]"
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
              onPointerEnter={play}
            >
              {art}
            </svg>
          );
        })}
      </div>
    </div>
  );
}
