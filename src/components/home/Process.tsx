import { useEffect, useId, useRef, useState } from "react";

const STEPS = [
  {
    title: "Measure",
    body: "We come to you and template the space with a laser measure, so the glass fits walls and floors that aren't quite square.",
  },
  {
    title: "Cut",
    body: "The sheet is cut on our CNC table or water-jet, with notches and cut-outs made in the same pass.",
  },
  {
    title: "Finish",
    body: "Edges are polished, bevelled or mitred, and holes are drilled where the hinges, clamps and handles go.",
  },
  {
    title: "Temper",
    body: "Panels are heated to about 620 °C and quenched with air. Tempered glass is four to five times stronger and breaks into small, blunt pieces.",
  },
  {
    title: "Install",
    body: "Our own crew installs, levels and seals it, then takes the packaging away.",
  },
] as const;

// Hardware positions on the pane (drawing units). Each hinge is fixed with two bolts,
// one near its top and one near its bottom; the handle with one at each end.
const HINGE_TOPS = [112, 304];
const HANDLE_ENDS = [196, 264];
const HOLES: [number, number][] = [
  ...HINGE_TOPS.flatMap((y): [number, number][] => [
    [122, y + 11],
    [122, y + 33],
  ]),
  ...HANDLE_ENDS.map((y): [number, number] => [268, y]),
];

/** One pane of glass that changes as you scroll through the steps. */
function PaneDrawing({ step }: { step: number }) {
  // ids must be unique per drawing: the page shows one on desktop and five on phones
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;
  const on = (s: number) => ({ opacity: step === s ? 1 : 0 });
  const from = (s: number) => ({ opacity: step >= s ? 1 : 0 });
  const t = "transition-opacity duration-700 ease-[var(--ease-glass)]";

  return (
    <svg
      viewBox="0 0 400 460"
      className="h-full w-full"
      role="img"
      aria-label={`Step ${step + 1}: ${STEPS[step].title}`}
    >
      <defs>
        <linearGradient id={id("glass-face")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e7f4f1" />
          <stop offset="1" stopColor="#cfe7e2" />
        </linearGradient>
        <linearGradient id={id("streak")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("strain")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd9ec" />
          <stop offset="0.35" stopColor="#c8ecff" />
          <stop offset="0.7" stopColor="#d6f5cf" />
          <stop offset="1" stopColor="#fff1c4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("heat")} cx="0.5" cy="0.6" r="0.7">
          <stop offset="0" stopColor="#ffb36b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb36b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* install: wall and floor */}
      <g className={t} style={from(4)}>
        <rect x="40" y="40" width="320" height="370" fill="#eef3f9" />
        <line x1="20" y1="410" x2="380" y2="410" stroke="#0d2236" strokeWidth="2" />
        <rect x="40" y="40" width="8" height="370" fill="#c9d7e6" />
      </g>

      {/* measure: dashed opening and dimensions */}
      <g className={t} style={on(0)}>
        <rect
          x="110"
          y="70"
          width="180"
          height="320"
          fill="none"
          stroke="#0ea5dc"
          strokeWidth="2"
          strokeDasharray="7 6"
        />
        <g stroke="#0d2236" strokeWidth="1.5">
          <line x1="110" y1="45" x2="290" y2="45" />
          <line x1="110" y1="38" x2="110" y2="52" />
          <line x1="290" y1="38" x2="290" y2="52" />
          <line x1="315" y1="70" x2="315" y2="390" />
          <line x1="308" y1="70" x2="322" y2="70" />
          <line x1="308" y1="390" x2="322" y2="390" />
        </g>
        <text x="200" y="36" textAnchor="middle" fontSize="15" fill="#0d2236" fontWeight="560">
          {'30"'}
        </text>
        <text
          x="330"
          y="234"
          fontSize="15"
          fill="#0d2236"
          fontWeight="560"
          transform="rotate(90 330 234)"
          textAnchor="middle"
        >
          {'76"'}
        </text>
      </g>

      {/* the pane itself, from cut onwards */}
      <g className={t} style={from(1)}>
        <polygon
          points="290,70 300,64 300,384 290,390"
          fill={step >= 2 ? "#2f9e86" : "#5fb3a2"}
          className="transition-[fill] duration-700"
        />
        <rect
          x="110"
          y="70"
          width="180"
          height="320"
          fill={url("glass-face")}
          stroke="#0d2236"
          strokeWidth="1.5"
        />
        <rect x="110" y="70" width="180" height="320" fill={url("streak")} />
      </g>

      {/* cut: the cutting path and head */}
      <g className={t} style={on(1)}>
        <path
          d="M110 70 H290 V390 H110 Z"
          fill="none"
          stroke="#0ea5dc"
          strokeWidth="3"
          strokeDasharray="1000"
          strokeDashoffset={step === 1 ? 0 : 1000}
          className="transition-[stroke-dashoffset] duration-[1600ms] ease-[var(--ease-glass)]"
        />
        <circle cx="290" cy="390" r="7" fill="#0d2236" />
        <circle cx="290" cy="390" r="15" fill="none" stroke="#0d2236" strokeOpacity="0.25" />
      </g>

      {/* finish: polished edges and drilled holes */}
      <g className={t} style={from(2)}>
        <rect
          x="111.5"
          y="71.5"
          width="177"
          height="317"
          fill="none"
          stroke="#8fd3c4"
          strokeWidth="3"
        />
        {/* drilled where the hardware mounts: two per hinge, one at each end of the handle */}
        {HOLES.map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="5"
            fill="#f6f9fc"
            stroke="#0d2236"
            strokeWidth="1.5"
          />
        ))}
      </g>

      {/* temper: heat, then the quench pattern you only see in polarised light */}
      <g className={t} style={on(3)}>
        <rect x="110" y="70" width="180" height="320" fill={url("heat")} />
        {[0, 1, 2].map((r) =>
          [0, 1].map((c) => (
            <circle
              key={`${r}${c}`}
              cx={155 + c * 90}
              cy={130 + r * 100}
              r="34"
              fill={url("strain")}
              opacity="0.7"
            />
          )),
        )}
        <text x="200" y="420" textAnchor="middle" fontSize="15" fill="#0d2236" fontWeight="560">
          about 620 °C, then air quench
        </text>
      </g>

      {/* install: hinges and handle, fixed through the holes drilled at the finish step */}
      <g className={t} style={from(4)}>
        {HINGE_TOPS.map((y) => (
          <rect
            key={y}
            x="100"
            y={y}
            width="34"
            height="44"
            rx="4"
            fill="#a3b2c2"
            stroke="#0d2236"
            strokeWidth="1.2"
          />
        ))}
        <rect
          x="263"
          y={HANDLE_ENDS[0] - 12}
          width="10"
          height={HANDLE_ENDS[1] - HANDLE_ENDS[0] + 24}
          rx="5"
          fill="#a3b2c2"
          stroke="#0d2236"
          strokeWidth="1.2"
        />
        {HOLES.map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="3.5"
            fill="#5e6f82"
            stroke="#0d2236"
            strokeWidth="1"
          />
        ))}
      </g>
    </svg>
  );
}

