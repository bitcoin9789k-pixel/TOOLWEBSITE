export const STYLE_PRESETS = [
  { id: "cinematic-3d", label: "Cinematic 3D", description: "Volumetric light, depth & atmosphere" },
  { id: "cyberpunk", label: "Cyberpunk Neon", description: "Electric city lights & holographic glow" },
  { id: "fantasy-realm", label: "Fantasy Realm", description: "Floating islands, crystals & magic" },
  { id: "pixel-art", label: "Pixel Art", description: "Crisp retro world-building" },
  { id: "isometric", label: "Isometric World", description: "Geometric miniature environments" },
  { id: "neon-wireframe", label: "Neon Wireframe", description: "Futuristic digital geometry" },
] as const;

export const MOOD_PRESETS = [
  { id: "epic", label: "Epic", description: "Dramatic scale and high contrast" },
  { id: "dreamy", label: "Dreamy", description: "Soft mist and ethereal light" },
  { id: "vibrant", label: "Vibrant", description: "Saturated electric color" },
  { id: "dark", label: "Midnight", description: "Obsidian tones and neon accents" },
] as const;

export const ASPECT_RATIOS = [
  { id: "16:9", label: "16:9", width: 1280, height: 720, hint: "Landscape" },
  { id: "1:1", label: "1:1", width: 1000, height: 1000, hint: "Square" },
  { id: "4:3", label: "4:3", width: 1120, height: 840, hint: "Presentation" },
  { id: "9:16", label: "9:16", width: 720, height: 1280, hint: "Portrait" },
] as const;

export const PROMPT_IDEAS = [
  "A glowing crystal citadel floating above emerald waterfalls at twilight",
  "Futuristic neon supercar drifting through a rain-soaked cyberpunk megacity",
  "Luminous neural AI orb suspended inside a cosmic portal surrounded by stars",
  "A colossal ringed planet rising over a serene alien mountain landscape",
  "A heroic titanium mech guardian standing in an electric arena",
  "An enchanted bioluminescent forest filled with glowing mushrooms and fireflies",
];

type Palette = {
  skyTop: string;
  skyBottom: string;
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  haze: string;
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function detectScene(prompt: string, style: string): "space" | "cyber" | "fantasy" | "landscape" | "mech" | "neural" {
  const text = prompt.toLowerCase();
  if (/mech|robot|cyborg|titan|armor/.test(text)) return "mech";
  if (/space|planet|galaxy|nebula|cosmos|astronaut|rocket|starship|orbit/.test(text)) return "space";
  if (/cyber|city|car|race|drift|highway|street|building|skyline|tokyo|megacity/.test(text)) return "cyber";
  if (/fantasy|castle|crystal|magic|dragon|forest|island|waterfall|temple|mystic|citadel/.test(text)) return "fantasy";
  if (/mountain|sunset|sunrise|ocean|lake|desert|valley|nature|landscape|garden/.test(text)) return "landscape";
  if (style === "isometric") return "fantasy";
  return "neural";
}

function getPalette(style: string, mood: string, seed: number): Palette {
  const presets: Record<string, Palette[]> = {
    "cinematic-3d": [
      { skyTop: "#080b22", skyBottom: "#26164d", primary: "#8b5cf6", secondary: "#22d3ee", accent: "#f472b6", highlight: "#fef08a", haze: "#4c1d95" },
      { skyTop: "#061525", skyBottom: "#113d50", primary: "#2dd4bf", secondary: "#60a5fa", accent: "#fbbf24", highlight: "#e0f2fe", haze: "#0f766e" },
      { skyTop: "#13091f", skyBottom: "#46193d", primary: "#f43f5e", secondary: "#a855f7", accent: "#38bdf8", highlight: "#fde68a", haze: "#7e22ce" },
    ],
    cyberpunk: [
      { skyTop: "#060718", skyBottom: "#2b0b47", primary: "#ec4899", secondary: "#22d3ee", accent: "#facc15", highlight: "#f9a8d4", haze: "#6b21a8" },
      { skyTop: "#050b1c", skyBottom: "#152256", primary: "#06b6d4", secondary: "#f43f5e", accent: "#a78bfa", highlight: "#a5f3fc", haze: "#1d4ed8" },
    ],
    "fantasy-realm": [
      { skyTop: "#071326", skyBottom: "#1b4f5c", primary: "#34d399", secondary: "#a78bfa", accent: "#fbbf24", highlight: "#d1fae5", haze: "#0d9488" },
      { skyTop: "#171032", skyBottom: "#54306b", primary: "#c084fc", secondary: "#2dd4bf", accent: "#fb7185", highlight: "#fef3c7", haze: "#6d28d9" },
    ],
    "pixel-art": [
      { skyTop: "#1a103c", skyBottom: "#683178", primary: "#ff6b9d", secondary: "#38e8ff", accent: "#ffe066", highlight: "#fff4c2", haze: "#a855f7" },
      { skyTop: "#0b2538", skyBottom: "#226b6b", primary: "#4ade80", secondary: "#facc15", accent: "#fb7185", highlight: "#ecfccb", haze: "#14b8a6" },
    ],
    isometric: [
      { skyTop: "#131630", skyBottom: "#353b72", primary: "#a78bfa", secondary: "#38bdf8", accent: "#fbbf24", highlight: "#f8fafc", haze: "#6366f1" },
    ],
    "neon-wireframe": [
      { skyTop: "#030814", skyBottom: "#0d1d3d", primary: "#22d3ee", secondary: "#a855f7", accent: "#f43f5e", highlight: "#e0f2fe", haze: "#0284c7" },
    ],
  };

  const styleOptions = presets[style] ?? presets["cinematic-3d"];
  const base = { ...styleOptions[seed % styleOptions.length] };

  if (mood === "dreamy") {
    base.skyTop = "#1d1b4b";
    base.skyBottom = "#6d4b8c";
    base.haze = "#c084fc";
    base.highlight = "#fef9c3";
  } else if (mood === "dark") {
    base.skyTop = "#03050d";
    base.skyBottom = "#14122b";
    base.haze = base.primary;
  } else if (mood === "vibrant") {
    base.accent = "#fde047";
    base.primary = "#ec4899";
    base.secondary = "#22d3ee";
  }

  return base;
}

function buildStars(width: number, height: number, rng: () => number, count: number, highlight: string): string {
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.round(rng() * width);
    const y = Math.round(rng() * height * 0.78);
    const r = (0.7 + rng() * 2.4).toFixed(1);
    const opacity = (0.25 + rng() * 0.7).toFixed(2);
    parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${highlight}" opacity="${opacity}"/>`);
    if (i % 25 === 0) {
      parts.push(`<path d="M${x - 7} ${y}H${x + 7}M${x} ${y - 7}V${y + 7}" stroke="${highlight}" stroke-width="1" opacity="0.55"/>`);
    }
  }
  return parts.join("");
}

