// Portfolio data. Add a project by appending an object to this array.
// Translatable fields (client, summary, status) live in js/i18n.js under "p.<slug>.*";
// the English values here are the fallback.
// url: live site; the whole card links to it. Leave null while a project is not published.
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
    cover: { src: "assets/work/contraluz.jpg", alt: "CONTRA/LUZ home page: a 3D world map with project locations" },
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
    cover: { src: "assets/work/laudesign.jpg", alt: "LauDesign home page: a figure on the sea under a full moon" },
    url: null
  }
];
