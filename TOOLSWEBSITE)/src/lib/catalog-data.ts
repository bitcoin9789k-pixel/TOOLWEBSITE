import type { NewCatalogItem } from "@/db/schema";

export const TOOL_CATEGORIES = [
  { name: "AI Image & Art", icon: "Sparkles", color: "#a78bfa", description: "Image synthesis, concept art, icons, 3D textures and visual AI." },
  { name: "Design & Creative", icon: "Palette", color: "#f472b6", description: "Color systems, brand kits, vector logos and UI design." },
  { name: "Developer Tools", icon: "Code2", color: "#38bdf8", description: "Code generators, API playgrounds, formatters and debugging." },
  { name: "Productivity", icon: "Zap", color: "#34d399", description: "Workflow automation, planning, notes and focus tools." },
  { name: "Audio & Video", icon: "Music2", color: "#fb7185", description: "Sound design, voice synthesis, editing and motion graphics." },
  { name: "Marketing & SEO", icon: "TrendingUp", color: "#fbbf24", description: "Keyword analysis, copywriting, social content and growth." },
  { name: "Data & Analytics", icon: "BarChart3", color: "#2dd4bf", description: "Visualization, metrics, forecasting and data transformation." },
  { name: "Business & Finance", icon: "Briefcase", color: "#818cf8", description: "Planning, budgeting, pitching and operations utilities." },
  { name: "Education & Learning", icon: "GraduationCap", color: "#4ade80", description: "Interactive study aids, flashcards and knowledge maps." },
  { name: "Writing & Content", icon: "PenTool", color: "#e879f9", description: "Prompt engineering, summarization and editorial assistants." },
  { name: "3D & WebGL", icon: "Box", color: "#22d3ee", description: "3D shape studios, geometry labs and browser rendering." },
  { name: "Automation & Code", icon: "Workflow", color: "#60a5fa", description: "No-code workflows, generators and developer pipelines." },
] as const;

export const GAME_CATEGORIES = [
  { name: "3D Racing", icon: "Gauge", color: "#f472b6", description: "High-speed neon racing, drifting and futuristic tracks." },
  { name: "3D Adventure", icon: "Compass", color: "#34d399", description: "Explore floating islands, crystal worlds and ancient ruins." },
  { name: "3D Sci-Fi", icon: "Rocket", color: "#38bdf8", description: "Space combat, starfighters and cosmic exploration." },
  { name: "3D Strategy", icon: "Castle", color: "#fbbf24", description: "Build cities, manage islands and command futuristic worlds." },
  { name: "3D Action", icon: "Crosshair", color: "#fb7185", description: "Mech battles, reflex challenges and neon arenas." },
  { name: "3D Fantasy", icon: "Gem", color: "#a78bfa", description: "Enchanted crystals, magical realms and glowing forests." },
  { name: "3D Puzzle", icon: "Puzzle", color: "#2dd4bf", description: "Spatial challenges, pattern collecting and logic worlds." },
  { name: "3D Simulation", icon: "Layers", color: "#60a5fa", description: "World builders, habitat simulators and creative sandboxes." },
  { name: "3D Arcade", icon: "Gamepad2", color: "#e879f9", description: "Fast browser arcade games with instant 3D action." },
  { name: "3D Survival", icon: "Shield", color: "#f97316", description: "Arena defense, shield runs and survival missions." },
] as const;

export const ALL_CATEGORIES = [...TOOL_CATEGORIES, ...GAME_CATEGORIES];

export const ART_IMAGES = {
  hero: "/images/hero-portal.png",
  drift: "/images/neon-drift.png",
  crystal: "/images/crystal-realm.png",
  cosmic: "/images/cosmic-arena.png",
  terra: "/images/terra-builder.png",
  forest: "/images/neon-forest.png",
  ai: "/images/ai-studio.png",
  mech: "/images/mech-arena.png",
};

type CuratedInput = {
  name: string;
  type: "tool" | "game";
  category: string;
  subcategory: string;
  description: string;
  details: string;
  features: string[];
  tags: string[];
  image: string;
  accent: string;
  engine: string;
  pricing?: string;
  difficulty?: string;
  rating?: number;
  plays?: number;
  isNew?: boolean;
};

