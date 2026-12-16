{
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Every cover has an 800 px copy next to it ("name-800.webp") for phones and the grid.
  const small = (src) => src.replace(/\.webp$/, "-800.webp");
  document.documentElement.classList.add("js");
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- i18n -------------------------------------------------------------
  const I18N = window.I18N || { languages: [{ code: "en", name: "English" }], strings: { en: {} } };
  const LANG_KEY = "lun.lang";
  const supported = I18N.languages.map((l) => l.code);
  const pickInitial = () => {
    let saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch {}
    if (saved && supported.includes(saved)) return saved;
    for (const l of navigator.languages || [navigator.language || "en"]) {
      const base = String(l).toLowerCase().split("-")[0];
      if (supported.includes(base)) return base;
    }
    return "en";
  };
  let lang = pickInitial();
  const t = (key, fallback) => I18N.strings[lang]?.[key] ?? I18N.strings.en?.[key] ?? fallback ?? key;

  // ---- Static content ---------------------------------------------------
  // Logos in their brand colours. Simple Icons (CC0) shapes with each brand's own colour; the black
  // marks (Next.js, Three.js, Vercel) use their white dark-background versions. Remotion's logo comes
  // from its repository, Lenis's icon from its repository (assets/tools/lenis.png).
  const TOOLS = {
    "React": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#61DAFB\" d=\"M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z\"/></svg>",
    "Next.js": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#fff\" d=\"M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z\"/></svg>",
    "Vite": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#9135FF\" d=\"M13.056 23.238a.57.57 0 0 1-1.02-.355v-5.202c0-.63-.512-1.143-1.144-1.143H5.148a.57.57 0 0 1-.464-.903l3.777-5.29c.54-.753 0-1.804-.93-1.804H.57a.574.574 0 0 1-.543-.746.6.6 0 0 1 .08-.157L5.008.78a.57.57 0 0 1 .467-.24h14.589a.57.57 0 0 1 .466.903l-3.778 5.29c-.54.755 0 1.806.93 1.806h5.745c.238 0 .424.138.513.322a.56.56 0 0 1-.063.603z\"/></svg>",
    "TypeScript": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" fill=\"#fff\"/><path fill=\"#3178C6\" d=\"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z\"/></svg>",
    "Tailwind CSS": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#06B6D4\" d=\"M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z\"/></svg>",
    "GSAP": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#0AE448\" d=\"M9.83,7.59C10.647,7.595 11.267,7.828 11.672,8.282C12.055,8.713 12.239,9.336 12.219,10.132L12.205,10.193C12.197,10.211 12.185,10.229 12.17,10.243C12.14,10.272 12.099,10.288 12.057,10.288L10.398,10.288C10.29,10.288 10.199,10.2 10.199,10.093C10.199,9.669 10.071,9.435 9.809,9.383L9.689,9.372C9.347,9.372 9.125,9.583 9.119,9.951C9.112,10.361 9.344,10.734 10.004,11.374C10.872,12.19 11.221,12.913 11.204,13.867C11.177,15.411 10.127,16.41 8.531,16.41C7.716,16.41 7.093,16.191 6.678,15.761C6.258,15.324 6.066,14.683 6.106,13.855C6.108,13.813 6.125,13.772 6.155,13.743C6.185,13.714 6.226,13.698 6.267,13.698L7.983,13.698C8.007,13.699 8.03,13.705 8.052,13.715C8.073,13.726 8.092,13.741 8.107,13.76C8.12,13.775 8.129,13.793 8.135,13.813C8.14,13.832 8.141,13.853 8.137,13.873C8.118,14.171 8.171,14.394 8.288,14.518C8.363,14.598 8.469,14.639 8.599,14.639C8.916,14.639 9.102,14.414 9.109,14.024C9.115,13.687 9.007,13.39 8.427,12.792C7.676,12.058 7.003,11.3 7.024,10.108C7.037,9.416 7.311,8.784 7.798,8.327C8.312,7.845 9.014,7.59 9.83,7.59ZM4.047,7.618C4.794,7.612 5.381,7.842 5.789,8.303C6.221,8.79 6.44,9.524 6.441,10.485C6.44,10.527 6.422,10.567 6.392,10.597C6.362,10.626 6.322,10.643 6.28,10.643L4.479,10.643C4.448,10.642 4.417,10.629 4.395,10.607C4.373,10.584 4.361,10.553 4.36,10.522C4.346,9.899 4.172,9.576 3.828,9.538L3.757,9.534C3.067,9.535 2.66,10.472 2.444,10.992C2.142,11.719 1.988,12.507 2.018,13.293C2.033,13.659 2.092,14.173 2.438,14.386C2.746,14.575 3.185,14.45 3.451,14.24C3.716,14.031 3.93,13.669 4.02,13.339C4.033,13.293 4.033,13.258 4.021,13.241C4.015,13.233 4.003,13.229 3.989,13.226L3.485,13.222C3.461,13.222 3.436,13.216 3.414,13.206C3.392,13.196 3.372,13.181 3.356,13.162C3.344,13.148 3.335,13.13 3.331,13.112C3.327,13.093 3.327,13.074 3.331,13.056L3.647,11.682C3.663,11.611 3.726,11.558 3.804,11.548L3.804,11.545L6.839,11.545C6.846,11.545 6.854,11.545 6.86,11.546C6.939,11.556 6.995,11.63 6.994,11.71L6.994,11.714L6.678,13.085C6.661,13.163 6.583,13.22 6.494,13.22L6.113,13.22C6.1,13.22 6.086,13.225 6.075,13.233C6.064,13.241 6.056,13.253 6.052,13.266C5.7,14.46 5.223,15.282 4.594,15.775C4.058,16.195 3.399,16.391 2.517,16.391C1.725,16.391 1.191,16.136 0.738,15.633C0.14,14.967 -0.107,13.879 0.043,12.566C0.313,10.103 1.589,7.618 4.047,7.618ZM21.016,7.75C23.026,7.75 24.03,8.662 23.999,10.461C23.962,12.569 22.678,14.119 20.745,14.477C20.47,14.527 20.191,14.547 19.912,14.545L18.978,14.541C18.963,14.541 18.948,14.547 18.937,14.558C18.926,14.568 18.92,14.583 18.92,14.598C18.92,14.608 18.922,14.618 18.928,14.627C18.933,14.636 18.941,14.643 18.95,14.648L19.744,15.062C19.809,15.096 19.835,15.153 19.82,15.226C19.815,15.249 19.618,16.139 19.613,16.159C19.596,16.237 19.533,16.282 19.442,16.282L17.739,16.282C17.715,16.282 17.69,16.277 17.668,16.267C17.646,16.257 17.626,16.241 17.61,16.223C17.598,16.208 17.589,16.191 17.585,16.173C17.58,16.155 17.581,16.135 17.585,16.116L19.481,7.875C19.5,7.789 19.581,7.751 19.653,7.751L21.016,7.75ZM17.273,7.762C17.292,7.77 17.31,7.781 17.324,7.795C17.338,7.81 17.351,7.828 17.358,7.847C17.366,7.866 17.369,7.886 17.369,7.906L17.358,16.119C17.361,16.138 17.36,16.158 17.355,16.177C17.35,16.196 17.34,16.213 17.328,16.228C17.313,16.245 17.295,16.259 17.274,16.268C17.254,16.277 17.232,16.282 17.21,16.281L15.397,16.281C15.377,16.282 15.356,16.277 15.337,16.27C15.318,16.262 15.3,16.25 15.286,16.236C15.272,16.221 15.26,16.204 15.253,16.185C15.245,16.166 15.241,16.146 15.241,16.125L15.28,15.328C15.282,15.241 15.28,15.217 15.229,15.211L15.161,15.209L13.447,15.209C13.323,15.209 13.314,15.22 13.27,15.334L12.914,16.191C12.882,16.252 12.818,16.281 12.722,16.281L10.927,16.281C10.818,16.281 10.74,16.173 10.781,16.072L14.499,7.873C14.524,7.824 14.562,7.75 14.648,7.75L17.214,7.75C17.234,7.75 17.254,7.754 17.273,7.762ZM15.5,9.985C15.492,9.953 15.466,9.956 15.445,9.998C15.43,10.028 15.416,10.06 15.405,10.091L14.121,13.274C14.114,13.294 14.109,13.31 14.105,13.322C14.104,13.328 14.103,13.335 14.104,13.341C14.105,13.347 14.108,13.353 14.111,13.358C14.115,13.363 14.12,13.367 14.126,13.37C14.131,13.373 14.137,13.376 14.143,13.376L15.215,13.39C15.334,13.38 15.34,13.374 15.352,13.253C15.354,13.21 15.506,10.022 15.5,9.985ZM20.112,9.582C20.097,9.582 20.083,9.588 20.072,9.599C20.061,9.609 20.055,9.624 20.054,9.639C20.054,9.649 20.057,9.659 20.062,9.668C20.068,9.677 20.075,9.685 20.084,9.69C20.097,9.697 20.869,10.104 20.926,10.135C20.968,10.158 20.969,10.198 20.955,10.267C20.948,10.298 20.415,12.642 20.416,12.644C20.419,12.647 20.435,12.655 20.515,12.655L20.551,12.655C21.446,12.619 21.934,11.561 21.952,10.534C21.961,9.979 21.772,9.638 21.429,9.588L21.358,9.582L20.112,9.582Z\"/></svg>",
    "Three.js": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#fff\" d=\"M.38 0a.268.268 0 0 0-.256.332l2.894 11.716a.268.268 0 0 0 .01.04l2.89 11.708a.268.268 0 0 0 .447.128L23.802 7.15a.268.268 0 0 0-.112-.45l-5.784-1.667a.268.268 0 0 0-.123-.035L6.38 1.715a.268.268 0 0 0-.144-.04L.456.01A.268.268 0 0 0 .38 0zm.374.654L5.71 2.08 1.99 5.664zM6.61 2.34l4.864 1.4-3.65 3.515zm-.522.12l1.217 4.926-4.877-1.4zm6.28 1.538l4.878 1.404-3.662 3.53zm-.52.13l1.208 4.9-4.853-1.392zm6.3 1.534l4.947 1.424-3.715 3.574zm-.524.12l1.215 4.926-4.876-1.398zm-15.432.696l4.964 1.424-3.726 3.586zM8.047 8.15l4.877 1.4-3.66 3.527zm-.518.137l1.236 5.017-4.963-1.432zm6.274 1.535l4.965 1.425-3.73 3.586zm-.52.127l1.235 5.012-4.958-1.43zm-9.63 2.438l4.873 1.406-3.656 3.523zm5.854 1.687l4.863 1.403-3.648 3.51zm-.54.04l1.214 4.927-4.875-1.4zm-3.896 4.02l5.037 1.442-3.782 3.638z\"/></svg>",
    "Remotion": "<svg viewBox=\"0 0 410 425\" aria-hidden=\"true\"><path fill=\"#0B84F3\" d=\"M116.44 45.697C109.454 46.0762 103.824 47.1846 98.1503 49.3432C95.3208 50.4079 90.6828 52.7269 88.1304 54.3313C77.4543 61.0258 69.3159 71.0894 65.0717 82.8011C64.2257 85.1201 61.9359 92.5146 60.4628 97.6048C50.6472 131.631 45.0757 168.838 43.8798 208.217C43.6901 214.488 43.6901 229.423 43.8798 235.593C44.6819 261.7 47.1759 285.269 51.6973 309.305C53.535 319.033 56.4811 332.101 58.1876 338.037C61.6734 350.099 68.7908 360.367 78.9128 367.893C85.6948 372.939 93.3956 376.323 101.928 377.986C106.041 378.788 111.466 379.152 115.463 378.89C120.99 378.525 131.958 377.052 140.87 375.462C181.036 368.301 218.141 355.481 251.788 337.133C273.097 325.509 291.313 312.922 308.888 297.652C326.405 282.454 341.34 266.105 354.481 247.757C357.529 243.512 359.06 241.033 360.592 237.912C364.53 229.861 366.382 221.854 366.367 212.899C366.367 204.556 364.792 197.147 361.394 189.563C359.76 185.902 358.2 183.277 354.699 178.289C341.806 159.926 327.498 143.927 310.055 128.379C283.014 104.285 250.898 84.5221 215.034 69.8934C207.26 66.7285 199.603 63.9427 190.385 60.9237C170.871 54.55 146.718 49.0224 126.285 46.2658C123.076 45.8282 118.715 45.5803 116.44 45.697Z\" fill-opacity=\"0.2\"/><path fill=\"#0B84F3\" d=\"M92.3905 0.603638C83.5124 1.08554 76.358 2.49417 69.1481 5.2373C65.5523 6.59033 59.6583 9.53735 56.4148 11.5762C42.8474 20.0836 32.5051 32.8724 27.1115 47.7558C26.0365 50.7028 23.1266 60.0998 21.2546 66.5684C8.78078 109.81 1.70055 157.092 0.180713 207.135C-0.0602375 215.105 -0.0602375 234.084 0.180713 241.925C1.20012 275.102 4.36954 305.053 10.1153 335.599C12.4506 347.961 16.1946 364.568 18.3632 372.112C22.793 387.44 31.8379 400.488 44.7009 410.052C53.3195 416.465 63.1058 420.765 73.9485 422.878C79.1753 423.897 86.0702 424.361 91.1487 424.027C98.1733 423.564 112.111 421.692 123.436 419.672C174.48 410.571 221.632 394.279 264.392 370.963C291.471 356.19 314.621 340.195 336.955 320.789C359.215 301.476 378.194 280.699 394.894 257.382C398.768 251.989 400.714 248.838 402.66 244.872C407.665 234.64 410.018 224.465 410 213.085C410 202.483 407.998 193.067 403.68 183.429C401.604 178.777 399.62 175.441 395.172 169.102C378.788 145.767 360.605 125.434 338.438 105.676C304.074 75.0573 263.261 49.9428 217.685 31.3526C207.806 27.3306 198.075 23.7905 186.361 19.9538C161.562 11.8542 130.868 4.82956 104.901 1.32651C100.824 0.770477 95.2819 0.455353 92.3905 0.603638Z\" fill-opacity=\"0.1\"/><path fill=\"#0B84F3\" d=\"M141.332 92.4681C136.307 92.7408 132.259 93.5379 128.179 95.0902C126.144 95.8559 122.809 97.5236 120.973 98.6774C113.295 103.492 107.443 110.729 104.391 119.151C103.782 120.819 102.136 126.137 101.076 129.797C94.0174 154.267 90.0107 181.023 89.1506 209.343C89.0143 213.853 89.0143 224.593 89.1506 229.03C89.7275 247.804 91.5211 264.754 94.7725 282.039C96.0941 289.035 98.2128 298.433 99.44 302.702C101.947 311.376 107.065 318.76 114.344 324.172C119.221 327.801 124.759 330.235 130.895 331.43C133.853 332.007 137.755 332.269 140.629 332.081C144.604 331.818 152.491 330.759 158.9 329.616C187.786 324.466 214.469 315.246 238.666 302.052C253.99 293.692 267.09 284.641 279.729 273.659C292.326 262.73 303.066 250.972 312.516 237.777C314.708 234.725 315.81 232.942 316.911 230.698C319.743 224.908 321.075 219.15 321.064 212.71C321.064 206.71 319.932 201.382 317.488 195.928C316.313 193.295 315.191 191.407 312.674 187.82C303.402 174.615 293.112 163.109 280.568 151.928C261.122 134.601 238.026 120.389 212.235 109.869C206.644 107.593 201.138 105.589 194.509 103.418C180.475 98.8347 163.106 94.8595 148.411 92.8771C146.104 92.5625 142.968 92.3842 141.332 92.4681Z\"/></svg>",
    "Lenis": "<img class=\"tool-img\" src=\"assets/tools/lenis.png\" alt=\"\" width=\"22\" height=\"22\">",
    "Vercel": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#fff\" d=\"m12 1.608 12 20.784H0Z\"/></svg>"
  };
  document.getElementById("track").innerHTML = [...Object.entries(TOOLS), ...Object.entries(TOOLS)]
    .map(([name, icon]) => `<span>${icon}${esc(name)}</span>`).join("");

  const ICONS = {
    site: '<rect x="4" y="7" width="32" height="26" rx="3"/><path d="M4 14h32M9 10.5h.01M13 10.5h.01"/><path d="M10 21h12M10 26h8"/>',
    app: '<rect x="12" y="4" width="16" height="32" rx="3"/><path d="M18 31h4"/>',
    business: '<path d="M6 34h28"/><rect x="9" y="20" width="5" height="10" rx="1"/><rect x="17.5" y="13" width="5" height="17" rx="1"/><rect x="26" y="7" width="5" height="23" rx="1"/>',
    automation: '<rect x="6" y="6" width="8" height="8" rx="2"/><rect x="26" y="6" width="8" height="8" rx="2"/><rect x="6" y="26" width="8" height="8" rx="2"/><rect x="26" y="26" width="8" height="8" rx="2"/><path d="M14 10h12M30 14v12M26 30H14M10 26V14"/>',
    ai: '<path d="M18 6c1.2 7.6 3.4 9.8 11 11-7.6 1.2-9.8 3.4-11 11-1.2-7.6-3.4-9.8-11-11 7.6-1.2 9.8-3.4 11-11z"/><path d="M31 26c.5 3 1.5 4 4.5 4.5-3 .5-4 1.5-4.5 4.5-.5-3-1.5-4-4.5-4.5 3-.5 4-1.5 4.5-4.5z"/>',
    care: '<path d="M20 35s-13-7.5-13-17a7 7 0 0 1 13-3.6A7 7 0 0 1 33 18c0 9.5-13 17-13 17z"/>',
    social: '<rect x="5" y="5" width="30" height="30" rx="8"/><circle cx="20" cy="20" r="6.5"/><path d="M28.5 11.5h.01"/><path d="M33 31.5c.4 2.2 1.1 2.9 3.3 3.3-2.2.4-2.9 1.1-3.3 3.3-.4-2.2-1.1-2.9-3.3-3.3 2.2-.4 2.9-1.1 3.3-3.3z"/>'
  };
  const SERVICES = ["site", "app", "business", "automation", "ai", "care", "social"]; // the last one spans the whole row
  const STEPS = ["talk", "discover", "design", "build", "launch"]; // icons follow the moon phases
  const STEP_PHASE = [0.1, 0.28, 0.5, 0.76, 1]; // thin crescent, crescent, first quarter, gibbous, full

  /** Lit part of a waxing moon (lit from the right): phase 0 is new, 0.5 half, 1 full. */
  const moonPath = (cx, cy, r, phase) => {
    const p = Math.min(1, Math.max(0, phase));
    if (p <= 0.001) return "";
    if (p >= 0.999) return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${cy + r}A${r} ${r} 0 1 1 ${cx} ${cy - r}Z`;
    const rx = (r * Math.abs(1 - 2 * p)).toFixed(2);
    return `M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${rx} ${r} 0 0 ${p < 0.5 ? 0 : 1} ${cx} ${cy - r}Z`;
  };

  // ---- Process: the moon waxes through the steps --------------------------
  // progress runs 0 to 1 over the four steps; the big moon follows it, each step lights up when reached.
  let processT = reduced ? 1 : 0;
  const paintProcess = () => {
    const lit = document.getElementById("process-lit");
    if (!lit) return;
    lit.setAttribute("d", moonPath(60, 60, 38, 0.04 + processT * 0.96));
    document.getElementById("process").style.setProperty("--full", String(Math.max(0, processT - 0.85) / 0.15));
    document.getElementById("steps-fill").style.transform = `scaleX(${processT})`;
    const head = document.getElementById("steps-head");
    head.style.insetInlineStart = `${(processT * 100).toFixed(2)}%`;
    head.style.opacity = processT > 0.001 && processT < 0.999 ? "1" : "0";
    document.querySelectorAll("#steps li").forEach((li, i) => li.classList.toggle("on", processT >= i / STEPS.length + 0.02));
  };
  const playProcess = () => {
    const start = performance.now();
    const DURATION = 5000;
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    const tick = (now) => {
      if (!processPlaying) return;
      const x = Math.min(1, (now - start) / DURATION);
      processT = ease(x);
      paintProcess();
      if (x < 1 && Math.random() < 0.6) spawnSpark(headPx());
      if (x < 1) requestAnimationFrame(tick); else { processPlaying = false; startSpotlight(); }
    };
    processPlaying = true;
    requestAnimationFrame(tick);
  };
  let processPlaying = false;
  // Sparks fall off the comet as it moves along the line.
  const headPx = () => {
    const head = document.getElementById("steps-head");
    return head.offsetLeft + head.offsetWidth / 2; // centre, from the track's left edge in either direction
  };
  const spawnSpark = (x) => {
    const track = document.querySelector(".steps-track");
    const sp = document.createElement("i");
    sp.className = "spark";
    sp.style.left = `${x}px`;
    sp.style.setProperty("--dx", `${(Math.random() - 0.5) * 26}px`);
    sp.style.setProperty("--dy", `${(Math.random() - 0.2) * 22}px`);
    sp.style.setProperty("--s", (0.5 + Math.random()).toFixed(2));
    track.appendChild(sp);
    sp.addEventListener("animationend", () => sp.remove());
  };

  // Once the line is full the comet hops from step to step, throwing sparks; each step it lands on
  // gets the spotlight, rings out, and its scene takes the stage. Runs while the section is on screen.
  let spotTimer = 0, spotIndex = -1, hopRaf = 0;
  const stepX = (li) => { // distance from the track's start to the step's moon centre
    const track = document.querySelector(".steps-track").getBoundingClientRect();
    const r = li.querySelector(".step-moon").getBoundingClientRect();
    const c = r.left + r.width / 2;
    return getComputedStyle(li).direction === "rtl" ? track.right - c : c - track.left;
  };
  const hop = (fromX, toX) => {
    const head = document.getElementById("steps-head");
    const t0 = performance.now(), DUR = 900;
    cancelAnimationFrame(hopRaf);
    head.style.opacity = "1";
    const frame = (now) => {
      const x = Math.min(1, (now - t0) / DUR);
      const e = 1 - (1 - x) ** 3;
      const pos = fromX + (toX - fromX) * e;
      head.style.insetInlineStart = `${pos.toFixed(1)}px`;
      if (x < 1) {
        spawnSpark(headPx());
        hopRaf = requestAnimationFrame(frame);
      } else setTimeout(() => { head.style.opacity = "0"; }, 500);
    };
    hopRaf = requestAnimationFrame(frame);
  };
  const startSpotlight = () => {
    const process = document.getElementById("process");
    process.classList.add("done");
    const step = () => {
      const items = [...document.querySelectorAll("#steps li")];
      const prev = items[spotIndex];
      spotIndex = (spotIndex + 1) % items.length;
      const li = items[spotIndex];
      items.forEach((el) => el.classList.toggle("spot", el === li));
      li.classList.remove("burst"); void li.offsetWidth; li.classList.add("burst");
      hop(prev && spotIndex > 0 ? stepX(prev) : 0, stepX(li));
    };
    clearInterval(spotTimer); spotIndex = -1; step();
    spotTimer = setInterval(step, 2600);
  };
  const stopSpotlight = () => {
    clearInterval(spotTimer); spotTimer = 0; cancelAnimationFrame(hopRaf);
    document.getElementById("process").classList.remove("done");
    document.querySelectorAll("#steps li.spot, #steps li.burst").forEach((li) => li.classList.remove("spot", "burst"));
    document.querySelectorAll(".steps-track .spark").forEach((sp) => sp.remove());
  };

  // ---- Renderers --------------------------------------------------------
  const grid = document.getElementById("grid");
  let filter = "all";

  // Project cards play an entrance (card rises, cover wipes up, text follows) the first
  // time they scroll into view, and again when a filter brings them back.
  const animateCards = !reduced && "IntersectionObserver" in window;
  const seenCards = new Set();
  let cardObserver = null;
  const playCards = (cards) => cards.forEach((card, k) => {
    card.style.setProperty("--d", `${k * 0.14}s`);
    card.classList.remove("shown");
    void card.offsetWidth; // restart the animation
    card.classList.add("shown");
    seenCards.add(card.dataset.slug);
  });
  const observeCards = () => {
    if (!animateCards) return;
    cardObserver ||= new IntersectionObserver((entries) => {
      const batch = entries.filter((en) => en.isIntersecting).map((en) => en.target);
      batch.forEach((el) => cardObserver.unobserve(el));
      playCards(batch);
    }, { rootMargin: "0px 0px -10% 0px" });
    cardObserver.disconnect();
    grid.querySelectorAll(".card.enter").forEach((card) => cardObserver.observe(card));
  };

  const renderProjects = () => {
    grid.innerHTML = (window.PROJECTS || []).map((p) => {
      const status = p.status ? t(`p.${p.slug}.status`, p.status) : "";
      return `
      <article class="card${p.url ? " linked" : ""}${animateCards && !seenCards.has(p.slug) ? " enter" : ""}" data-cat="${esc(p.category)}" data-slug="${esc(p.slug)}" id="project-${esc(p.slug)}"${filter !== "all" && p.category !== filter ? " hidden" : ""}>
        <div class="cover" style="aspect-ratio: ${Number(p.cover.width) || 1600} / ${Number(p.cover.height) || 1000}"><img src="${esc(small(p.cover.src))}" srcset="${esc(small(p.cover.src))} 800w, ${esc(p.cover.src)} 1600w" sizes="(max-width: 560px) 46vw, (max-width: 1000px) 31vw, 24vw" alt="${esc(p.cover.alt || p.name)}" loading="lazy" decoding="async" width="${Number(p.cover.width) || 1600}" height="${Number(p.cover.height) || 1000}">${status ? `<span class="badge">${esc(status)}</span>` : ""}${p.url ? `<span class="visit" aria-hidden="true">${esc(t("work.visit"))}<svg viewBox="0 0 16 16"><path d="M5 11 11 5M6 5h5v5"/></svg></span>` : ""}</div>
        <div class="info">
          <h3>${p.url ? `<a class="card-link" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(`${p.name}, ${t("work.visit")} (${t("work.newtab")})`)}">${esc(p.name)}</a>` : esc(p.name)}</h3>
          <div class="meta"><span>${esc(t(`p.${p.slug}.client`, p.client))}</span><span>${esc(p.year)}</span></div>
          <p>${esc(t(`p.${p.slug}.summary`, p.summary))}</p>
        </div>
      </article>`;
    }).join("");
    fitColumns();
    observeCards();
  };

  // Masonry: never more columns than visible projects, so two projects do not leave an empty third column.
  const fitColumns = () => {
    const visible = grid.querySelectorAll(".card:not([hidden])").length;
    grid.style.setProperty("--cols", String(Math.max(1, Math.min(4, visible))));
  };

  // ---- Featured carousel ------------------------------------------------
  // The ring is painted on a canvas (decorative); the caption under it is the accessible, translated content.
  const PROJECTS = window.PROJECTS || [];

  // ---- Hero orbits: an atom -------------------------------------------------
  // Three tilted elliptical orbits cross over the moon. Each project rides one of them, passing in
  // front of the moon (full size, above it) and behind it (smaller, dimmer, under it). Slow enough to read.
  const RINGS = [
    { tilt: -32, dir: 1, offset: 0 },
    { tilt: 32, dir: -1, offset: 0.9 },
    { tilt: 90, dir: 1, offset: 2.1 }
  ];
  const RING_A = 0.43, RING_B = 0.15; // semi-axes, as a share of the figure's width
  const PERIOD = 55; // seconds per turn
  const orbitersEl = document.getElementById("orbiters");
  const perRing = RINGS.map((_, r) => PROJECTS.filter((_, i) => i % RINGS.length === r).length);
  orbitersEl.innerHTML = PROJECTS.map((p, i) => {
    const r = i % RINGS.length, k = Math.floor(i / RINGS.length);
    const phase = (2 * Math.PI * k) / perRing[r] + RINGS[r].offset;
    return `<span class="orbiter" data-ring="${r}" data-phase="${phase.toFixed(4)}"><i style="background:${esc(p.glow || "#ff5b3a")}"></i><span>${esc(p.short || p.name)}</span></span>`;
  }).join("");
  const ringXY = (ring, th, a, b) => {
    const phi = (ring.tilt * Math.PI) / 180, x = a * Math.cos(th), y = b * Math.sin(th);
    return [x * Math.cos(phi) - y * Math.sin(phi), x * Math.sin(phi) + y * Math.cos(phi)];
  };
  // ---- Hero moon: the 3D isotipo ---------------------------------------------
  // Frames 0..40 turn the logo from -38° to +38°; the pointer's place over the moon picks the angle.
  {
    const MOON_FRAMES = 41, MID = (MOON_FRAMES - 1) / 2;
    const img = document.getElementById("moon-img");
    const box = document.getElementById("moon3d");
    const hero = document.querySelector(".hero");
    const src = (f) => `assets/moon/frame-${String(f).padStart(2, "0")}.webp`;
    // Only a mouse can turn the moon, so touch screens keep the single still and skip the other 40 frames (~1.9 MB).
    const canTurn = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (img && !reduced && canTurn) {
      // Swapping an <img> src blanks it while the next frame decodes, so the <img> gives way to a canvas
      // that draws decoded frames. Frames decode one at a time, from the middle outwards, after the page
      // has loaded: decoding all 41 at once stalls rendering for seconds. Until a frame is ready the
      // nearest ready one stands in.
      const frames = [];
      let canvas = null, ctx = null;
      const order = [MID];
      for (let d = 1; d <= MID; d++) order.push(MID - d, MID + d);
      const load = async () => {
        for (const f of order) {
          const im = new Image(); im.src = src(f);
          try { await im.decode(); } catch { continue; }
          frames[f] = im;
          if (!canvas) {
            canvas = document.createElement("canvas");
            canvas.width = im.naturalWidth; canvas.height = im.naturalHeight;
            ctx = canvas.getContext("2d");
            ctx.drawImage(im, 0, 0);
            img.replaceWith(canvas);
          }
          await new Promise((r) => setTimeout(r, 16));
        }
      };
      const nearest = (f) => {
        for (let d = 0; d < MOON_FRAMES; d++) { if (frames[f - d]) return f - d; if (frames[f + d]) return f + d; }
        return -1;
      };
      if (document.readyState === "complete") load(); else window.addEventListener("load", load, { once: true });
      // Still unless the mouse is over the moon itself; on leaving it eases back to face front and stops.
      let target = MID, cur = MID, tilt = 0, tiltTarget = 0, shown = MID, running = false;
      const wrap = box.parentElement;
      const MOON_R = 0.36; // the logo's radius, as a share of the figure's width
      const tick = () => {
        cur += (target - cur) * 0.09;
        tilt += (tiltTarget - tilt) * 0.09;
        const f = ctx ? nearest(Math.max(0, Math.min(MOON_FRAMES - 1, Math.round(cur)))) : -1;
        if (f >= 0 && f !== shown) { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(frames[f], 0, 0); shown = f; }
        box.style.setProperty("--tilt", `${tilt.toFixed(2)}deg`);
        if (Math.abs(target - cur) < 0.02 && Math.abs(tiltTarget - tilt) < 0.02) { running = false; return; }
        requestAnimationFrame(tick);
      };
      const wake = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
      wrap.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = wrap.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / (r.width * MOON_R);
        const dy = (e.clientY - r.top - r.height / 2) / (r.width * MOON_R);
        const over = dx * dx + dy * dy <= 1;
        box.classList.toggle("hover", over);
        target = over ? MID + dx * MID : MID;
        tiltTarget = over ? dy * -8 : 0;
        wake();
      });
      wrap.addEventListener("pointerleave", () => { box.classList.remove("hover"); target = MID; tiltTarget = 0; wake(); });
    }
  }

  const orbiterEls = [...orbitersEl.children];
  let wrapW = orbitersEl.offsetWidth;
  new ResizeObserver(() => { wrapW = orbitersEl.offsetWidth; if (reduced) placeOrbiters(0); }).observe(orbitersEl);
  const placeOrbiters = (time) => {
    const a = wrapW * RING_A, b = wrapW * RING_B;
    orbiterEls.forEach((el) => {
      const ring = RINGS[el.dataset.ring];
      const th = Number(el.dataset.phase) + (ring.dir * 2 * Math.PI * time) / PERIOD;
      const [x, y] = ringXY(ring, th, a, b);
      const depth = Math.sin(th); // 1 nearest, -1 farthest
      const near = (depth + 1) / 2;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(0.78 + 0.22 * near).toFixed(3)})`;
      el.style.opacity = (0.45 + 0.55 * near).toFixed(3);
      el.style.zIndex = depth > 0 ? 3 : 1;
    });
  };
  if (reduced) placeOrbiters(0);
  else {
    let heroOn = true, t0 = performance.now();
    const spin = (now) => { if (heroOn) placeOrbiters((now - t0) / 1000); requestAnimationFrame(spin); };
    new IntersectionObserver(([en]) => { heroOn = en.isIntersecting; }).observe(orbitersEl);
    requestAnimationFrame(spin);
  }
  const featureEl = document.getElementById("feature");
  const warpEl = document.getElementById("warp");
  let carousel = null;
  let featureIndex = 0;
  const pad = (n) => String(n).padStart(2, "0");

  const renderFeature = (i = featureIndex, announce = false) => {
    featureIndex = i;
    const p = PROJECTS[i];
    if (!p) { featureEl.innerHTML = ""; return; }
    const status = p.status ? t(`p.${p.slug}.status`, p.status) : "";
    featureEl.setAttribute("aria-live", announce ? "polite" : "off");
    featureEl.innerHTML = `
      <div class="meta"><span>${esc(t(`p.${p.slug}.client`, p.client))} · ${esc(p.year)}</span><span class="count">${pad(i + 1)} / ${pad(PROJECTS.length)}</span></div>
      <h3>${esc(p.name)}${status ? ` <span class="pill">${esc(status)}</span>` : ""}</h3>
      <p>${esc(t(`p.${p.slug}.summary`, p.summary))}</p>
      <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
    // No link here: the caption is visually hidden, so a focusable link in it would be invisible.
    // The same project's link is in the "All projects" grid below.
  };

  const coverImages = new Map();
  const narrow = window.matchMedia("(max-width: 700px)").matches; // the carousel card is small there: the 800 px file is enough
  const coverFor = (p) => {
    let img = coverImages.get(p.slug);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.addEventListener("load", () => carousel?.repaint(), { once: true });
      img.src = narrow ? small(p.cover.src) : p.cover.src;
      coverImages.set(p.slug, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  };
  const drawCover = (ctx, img, x, y, w, h) => {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / s;
    const sh = h / s;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
  };
  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  };
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /** One project card, 256 by 320 card units (k pixels each): name, screenshot in a frame, stack, link or status. */
  const paintProjectCard = (cv, item, k) => {
    const p = PROJECTS[item];
    const ctx = cv.getContext("2d");
    const display = cssVar("--display") || "sans-serif";
    const body = cssVar("--body") || "sans-serif";
    const img = coverFor(p);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (img) {
      // backdrop: the screenshot shrunk to a few pixels and scaled back up, a soft field of its colours
      const tiny = document.createElement("canvas");
      tiny.width = 12;
      tiny.height = 15;
      drawCover(tiny.getContext("2d"), img, 0, 0, 12, 15);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(tiny, 0, 0, cv.width, cv.height);
    }
    const shade = ctx.createLinearGradient(0, 0, 0, cv.height);
    shade.addColorStop(0, "rgba(8, 10, 16, .55)");
    shade.addColorStop(0.5, "rgba(8, 10, 16, .4)");
    shade.addColorStop(1, "rgba(8, 10, 16, .85)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, cv.width, cv.height);

    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#eeeae1";
    // The name is set as large as fits beside the year (30 card units, down to 18 for long names).
    let size = 30;
    ctx.font = `500 ${size}px ${display}`;
    while (size > 18 && ctx.measureText(p.name).width > 190) ctx.font = `500 ${--size}px ${display}`;
    ctx.fillText(p.name, 16, 44, 190);
    ctx.fillStyle = "rgba(238, 234, 225, .68)";
    ctx.font = `400 10px ${body}`;
    ctx.fillText(t(`p.${p.slug}.client`, p.client), 16, 63, 224);
    ctx.textAlign = "right";
    ctx.fillText(String(p.year), 240, 44);
    ctx.textAlign = "left";

    const x = 12, y = 78, w = 232, h = 145;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, .6)";
    ctx.shadowBlur = 16 * k;
    ctx.shadowOffsetY = 6 * k;
    roundRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = "#0a0c11";
    ctx.fill();
    ctx.restore();
    if (img) {
      ctx.save();
      roundRect(ctx, x, y, w, h, 6);
      ctx.clip();
      drawCover(ctx, img, x, y, w, h);
      ctx.restore();
    }
    roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 5.5);
    ctx.strokeStyle = "rgba(255, 255, 255, .16)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "rgba(238, 234, 225, .72)";
    ctx.font = `400 9.5px ${body}`;
    ctx.fillText(p.stack.slice(0, 4).join("  ·  "), 16, 250, 224);

    if (p.url) {
      ctx.fillStyle = "#ff5b3a";
      ctx.font = `600 10.5px ${body}`;
      ctx.fillText(`${t("work.visit")} ↗`, 16, 298, 190);
    } else if (p.status) {
      const label = t(`p.${p.slug}.status`, p.status);
      ctx.font = `600 9.5px ${body}`;
      const tw = Math.min(180, ctx.measureText(label).width);
      roundRect(ctx, 16, 284, tw + 18, 19, 9.5);
      ctx.fillStyle = "#ff5b3a";
      ctx.fill();
      ctx.fillStyle = "#140603";
      ctx.fillText(label, 25, 297, 180);
    }
    ctx.fillStyle = "rgba(238, 234, 225, .45)";
    ctx.font = `400 9.5px ${body}`;
    ctx.textAlign = "right";
    ctx.fillText(pad(item + 1), 240, 298);
    ctx.textAlign = "left";
  };

  // 100vw includes a classic scrollbar; expose its width so the full-bleed stage stays centred on the page.
  const syncScrollbar = () => document.documentElement.style.setProperty("--sbw", `${window.innerWidth - document.documentElement.clientWidth}px`);
  syncScrollbar();
  window.addEventListener("resize", syncScrollbar);

  const initCarousel = () => {
    if (!warpEl || !window.WarpCarousel || !PROJECTS.length) return;
    carousel = window.WarpCarousel.create(warpEl, {
      count: PROJECTS.length,
      paint: paintProjectCard,
      glows: PROJECTS.map((p) => p.glow),
      background: "#0a0c11", // same as --bg, so the stage has no visible edge
      trail: 0.34, // the lens smear keeps about a third of the way to the screen edge, so wide screens stay calm
      autoplay: true,
      interval: 4.5,
      step: 1,
      reducedMotion: reduced,
      onChange: (i, byUser) => renderFeature(i, byUser),
      onActivate: (i) => { const p = PROJECTS[i]; if (p?.url) window.open(p.url, "_blank", "noopener"); }
    });
    document.getElementById("warp-prev").addEventListener("click", () => carousel.prev());
    document.getElementById("warp-next").addEventListener("click", () => carousel.next());
    // Hold autoplay while the pointer or keyboard focus is on the carousel.
    const hold = () => carousel.setPaused(warpEl.matches(":hover") || warpEl.contains(document.activeElement));
    ["pointerenter", "pointerleave", "focusin", "focusout"].forEach((ev) => warpEl.addEventListener(ev, () => setTimeout(hold)));
  };

  const renderServices = () => {
    document.getElementById("services-list").innerHTML = SERVICES.map((k) => `
      <div class="svc svc-${k}${reveal ? " rise in" : ""}"><svg viewBox="0 0 40 40" aria-hidden="true">${ICONS[k]}</svg><h3>${esc(t(`svc.${k}.t`))}</h3><p>${esc(t(`svc.${k}.d`))}</p></div>`).join("");
  };

  // One small animated scene per step, so the idea reads before the text: a chat where it all starts, a lens scans notes, a screen
  // draws itself and gets clicked, code lines type out and pass, a rocket lifts off the moon. Each plays once its step is reached.
  const STEP_ART = {
    talk: `<g class="msg msg-a"><path d="M26 12h50a12 12 0 0 1 0 24H32l-8 7v-7.5A12 12 0 0 1 26 12z"/><path class="txt" d="M30 24h36"/></g>
      <g class="typing"><rect x="108" y="40" width="36" height="20" rx="10"/><circle cx="118" cy="50" r="2.4"/><circle cx="126" cy="50" r="2.4"/><circle cx="134" cy="50" r="2.4"/></g>
      <g class="msg msg-b"><path d="M134 40H82a12 12 0 0 0 0 24h46l8 7v-7.5A12 12 0 0 0 134 40z"/><path class="txt" d="M84 52h40"/></g>
      <g class="msg msg-c"><path d="M24 70h32a10 10 0 0 1 0 20H28l-6 5v-5.4A10 10 0 0 1 24 70z"/><path class="txt" d="M26 80h22"/></g>
      <g class="idea"><circle cx="80" cy="80" r="6"/><path d="M80 66v-4M92 72l3-3M68 72l-3-3M95 82h4M65 82h-4"/></g>`,
    discover: `<g class="note"><rect x="16" y="18" width="36" height="24" rx="5"/><path d="M23 27h20M23 33h12"/></g>
      <g class="note"><rect x="62" y="12" width="36" height="24" rx="5"/><path d="M69 21h20M69 27h14"/></g>
      <g class="note"><rect x="108" y="22" width="36" height="24" rx="5"/><path d="M115 31h20M115 37h10"/></g>
      <g class="note"><rect x="52" y="56" width="36" height="24" rx="5"/><path d="M59 65h20M59 71h12"/></g>
      <g class="found"><path style="animation-delay:.3s" d="M50 14l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/><path style="animation-delay:1.8s" d="M98 8l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/><path style="animation-delay:3.3s" d="M146 18l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/><path style="animation-delay:4.8s" d="M90 52l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/></g>
      <g class="lens"><circle r="13"/><path d="M9.5 9.5l10 10"/></g>`,
    design: `<rect class="frame" x="22" y="8" width="116" height="80" rx="7"/>
      <path class="draw" pathLength="1" d="M22 20h116"/>
      <rect class="draw" style="animation-delay:.25s" pathLength="1" x="32" y="28" width="44" height="32" rx="3"/>
      <path class="draw" style="animation-delay:.5s" pathLength="1" d="M86 32h40M86 40h32M86 48h36"/>
      <rect class="btn-ui" x="86" y="60" width="30" height="12" rx="6"/>
      <g class="swatch"><circle style="animation-delay:1.3s" cx="38" cy="72" r="4" fill="#ff5b3a"/><circle style="animation-delay:1.5s" cx="49" cy="72" r="4" fill="#f3ecdf"/><circle style="animation-delay:1.7s" cx="60" cy="72" r="4" fill="#5b8cff"/><circle style="animation-delay:1.9s" cx="71" cy="72" r="4" fill="#4ad295"/></g>
      <path class="cursor" d="M0 0v13l3.5-3.5 3 6 2-1-3-6h5z"/>`,
    build: `<rect class="frame" x="18" y="8" width="124" height="80" rx="7"/>
      <circle class="dot" cx="28" cy="17" r="2.2"/><circle class="dot" cx="35" cy="17" r="2.2"/><circle class="dot" cx="42" cy="17" r="2.2"/>
      <rect class="code" x="30" y="30" width="58" height="5" rx="2.5"/><rect class="code c2" style="animation-delay:.35s" x="38" y="41" width="72" height="5" rx="2.5"/>
      <rect class="code" style="animation-delay:.7s" x="38" y="52" width="46" height="5" rx="2.5"/><rect class="code c4" style="animation-delay:1.05s" x="30" y="63" width="64" height="5" rx="2.5"/>
      <rect class="bar-bg" x="30" y="78" width="80" height="3" rx="1.5"/><rect class="bar" x="30" y="78" width="80" height="3" rx="1.5"/>
      <g class="pass"><circle cx="124" cy="68" r="10"/><path d="M119 68l3.5 3.5 6.5-7"/></g>`,
    launch: `<g class="spark"><circle cx="30" cy="20" r="1.4"/><circle cx="130" cy="14" r="1.2"/><circle cx="112" cy="42" r="1.4"/><circle cx="44" cy="52" r="1.1"/><circle cx="20" cy="74" r="1.2"/></g>
      <g class="streak"><path style="animation-delay:0s" d="M40 10v10"/><path style="animation-delay:.35s" d="M120 4v12"/><path style="animation-delay:.7s" d="M58 30v8"/><path style="animation-delay:1.05s" d="M104 26v10"/></g>
      <path class="ground" d="M10 100a90 26 0 0 1 140 0"/>
      <g class="smoke"><circle cx="72" cy="90" r="6"/><circle style="animation-delay:.2s" cx="88" cy="90" r="6"/><circle style="animation-delay:.4s" cx="80" cy="93" r="7"/></g>
      <g class="rocket"><path class="trail" d="M80 66v40"/><path class="flame" d="M75.5 62q4.5 14 9 0z"/>
        <path class="body" d="M80 34c6 6 8.5 14 8.5 25h-17c0-11 2.5-19 8.5-25z"/><circle class="port" cx="80" cy="48" r="3"/>
        <path class="body" d="M71.5 52l-6 9h6zM88.5 52l6 9h-6z"/></g>`
  };

  const renderSteps = () => {
    document.getElementById("steps").innerHTML = STEPS.map((k, i) => `<li class="${reveal ? "rise in" : ""}">
      <svg class="step-moon" viewBox="0 0 40 40" aria-hidden="true"><circle class="ping" cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="15"/><path d="${moonPath(20, 20, 15, STEP_PHASE[i])}"/></svg>
      <span class="step-num" aria-hidden="true">0${i + 1}</span>
      <svg class="vig vig-${k}" viewBox="0 0 160 96" aria-hidden="true" focusable="false">${STEP_ART[k]}</svg>
      <h3>${esc(t(`step.${k}.t`))}</h3><p>${esc(t(`step.${k}.d`))}</p></li>`).join("");
    paintProcess();
  };

  const applyStatic = () => {
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n, el.textContent); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPh, el.placeholder)));
    document.title = `Luna Technologies — ${t("hero.kicker")}`;
  };

  // ---- Screen height ------------------------------------------------------
  // Desktop sections are sized to 100svh minus the sticky nav; its height changes with the language's font.
  const navEl = document.querySelector(".nav");
  new ResizeObserver(() => document.documentElement.style.setProperty("--nav-h", `${navEl.offsetHeight}px`)).observe(navEl);

  // ---- Quote form ---------------------------------------------------------
  // No backend: the message is written here and opened in the visitor's own WhatsApp or Gmail,
  // so nothing leaves the browser until they press send there.
  const CONTACT = {
    email: "emmanuelospina758@gmail.com",
    whatsapp: "573024316353", // digits only, with the country code (57, Colombia)
  };
  const quote = document.getElementById("quote");
  const quoteError = document.getElementById("quote-error");
  const TYPE_KEYS = { site: "plan.site.name", folio: "plan.folio.name", auto: "plan.auto.name", other: "quote.other" };
  const fill = (key, vars) => t(key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  document.querySelectorAll(".plan-cta").forEach((btn) => btn.addEventListener("click", () => {
    quote.elements.type.value = btn.dataset.plan;
    quote.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    quote.elements.msg.focus({ preventScroll: true });
  }));

  quote.addEventListener("input", (e) => { if (e.target.matches("[aria-invalid]")) e.target.removeAttribute("aria-invalid"); });
  quote.addEventListener("submit", (e) => {
    e.preventDefault();
    const { name, msg } = quote.elements;
    const missing = [name, msg].filter((f) => !f.value.trim());
    [name, msg].forEach((f) => (missing.includes(f) ? f.setAttribute("aria-invalid", "true") : f.removeAttribute("aria-invalid")));
    if (missing.length) {
      quoteError.textContent = t("quote.error");
      quoteError.hidden = false;
      missing[0].focus();
      return;
    }
    quoteError.hidden = true;
    const type = t(TYPE_KEYS[quote.elements.type.value] || "quote.other");
    const body = [fill("quote.greet", { name: name.value.trim() }), fill("quote.project", { type }), "", msg.value.trim()].join("\n");
    const url = e.submitter?.value === "gmail"
      ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${encodeURIComponent(fill("quote.subject", { type }))}&body=${encodeURIComponent(body)}`
      : `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener");
  });

  // ---- Language switcher ------------------------------------------------
  const langBtn = document.getElementById("lang-btn");
  const langList = document.getElementById("lang-list");
  const langCurrent = document.getElementById("lang-current");
  const langFlag = document.getElementById("lang-flag");
  // One country flag per language (circle-flags, MIT): the country with the most speakers of it,
  // except Spanish, which shows Colombia, the studio's home.
  const FLAGS = { en: "us", zh: "cn", hi: "in", es: "co", ar: "sa", fr: "fr", bn: "bd", pt: "br", ru: "ru", id: "id" };
  const flagSrc = (code) => `assets/flags/${FLAGS[code] || "us"}.svg`;
  langList.innerHTML = I18N.languages.map((l) =>
    `<li role="option" id="lang-${esc(l.code)}" data-code="${esc(l.code)}" lang="${esc(l.code)}" tabindex="-1"><img class="flag" src="${flagSrc(l.code)}" alt="" width="20" height="20"><bdi>${esc(l.name)}</bdi></li>`).join("");
  const options = [...langList.querySelectorAll("[role=option]")];

  // Noto fonts for scripts Inter does not cover, loaded the first time their language is chosen.
  const SCRIPT_FONTS = { ar: "Noto+Sans+Arabic", bn: "Noto+Sans+Bengali", hi: "Noto+Sans+Devanagari", zh: "Noto+Sans+SC" };
  const loadScriptFont = (code) => {
    const fam = SCRIPT_FONTS[code];
    if (!fam || document.querySelector(`link[data-font="${code}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.dataset.font = code;
    l.href = `https://fonts.googleapis.com/css2?family=${fam}:wght@400;500;600&display=swap`;
    document.head.append(l);
  };

  const setLang = (code, persist) => {
    lang = supported.includes(code) ? code : "en";
    const meta = I18N.languages.find((l) => l.code === lang);
    const root = document.documentElement;
    root.lang = lang;
    loadScriptFont(lang);
    root.dir = meta?.dir === "rtl" ? "rtl" : "ltr";
    langCurrent.textContent = meta?.name || lang;
    langFlag.src = flagSrc(lang);
    options.forEach((o) => o.setAttribute("aria-selected", String(o.dataset.code === lang)));
    if (persist) { try { localStorage.setItem(LANG_KEY, lang); } catch {} }
    applyStatic();
    renderProjects(); renderServices(); renderSteps();
    renderFeature(); carousel?.repaint();
    menuBtn.textContent = links.classList.contains("open") ? t("nav.close") : t("nav.menu");
  };

  const openList = (open) => {
    langList.hidden = !open;
    langBtn.setAttribute("aria-expanded", String(open));
    if (open) (options.find((o) => o.dataset.code === lang) || options[0]).focus();
  };
  langBtn.addEventListener("click", () => openList(langList.hidden));
  langList.addEventListener("click", (e) => {
    const o = e.target.closest("[role=option]");
    if (o) { setLang(o.dataset.code, true); openList(false); langBtn.focus(); }
  });
  langList.addEventListener("keydown", (e) => {
    const i = options.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); options[(i + 1) % options.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); options[(i - 1 + options.length) % options.length].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); document.activeElement.click(); }
    else if (e.key === "Escape") { openList(false); langBtn.focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".lang")) openList(false); });

  // ---- Filters ----------------------------------------------------------
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    filter = chip.dataset.f;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); });
    const cards = [...grid.querySelectorAll(".card")];
    cards.forEach((card) => { card.hidden = filter !== "all" && card.dataset.cat !== filter; });
    fitColumns();
    if (animateCards) playCards(cards.filter((card) => !card.hidden && seenCards.has(card.dataset.slug)));
  }));

  // ---- Mobile menu ------------------------------------------------------
  const menuBtn = document.getElementById("menu-btn");
  const links = document.getElementById("nav-links");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? t("nav.close") : t("nav.menu");
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = t("nav.menu"); }
  });

  // ---- First render + reveal on scroll ---------------------------------
  let reveal = false; // after the first reveal pass, re-renders appear already visible
  setLang(lang, false);
  const rises = document.querySelectorAll(".svc, .steps li");
  rises.forEach((el) => el.classList.add("rise"));
  if (reduced || !("IntersectionObserver" in window)) {
    rises.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rises.forEach((el) => revealObserver.observe(el));
  }
  reveal = true;
  initCarousel();

  // Replay the moon phases every time the process section comes back into view.
  if (!reduced && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) playProcess();
      else { processPlaying = false; processT = 0; stopSpotlight(); paintProcess(); }
    }, { threshold: 0.25 }).observe(document.getElementById("process")); // low enough for phones, where the section is taller than the screen
  } else paintProcess();

  // Step scenes lean towards the mouse.
  const stepsEl = document.getElementById("steps");
  if (!reduced) {
    stepsEl.addEventListener("pointermove", (e) => {
      const vig = e.target.closest?.(".vig");
      stepsEl.querySelectorAll(".vig.tilt").forEach((v) => { if (v !== vig) { v.classList.remove("tilt"); v.style.removeProperty("--rx"); v.style.removeProperty("--ry"); } });
      if (!vig) return;
      const r = vig.getBoundingClientRect();
      vig.classList.add("tilt");
      vig.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 18}deg`);
      vig.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height) - 0.5) * -14}deg`);
    });
    stepsEl.addEventListener("pointerleave", () => stepsEl.querySelectorAll(".vig.tilt").forEach((v) => { v.classList.remove("tilt"); v.style.removeProperty("--rx"); v.style.removeProperty("--ry"); }));
  }

  // ---- Starfield --------------------------------------------------------
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let w = 0, h = 0, raf = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 5200);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.2 + 0.25, a: Math.random() * 0.6 + 0.2,
      s: Math.random() * 0.002 + 0.0006, p: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.05
    }));
  };
  const draw = (time) => {
    ctx.clearRect(0, 0, w, h);
    for (const st of stars) {
      ctx.globalAlpha = reduced ? st.a : st.a * (0.6 + 0.4 * Math.sin(time * st.s + st.p));
      ctx.fillStyle = st.warm ? "#ff8f74" : "#eeeae1";
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduced) raf = requestAnimationFrame(draw);
  };
  const starObserver = new ResizeObserver(() => { cancelAnimationFrame(raf); size(); draw(performance.now()); });
  starObserver.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  });
}
