/** What people need glass to do; the Glass page filters by these. */
export const NEEDS = [
  { id: "clarity", label: "See-through clarity" },
  { id: "privacy", label: "Privacy" },
  { id: "safety", label: "Safety" },
  { id: "sun", label: "Sun and glare" },
  { id: "quiet", label: "A quieter room" },
] as const;
export type Need = (typeof NEEDS)[number]["id"];
export const isNeed = (v: unknown): v is Need => NEEDS.some((n) => n.id === v);

export type Product = {
  slug: string;
  name: string;
  category: "Glass" | "Mirror";
  tagline: string;
  description: string;
  details: string[];
  uses: string[];
  goodFor: Need[];
};

export const products: Product[] = [
  {
    slug: "clear-glass",
    name: "Clear Glass",
    category: "Glass",
    tagline: "The everyday standard for architectural glass.",
    description:
      "Clear float glass is the baseline for most architectural and interior applications. It offers excellent transparency, a smooth surface, and a slight green tint at the edges from the iron content in the raw material.",
    details: [
      "Manufactured by the float process for consistent thickness and optical clarity.",
      'Available in a wide range of thicknesses, from 1/8" partitions to 3/4" structural panels.',
      "Can be tempered, laminated, or heat-strengthened for safety and performance requirements.",
      "Edges can be polished, seamed, or beveled to suit the installation.",
    ],
    uses: [
      "Windows, doors and interior partitions",
      "Shower enclosures and glass railings",
      "Tabletops, shelves and display cases",
    ],
    goodFor: ["clarity"],
  },
  {
    slug: "optiwhite-glass",
    name: "Optiwhite™ Glass",
    category: "Glass",
    tagline: "Low-iron glass with an ultra-clear, colour-neutral finish.",
    description:
      "Optiwhite™ (also known as low-iron or ultra-clear glass) is manufactured with a reduced iron content, eliminating the green cast you'd see in standard float glass. Colours look truer, edges appear almost invisible, and printed or backed finishes render exactly as intended.",
    details: [
      "Up to 91% light transmission — noticeably brighter than standard clear glass.",
      "Neutral edge colour, ideal for thick panels and stacked applications.",
      "Perfect substrate for back-painted, printed, or acid-etched finishes.",
      "Can be tempered and laminated to meet safety codes.",
    ],
    uses: [
      "Frameless shower enclosures where clarity matters",
      "Back-painted splashbacks and feature walls",
      "High-end retail display and museum casework",
    ],
    goodFor: ["clarity"],
  },
  {
    slug: "tinted-glass",
    name: "Tinted Glass",
    category: "Glass",
    tagline: "Solar and visual control with body-tinted colour.",
    description:
      "Tinted glass is float glass with metal oxides added to the molten mix, giving the panel a consistent through-body colour. It reduces solar heat gain and glare while adding a designed visual quality to any façade or interior.",
    details: [
      "Standard tints include bronze, grey, blue and green.",
      "Reduces solar heat gain and controls interior glare.",
      "Colour and light transmission vary with thickness — thicker panels appear deeper.",
      "Can be tempered, laminated and combined into insulated units.",
    ],
    uses: [
      "Storefronts, curtain walls and skylights",
      "Interior privacy partitions",
      "Decorative accent panels",
    ],
    goodFor: ["sun", "privacy"],
  },
  {
    slug: "patterned-glass",
    name: "Patterned Glass",
    category: "Glass",
    tagline: "Textured surfaces for privacy and visual interest.",
    description:
      "Patterned glass is produced by rolling molten glass between textured rollers, embossing a repeating pattern into one face. The result diffuses light and obscures vision to varying degrees depending on the pattern.",
    details: [
      "A wide range of patterns from subtle linear textures to bold organic motifs.",
      "Provides privacy while transmitting natural light.",
      "Can be tempered where safety glass is required.",
      "Also available with back-painting or laminated interlayers.",
    ],
    uses: [
      "Bathroom windows and shower enclosures",
      "Office partitions and meeting rooms",
      "Cabinet doors and decorative screens",
    ],
    goodFor: ["privacy"],
  },
  {
    slug: "laminated-glass",
    name: "Laminated Glass",
    category: "Glass",
    tagline: "Two panels bonded with an interlayer for safety and sound control.",
    description:
      "Laminated glass consists of two or more sheets of glass permanently bonded together with a plastic interlayer (typically PVB or SGP). When broken, the fragments stay adhered to the interlayer, holding the panel in place and reducing injury risk.",
    details: [
      "Interlayer options include clear, tinted, coloured, and printed films.",
      "Blocks over 99% of UV, protecting interior finishes and artwork.",
      "Improves acoustic performance for a quieter interior.",
      "Meets overhead and safety glazing requirements when specified.",
    ],
    uses: [
      "Overhead glazing, skylights and glass floors",
      "Balustrades and guardrails",
      "Storefronts and security glazing",
    ],
    goodFor: ["safety", "quiet", "sun"],
  },
  {
    slug: "tempered-glass",
    name: "Tempered Glass",
    category: "Glass",
    tagline: "Heat-treated safety glass, four to five times stronger.",
    description:
      "Tempered (toughened) glass is heated to just below its softening point and rapidly cooled. This creates compressive stresses on the surface that make it far stronger than annealed glass, and when broken it shatters into small, granular pieces rather than sharp shards.",
    details: [
      "Meets ANSI Z97.1 and CPSC 16 CFR 1201 safety standards.",
      "Cannot be cut, drilled or modified after tempering — all fabrication happens first.",
      "Available in any thickness and shape we cut, up to our oven capacity.",
      "Can be combined with lamination for even higher performance.",
    ],
    uses: [
      "Shower doors and enclosures",
      "Glass railings and balustrades",
      "Entry doors, sidelights and any hazardous location",
    ],
    goodFor: ["safety"],
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