function buildNebula(width: number, height: number, rng: () => number, palette: Palette): string {
  const blobs: string[] = [];
  for (let i = 0; i < 9; i++) {
    const cx = Math.round(width * (0.1 + rng() * 0.8));
    const cy = Math.round(height * (0.1 + rng() * 0.55));
    const rx = Math.round(width * (0.12 + rng() * 0.22));
    const ry = Math.round(height * (0.08 + rng() * 0.17));
    const fill = i % 2 === 0 ? palette.primary : palette.secondary;
    blobs.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${(0.08 + rng() * 0.14).toFixed(2)}" filter="url(#softGlow)"/>`);
  }
  return blobs.join("");
}

function buildSpaceScene(width: number, height: number, rng: () => number, palette: Palette): string {
  const cx = Math.round(width * (0.54 + (rng() - 0.5) * 0.12));
  const cy = Math.round(height * 0.38);
  const radius = Math.round(Math.min(width, height) * 0.23);
  const asteroids: string[] = [];
  for (let i = 0; i < 16; i++) {
    const x = Math.round(rng() * width);
    const y = Math.round(height * (0.15 + rng() * 0.72));
    const size = 5 + Math.round(rng() * 18);
    asteroids.push(`<polygon points="${x},${y - size} ${x + size},${y - 2} ${x + size * 0.6},${y + size} ${x - size * 0.7},${y + size * 0.6} ${x - size},${y - size * 0.3}" fill="#1b2445" stroke="${palette.secondary}" stroke-width="1" opacity="0.75"/>`);
  }
  return `
    <g opacity="0.85">
      <ellipse cx="${cx}" cy="${cy + radius * 0.14}" rx="${radius * 1.85}" ry="${radius * 0.42}" transform="rotate(-16 ${cx} ${cy})" fill="none" stroke="${palette.secondary}" stroke-width="${radius * 0.13}" opacity="0.35"/>
      <ellipse cx="${cx}" cy="${cy + radius * 0.14}" rx="${radius * 2.05}" ry="${radius * 0.52}" transform="rotate(-16 ${cx} ${cy})" fill="none" stroke="${palette.accent}" stroke-width="3" opacity="0.8"/>
      <circle cx="${cx}" cy="${cy}" r="${radius * 1.28}" fill="${palette.primary}" opacity="0.2" filter="url(#softGlow)"/>
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="url(#planetGrad)" stroke="${palette.highlight}" stroke-width="2" opacity="0.95"/>
      <path d="M${cx - radius * 0.85} ${cy - radius * 0.1} Q${cx} ${cy - radius * 0.48} ${cx + radius * 0.82} ${cy + radius * 0.12}" fill="none" stroke="${palette.highlight}" stroke-width="5" opacity="0.32"/>
      <path d="M${cx - radius * 0.7} ${cy + radius * 0.42} Q${cx + radius * 0.15} ${cy + radius * 0.08} ${cx + radius * 0.72} ${cy + radius * 0.45}" fill="none" stroke="${palette.secondary}" stroke-width="7" opacity="0.4"/>
    </g>
    ${asteroids.join("")}
    <path d="M0 ${height * 0.83} L${width * 0.12} ${height * 0.7} L${width * 0.25} ${height * 0.79} L${width * 0.4} ${height * 0.65} L${width * 0.56} ${height * 0.82} L${width * 0.72} ${height * 0.69} L${width * 0.86} ${height * 0.76} L${width} ${height * 0.67} V${height} H0 Z" fill="#0c1530" stroke="${palette.secondary}" stroke-opacity="0.45" stroke-width="1.5"/>
    <path d="M0 ${height * 0.91} L${width * 0.18} ${height * 0.78} L${width * 0.34} ${height * 0.87} L${width * 0.53} ${height * 0.76} L${width * 0.74} ${height * 0.88} L${width * 0.91} ${height * 0.79} L${width} ${height * 0.86} V${height} H0 Z" fill="#090f24"/>
    <path d="M${width * 0.14} ${height * 0.72} L${width * 0.29} ${height * 0.66} L${width * 0.37} ${height * 0.71} L${width * 0.2} ${height * 0.77} Z" fill="#14234a" stroke="${palette.secondary}" stroke-width="1.8"/>
    <circle cx="${width * 0.25}" cy="${height * 0.7}" r="4.5" fill="${palette.accent}" filter="url(#neonGlow)"/>
    <path d="M${width * 0.7} ${height * 0.73} L${width * 0.82} ${height * 0.66} L${width * 0.94} ${height * 0.72} L${width * 0.8} ${height * 0.76} Z" fill="#14234a" stroke="${palette.primary}" stroke-width="1.8"/>
    <circle cx="${width * 0.82}" cy="${height * 0.7}" r="4" fill="${palette.secondary}" filter="url(#neonGlow)"/>
  `;
}

function buildCyberScene(width: number, height: number, rng: () => number, palette: Palette): string {
  const buildings: string[] = [];
  const windowMarks: string[] = [];
  const horizon = Math.round(height * 0.68);
  for (let i = 0; i < 26; i++) {
    const bw = Math.round(width / 21 + rng() * (width / 22));
    const bx = Math.round((i / 25) * width - bw * 0.3);
    const bh = Math.round(height * (0.2 + rng() * 0.42));
    const by = horizon - bh;
    buildings.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh + 40}" rx="3" fill="#0b1029" stroke="${i % 3 === 0 ? palette.secondary : "#2a315d"}" stroke-width="1.2"/>`);
    if (i % 4 === 0) buildings.push(`<rect x="${bx + bw * 0.3}" y="${by - 22}" width="${bw * 0.4}" height="22" fill="${palette.primary}" opacity="0.75"/>`);
    for (let wy = by + 18; wy < horizon - 12; wy += 24) {
      for (let wx = bx + 10; wx < bx + bw - 12; wx += 17) {
        if (rng() > 0.47) {
          windowMarks.push(`<rect x="${Math.round(wx)}" y="${Math.round(wy)}" width="6" height="9" rx="1" fill="${rng() > 0.35 ? palette.secondary : palette.accent}" opacity="${(0.35 + rng() * 0.6).toFixed(2)}"/>`);
        }
      }
    }
  }
  const sunX = Math.round(width * 0.52);
  const sunY = Math.round(height * 0.36);
  const sunR = Math.round(Math.min(width, height) * 0.2);
  return `
    <circle cx="${sunX}" cy="${sunY}" r="${sunR * 1.5}" fill="${palette.primary}" opacity="0.22" filter="url(#softGlow)"/>
    <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#sunGrad)" opacity="0.85"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${sunX - sunR}" y="${sunY + i * 8 + 3}" width="${sunR * 2}" height="${2 + i * 1.1}" fill="${palette.skyBottom}" opacity="0.82"/>`).join("")}
    ${buildings.join("")}
    ${windowMarks.join("")}
    <rect x="0" y="${horizon}" width="${width}" height="${height - horizon}" fill="#050918"/>
    <path d="M0 ${horizon + 2} H${width}" stroke="${palette.secondary}" stroke-width="3" opacity="0.85" filter="url(#neonGlow)"/>
    <path d="M${width * 0.12} ${height} L${width * 0.4} ${horizon + 2} M${width * 0.88} ${height} L${width * 0.6} ${horizon + 2}" stroke="${palette.primary}" stroke-width="4" opacity="0.78"/>
    ${Array.from({ length: 9 }, (_, i) => {
      const y = horizon + 18 + Math.pow(i / 8, 1.5) * (height - horizon - 18);
      return `<line x1="0" y1="${Math.round(y)}" x2="${width}" y2="${Math.round(y)}" stroke="${palette.secondary}" stroke-opacity="${(0.12 + i * 0.04).toFixed(2)}" stroke-width="1.5"/>`;
    }).join("")}
    <ellipse cx="${width * 0.5}" cy="${height * 0.85}" rx="${width * 0.22}" ry="${height * 0.045}" fill="${palette.primary}" opacity="0.48" filter="url(#softGlow)"/>
    <path d="M${width * 0.33} ${height * 0.85} L${width * 0.42} ${height * 0.79} L${width * 0.59} ${height * 0.775} L${width * 0.7} ${height * 0.82} L${width * 0.62} ${height * 0.87} L${width * 0.4} ${height * 0.875} Z" fill="#121c3c" stroke="${palette.accent}" stroke-width="2.4"/>
    <path d="M${width * 0.44} ${height * 0.798} L${width * 0.57} ${height * 0.788} L${width * 0.62} ${height * 0.815} L${width * 0.43} ${height * 0.822} Z" fill="${palette.secondary}" fill-opacity="0.62" stroke="${palette.highlight}" stroke-width="1.2"/>
    <line x1="${width * 0.35}" y1="${height * 0.845}" x2="${width * 0.42}" y2="${height * 0.87}" stroke="${palette.secondary}" stroke-width="4" filter="url(#neonGlow)"/>
    <line x1="${width * 0.61}" y1="${height * 0.865}" x2="${width * 0.68}" y2="${height * 0.83}" stroke="${palette.primary}" stroke-width="5" filter="url(#neonGlow)"/>
    <path d="M${width * 0.18} ${height * 0.25} L${width * 0.24} ${height * 0.23} L${width * 0.3} ${height * 0.25} L${width * 0.24} ${height * 0.27} Z" fill="#101b38" stroke="${palette.secondary}" stroke-width="1.3"/>
    <path d="M${width * 0.75} ${height * 0.34} L${width * 0.81} ${height * 0.32} L${width * 0.87} ${height * 0.34} L${width * 0.81} ${height * 0.36} Z" fill="#101b38" stroke="${palette.primary}" stroke-width="1.3"/>
  `;
}

function buildFantasyScene(width: number, height: number, rng: () => number, palette: Palette): string {
  const crystals: string[] = [];
  for (let i = 0; i < 16; i++) {
    const x = Math.round(width * (0.09 + rng() * 0.82));
    const y = Math.round(height * (0.53 + rng() * 0.26));
    const h = Math.round(24 + rng() * 72);
    const w = Math.round(10 + rng() * 18);
    const fill = i % 3 === 0 ? palette.primary : palette.secondary;
    crystals.push(`<g><polygon points="${x},${y - h} ${x + w},${y - h * 0.25} ${x + w * 0.55},${y + 8} ${x - w * 0.65},${y + 8} ${x - w},${y - h * 0.3}" fill="${fill}" stroke="${palette.highlight}" stroke-width="1.3" opacity="0.88" filter="url(#neonGlow)"/><line x1="${x}" y1="${y - h}" x2="${x}" y2="${y + 6}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1"/></g>`);
  }
  const distantIslands = [
    { x: width * 0.18, y: height * 0.4, rx: 75, ry: 17 },
    { x: width * 0.82, y: height * 0.36, rx: 85, ry: 19 },
  ].map((island, index) => {
    const s = Math.min(width, height) / 900;
    return `<g opacity="0.82">
      <ellipse cx="${island.x}" cy="${island.y}" rx="${island.rx * s}" ry="${island.ry * s}" fill="#1e3551" stroke="${index === 0 ? palette.secondary : palette.primary}" stroke-width="1.5"/>
      <polygon points="${island.x - island.rx * 0.9 * s},${island.y} ${island.x + island.rx * 0.9 * s},${island.y} ${island.x + island.rx * 0.28 * s},${island.y + 66 * s} ${island.x - island.rx * 0.2 * s},${island.y + 78 * s}" fill="#111d35" stroke="${palette.secondary}" stroke-opacity="0.4"/>
      <rect x="${island.x - 16 * s}" y="${island.y - 54 * s}" width="${32 * s}" height="${54 * s}" fill="#273456" stroke="${palette.accent}" stroke-width="1.3"/>
      <polygon points="${island.x - 24 * s},${island.y - 54 * s} ${island.x},${island.y - 94 * s} ${island.x + 24 * s},${island.y - 54 * s}" fill="${index === 0 ? palette.secondary : palette.primary}" opacity="0.85"/>
      <path d="M${island.x + 22 * s} ${island.y + 44 * s} Q${island.x + 32 * s} ${island.y + 120 * s} ${island.x + 12 * s} ${height}" fill="none" stroke="${palette.secondary}" stroke-width="${4 * s}" opacity="0.45" filter="url(#softGlow)"/>
    </g>`;
  }).join("");
  const templeX = Math.round(width * 0.5);
  const templeY = Math.round(height * 0.44);
  const s = Math.min(width, height) / 900;
  const trees = [-175, -135, 140, 178].map((offset, index) => `
    <polygon points="${templeX + offset * s},${templeY + 112 * s} ${templeX + (offset - 18) * s},${templeY + (52 + (index % 2) * 15) * s} ${templeX + (offset + 18) * s},${templeY + (52 + (index % 2) * 15) * s}" fill="${index % 2 === 0 ? "#1d7a6e" : "#285f78"}" stroke="${palette.primary}" stroke-width="1.2"/>
  `).join("");
  return `
    <path d="M0 ${height * 0.18} Q${width * 0.3} ${height * 0.04} ${width * 0.62} ${height * 0.2} T${width} ${height * 0.12}" fill="none" stroke="${palette.secondary}" stroke-width="${22 * s}" opacity="0.14" filter="url(#softGlow)"/>
    <circle cx="${Math.round(width * 0.72)}" cy="${Math.round(height * 0.22)}" r="${Math.round(110 * s)}" fill="${palette.highlight}" opacity="0.42" filter="url(#softGlow)"/>
    <circle cx="${Math.round(width * 0.72)}" cy="${Math.round(height * 0.22)}" r="${Math.round(56 * s)}" fill="${palette.highlight}" opacity="0.92"/>
    <circle cx="${Math.round(width * 0.72)}" cy="${Math.round(height * 0.22)}" r="${Math.round(72 * s)}" fill="none" stroke="${palette.highlight}" stroke-opacity="0.35" stroke-width="2"/>
    <path d="M0 ${height * 0.69} L${width * 0.14} ${height * 0.48} L${width * 0.28} ${height * 0.64} L${width * 0.44} ${height * 0.42} L${width * 0.64} ${height * 0.61} L${width * 0.82} ${height * 0.46} L${width} ${height * 0.64} V${height} H0 Z" fill="#0e2035" opacity="0.82"/>
    <path d="M0 ${height * 0.74} L${width * 0.2} ${height * 0.58} L${width * 0.38} ${height * 0.7} L${width * 0.58} ${height * 0.56} L${width * 0.78} ${height * 0.69} L${width} ${height * 0.59} V${height} H0 Z" fill="#102d3b" opacity="0.72"/>
    ${distantIslands}
    <ellipse cx="${templeX}" cy="${templeY + 132 * s}" rx="${290 * s}" ry="${42 * s}" fill="${palette.secondary}" opacity="0.22" filter="url(#softGlow)"/>
    <ellipse cx="${templeX}" cy="${templeY + 126 * s}" rx="${265 * s}" ry="${52 * s}" fill="#102238" stroke="${palette.primary}" stroke-width="2.2"/>
    <polygon points="${templeX - 245 * s},${templeY + 118 * s} ${templeX + 245 * s},${templeY + 118 * s} ${templeX + 155 * s},${templeY + 238 * s} ${templeX + 24 * s},${templeY + 300 * s} ${templeX - 175 * s},${templeY + 225 * s}" fill="#17263e" stroke="${palette.secondary}" stroke-width="2"/>
    <path d="M${templeX - 40 * s} ${templeY + 238 * s} Q${templeX - 64 * s} ${height * 0.86} ${templeX - 118 * s} ${height}" fill="none" stroke="${palette.secondary}" stroke-width="${18 * s}" opacity="0.48" filter="url(#softGlow)"/>
    <path d="M${templeX + 54 * s} ${templeY + 220 * s} Q${templeX + 78 * s} ${height * 0.85} ${templeX + 135 * s} ${height}" fill="none" stroke="${palette.primary}" stroke-width="${13 * s}" opacity="0.4" filter="url(#softGlow)"/>
    ${trees}
    <rect x="${templeX - 145 * s}" y="${templeY - 48 * s}" width="${42 * s}" height="${166 * s}" fill="#1e2b4d" stroke="${palette.accent}" stroke-width="1.6"/>
    <polygon points="${templeX - 160 * s},${templeY - 48 * s} ${templeX - 124 * s},${templeY - 114 * s} ${templeX - 88 * s},${templeY - 48 * s}" fill="#2d3e72" stroke="${palette.secondary}" stroke-width="1.5"/>
    <rect x="${templeX + 103 * s}" y="${templeY - 48 * s}" width="${42 * s}" height="${166 * s}" fill="#1e2b4d" stroke="${palette.accent}" stroke-width="1.6"/>
    <polygon points="${templeX + 88 * s},${templeY - 48 * s} ${templeX + 124 * s},${templeY - 114 * s} ${templeX + 160 * s},${templeY - 48 * s}" fill="#2d3e72" stroke="${palette.secondary}" stroke-width="1.5"/>
    <rect x="${templeX - 88 * s}" y="${templeY - 18 * s}" width="${176 * s}" height="${136 * s}" rx="6" fill="#20274c" stroke="${palette.accent}" stroke-width="2"/>
    <rect x="${templeX - 66 * s}" y="${templeY + 10 * s}" width="${24 * s}" height="${74 * s}" rx="${12 * s}" fill="${palette.secondary}" opacity="0.7"/>
    <rect x="${templeX + 42 * s}" y="${templeY + 10 * s}" width="${24 * s}" height="${74 * s}" rx="${12 * s}" fill="${palette.secondary}" opacity="0.7"/>
    <polygon points="${templeX - 115 * s},${templeY - 18 * s} ${templeX},${templeY - 125 * s} ${templeX + 115 * s},${templeY - 18 * s}" fill="#2a3163" stroke="${palette.primary}" stroke-width="2"/>
    <rect x="${templeX - 28 * s}" y="${templeY + 28 * s}" width="${56 * s}" height="${90 * s}" rx="${28 * s}" fill="${palette.primary}" opacity="0.85" filter="url(#neonGlow)"/>
    <polygon points="${templeX - 38 * s},${templeY + 18 * s} ${templeX},${templeY - 76 * s} ${templeX + 38 * s},${templeY + 18 * s}" fill="${palette.secondary}" opacity="0.9" filter="url(#neonGlow)"/>
    <ellipse cx="${width * 0.5}" cy="${height * 0.84}" rx="${width * 0.46}" ry="${height * 0.08}" fill="${palette.secondary}" opacity="0.15" filter="url(#softGlow)"/>
    ${crystals.join("")}
  `;
}

function buildLandscapeScene(width: number, height: number, rng: () => number, palette: Palette): string {
  const layers: string[] = [];
  const colors = ["#1e214c", "#182c4e", "#13394a", "#0e2836"];
  for (let layer = 0; layer < 4; layer++) {
    const baseY = height * (0.49 + layer * 0.1);
    const points: string[] = [`0,${height}`];
    for (let i = 0; i <= 14; i++) {
      const x = Math.round((i / 14) * width);
      const peak = Math.sin(i * (1.4 + layer * 0.3) + layer) * height * (0.08 - layer * 0.01) + (rng() - 0.5) * height * 0.07;
      points.push(`${x},${Math.round(baseY + peak)}`);
    }
    points.push(`${width},${height}`);
    layers.push(`<polygon points="${points.join(" ")}" fill="${colors[layer]}" stroke="${layer % 2 === 0 ? palette.secondary : palette.primary}" stroke-opacity="0.28" stroke-width="1.5"/>`);
  }
  const sunX = Math.round(width * 0.58);
  const sunY = Math.round(height * 0.32);
  const sunR = Math.round(Math.min(width, height) * 0.15);
  return `
    <circle cx="${sunX}" cy="${sunY}" r="${sunR * 1.9}" fill="${palette.accent}" opacity="0.25" filter="url(#softGlow)"/>
    <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#sunGrad)"/>
    ${layers.join("")}
    <rect x="0" y="${Math.round(height * 0.8)}" width="${width}" height="${Math.round(height * 0.2)}" fill="#061421" opacity="0.82"/>
    ${Array.from({ length: 14 }, (_, i) => {
      const y = Math.round(height * (0.82 + i * 0.013));
      const w = Math.round(width * (0.14 + rng() * 0.24));
      const x = Math.round(sunX - w / 2 + (rng() - 0.5) * 35);
      return `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${i % 2 === 0 ? palette.highlight : palette.secondary}" opacity="${(0.55 - i * 0.025).toFixed(2)}"/>`;
    }).join("")}
  `;
}

function buildMechScene(width: number, height: number, palette: Palette): string {
  const cx = width * 0.5;
  const cy = height * 0.52;
  const s = Math.min(width, height) / 850;
  return `
    <ellipse cx="${cx}" cy="${height * 0.82}" rx="${width * 0.3}" ry="${height * 0.07}" fill="${palette.primary}" opacity="0.32" filter="url(#softGlow)"/>
    <ellipse cx="${cx}" cy="${height * 0.82}" rx="${width * 0.26}" ry="${height * 0.055}" fill="none" stroke="${palette.secondary}" stroke-width="3" opacity="0.8"/>
    <circle cx="${cx}" cy="${cy - 75 * s}" r="${195 * s}" fill="${palette.primary}" opacity="0.2" filter="url(#softGlow)"/>
    <g transform="translate(${cx},${cy}) scale(${s.toFixed(3)})">
      <polygon points="-132,-115 -208,-10 -165,42 -112,-25" fill="#18233e" stroke="${palette.secondary}" stroke-width="3"/>
      <polygon points="132,-115 208,-10 165,42 112,-25" fill="#18233e" stroke="${palette.secondary}" stroke-width="3"/>
      <polygon points="-100,-148 100,-148 145,-35 95,96 -95,96 -145,-35" fill="#1c2746" stroke="${palette.highlight}" stroke-width="3"/>
      <polygon points="-55,-210 55,-210 78,-145 -78,-145" fill="#28355a" stroke="${palette.primary}" stroke-width="3"/>
      <polygon points="-46,-182 46,-182 54,-158 -54,-158" fill="${palette.secondary}" filter="url(#neonGlow)"/>
      <circle cx="0" cy="-22" r="42" fill="${palette.primary}" filter="url(#neonGlow)"/>
      <circle cx="0" cy="-22" r="21" fill="${palette.highlight}"/>
      <polygon points="-92,96 -22,96 -38,228 -118,228" fill="#15213a" stroke="${palette.primary}" stroke-width="2.5"/>
      <polygon points="22,96 92,96 118,228 38,228" fill="#15213a" stroke="${palette.primary}" stroke-width="2.5"/>
      <line x1="-210" y1="35" x2="-110" y2="-55" stroke="${palette.accent}" stroke-width="5" filter="url(#neonGlow)"/>
      <line x1="210" y1="35" x2="110" y2="-55" stroke="${palette.accent}" stroke-width="5" filter="url(#neonGlow)"/>
    </g>
  `;
}

function buildNeuralScene(width: number, height: number, rng: () => number, palette: Palette): string {
  const cx = width * 0.5;
  const cy = height * 0.46;
  const radius = Math.min(width, height) * 0.27;
  const nodes: { x: number; y: number }[] = [];
  for (let i = 0; i < 34; i++) {
    const angle = rng() * Math.PI * 2;
    const r = radius * (0.35 + rng() * 0.9);
    nodes.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r * 0.78 });
  }
  const connections: string[] = [];
  nodes.forEach((node, i) => {
    const nearest = [...nodes].sort((a, b) => Math.hypot(a.x - node.x, a.y - node.y) - Math.hypot(b.x - node.x, b.y - node.y))[1];
    if (nearest) {
      connections.push(`<line x1="${node.x.toFixed(1)}" y1="${node.y.toFixed(1)}" x2="${nearest.x.toFixed(1)}" y2="${nearest.y.toFixed(1)}" stroke="${i % 2 === 0 ? palette.secondary : palette.primary}" stroke-width="1.4" opacity="0.42"/>`);
    }
    connections.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${node.x.toFixed(1)}" y2="${node.y.toFixed(1)}" stroke="${palette.primary}" stroke-width="0.8" opacity="0.18"/>`);
  });
  const geodesic = [-0.65, -0.3, 0, 0.3, 0.65].map((ratio) => {
    const ry = Math.abs(radius * 0.62 * Math.sqrt(1 - ratio * ratio));
    return `<ellipse cx="${cx}" cy="${cy}" rx="${radius * 0.62}" ry="${ry.toFixed(1)}" fill="none" stroke="${palette.highlight}" stroke-opacity="0.3" stroke-width="1"/>`;
  }).join("");
  return `
    <path d="M${width * 0.08} ${height * 0.73} Q${width * 0.5} ${height * 0.6} ${width * 0.92} ${height * 0.73}" fill="none" stroke="${palette.secondary}" stroke-width="2" opacity="0.45"/>
    <rect x="${width * 0.06}" y="${height * 0.14}" width="${width * 0.18}" height="${height * 0.22}" rx="9" fill="#07142c" fill-opacity="0.65" stroke="${palette.secondary}" stroke-opacity="0.65"/>
    <rect x="${width * 0.76}" y="${height * 0.62}" width="${width * 0.18}" height="${height * 0.2}" rx="9" fill="#07142c" fill-opacity="0.65" stroke="${palette.primary}" stroke-opacity="0.65"/>
    <line x1="${width * 0.08}" y1="${height * 0.21}" x2="${width * 0.2}" y2="${height * 0.21}" stroke="${palette.secondary}" stroke-width="3" opacity="0.85"/>
    <line x1="${width * 0.08}" y1="${height * 0.26}" x2="${width * 0.17}" y2="${height * 0.26}" stroke="${palette.highlight}" stroke-width="1.5" opacity="0.55"/>
    <line x1="${width * 0.78}" y1="${height * 0.69}" x2="${width * 0.91}" y2="${height * 0.69}" stroke="${palette.primary}" stroke-width="3" opacity="0.85"/>
    <line x1="${width * 0.78}" y1="${height * 0.74}" x2="${width * 0.87}" y2="${height * 0.74}" stroke="${palette.highlight}" stroke-width="1.5" opacity="0.55"/>
    <circle cx="${cx}" cy="${cy}" r="${radius * 1.25}" fill="${palette.primary}" opacity="0.24" filter="url(#softGlow)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${radius * 1.17}" ry="${radius * 0.38}" transform="rotate(-24 ${cx} ${cy})" fill="none" stroke="${palette.secondary}" stroke-width="3" opacity="0.78"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${radius * 1.17}" ry="${radius * 0.38}" transform="rotate(28 ${cx} ${cy})" fill="none" stroke="${palette.accent}" stroke-width="2.5" opacity="0.76"/>
    <circle cx="${cx}" cy="${cy}" r="${radius * 0.62}" fill="url(#orbGrad)" stroke="${palette.highlight}" stroke-width="2" opacity="0.92"/>
    ${geodesic}
    ${connections.join("")}
    ${nodes.map((node, i) => `<circle cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${i % 6 === 0 ? 4.5 : 2.5}" fill="${i % 3 === 0 ? palette.accent : palette.highlight}" opacity="${i % 6 === 0 ? 0.95 : 0.72}" ${i % 6 === 0 ? 'filter="url(#neonGlow)"' : ""}/>`).join("")}
    <circle cx="${cx}" cy="${cy}" r="${radius * 0.25}" fill="${palette.highlight}" opacity="0.86" filter="url(#neonGlow)"/>
  `;
}

function buildStyleOverlay(style: string, width: number, height: number, rng: () => number, palette: Palette): string {
  if (style === "pixel-art") {
    const pixels: string[] = [];
    for (let i = 0; i < 90; i++) {
      const x = Math.floor((rng() * width) / 16) * 16;
      const y = Math.floor((rng() * height) / 16) * 16;
      pixels.push(`<rect x="${x}" y="${y}" width="16" height="16" fill="${i % 2 === 0 ? palette.primary : palette.secondary}" opacity="${(0.06 + rng() * 0.16).toFixed(2)}"/>`);
    }
    return `<rect width="${width}" height="${height}" fill="url(#pixelGrid)" opacity="0.45"/>${pixels.join("")}`;
  }
  if (style === "neon-wireframe") {
    const lines: string[] = [];
    for (let i = 0; i < 18; i++) {
      const x1 = Math.round(rng() * width);
      const y1 = Math.round(rng() * height);
      const x2 = x1 + Math.round((rng() - 0.5) * width * 0.45);
      const y2 = y1 + Math.round((rng() - 0.5) * height * 0.45);
      lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 === 0 ? palette.secondary : palette.primary}" stroke-width="1.5" opacity="0.5"/>`);
    }
    return `<rect width="${width}" height="${height}" fill="url(#gridPattern)" opacity="0.28"/>${lines.join("")}`;
  }
  if (style === "cyberpunk") {
    return `
      <rect width="${width}" height="${height}" fill="url(#scanlines)" opacity="0.25"/>
      <rect x="${width * 0.06}" y="${height * 0.12}" width="${width * 0.16}" height="${height * 0.09}" rx="6" fill="#060b20" fill-opacity="0.55" stroke="${palette.secondary}" stroke-width="1.5"/>
      <rect x="${width * 0.78}" y="${height * 0.18}" width="${width * 0.16}" height="${height * 0.09}" rx="6" fill="#060b20" fill-opacity="0.55" stroke="${palette.primary}" stroke-width="1.5"/>
      <line x1="${width * 0.08}" y1="${height * 0.165}" x2="${width * 0.19}" y2="${height * 0.165}" stroke="${palette.secondary}" stroke-width="3"/>
      <line x1="${width * 0.8}" y1="${height * 0.225}" x2="${width * 0.91}" y2="${height * 0.225}" stroke="${palette.primary}" stroke-width="3"/>
    `;
  }
  if (style === "isometric") {
    return `<path d="M${width * 0.08} ${height * 0.16} L${width * 0.18} ${height * 0.1} L${width * 0.25} ${height * 0.16} L${width * 0.15} ${height * 0.22} Z" fill="${palette.secondary}" opacity="0.28" stroke="${palette.highlight}" stroke-width="1.5"/>
      <path d="M${width * 0.75} ${height * 0.72} L${width * 0.87} ${height * 0.65} L${width * 0.94} ${height * 0.71} L${width * 0.82} ${height * 0.78} Z" fill="${palette.primary}" opacity="0.3" stroke="${palette.highlight}" stroke-width="1.5"/>`;
  }
  return "";
}

