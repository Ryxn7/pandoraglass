import { useRef, type CSSProperties } from "react";

/*
 * A sample of each glass type, built in CSS. The card behind the sample is ruled, and
 * the sample changes what you see through it the way the real glass does: clear glass
 * tints green at the edge, low-iron stays clear with a faint blue edge, tinted glass darkens, patterned glass
 * scatters, laminated shows its interlayer, tempered shows quench marks in the light.
 * It tilts toward the pointer and the glare follows.
 */

type Look = {
  face: string; // colour/texture over the backdrop
  backdrop: string; // what the glass does to what's behind it
  edge: string; // edge colour, seen as the slab's thickness
  extra?: "laminate" | "strain";
};

const LOOKS: Record<string, Look> = {
  "clear-glass": {
    face: "linear-gradient(135deg, rgb(143 211 196 / 0.22), rgb(143 211 196 / 0.10))",
    backdrop: "saturate(1.05)",
    edge: "#2f9e86",
  },
  "optiwhite-glass": {
    face: "linear-gradient(135deg, rgb(255 255 255 / 0.30), rgb(236 243 250 / 0.12))",
    backdrop: "brightness(1.04)",
    edge: "#7fd3f0",
  },
  "tinted-glass": {
    face: "linear-gradient(135deg, rgb(96 88 78 / 0.55), rgb(52 60 60 / 0.62))",
    backdrop: "brightness(0.85)",
    edge: "#3c4444",
  },
  "patterned-glass": {
    face: "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.5) 0 3px, rgb(47 158 134 / 0.09) 3px 4px, rgb(220 237 234 / 0.24) 4px 9px), linear-gradient(135deg, rgb(143 211 196 / 0.18), rgb(255 255 255 / 0.2))",
    backdrop: "blur(5px)",
    edge: "#2f9e86",
  },
  "laminated-glass": {
    face: "linear-gradient(135deg, rgb(240 248 246 / 0.45), rgb(200 225 220 / 0.25))",
    backdrop: "blur(0.6px)",
    edge: "#2f9e86",
    extra: "laminate",
  },
  "tempered-glass": {
    face: "linear-gradient(135deg, rgb(143 211 196 / 0.20), rgb(143 211 196 / 0.08))",
    backdrop: "saturate(1.05)",
    edge: "#2f9e86",
    extra: "strain",
  },
};

const BACKDROP =
  "repeating-linear-gradient(0deg, transparent 0 23px, rgb(13 34 54 / 0.16) 23px 24px), repeating-linear-gradient(90deg, transparent 0 23px, rgb(13 34 54 / 0.16) 23px 24px), linear-gradient(160deg, #ffffff, #e9f0f7)";

export function GlassSwatch({
  slug,
  className = "",
  interactive = true,
}: {
  slug: string;
  className?: string;
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const look = LOOKS[slug] ?? LOOKS["clear-glass"];

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || !interactive || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.dataset.active = "true";
    el.style.setProperty("--ry", `${(px - 0.5) * 16}deg`);
    el.style.setProperty("--rx", `${(0.5 - py) * 12}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.dataset.active = "false";
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{ background: BACKDROP }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div
        ref={ref}
        className="swatch absolute inset-[14%] rounded-md"
        style={{
          // the slab's thickness; laminated glass shows its interlayer in the edge
          boxShadow:
            look.extra === "laminate"
              ? `3px 3.5px 0 -1px ${look.edge}, 4.5px 5px 0 -1px #f4fbf9, 7px 8px 0 -1px ${look.edge}, 9px 14px 28px -10px rgb(13 34 54 / 0.45)`
              : `7px 8px 0 -1px ${look.edge}, 9px 14px 28px -10px rgb(13 34 54 / 0.45)`,
        }}
      >
        <div
          className="absolute inset-0 rounded-md"
          style={{
            background: look.face,
            backdropFilter: look.backdrop,
            WebkitBackdropFilter: look.backdrop,
            boxShadow:
              "inset 0 0 0 1px rgb(255 255 255 / 0.65), inset 0 1px 0 rgb(255 255 255 / 0.9)",
          }}
        />
        {look.extra === "strain" && (
          <div
            className="absolute inset-0 rounded-md opacity-35 mix-blend-multiply"
            style={
              {
                background:
                  "radial-gradient(circle at 25% 30%, #f9c6e1 0 6%, transparent 13%), radial-gradient(circle at 70% 30%, #b8e3ff 0 6%, transparent 13%), radial-gradient(circle at 25% 75%, #c9f2c7 0 6%, transparent 13%), radial-gradient(circle at 70% 75%, #ffe3a8 0 6%, transparent 13%)",
                filter: "blur(6px)",
              } as CSSProperties
            }
          />
        )}
        {/* a light streak across the face */}
        <div
          className="absolute inset-0 rounded-md"
          style={{
            background:
              "linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.55) 42%, transparent 52%)",
          }}
        />
        <div className="swatch-glare absolute inset-0 rounded-md" />
      </div>
    </div>
  );
}
