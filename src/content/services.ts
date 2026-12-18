export type Service = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  process: { step: string; body: string }[];
  capabilities: string[];
};

export const services: Service[] = [
  {
    slug: "production-machine-cutting",
    name: "Production Machine Cutting",
    tagline: "High-volume, high-precision straight cutting.",
    description:
      "Our production cutting line handles standard rectangular and shaped cuts at scale, holding tight tolerances on every panel. Automated optimization nests parts efficiently to reduce waste on larger orders.",
    process: [
      {
        step: "Program",
        body: "Cut lists are imported and optimized across full sheets for maximum yield.",
      },
      {
        step: "Score & break",
        body: "Panels are scored and separated on a flat cutting table with vacuum lifts.",
      },
      {
        step: "Inspect",
        body: "Every piece is checked for dimension, squareness and edge quality before moving on.",
      },
    ],
    capabilities: [
      'Thicknesses from 1/8" up to 3/4"',
      'Tolerances within ±1/16" on standard cuts',
      "Optimized nesting for large production runs",
    ],
  },
  {
    slug: "polishing-and-beveling",
    name: "Polishing & Beveling",
    tagline: "Edge finishing from flat polish to decorative bevels.",
    description:
      "Whether a panel needs a safe, sealed edge for a tabletop or a decorative bevel for a mirror, our edging line produces consistent, machine-finished edges on straight and shaped work.",
    process: [
      {
        step: "Set up",
        body: "Panels are squared and clamped to the belt line at the specified edge angle.",
      },
      {
        step: "Grind & polish",
        body: "Multiple wheels progress from coarse grind through fine polish for a clear, glossy edge.",
      },
      {
        step: "Final inspect",
        body: "Edges are checked for chips, burn marks and consistency before wrapping.",
      },
    ],
    capabilities: [
      "Flat polish, pencil edge and beveled edges",
      "Straight-line and shape edging",
      "Miters up to 45° for seamless corner joints",
    ],
  },
  {
    slug: "mitering",
    name: "Mitering",
    tagline: "Precision-mitered edges for seamless glass corners.",
    description:
      "Mitered edges allow two glass panels to meet at a sharp corner with no visible metal frame. We machine and polish miters up to 45° for showcases, display cases and architectural cabinetry.",
    process: [
      {
        step: "Machine",
        body: "Edges are ground to the specified angle on a dedicated miter line.",
      },
      {
        step: "Polish",
        body: "The mitered face is polished to a clear finish so the joint reads as a single continuous surface.",
      },
      {
        step: "Dry-fit",
        body: "Where possible, joining pieces are dry-fit in the shop to verify the corner alignment.",
      },
    ],
    capabilities: [
      "Miters up to 45°",
      "UV-bonded corner joints available",
      "Compatible with tempered and laminated panels",
    ],
  },
  {
    slug: "water-jet-cutting",
    name: "Water-Jet Cutting",
    tagline: "Complex shapes and interior cutouts without thermal stress.",
    description:
      "Water-jet cutting uses a high-pressure stream of water and abrasive to cut intricate shapes, curves and interior openings in glass and mirror. Because it introduces no heat, it's ideal for shapes that would crack under mechanical scoring.",
    process: [
      { step: "Draw", body: "CAD files are prepared and imported directly to the cutter." },
      {
        step: "Cut",
        body: "The abrasive water-jet traces the profile at controlled speed for a clean edge.",
      },
      { step: "Finish", body: "Edges are dressed and polished as required by the drawing." },
    ],
    capabilities: [
      "Interior cutouts for outlets, fixtures and inlays",
      "Curved and organic profiles",
      "Works on tempered, laminated and stone-composite panels",
    ],
  },
  {
    slug: "cnc-cutting",
    name: "CNC Cutting",
    tagline: "Repeatable shaped cuts from digital drawings.",
    description:
      'Our CNC cutting service takes a DXF or DWG file and reproduces shaped panels to within 1/16" of each other. Ideal for orders where every piece must be identical.',
    process: [
      { step: "File prep", body: "Drawings are cleaned up, nested and simulated before running." },
      {
        step: "Cut",
        body: "The CNC head traces each shape with continuous coolant flow to protect the glass.",
      },
      {
        step: "QA",
        body: "First-article pieces are measured and approved before running the balance of the batch.",
      },
    ],
    capabilities: [
      "Curves, notches, radiused corners",
      'Repeatable within ±1/16" on production runs',
      "Compatible with subsequent tempering",
    ],
  },
  {
    slug: "cnc-drilling",
    name: "CNC Drilling",
    tagline: "Clean, chip-free holes for hardware and fittings.",
    description:
      "CNC drilling produces countersunk and through-holes for hinges, handles, standoffs and spider fittings. Diamond-tipped drills deliver clean edges without chipping on either face of the panel.",
    process: [
      {
        step: "Locate",
        body: "Hole positions are marked directly from the hardware schedule or template.",
      },
      {
        step: "Drill",
        body: "Each hole is drilled from both faces to prevent blowout on the exit side.",
      },
      { step: "Finish", body: "Holes are chamfered as required for the hardware being installed." },
    ],
    capabilities: [
      'Standard hole diameters from 3/16" to 2" and up',
      "Countersunk holes for flush-mount hardware",
      "Multi-hole patterns from CAD files",
    ],
  },
  {
    slug: "sandblasting",
    name: "Sandblasting",
    tagline: "Frosted finishes and custom graphics.",
    description:
      "Sandblasting produces a matte, translucent surface by abrading the glass with fine grit under high pressure. Full-panel frosting adds privacy; stencil-masked sandblasting reproduces logos, patterns and custom artwork.",
    process: [
      { step: "Mask", body: "Areas that should remain clear are masked with a vinyl resist." },
      { step: "Blast", body: "The exposed surface is blasted to a uniform frosted finish." },
      {
        step: "Clean & seal",
        body: "The mask is removed and the surface is cleaned; optional sealer resists fingerprints.",
      },
    ],
    capabilities: [
      "Full frost, gradient frost, or masked artwork",
      "Logos and graphics from vector files",
      "Interior or exterior applications",
    ],
  },
  {
    slug: "custom-laminating",
    name: "Custom Laminating",
    tagline: "Bond glass with clear, coloured, or printed interlayers.",
    description:
      "In-house lamination lets us combine two or more glass panels with a PVB or SGP interlayer, adding safety, sound control and UV protection. Interlayers can be clear, tinted, coloured, or fully printed for custom looks.",
    process: [
      {
        step: "Prep",
        body: "Panels are cleaned and inspected in a controlled environment to prevent inclusions.",
      },
      {
        step: "Assemble",
        body: "The interlayer is placed between the panels and the stack is nipped to remove air.",
      },
      {
        step: "Autoclave",
        body: "The assembly is cured under heat and pressure to bond the layers permanently.",
      },
    ],
    capabilities: [
      "Clear, coloured and printed interlayers",
      "Multi-layer stacks for security and structural glazing",
      "Compatible with tempered and heat-strengthened panels",
    ],
  },
  {
    slug: "tempering",
    name: "Tempering",
    tagline: "In-house heat treatment for safety glass.",
    description:
      "We temper glass in-house so we can control lead times end-to-end. Panels are heated to over 600°C then rapidly cooled, locking in the compressive stresses that make tempered glass four to five times stronger than annealed glass.",
    process: [
      {
        step: "Fabricate",
        body: "All cutting, drilling and edge work is completed first — tempered glass cannot be modified.",
      },
      {
        step: "Temper",
        body: "Panels move through the oven and quench on ceramic rollers in a controlled cycle.",
      },
      {
        step: "Inspect",
        body: "Each piece is checked for roller wave, bow, and edge quality before shipping.",
      },
    ],
    capabilities: [
      'Thicknesses from 3/16" through 3/4"',
      "Meets ANSI Z97.1 and CPSC 16 CFR 1201",
      "Fast turnaround on standard sizes",
    ],
  },
  {
    slug: "uv-bonding",
    name: "UV Bonding",
    tagline: "Nearly invisible glass-to-glass and glass-to-metal joints.",
    description:
      "UV bonding uses a clear adhesive cured with ultraviolet light to join glass to glass, glass to metal, or glass to acrylic. The result is a rigid, water-clear joint with no visible fasteners.",
    process: [
      {
        step: "Prep",
        body: "Bonding surfaces are cleaned and lightly abraded where needed for adhesion.",
      },
      {
        step: "Align",
        body: "Parts are jigged in the exact final position before adhesive is applied.",
      },
      {
        step: "Cure",
        body: "UV lamps cure the adhesive in seconds, locking the assembly permanently.",
      },
    ],
    capabilities: [
      "Display cases and museum casework",
      "Retail fixtures and showcases",
      "Glass-to-metal hardware attachments",
    ],
  },
  {
    slug: "custom-bending",
    name: "Custom Bending",
    tagline: "Curved glass shaped to your radius.",
    description:
      "Custom bent glass is produced by heating flat panels over a mold until they slump to the specified curve. Bent glass adds a sculptural element to shower enclosures, storefronts and staircases.",
    process: [
      {
        step: "Mold",
        body: "A steel or ceramic mold is built to the specified radius and profile.",
      },
      {
        step: "Slump",
        body: "The panel is heated in the bending kiln until it settles onto the mold.",
      },
      {
        step: "Anneal",
        body: "The panel is cooled slowly to relieve internal stress, then trimmed and finished.",
      },
    ],
    capabilities: [
      "Cylindrical and compound curves",
      "Bent tempered glass for safety applications",
      "Curved laminated assemblies",
    ],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);

/** Services grouped by stage, so the list reads in the order work moves through the shop. */
export const SERVICE_GROUPS = [
  {
    id: "cut",
    title: "Cutting and drilling",
    body: "Straight runs, curves, cut-outs and holes, to the sixteenth of an inch.",
    slugs: ["production-machine-cutting", "cnc-cutting", "water-jet-cutting", "cnc-drilling"],
  },
  {
    id: "edge",
    title: "Edges and surfaces",
    body: "How the glass feels to the touch and how it catches the light.",
    slugs: ["polishing-and-beveling", "mitering", "sandblasting"],
  },
  {
    id: "strength",
    title: "Strength and shape",
    body: "Making panels safe, joining them together and bending them to a curve.",
    slugs: ["tempering", "custom-laminating", "uv-bonding", "custom-bending"],
  },
] as const;
export type ServiceGroupId = (typeof SERVICE_GROUPS)[number]["id"];

export const groupOf = (slug: string) =>
  SERVICE_GROUPS.find((g) => (g.slugs as readonly string[]).includes(slug));