export function generateArtworkSvg(input: {
  prompt: string;
  style: string;
  mood: string;
  aspectRatio: string;
  seed: number;
  variation?: number;
}): string {
  const ratio = ASPECT_RATIOS.find((r) => r.id === input.aspectRatio) ?? ASPECT_RATIOS[0];
  const { width, height } = ratio;
  const variation = input.variation ?? 0;
  const effectiveSeed = hashString(`${input.prompt}|${input.style}|${input.mood}|${input.seed}|${variation}`);
  const rng = createRng(effectiveSeed);
  const palette = getPalette(input.style, input.mood, effectiveSeed % 7);
  const scene = detectScene(input.prompt, input.style);
  const sceneMarkup =
    scene === "space"
      ? buildSpaceScene(width, height, rng, palette)
      : scene === "cyber"
      ? buildCyberScene(width, height, rng, palette)
      : scene === "fantasy"
      ? buildFantasyScene(width, height, rng, palette)
      : scene === "landscape"
      ? buildLandscapeScene(width, height, rng, palette)
      : scene === "mech"
      ? buildMechScene(width, height, palette)
      : buildNeuralScene(width, height, rng, palette);

  const stars = buildStars(width, height, rng, 120, palette.highlight);
  const nebula = buildNebula(width, height, rng, palette);
  const overlay = buildStyleOverlay(input.style, width, height, rng, palette);
  const id = effectiveSeed.toString(36);
  const title = escapeXml(input.prompt.slice(0, 90));
  const lightStreaks = Array.from({ length: 8 }, (_, i) => {
    const x = Math.round(rng() * width);
    const y = Math.round(rng() * height * 0.7);
    const len = Math.round(width * (0.1 + rng() * 0.2));
    return `<line x1="${x}" y1="${y}" x2="${x + len}" y2="${y - Math.round(len * 0.25)}" stroke="${i % 2 === 0 ? palette.secondary : palette.accent}" stroke-width="${1 + rng() * 2}" opacity="0.24"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
    <title>${title}</title>
    <defs>
      <linearGradient id="sky${id}" x1="0" y1="0" x2="0.65" y2="1">
        <stop offset="0%" stop-color="${palette.skyTop}"/>
        <stop offset="61%" stop-color="${palette.skyBottom}"/>
        <stop offset="100%" stop-color="#050816"/>
      </linearGradient>
      <radialGradient id="planetGrad" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="35%" stop-color="${palette.primary}"/>
        <stop offset="76%" stop-color="${palette.haze}"/>
        <stop offset="100%" stop-color="#0b1028"/>
      </radialGradient>
      <radialGradient id="orbGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="38%" stop-color="${palette.primary}"/>
        <stop offset="82%" stop-color="${palette.haze}"/>
        <stop offset="100%" stop-color="#0b0f2a"/>
      </radialGradient>
      <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="52%" stop-color="${palette.accent}"/>
        <stop offset="100%" stop-color="${palette.primary}"/>
      </linearGradient>
      <radialGradient id="vignette" cx="50%" cy="45%" r="70%">
        <stop offset="45%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#02040d" stop-opacity="0.7"/>
      </radialGradient>
      <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="32"/></filter>
      <filter id="neonGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <pattern id="pixelGrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${palette.highlight}" stroke-width="1" stroke-opacity="0.2"/></pattern>
      <pattern id="gridPattern" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="${palette.secondary}" stroke-width="1" stroke-opacity="0.28"/></pattern>
      <pattern id="scanlines" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="2" fill="${palette.secondary}" opacity="0.16"/></pattern>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#sky${id})"/>
    ${nebula}
    ${stars}
    ${lightStreaks}
    ${sceneMarkup}
    ${overlay}
    <rect width="${width}" height="${height}" fill="url(#vignette)"/>
    <rect x="14" y="14" width="${width - 28}" height="${height - 28}" rx="14" fill="none" stroke="${palette.highlight}" stroke-opacity="0.16" stroke-width="1.5"/>
  </svg>`;
}
