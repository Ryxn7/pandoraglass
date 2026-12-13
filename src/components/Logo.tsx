import { site } from "@/content/site";

/** Mark: a pane seen at an angle, its float-glass edge catching the light. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M7 4.5 L23 7.5 L23 27.5 L7 24.5 Z" fill="#dcedea" />
      <path
        d="M7 4.5 L23 7.5 L23 27.5 L7 24.5 Z"
        fill="none"
        stroke="#0e2a2c"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M23 7.5 L26 6.8 L26 26.8 L23 27.5 Z" fill="#0b7a6b" />
      <path
        d="M10.5 9.5 L14 10.2 M10.5 13 L18.5 14.5"
        stroke="#fff"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[1.15rem] leading-none font-semibold tracking-[-0.02em] [font-stretch:122%]">
        {site.shortName}
      </span>
    </span>
  );
}