const curatedInputs: CuratedInput[] = [
  // Flagship 3D Games
  {
    name: "Neon Drift Velocity 3D",
    type: "game",
    category: "3D Racing",
    subcategory: "Cyberpunk Drift",
    description: "Drift through a glowing cyber tunnel, dodge energy barriers, and beat your high score in real-time WebGL 3D.",
    details: "Take the wheel of a neon hypercar on an elevated futuristic highway. Steer with arrow keys, A/D, or touch controls, collect boost orbs, and survive accelerating traffic. Built to run directly in your browser with zero downloads.",
    features: ["Real-time Three.js 3D highway", "Keyboard and mobile touch controls", "Shield system, speed boost and live score", "Instant restart with local best score"],
    tags: ["3D racing", "cyberpunk", "drift", "WebGL", "browser game"],
    image: ART_IMAGES.drift,
    accent: "#ec4899",
    engine: "neon-drift",
    difficulty: "Medium",
    rating: 4.9,
    plays: 98420,
  },
  {
    name: "Crystal Realm Quest 3D",
    type: "game",
    category: "3D Adventure",
    subcategory: "Crystal Exploration",
    description: "Explore a floating fantasy island in 3D, gather luminous crystals, and evade guardian orbs before time runs out.",
    details: "Navigate an ancient sky temple suspended above the clouds. Collect radiant crystals to extend your timer and rack up points while dodging patrolling shadow drones.",
    features: ["Explorable floating 3D world", "Collectible glowing crystals", "Patrolling hazard orbs", "60-second arcade challenge"],
    tags: ["3D adventure", "fantasy", "crystals", "island", "exploration"],
    image: ART_IMAGES.crystal,
    accent: "#2dd4bf",
    engine: "crystal-realm",
    difficulty: "Easy",
    rating: 4.9,
    plays: 86210,
  },
  {
    name: "Cosmic Blaster Nebula 3D",
    type: "game",
    category: "3D Sci-Fi",
    subcategory: "Space Combat",
    description: "Pilot an interstellar starfighter through asteroid fields and blast incoming drone fleets in 3D space.",
    details: "Take command of a glowing starfighter with full 2D movement inside a 3D starfield. Press Space or click Fire to launch plasma bolts, destroy waves of enemy ships, and protect your shields.",
    features: ["3D starfighter combat arena", "Spacebar and on-screen firing controls", "Progressive enemy waves", "Shield, score and high-score tracking"],
    tags: ["3D space", "shooter", "starfighter", "sci-fi", "arcade"],
    image: ART_IMAGES.cosmic,
    accent: "#38bdf8",
    engine: "cosmic-blaster",
    difficulty: "Medium",
    rating: 4.8,
    plays: 79450,
  },
  {
    name: "Terra Sky Builder 3D",
    type: "game",
    category: "3D Strategy",
    subcategory: "Island City Builder",
    description: "Design a floating 3D city above the clouds. Place towers, parks, crystal spires and glowing pathways.",
    details: "Build your own sky metropolis on an isometric floating island. Select a structure tool and click cells on the 3D grid, drag to orbit the camera, and watch your settlement grow in real time.",
    features: ["Interactive 3D building grid", "Five structure types including towers and parks", "Orbit camera and instant reset", "Live population and energy score"],
    tags: ["3D builder", "city", "strategy", "island", "sandbox"],
    image: ART_IMAGES.terra,
    accent: "#fbbf24",
    engine: "terra-builder",
    difficulty: "Easy",
    rating: 4.9,
    plays: 92340,
  },
  {
    name: "Mech Arena Titan 3D",
    type: "game",
    category: "3D Action",
    subcategory: "Mech Combat",
    description: "Command a titanium battle mech inside a neon arena. Strafe, aim and fire plasma pulses at hostile bots.",
    details: "Enter a futuristic combat coliseum with a third-person 3D perspective. Move your mech with WASD or arrow keys, aim by moving the mouse or using touch controls, and fire energy blasts while dodging hostile bots.",
    features: ["Third-person 3D arena combat", "Responsive WASD and touch movement", "Enemy bots with destructible shields", "Live combat telemetry and best score"],
    tags: ["3D mech", "action", "robot", "arena", "shooter"],
    image: ART_IMAGES.mech,
    accent: "#f97316",
    engine: "mech-arena",
    difficulty: "Hard",
    rating: 4.8,
    plays: 64100,
  },
  {
    name: "Bioluminescent Forest Runner 3D",
    type: "game",
    category: "3D Fantasy",
    subcategory: "Mystic Trail",
    description: "Race across glowing forest bridges, dodge shadow orbs and gather enchanted crystals in a luminous realm.",
    details: "A fast-paced 3D adventure across a magical glowing forest. Collect crystals for bonus points while dynamic hazards test your reflexes.",
    features: ["Glowing enchanted 3D environment", "Timed crystal collection", "Moving shadow hazards", "Instant browser launch"],
    tags: ["forest", "magic", "3D runner", "fantasy"],
    image: ART_IMAGES.forest,
    accent: "#10b981",
    engine: "forest-runner",
    difficulty: "Medium",
    rating: 4.7,
    plays: 51300,
  },
  {
    name: "Solaris Hyperlap 3D",
    type: "game",
    category: "3D Racing",
    subcategory: "Futuristic Circuit",
    description: "Push a solar-powered hypercar through high-speed neon checkpoints and weaving traffic.",
    details: "Designed for speed lovers, Solaris Hyperlap pairs responsive lane steering with escalating velocity and glowing cyber architecture.",
    features: ["Progressive speed phases", "Three-shield safety system", "Neon tunnel visuals", "High-score tracking"],
    tags: ["racing", "car", "speed", "3D"],
    image: ART_IMAGES.drift,
    accent: "#f43f5e",
    engine: "neon-drift",
    difficulty: "Medium",
    rating: 4.7,
    plays: 46800,
  },
  {
    name: "Aether drifting Isles 3D",
    type: "game",
    category: "3D Puzzle",
    subcategory: "Spatial Discovery",
    description: "Collect scattered aether crystals across a floating sky sanctuary while avoiding roaming energy spheres.",
    details: "A relaxed yet engaging spatial puzzle adventure set above the clouds. Plan your route, collect all glowing shards, and master the island layout.",
    features: ["Spatial route planning", "Collectible crystal clusters", "Roaming hazard spheres", "Smooth 3D controls"],
    tags: ["puzzle", "sky island", "3D", "crystals"],
    image: ART_IMAGES.crystal,
    accent: "#a78bfa",
    engine: "crystal-realm",
    difficulty: "Easy",
    rating: 4.6,
    plays: 38700,
  },
  {
    name: "Starbound Vanguard 3D",
    type: "game",
    category: "3D Sci-Fi",
    subcategory: "Starfighter Mission",
    description: "Defend the outer nebula corridor against waves of autonomous drones in a cinematic 3D starfield.",
    details: "Pilot a precision starfighter and clear escalating space waves. Collect points from enemy intercepts and track your best mission performance.",
    features: ["Waves of enemy spacecraft", "Plasma cannon controls", "3D depth starfield", "Shield telemetry"],
    tags: ["sci-fi", "space", "shooter", "3D"],
    image: ART_IMAGES.cosmic,
    accent: "#60a5fa",
    engine: "cosmic-blaster",
    difficulty: "Hard",
    rating: 4.8,
    plays: 55900,
  },
  {
    name: "Skyline Metropolis 3D",
    type: "game",
    category: "3D Simulation",
    subcategory: "City Sandbox",
    description: "Craft a custom floating city with skyscrapers, parks and luminous crystal towers in an interactive 3D sandbox.",
    details: "Experiment with urban planning on a floating 3D plot. Place multiple building types, rotate your view, and grow a futuristic skyline.",
    features: ["Click-to-build 3D grid", "Orbitable camera", "Multiple architecture styles", "Live city score"],
    tags: ["simulation", "city builder", "3D", "creative"],
    image: ART_IMAGES.terra,
    accent: "#f59e0b",
    engine: "terra-builder",
    difficulty: "Easy",
    rating: 4.7,
    plays: 42700,
  },
  {
    name: "Iron Pulse Coliseum 3D",
    type: "game",
    category: "3D Survival",
    subcategory: "Arena Defense",
    description: "Hold the neon coliseum against relentless robotic enemies using plasma bursts and agile movement.",
    details: "A tactical 3D survival arena where quick movement and accurate fire keep your mech operational through waves of hostile drones.",
    features: ["Arena survival mechanics", "Enemy drone AI", "Mobile controls supported", "Best-score tracking"],
    tags: ["survival", "arena", "mech", "3D action"],
    image: ART_IMAGES.mech,
    accent: "#ef4444",
    engine: "mech-arena",
    difficulty: "Hard",
    rating: 4.7,
    plays: 39100,
  },
  {
    name: "Shadow Grove Expedition 3D",
    type: "game",
    category: "3D Adventure",
    subcategory: "Enchanted Exploration",
    description: "Journey through glowing mushrooms and crystal pathways in an atmospheric fantasy 3D world.",
    details: "Explore a mystical realm filled with luminescent vegetation and collectible magical shards. Evade patrolling forest spirits before the clock expires.",
    features: ["Atmospheric fantasy world", "Timed collectibles", "Reactive hazards", "Browser-ready 3D"],
    tags: ["adventure", "forest", "fantasy", "3D"],
    image: ART_IMAGES.forest,
    accent: "#14b8a6",
    engine: "crystal-realm",
    difficulty: "Medium",
    rating: 4.6,
    plays: 34100,
  },
  {
    name: "Chromatic Velocity 3D",
    type: "game",
    category: "3D Arcade",
    subcategory: "Neon Reflex",
    description: "Dodge neon barriers at breakneck speed in an arcade-inspired 3D tunnel racer.",
    details: "A pick-up-and-play 3D reflex racer with bright atmospheric lighting, escalating pace and instant replayability.",
    features: ["Arcade scoring", "Three shield pickups", "Accelerating hazards", "Touch steering"],
    tags: ["arcade", "racing", "neon", "3D"],
    image: ART_IMAGES.drift,
    accent: "#d946ef",
    engine: "neon-drift",
    difficulty: "Medium",
    rating: 4.6,
    plays: 31900,
    isNew: true,
  },
  {
    name: "Void Runner Odyssey 3D",
    type: "game",
    category: "3D Sci-Fi",
    subcategory: "Galactic Patrol",
    description: "Intercept rogue spacecraft in a deep-space 3D arena with responsive controls and neon effects.",
    details: "A fast space arcade game featuring waves of enemy crafts, responsive thruster controls and glowing plasma projectiles.",
    features: ["Enemy wave progression", "Mobile fire controls", "Shield meter", "Instant restart"],
    tags: ["galaxy", "space", "3D", "shooter"],
    image: ART_IMAGES.cosmic,
    accent: "#38bdf8",
    engine: "cosmic-blaster",
    difficulty: "Medium",
    rating: 4.5,
    plays: 29400,
  },
  {
    name: "Celestial Garden 3D",
    type: "game",
    category: "3D Simulation",
    subcategory: "World Crafting",
    description: "Shape a tranquil floating garden with luminous towers, tree groves and crystal landmarks.",
    details: "A relaxing 3D construction experience where every tile becomes part of your personal floating garden.",
    features: ["Relaxed sandbox mode", "Five buildable structures", "3D camera orbit", "One-click reset"],
    tags: ["garden", "world builder", "3D", "relaxing"],
    image: ART_IMAGES.terra,
    accent: "#34d399",
    engine: "terra-builder",
    difficulty: "Easy",
    rating: 4.6,
    plays: 27800,
  },
  {
    name: "Aether Mech Sentinel 3D",
    type: "game",
    category: "3D Action",
    subcategory: "Robot Arena",
    description: "Pilot an agile mech sentinel, dodge hostile fire and neutralize drones in a high-energy 3D arena.",
    details: "A browser-native 3D action game with intuitive controls, crisp combat feedback and escalating enemy encounters.",
    features: ["3D third-person action", "Mouse and keyboard controls", "Enemy drone waves", "Score tracking"],
    tags: ["robot", "mech", "action", "3D"],
    image: ART_IMAGES.mech,
    accent: "#fb923c",
    engine: "mech-arena",
    difficulty: "Medium",
    rating: 4.5,
    plays: 25300,
  },
  // Flagship Tools
  {
    name: "Prism AI Image Studio",
    type: "tool",
    category: "AI Image & Art",
    subcategory: "Text-to-Art Engine",
    description: "Generate custom stylized artwork from text prompts with styles, moods, seed variations and PNG/SVG exports.",
    details: "Turn ideas into downloadable visual art directly in your browser. Choose cinematic 3D, cyberpunk, fantasy, pixel art, isometric or neon wireframe styles, control aspect ratio and mood, and save creations to your gallery.",
    features: ["Smart prompt-to-scene composition", "6 visual styles & 4 moods", "Seeded variations for reproducible art", "SVG and PNG downloads with cloud gallery"],
    tags: ["AI image", "art generator", "text to image", "design"],
    image: ART_IMAGES.ai,
    accent: "#a78bfa",
    engine: "image-studio",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.9,
    plays: 142800,
  },
  {
    name: "Chromatic Palette Studio",
    type: "tool",
    category: "Design & Creative",
    subcategory: "Color System Generator",
    description: "Generate harmonious color palettes, calculate WCAG contrast ratios and export accessible design tokens.",
    details: "Pick a base color and instantly create analogous, complementary, triadic and monochrome systems with live accessibility checks and one-click hex copying.",
    features: ["4 harmony algorithms", "WCAG AA/AAA contrast checker", "Copy hex and CSS variables", "Live palette preview"],
    tags: ["color palette", "UI design", "WCAG", "branding"],
    image: ART_IMAGES.ai,
    accent: "#f472b6",
    engine: "color-palette",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.9,
    plays: 88300,
  },
  {
    name: "PromptForge AI Enhancer",
    type: "tool",
    category: "Writing & Content",
    subcategory: "Prompt Engineering",
    description: "Transform short ideas into detailed, structured prompts optimized for image generators, games and AI workflows.",
    details: "Choose a creative domain and detail level to expand rough prompts with lighting, composition, texture, mood and negative guidance.",
    features: ["Image, game world, story and UI presets", "Custom detail intensity", "Negative prompt builder", "One-click copy"],
    tags: ["prompt engineering", "AI", "writing", "creative"],
    image: ART_IMAGES.ai,
    accent: "#c084fc",
    engine: "prompt-enhancer",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.8,
    plays: 79100,
  },
  {
    name: "PolyCraft 3D Shape Lab",
    type: "tool",
    category: "3D & WebGL",
    subcategory: "Geometry Explorer",
    description: "Inspect interactive 3D primitives, customize materials and wireframes, and export geometry presets.",
    details: "A real-time WebGL geometry playground for artists and developers. Switch primitives, tune materials, wireframe rendering and rotation speed.",
    features: ["6 interactive 3D primitives", "Metallic, neon and wireframe materials", "Rotation speed controls", "Live geometry metrics"],
    tags: ["3D modeling", "WebGL", "geometry", "Three.js"],
    image: ART_IMAGES.hero,
    accent: "#22d3ee",
    engine: "shape-explorer",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.8,
    plays: 68500,
  },
  {
    name: "JSON Prism Formatter",
    type: "tool",
    category: "Developer Tools",
    subcategory: "JSON Utilities",
    description: "Format, minify and validate JSON instantly with syntax error feedback and structural metrics.",
    details: "A fast browser-based JSON utility for API developers. Paste raw JSON, format with configurable indentation, minify for production and inspect key counts.",
    features: ["Instant format and minify", "Helpful syntax error messages", "Sample JSON presets", "Object size and depth metrics"],
    tags: ["JSON", "developer", "formatter", "API"],
    image: ART_IMAGES.ai,
    accent: "#38bdf8",
    engine: "json-formatter",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.8,
    plays: 73400,
  },
  {
    name: "Vector Glyph Forge",
    type: "tool",
    category: "Design & Creative",
    subcategory: "SVG Icon Builder",
    description: "Customize crisp vector icons and logos with live shape layering, colors and instant SVG download.",
    details: "Generate downloadable SVG graphics using selectable geometric emblems, accent colors and corner rounding. Ideal for UI prototypes and game badges.",
    features: ["6 vector emblem templates", "Real-time color customization", "Downloadable standalone SVG", "Copy SVG markup"],
    tags: ["SVG", "logo", "icon", "vector"],
    image: ART_IMAGES.ai,
    accent: "#34d399",
    engine: "svg-forge",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.7,
    plays: 59100,
  },
  {
    name: "CodeSpark Component Builder",
    type: "tool",
    category: "Automation & Code",
    subcategory: "Code Generation",
    description: "Generate ready-to-paste React, HTML and API snippets with customizable themes and component patterns.",
    details: "Choose a framework and component pattern to generate clean, usable source code with inline styling and copy-ready output.",
    features: ["React and HTML output", "Button, card, navbar and hero patterns", "Theme color selection", "Copy and download snippets"],
    tags: ["code generator", "React", "automation", "frontend"],
    image: ART_IMAGES.ai,
    accent: "#60a5fa",
    engine: "code-generator",
    pricing: "Free",
    difficulty: "Intermediate",
    rating: 4.7,
    plays: 54200,
  },
  {
    name: "RankPulse SEO Analyzer",
    type: "tool",
    category: "Marketing & SEO",
    subcategory: "Content Scoring",
    description: "Analyze headlines, meta descriptions and keyword density with live readability and SEO scoring.",
    details: "Optimize articles and landing pages with instant word counts, estimated reading time, keyword frequency and search snippet previews.",
    features: ["Live SEO score", "Keyword density tracking", "Google-style SERP preview", "Readability metrics"],
    tags: ["SEO", "marketing", "content", "keywords"],
    image: ART_IMAGES.ai,
    accent: "#fbbf24",
    engine: "seo-analyzer",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.6,
    plays: 48900,
  },
  {
    name: "MockRoute API Architect",
    type: "tool",
    category: "Developer Tools",
    subcategory: "API Blueprint",
    description: "Design mock REST endpoints, JSON responses and cURL requests in seconds for rapid prototyping.",
    details: "Define an endpoint method, path and resource name to generate realistic mock JSON payloads, TypeScript interfaces and cURL examples.",
    features: ["REST endpoint builder", "Mock JSON response generator", "TypeScript interface output", "cURL command preview"],
    tags: ["API", "mock data", "REST", "prototype"],
    image: ART_IMAGES.ai,
    accent: "#818cf8",
    engine: "api-builder",
    pricing: "Free",
    difficulty: "Intermediate",
    rating: 4.7,
    plays: 45600,
  },
  {
    name: "QuestFlow Focus Planner",
    type: "tool",
    category: "Productivity",
    subcategory: "Task Workspace",
    description: "Organize creative sprints, prioritize milestones and track project momentum in a structured board.",
    details: "Turn high-level project goals into actionable tasks with priority tags and completion progress stored in your workspace.",
    features: ["Task creation and completion", "Priority labels", "Project progress meter", "Instant workspace export"],
    tags: ["productivity", "planning", "tasks", "workflow"],
    image: ART_IMAGES.ai,
    accent: "#34d399",
    engine: "prompt-enhancer",
    pricing: "Freemium",
    difficulty: "Beginner",
    rating: 4.6,
    plays: 39400,
  },
  {
    name: "SonicWave Beat Sketchpad",
    type: "tool",
    category: "Audio & Video",
    subcategory: "Beat Sequencer",
    description: "Sketch rhythmic patterns and export structured beat data for games, videos and audio prototypes.",
    details: "A lightweight browser beat idea workspace for composing patterns and documenting tempo, instrumentation and mood cues.",
    features: ["Tempo and genre templates", "Pattern notation builder", "Mood descriptor generator", "Copy project brief"],
    tags: ["audio", "beat", "music", "creative"],
    image: ART_IMAGES.ai,
    accent: "#fb7185",
    engine: "prompt-enhancer",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.5,
    plays: 32600,
  },
  {
    name: "MetricLens Insight Studio",
    type: "tool",
    category: "Data & Analytics",
    subcategory: "Metric Explorer",
    description: "Paste CSV or numeric datasets to inspect distributions, averages and quick data summaries.",
    details: "Explore small datasets directly in the browser with instant numerical summaries, top values and visual breakdowns.",
    features: ["CSV pasting and parsing", "Average, min and max calculations", "Category breakdown bars", "Copyable summary report"],
    tags: ["analytics", "data", "CSV", "metrics"],
    image: ART_IMAGES.ai,
    accent: "#2dd4bf",
    engine: "seo-analyzer",
    pricing: "Freemium",
    difficulty: "Intermediate",
    rating: 4.5,
    plays: 29400,
  },
  {
    name: "PitchDeck Narrative Builder",
    type: "tool",
    category: "Business & Finance",
    subcategory: "Startup Planning",
    description: "Frame product ideas into structured pitch narratives with audience, value proposition and roadmap blocks.",
    details: "Generate a clear narrative skeleton for founders, creators and product teams preparing presentations or funding pitches.",
    features: ["Structured pitch outline", "Value proposition builder", "Audience messaging prompts", "Copy-ready brief"],
    tags: ["business", "startup", "pitch", "planning"],
    image: ART_IMAGES.ai,
    accent: "#818cf8",
    engine: "prompt-enhancer",
    pricing: "Freemium",
    difficulty: "Beginner",
    rating: 4.5,
    plays: 24100,
  },
  {
    name: "StudySphere Concept Mapper",
    type: "tool",
    category: "Education & Learning",
    subcategory: "Learning Toolkit",
    description: "Break complex topics into structured learning objectives, review prompts and quick recall notes.",
    details: "Turn any subject into a study roadmap with foundational concepts, practice questions and summarization checkpoints.",
    features: ["Topic breakdown templates", "Active recall prompts", "Study checklist", "Exportable markdown notes"],
    tags: ["education", "study", "learning", "notes"],
    image: ART_IMAGES.ai,
    accent: "#4ade80",
    engine: "prompt-enhancer",
    pricing: "Free",
    difficulty: "Beginner",
    rating: 4.6,
    plays: 26800,
  },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

const TOOL_ADJECTIVES = [
  "Nova", "Prism", "Quantum", "Lumina", "Aether", "Vertex", "Orbit", "Nexus", "Echo", "Pulse",
  "Cobalt", "Solar", "Nebula", "Crystal", "Hyper", "Zenith", "Flux", "Atlas", "Vortex", "Helix",
  "Pixel", "Vector", "Cyber", "Arcane", "Terra", "Lunar", "Chroma", "Spark", "Cipher", "Infinity",
  "Aurora", "Titan", "Glacier", "Photon", "Matrix", "Sonic", "Epoch", "Nimbus", "Stratos", "Delta",
];
const TOOL_CORES = [
  "Prompt", "Palette", "Canvas", "Shader", "Codec", "Forge", "Studio", "Synth", "Draft", "Mapper",
  "Matrix", "Metric", "Builder", "Compiler", "Mixer", "Analyzer", "Vector", "Lens", "Script", "Grid",
  "Layout", "Flow", "Printer", "Editor", "Scanner", "Crafter", "Architect", "Engine", "Kit", "Lab",
  "Bridge", "Tracker", "Catalyst", "Composer", "Generator", "Optimizer", "Explorer", "Vault", "Compiler", "Portal",
];
const TOOL_EDITIONS = [
  "Pro", "Studio", "Cloud", "Edge", "Kit", "Plus", "Wave", "Lab", "Core", "Max",
];

const GAME_ADJECTIVES = [
  "Neon", "Crystal", "Cosmic", "Solar", "Shadow", "Hyper", "Aether", "Quantum", "Cyber", "Astral",
  "Emerald", "Crimson", "Frost", "Inferno", "Prism", "Stellar", "Arcane", "Vortex", "Titan", "Nova",
  "Celestial", "Void", "Radiant", "Turbo", "Phantom", "Eclipse", "Drift", "Storm", "Glacial", "Orbit",
  "Golden", "Obsidian", "Electric", "Mystic", "Plasma", "Thunder", "Velocity", "Apex", "Rift", "Blaze",
];
const GAME_WORLDS = [
  "Drift", "Realm", "Blaster", "Builder", "Arena", "Quest", "Runner", "Odyssey", "Circuit", "Coliseum",
  "Voyager", "Sanctuary", "Strike", "Frontier", "Horizon", "Quest", "Racer", "Citadel", "Expedition", "Saga",
  "Nebula", "Drifter", "Colony", "Gauntlet", "Island", "Phantom", "Tactics", "Sanctum", "Sprinter", "Spire",
  "Sentinel", "Shifter", "Canyon", "Fortress", "Pulse", "Horizon", "Legend", "Matrix", "Rally", "Bastion",
];
const GAME_EDITIONS = [
  "3D", "3D Turbo", "3D Ultra", "3D Zero", "3D X", "WebGL", "3D Remastered", "3D Prime", "3D Arena", "3D Legends",
];

const TOOL_FUNCTIONS: Record<string, { subcategory: string; engine: string; capability: string; icon: string }> = {
  "AI Image & Art": { subcategory: "Visual AI", engine: "image-studio", capability: "prompt-driven visual synthesis and style variations", icon: "Sparkles" },
  "Design & Creative": { subcategory: "Creative Design", engine: "color-palette", capability: "color systems, vector layouts and brand exploration", icon: "Palette" },
  "Developer Tools": { subcategory: "Developer Utility", engine: "json-formatter", capability: "structured data validation and developer workflows", icon: "Code2" },
  "Productivity": { subcategory: "Workflow Suite", engine: "prompt-enhancer", capability: "structured planning and workflow acceleration", icon: "Zap" },
  "Audio & Video": { subcategory: "Media Toolkit", engine: "svg-forge", capability: "audio-visual storyboarding and asset preparation", icon: "Music2" },
  "Marketing & SEO": { subcategory: "Growth Analytics", engine: "seo-analyzer", capability: "content scoring, messaging and search optimization", icon: "TrendingUp" },
  "Data & Analytics": { subcategory: "Data Intelligence", engine: "seo-analyzer", capability: "data inspection, summaries and performance metrics", icon: "BarChart3" },
  "Business & Finance": { subcategory: "Business Operations", engine: "api-builder", capability: "business modeling and structured reporting", icon: "Briefcase" },
  "Education & Learning": { subcategory: "Learning Studio", engine: "prompt-enhancer", capability: "concept mapping and interactive study workflows", icon: "GraduationCap" },
  "Writing & Content": { subcategory: "Content Creation", engine: "prompt-enhancer", capability: "prompt crafting, outlining and editorial refinement", icon: "PenTool" },
  "3D & WebGL": { subcategory: "3D Creative Lab", engine: "shape-explorer", capability: "interactive geometry exploration and WebGL previews", icon: "Box" },
  "Automation & Code": { subcategory: "Code Automation", engine: "code-generator", capability: "reusable component scaffolding and rapid prototyping", icon: "Workflow" },
};

const GAME_FUNCTIONS: Record<string, { subcategory: string; engine: string; playStyle: string; image: string; accent: string }> = {
  "3D Racing": { subcategory: "Hypercar Drift", engine: "neon-drift", playStyle: "high-speed lane evasion and drift scoring", image: ART_IMAGES.drift, accent: "#ec4899" },
  "3D Adventure": { subcategory: "World Exploration", engine: "crystal-realm", playStyle: "3D island exploration and crystal collection", image: ART_IMAGES.crystal, accent: "#2dd4bf" },
  "3D Sci-Fi": { subcategory: "Starfighter Combat", engine: "cosmic-blaster", playStyle: "interstellar shooting and wave defense", image: ART_IMAGES.cosmic, accent: "#38bdf8" },
  "3D Strategy": { subcategory: "Floating City Builder", engine: "terra-builder", playStyle: "tactical 3D island construction", image: ART_IMAGES.terra, accent: "#fbbf24" },
  "3D Action": { subcategory: "Mech Combat", engine: "mech-arena", playStyle: "third-person mech arena combat", image: ART_IMAGES.mech, accent: "#f97316" },
  "3D Fantasy": { subcategory: "Mystic Forest Runner", engine: "forest-runner", playStyle: "glowing mushroom trail running, crystal collection and hazard jumping", image: ART_IMAGES.forest, accent: "#a78bfa" },
  "3D Puzzle": { subcategory: "Spatial Challenges", engine: "crystal-realm", playStyle: "spatial collection and route puzzles", image: ART_IMAGES.crystal, accent: "#2dd4bf" },
  "3D Simulation": { subcategory: "Sandbox Builder", engine: "terra-builder", playStyle: "creative floating world simulation", image: ART_IMAGES.terra, accent: "#34d399" },
  "3D Arcade": { subcategory: "Instant Arcade", engine: "neon-drift", playStyle: "fast reflex arcade gameplay", image: ART_IMAGES.drift, accent: "#e879f9" },
  "3D Survival": { subcategory: "Arena Survival", engine: "mech-arena", playStyle: "surviving escalating hostile drone waves", image: ART_IMAGES.mech, accent: "#ef4444" },
};

export function generateCatalogItems(): NewCatalogItem[] {
  const items: NewCatalogItem[] = curatedInputs.map((entry, idx) => ({
    slug: slugify(entry.name),
    name: entry.name,
    type: entry.type,
    category: entry.category,
    subcategory: entry.subcategory,
    description: entry.description,
    details: entry.details,
    features: entry.features,
    tags: entry.tags,
    image: entry.image,
    accent: entry.accent,
    engine: entry.engine,
    pricing: entry.pricing ?? (entry.type === "game" ? "Free to Play" : "Free"),
    difficulty: entry.difficulty ?? (entry.type === "game" ? "Medium" : "Beginner"),
    rating: entry.rating ?? 4.7,
    plays: entry.plays ?? 12000 + idx * 750,
    isFeatured: idx < 20,
    isNew: entry.isNew ?? idx % 5 === 0,
  }));

  const existingSlugs = new Set(items.map((item) => item.slug));
  const targetPerType = 5000;

  for (const type of ["tool", "game"] as const) {
    let count = items.filter((item) => item.type === type).length;
    let index = 0;

    while (count < targetPerType) {
      if (type === "tool") {
        const cat = TOOL_CATEGORIES[index % TOOL_CATEGORIES.length];
        const meta = TOOL_FUNCTIONS[cat.name];
        const adjective = TOOL_ADJECTIVES[index % TOOL_ADJECTIVES.length];
        const core = TOOL_CORES[Math.floor(index / TOOL_ADJECTIVES.length) % TOOL_CORES.length];
        const edition = TOOL_EDITIONS[Math.floor(index / (TOOL_ADJECTIVES.length * TOOL_CORES.length)) % TOOL_EDITIONS.length];
        const variant = Math.floor(index / (TOOL_ADJECTIVES.length * TOOL_CORES.length * TOOL_EDITIONS.length));
        const name = variant === 0 ? `${adjective} ${core} ${edition}` : `${adjective} ${core} ${edition} ${variant + 1}`;
        let slug = slugify(name);
        if (existingSlugs.has(slug) || items.some((i) => i.slug === slug)) {
          slug = `${slugify(name)}-tool-${index + 1}`;
        }
        existingSlugs.add(slug);
        const tags = [cat.name.toLowerCase(), meta.subcategory.toLowerCase(), core.toLowerCase(), "browser tool", "web app"];
        const features = [
          `Instant browser access to ${meta.capability}`,
          `Optimized for ${cat.name.toLowerCase()} workflows`,
          "Clean responsive interactive workspace",
          "Quick export and copy-ready output",
        ];
        items.push({
          slug,
          name,
          type: "tool",
          category: cat.name,
          subcategory: meta.subcategory,
          description: `${name} is a browser-ready ${cat.name.toLowerCase()} workspace for ${meta.capability}.`,
          details: `Built for creators, developers and teams, ${name} makes ${meta.capability} fast and approachable. Launch directly inside NexusVerse to explore an interactive workspace tailored to the ${cat.name.toLowerCase()} category, complete with quick presets and exportable results.`,
          features,
          tags,
          image: index % 5 === 0 ? ART_IMAGES.ai : ART_IMAGES.hero,
          accent: cat.color,
          engine: meta.engine,
          pricing: index % 7 === 0 ? "Freemium" : "Free",
          difficulty: ["Beginner", "Intermediate", "Advanced"][index % 3],
          rating: Number((4.2 + ((index * 7) % 8) * 0.1).toFixed(1)),
          plays: 180 + ((index * 397) % 14500),
          isFeatured: false,
          isNew: index % 19 === 0,
        });
      } else {
        const cat = GAME_CATEGORIES[index % GAME_CATEGORIES.length];
        const meta = GAME_FUNCTIONS[cat.name];
        const adjective = GAME_ADJECTIVES[index % GAME_ADJECTIVES.length];
        const world = GAME_WORLDS[Math.floor(index / GAME_ADJECTIVES.length) % GAME_WORLDS.length];
        const edition = GAME_EDITIONS[Math.floor(index / (GAME_ADJECTIVES.length * GAME_WORLDS.length)) % GAME_EDITIONS.length];
        const variant = Math.floor(index / (GAME_ADJECTIVES.length * GAME_WORLDS.length * GAME_EDITIONS.length));
        const name = variant === 0 ? `${adjective} ${world} ${edition}` : `${adjective} ${world} ${edition} ${variant + 1}`;
        let slug = slugify(name);
        if (existingSlugs.has(slug) || items.some((i) => i.slug === slug)) {
          slug = `${slugify(name)}-game-${index + 1}`;
        }
        existingSlugs.add(slug);
        const tags = [cat.name.toLowerCase(), meta.subcategory.toLowerCase(), "3D game", "WebGL", "browser game"];
        const features = [
          `Instant 3D ${meta.playStyle}`,
          "Keyboard, mouse and touch-friendly controls",
          "Real-time scoring, health or build telemetry",
          "Zero-install play directly in your browser",
        ];
        items.push({
          slug,
          name,
          type: "game",
          category: cat.name,
          subcategory: meta.subcategory,
          description: `${name} delivers ${meta.playStyle} in a vibrant browser-based 3D world.`,
          details: `Jump into ${name}, a 3D browser experience in the ${cat.name.toLowerCase()} category. Built for instant play with dramatic lighting, responsive controls and engaging objectives. Play now without downloads, track your performance and discover more worlds across the NexusVerse 3D arcade.`,
          features,
          tags,
          image: meta.image,
          accent: meta.accent,
          engine: meta.engine,
          pricing: "Free to Play",
          difficulty: ["Easy", "Medium", "Hard"][index % 3],
          rating: Number((4.1 + ((index * 5) % 9) * 0.1).toFixed(1)),
          plays: 120 + ((index * 523) % 19000),
          isFeatured: false,
          isNew: index % 23 === 0,
        });
      }
      count++;
      index++;
    }
  }

  return items;
}

export const CATALOG_CATEGORIES = ALL_CATEGORIES.map((category) => ({
  ...category,
  type: (TOOL_CATEGORIES.some((toolCat) => toolCat.name === category.name) ? "tool" : "game") as "tool" | "game",
}));

export const TOTAL_CATALOG_TARGET = 10000;
