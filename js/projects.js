// Portfolio data. Add a project by appending an object to this array.
// Translatable fields (client, summary, status) live in js/i18n.js under "p.<slug>.*";
// the English values here are the fallback.
// short: optional shorter name for the hero orbit.
// url: live site; the whole card links to it. Leave null while a project is not published.
// glow: colour this project casts on the featured carousel. cover.width/height: real image size, so tall
// full-page screenshots keep their shape in the "All projects" masonry.
window.PROJECTS = [
  {
    slug: "contraluz",
    name: "CONTRA/LUZ",
    client: "Architecture studio",
    category: "website",
    year: 2026,
    status: null,
    summary:
      "A black-and-white portfolio for an architecture studio: a 3D world map of its projects, a masonry gallery and Lux, a voice and chat assistant.",
    stack: ["React", "Vite", "Tailwind", "GSAP", "Three.js", "ElevenLabs"],
    cover: { src: "assets/work/contraluz.webp", width: 1600, height: 1000, alt: "CONTRA/LUZ home page: a 3D world map with project locations" },
    glow: "#c9d2e3",
    url: "https://contraluz-sandy.vercel.app/"
  },
  {
    slug: "laudesign",
    name: "LauDesign",
    client: "Interior design studio",
    category: "platform",
    year: 2026,
    status: "In progress",
    summary:
      "A digital ecosystem for an interior designer: public site, instant quotes with booking, a client space to follow each project and an admin studio.",
    stack: ["Next.js", "React 19", "Tailwind 4", "GSAP", "TypeScript"],
    cover: { src: "assets/work/laudesign.webp", width: 1600, height: 1000, alt: "LauDesign home page: a figure on the sea under a full moon" },
    glow: "#5b8fd9",
    url: null
  },
  {
    slug: "essencs",
    name: "ESSENCS",
    client: "Perfume store",
    category: "website",
    year: 2026,
    status: null,
    summary:
      "An online store for a perfumery: designer and Arabic fragrances with their notes, a video for each perfume, and orders placed by WhatsApp.",
    stack: ["React", "Vite", "Tailwind 4"],
    cover: { src: "assets/work/essencs.webp", width: 1366, height: 820, alt: "ESSENCS catalogue: perfume cards in black and gold" },
    glow: "#c9a24a",
    url: "https://essencs.vercel.app/"
  },
  {
    slug: "unioncoop",
    name: "UnionCoop",
    client: "Cooperative network",
    category: "platform",
    year: 2026,
    status: null,
    summary:
      "An internal commercial platform for a cooperative network: entities, partners and a visit pipeline with dashboards and alerts that replaced three spreadsheets, plus biometrics and legal-collection modules.",
    stack: ["Next.js", "React 19", "Tailwind 4", "AG Grid", "Drizzle", "MySQL"],
    cover: { src: "assets/work/unioncoop.webp", width: 1600, height: 1000, alt: "UnionCoop dashboard: activity cards, the weekly pipeline and stalled-visit alerts" },
    glow: "#1f8a78",
    url: null
  },
  {
    slug: "cryptoinv",
    name: "Crypto Inv",
    client: "Private investment fund",
    category: "platform",
    year: 2026,
    status: "UI design",
    summary:
      "An investor portal for a private Bitcoin and Ethereum fund: each investor follows their contribution, returns and payouts, and the admin side tracks investors, deposits and transactions.",
    stack: ["Product design", "Design system", "Dashboards"],
    cover: { src: "assets/work/crypto-portal.webp", width: 1600, height: 1000, alt: "Crypto Inv investor dashboard: contribution value, 12-month return chart and fund split" },
    glow: "#3f8f6b",
    url: null
  },
  {
    slug: "loft",
    name: "Loft",
    client: "In-house product",
    category: "platform",
    year: 2026,
    status: null,
    summary:
      "A private kanban for independent professionals: capture an idea in one keystroke, drag it across the board, and keep every account isolated at the database level.",
    stack: ["Next.js 16", "React 19", "Supabase", "Postgres RLS", "dnd-kit", "Tailwind 4"],
    cover: { src: "assets/work/loft.webp", width: 1182, height: 1600, alt: "Loft boards on desktop and mobile, with cards being dragged between columns" },
    glow: "#d9d2c3",
    url: null
  },
  {
    slug: "dialogica",
    name: "Dialógica",
    client: "Learning consultancy",
    category: "website",
    year: 2026,
    status: null,
    summary:
      "A landing page for a Colombian learning consultancy: an editorial look, a services grid that holds up on mobile, client logos and a contact form.",
    stack: ["React", "Vite", "Tailwind"],
    cover: { src: "assets/work/dialogica.webp", width: 1093, height: 1600, alt: "Dialógica landing page sections: hero, team and client work" },
    glow: "#c8e000",
    url: null
  },
  {
    slug: "aforix",
    name: "Aforix",
    client: "Healthcare and banking operations",
    category: "platform",
    year: 2026,
    status: null,
    summary:
      "Computer vision that reads how full a waiting room or branch is in real time and turns it into alerts and staffing insight for each site.",
    stack: ["Next.js", "TensorFlow.js", "Teachable Machine", "Postgres"],
    cover: { src: "assets/work/aforix.webp", width: 1600, height: 765, alt: "Aforix capacity dashboard: live occupancy, wait time and camera status" },
    glow: "#3b82f6",
    url: null
  },
  {
    slug: "concejo",
    name: "SIMI · Concejo de Medellín",
    short: "SIMI Medellín", // label on the hero orbit, where the full name is too long
    client: "Medellín City Council",
    category: "website",
    year: 2025,
    status: null,
    summary:
      "The home page of the Medellín City Council's mission information system: plenary sessions, agenda, agreements and commissions, one click from the front page.",
    stack: ["HTML", "CSS"],
    cover: { src: "assets/work/concejo-medellin.webp", width: 1600, height: 1000, alt: "SIMI home page: the council chamber photo under the system's name" },
    glow: "#1e5bd6",
    url: null
  },
  {
    slug: "supplies",
    name: "Supplies & Services",
    client: "Industrial supplier",
    category: "website",
    year: 2025,
    status: null,
    summary:
      "A searchable catalog for an industrial refrigeration supplier, where the quote cart becomes a ready-to-send WhatsApp message instead of a checkout.",
    stack: ["React", "Vite", "Supabase", "Framer Motion", "WhatsApp"],
    cover: { src: "assets/work/supplies-services.webp", width: 1051, height: 1800, alt: "Supplies & Services pages: home, product catalog and quote cart" },
    glow: "#4f7fe0",
    url: null
  },
  {
    slug: "nova",
    name: "Nova",
    client: "Home automation startup",
    category: "platform",
    year: 2025,
    status: "Prototype",
    summary:
      "A clickable home-automation prototype, designed from scratch and built in Flutter Web so the startup could test the idea with users and investors.",
    stack: ["Flutter", "Dart", "UI design"],
    cover: { src: "assets/work/nova.webp", width: 815, height: 651, alt: "Nova app on a phone: rooms of a home with their device status" },
    glow: "#2bb5a0",
    url: null
  },
  {
    slug: "panzerottis",
    name: "Panzerottis el Rey",
    short: "Panzerottis",
    client: "Italian restaurant",
    category: "platform",
    year: 2025,
    status: null,
    summary:
      "An inventory system for an Italian food restaurant: products, suppliers and staff, every stock movement logged by area, low-stock alerts and Excel reports.",
    stack: ["Laravel", "Vue 3", "Inertia", "PrimeVue", "Tailwind", "MySQL"],
    cover: { src: "assets/work/panzerottis.webp", width: 1600, height: 1000, alt: "Panzerottis el Rey inventory: stock totals, product cards and their latest movements" },
    glow: "#1584d1",
    url: null
  }
];
