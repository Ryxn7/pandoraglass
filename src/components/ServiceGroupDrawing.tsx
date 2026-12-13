import type { ServiceGroupId } from "@/content/services";

const INK = "#0d2236";
const EDGE = "#1b62b3";
const FACE = "#e4eef8";

/** A small line drawing of what each stage of fabrication does to a pane. */
export function ServiceGroupDrawing({
  id,
  className = "",
}: {
  id: ServiceGroupId;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
      {id === "cut" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect
            x="22"
            y="16"
            width="116"
            height="88"
            rx="2"
            fill={FACE}
            stroke={INK}
            strokeWidth="1.5"
          />
          {/* a curved cut-out and a drilled hole */}
          <path
            d="M22 74 C 52 74, 64 52, 92 52 S 138 36, 138 36"
            fill="none"
            stroke={EDGE}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <circle cx="54" cy="36" r="6" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <circle
            cx="54"
            cy="36"
            r="10"
            fill="none"
            stroke={EDGE}
            strokeWidth="1"
            strokeDasharray="2 3"
          />
        </g>
      )}
      {id === "edge" && (
        <g strokeLinejoin="round">
          {/* edge profiles: flat polish, pencil and bevel */}
          <path d="M14 30 H50 V90 H14 Z" fill={FACE} stroke={INK} strokeWidth="1.5" />
          <path d="M50 30 V90" stroke={EDGE} strokeWidth="3" />
          <path
            d="M62 30 H90 C 100 30, 100 90, 90 90 H62 Z"
            fill={FACE}
            stroke={INK}
            strokeWidth="1.5"
          />
          <path d="M90 30 C 100 30, 100 90, 90 90" fill="none" stroke={EDGE} strokeWidth="3" />
          <path
            d="M110 30 H136 L146 46 V74 L136 90 H110 Z"
            fill={FACE}
            stroke={INK}
            strokeWidth="1.5"
          />
          <path d="M136 30 L146 46 V74 L136 90" fill="none" stroke={EDGE} strokeWidth="3" />
        </g>
      )}
      {id === "strength" && (
        <g strokeLinejoin="round">
          {/* two panes bonded together, and one bent to a curve */}
          <rect
            x="18"
            y="22"
            width="56"
            height="76"
            rx="2"
            fill={FACE}
            stroke={INK}
            strokeWidth="1.5"
          />
          <rect
            x="26"
            y="16"
            width="56"
            height="76"
            rx="2"
            fill={FACE}
            fillOpacity="0.7"
            stroke={INK}
            strokeWidth="1.5"
          />
          <path d="M24 22 V96" stroke={EDGE} strokeWidth="3" />
          <path
            d="M98 98 C 98 50, 118 22, 146 18"
            fill="none"
            stroke={INK}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M98 98 C 98 50, 118 22, 146 18"
            fill="none"
            stroke={FACE}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M102 92 C 102 56, 118 30, 140 25"
            fill="none"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
