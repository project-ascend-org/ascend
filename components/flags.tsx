import { useId } from "react";
import type { Locale } from "@/lib/i18n/config";

// Small flags shown next to each language, as SVG because Windows can't show
// flag emoji. Drawn at 3:2 and cropped to fit.

function UnitedKingdom() {
  const id = useId();
  return (
    <>
      <clipPath id={id}>
        <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
      </clipPath>
      <path d="M0 0h60v30H0z" fill="#012169" />
      <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" />
      <path
        d="M0 0l60 30m0-30L0 30"
        clipPath={`url(#${id})`}
        stroke="#C8102E"
        strokeWidth="4"
      />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </>
  );
}

function Cambodia() {
  return (
    <>
      <path d="M0 0h60v30H0z" fill="#032EA1" />
      <path d="M0 7.5h60v15H0z" fill="#E00025" />
      <g fill="#fff">
        <path d="M21.5 19.6h17v-1.4h-1.1v-2.4H22.6v2.4h-1.1z" />
        <path d="M28 15.8v-3.6l2-2.8 2 2.8v3.6z" />
        <path d="M24 15.8v-2.4l1.5-2.1 1.5 2.1v2.4zM33 15.8v-2.4l1.5-2.1 1.5 2.1v2.4z" />
      </g>
    </>
  );
}

const flags: Record<Locale, () => React.ReactNode> = {
  en: UnitedKingdom,
  km: Cambodia,
};

export function Flag({ locale }: { locale: Locale }) {
  const Drawing = flags[locale];
  return (
    <svg
      viewBox="0 0 60 30"
      preserveAspectRatio="xMidYMid slice"
      // A fixed size, as menus resize icons that have no size class.
      style={{ width: 20, height: 14 }}
      className="ring-foreground/15 shrink-0 rounded-[2px] ring-1"
      aria-hidden
    >
      <Drawing />
    </svg>
  );
}