export function Process() {
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="process-title" className="container-page mt-28 md:mt-40">
      <div className="max-w-2xl">
        <h2 id="process-title" className="display display-lg">
          From sheet to site
        </h2>
        <p className="lede mt-5">
          Everything happens under one roof, so we control the schedule and stand behind every
          panel.
        </p>
      </div>

      {/* Phones: swipe through the steps, one card each. */}
      <ol className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:hidden">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className="pane flex w-[82vw] max-w-sm shrink-0 snap-start flex-col p-5"
          >
            <p className="text-sm font-medium text-edge tabular-nums">
              Step {i + 1} of {STEPS.length}
            </p>
            <div className="my-3 h-60">
              <PaneDrawing step={i} />
            </div>
            <h3 className="display text-[1.75rem]">{s.title}</h3>
            <p className="mt-2 text-steel">{s.body}</p>
          </li>
        ))}
      </ol>

      {/* Larger screens: the drawing stays put while the steps scroll past. */}
      <div className="mt-16 hidden grid-cols-2 gap-16 md:grid">
        <div className="pane sticky top-28 h-[70svh] p-8">
          <div className="flex h-full flex-col">
            <div className="flex items-baseline justify-between gap-4">
              <p className="display text-[1.75rem]">{STEPS[step].title}</p>
              <p className="text-sm text-steel tabular-nums">
                Step {step + 1} of {STEPS.length}
              </p>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-mist">
              <div
                className="h-full rounded-full bg-edge transition-[width] duration-700 ease-[var(--ease-glass)]"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
            <div className="min-h-0 flex-1 py-4">
              <PaneDrawing step={step} />
            </div>
          </div>
        </div>

        <ol className="py-[20svh]">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-step={i}
              className={`flex min-h-[55svh] flex-col justify-center transition-opacity duration-500 ${
                step === i ? "opacity-100" : "opacity-35"
              }`}
            >
              <p className="text-sm font-medium text-edge tabular-nums">Step {i + 1}</p>
              <h3 className="display display-md mt-2">{s.title}</h3>
              <p className="mt-4 max-w-md text-lg text-steel">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
