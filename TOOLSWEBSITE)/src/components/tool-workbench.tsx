"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Link from "next/link";
import {
  ArrowRight,
  Box,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  Layers,
  Palette,
  PenTool,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  WandSparkles,
  Workflow,
} from "lucide-react";

const TOOL_MODES = [
  { id: "prompt-enhancer", label: "AI Prompt Enhancer", icon: PenTool, color: "#a78bfa" },
  { id: "color-palette", label: "Color Palette", icon: Palette, color: "#f472b6" },
  { id: "json-formatter", label: "JSON Formatter", icon: Code2, color: "#38bdf8" },
  { id: "shape-explorer", label: "3D Shape Lab", icon: Box, color: "#22d3ee" },
  { id: "svg-forge", label: "SVG Forge", icon: Sparkles, color: "#34d399" },
  { id: "code-generator", label: "Code Builder", icon: FileCode2, color: "#60a5fa" },
  { id: "seo-analyzer", label: "SEO Analyzer", icon: Search, color: "#fbbf24" },
  { id: "api-builder", label: "API Architect", icon: Workflow, color: "#818cf8" },
] as const;

function downloadText(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function hexToHsl(hex: string) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h, s, l };
}

function hslToHex(h: number, s: number, l: number) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const light = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let rgb = [0, 0, 0];
  if (hue < 60) rgb = [c, x, 0];
  else if (hue < 120) rgb = [x, c, 0];
  else if (hue < 180) rgb = [0, c, x];
  else if (hue < 240) rgb = [0, x, c];
  else if (hue < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return `#${rgb.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function relativeLuminance(hex: string) {
  const clean = hex.replace("#", "");
  const rgb = [0, 2, 4].map((start) => {
    const value = parseInt(clean.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}

function contrastRatio(colorA: string, colorB: string) {
  const lA = relativeLuminance(colorA);
  const lB = relativeLuminance(colorB);
  return Number(((Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05)).toFixed(2));
}

function ShapeCanvas({ shape, color, wireframe, speed }: { shape: string; color: string; wireframe: boolean; speed: number }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      host.innerHTML = '<div class="flex h-full items-center justify-center text-xs text-slate-400">WebGL preview unavailable</div>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const w = Math.max(host.clientWidth, 280);
    const h = 320;
    renderer.setSize(w, h);
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#090e1e");
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 1.4, 5.2);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight("#ffffff", 0.85);
    const key = new THREE.DirectionalLight("#ffffff", 2.4);
    key.position.set(4, 6, 4);
    const rim = new THREE.PointLight(color, 32, 12);
    rim.position.set(-3, 2, -2);
    scene.add(ambient, key, rim);

    const geometries: Record<string, THREE.BufferGeometry> = {
      cube: new THREE.BoxGeometry(1.8, 1.8, 1.8, 3, 3, 3),
      sphere: new THREE.SphereGeometry(1.25, 32, 24),
      torus: new THREE.TorusGeometry(1.15, 0.38, 18, 56),
      icosahedron: new THREE.IcosahedronGeometry(1.4, 0),
      knot: new THREE.TorusKnotGeometry(0.85, 0.28, 120, 20),
      cylinder: new THREE.CylinderGeometry(0.85, 1.05, 2.1, 8),
    };
    const geometry = geometries[shape] ?? geometries.cube;
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.18,
      metalness: 0.5,
      roughness: 0.25,
      wireframe,
      flatShading: shape === "icosahedron",
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const grid = new THREE.GridHelper(7, 14, "#38bdf8", "#263052");
    grid.position.y = -1.65;
    scene.add(grid);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      mesh.rotation.y += 0.008 * speed;
      mesh.rotation.x += 0.004 * speed;
      renderer.render(scene, camera);
    };
    animate();

    const observer = new ResizeObserver(() => {
      const nw = Math.max(host.clientWidth, 280);
      camera.aspect = nw / h;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, h);
    });
    observer.observe(host);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      Object.values(geometries).forEach((geo) => geo.dispose());
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
    };
  }, [shape, color, wireframe, speed]);

  return <div ref={hostRef} className="h-[320px] w-full overflow-hidden rounded-xl border border-white/10" />;
}

function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" onClick={() => void copy()} className="btn-secondary !px-2.5 !py-1.5 !text-xs">
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : label}
    </button>
  );
}

export function ToolWorkbench({ engine, title, showEngineTabs = true }: { engine?: string; title?: string; showEngineTabs?: boolean }) {
  const [activeTool, setActiveTool] = useState<string>(engine && TOOL_MODES.some((tool) => tool.id === engine) ? engine : "prompt-enhancer");

  useEffect(() => {
    if (engine && TOOL_MODES.some((tool) => tool.id === engine)) {
      setActiveTool(engine);
    }
  }, [engine]);

  // Prompt Enhancer state
  const [rawPrompt, setRawPrompt] = useState("A futuristic floating city above glowing waterfalls at night");
  const [promptDomain, setPromptDomain] = useState("AI Image Art");
  const [promptDetail, setPromptDetail] = useState("Cinematic");
  const [enhancedPrompt, setEnhancedPrompt] = useState("");

  // Color Palette state
  const [baseColor, setBaseColor] = useState("#8B5CF6");
  const [harmony, setHarmony] = useState("analogous");
  const palette = useMemo(() => {
    const { h, s, l } = hexToHsl(baseColor);
    const offsets =
      harmony === "complementary"
        ? [0, 25, 175, 195, 330]
        : harmony === "triadic"
        ? [0, 35, 120, 240, 300]
        : harmony === "monochrome"
        ? [0, 0, 0, 0, 0]
        : [0, 28, -28, 58, -58];
    return offsets.map((offset, index) => ({
      hex: hslToHex(h + offset, Math.max(0.35, s), harmony === "monochrome" ? Math.max(0.18, Math.min(0.88, l - 0.3 + index * 0.15)) : Math.max(0.38, Math.min(0.68, l - 0.1 + (index % 3) * 0.08))),
      name: ["Primary", "Secondary", "Accent", "Highlight", "Deep"][index],
    }));
  }, [baseColor, harmony]);

  // JSON Formatter state
  const [jsonInput, setJsonInput] = useState(JSON.stringify({
    platform: "NexusVerse",
    catalog: { tools: 5000, threeDGames: 5000, total: 10000 },
    features: ["AI Image Studio", "WebGL 3D Arcade", "Interactive Tool Lab"],
    online: true,
  }, null, 2));
  const [jsonOutput, setJsonOutput] = useState("");
  const [jsonError, setJsonError] = useState("");

  // 3D Shape state
  const [shape, setShape] = useState("knot");
  const [shapeColor, setShapeColor] = useState("#22d3ee");
  const [wireframe, setWireframe] = useState(false);
  const [spinSpeed, setSpinSpeed] = useState(2);

  // SVG Forge state
  const [svgEmblem, setSvgEmblem] = useState("prism");
  const [svgPrimary, setSvgPrimary] = useState("#8b5cf6");
  const [svgSecondary, setSvgSecondary] = useState("#22d3ee");
  const [svgLabel, setSvgLabel] = useState("NEXUS");

  // Code Builder state
  const [codeFramework, setCodeFramework] = useState<"React" | "HTML" | "API">("React");
  const [codePattern, setCodePattern] = useState<"Button" | "Card" | "Hero">("Card");
  const [codeColor, setCodeColor] = useState("#8b5cf6");

  // SEO Analyzer state
  const [seoTitle, setSeoTitle] = useState("NexusVerse: 10,000 AI Tools & Playable 3D Browser Games");
  const [seoDescription, setSeoDescription] = useState("Explore 5,000 AI and web tools plus 5,000 playable 3D games. Generate art and play instantly in your browser.");
  const [seoKeyword, setSeoKeyword] = useState("3D games");
  const [seoContent, setSeoContent] = useState("NexusVerse brings together 10,000 creative AI tools and 3D browser games in one interactive platform. Players can launch 3D racing, space combat, and city building worlds instantly. Creators can use AI image generation, color palette design, JSON formatting, and prompt engineering without downloads.");

  // API Architect state
  const [apiMethod, setApiMethod] = useState("GET");
  const [apiResource, setApiResource] = useState("games");
  const [apiLimit, setApiLimit] = useState(5);

  const generatedCode = useMemo(() => {
    if (codeFramework === "HTML") {
      if (codePattern === "Button") return `<button class="nv-btn" type="button">\n  Launch 3D Experience\n</button>\n\n<style>\n  .nv-btn { background: ${codeColor}; color: #fff; border: 0; padding: 12px 20px; border-radius: 10px; font-weight: 700; cursor: pointer; }\n  .nv-btn:hover { filter: brightness(1.15); }\n</style>`;
      if (codePattern === "Hero") return `<section class="nv-hero">\n  <h1>Create, Play & Explore</h1>\n  <p>Discover 10,000 AI tools and 3D experiences.</p>\n  <a href="/catalog">Explore Catalog</a>\n</section>\n<style>\n  .nv-hero { background: #0b0f1f; color: #fff; padding: 64px; border-radius: 20px; border: 1px solid ${codeColor}; }\n  .nv-hero a { display: inline-block; margin-top: 16px; padding: 10px 18px; background: ${codeColor}; color: white; border-radius: 10px; text-decoration: none; }\n</style>`;
      return `<article class="nv-card">\n  <span class="nv-badge">3D Experience</span>\n  <h2>Cosmic Blaster 3D</h2>\n  <p>Pilot a starfighter through a glowing nebula.</p>\n  <button>Play Now</button>\n</article>\n<style>\n  .nv-card { max-width: 320px; padding: 24px; border-radius: 16px; background: #121729; color: #fff; border: 1px solid ${codeColor}66; }\n  .nv-badge { color: ${codeColor}; font-size: 12px; font-weight: 700; }\n</style>`;
    }
    if (codeFramework === "API") {
      return `// Next.js App Router API Route\nimport { NextResponse } from "next/server";\n\nexport async function GET() {\n  return NextResponse.json({\n    status: "ok",\n    resource: "${codePattern.toLowerCase()}",\n    accent: "${codeColor}",\n    items: [{ id: 1, name: "Prism AI Studio" }],\n  });\n}`;
    }
    if (codePattern === "Button") return `export function GlowButton() {\n  return (\n    <button\n      className="rounded-xl px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-105"\n      style={{ backgroundColor: "${codeColor}" }}\n    >\n      Launch 3D Experience\n    </button>\n  );\n}`;
    if (codePattern === "Hero") return `export function CreativeHero() {\n  return (\n    <section className="rounded-3xl border border-white/10 bg-[#101426] p-10 text-white">\n      <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "${codeColor}" }}>\n        NexusVerse Studio\n      </span>\n      <h1 className="mt-3 text-4xl font-bold">Build Worlds Faster</h1>\n      <p className="mt-3 text-slate-300">Combine AI images, creative tools, and real-time 3D play.</p>\n    </section>\n  );\n}`;
    return `export function AssetCard() {\n  return (\n    <article className="rounded-2xl border border-white/10 bg-[#14182b] p-5 text-white">\n      <div className="h-2 w-12 rounded-full" style={{ backgroundColor: "${codeColor}" }} />\n      <h3 className="mt-4 text-lg font-bold">Prism AI Image Studio</h3>\n      <p className="mt-2 text-sm text-slate-400">Generate downloadable art directly in your browser.</p>\n      <button className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold" style={{ backgroundColor: "${codeColor}" }}>\n        Open Tool\n      </button>\n    </article>\n  );\n}`;
  }, [codeColor, codeFramework, codePattern]);

  const svgMarkup = useMemo(() => {
    const safeLabel = svgLabel.replace(/[<>&"']/g, "").slice(0, 12).toUpperCase() || "NEXUS";
    const shapes: Record<string, string> = {
      prism: `<polygon points="120,28 198,75 198,165 120,212 42,165 42,75" fill="${svgPrimary}" fill-opacity="0.3" stroke="${svgSecondary}" stroke-width="5"/><polygon points="120,55 166,145 74,145" fill="${svgPrimary}" stroke="#ffffff" stroke-width="3"/>`,
      orbit: `<circle cx="120" cy="120" r="44" fill="${svgPrimary}"/><ellipse cx="120" cy="120" rx="92" ry="34" transform="rotate(-25 120 120)" fill="none" stroke="${svgSecondary}" stroke-width="6"/><circle cx="188" cy="85" r="10" fill="#ffffff"/>`,
      bolt: `<polygon points="130,24 62,128 112,128 92,216 182,104 130,104" fill="${svgPrimary}" stroke="${svgSecondary}" stroke-width="5"/>`,
      crystal: `<polygon points="120,22 180,90 158,202 82,202 60,90" fill="${svgPrimary}" fill-opacity="0.75" stroke="${svgSecondary}" stroke-width="5"/><path d="M120 22V202M60 90H180" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/>`,
      hex: `<polygon points="120,24 202,72 202,168 120,216 38,168 38,72" fill="none" stroke="${svgPrimary}" stroke-width="12"/><polygon points="120,62 168,90 168,150 120,178 72,150 72,90" fill="${svgSecondary}" fill-opacity="0.8"/>`,
      flame: `<path d="M126 24C164 68 198 97 180 156C170 188 147 205 120 208C78 204 58 173 65 132C70 101 96 82 96 58C112 69 115 84 120 89C123 60 119 42 126 24Z" fill="${svgPrimary}" stroke="${svgSecondary}" stroke-width="5"/><path d="M120 122C138 143 142 173 120 188C98 173 102 143 120 122Z" fill="#ffffff" fill-opacity="0.8"/>`,
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="240" height="280"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0c1025"/><stop offset="1" stop-color="#050712"/></linearGradient></defs><rect width="240" height="280" rx="24" fill="url(#bg)"/><rect x="8" y="8" width="224" height="264" rx="19" fill="none" stroke="${svgSecondary}" stroke-opacity="0.35"/>${shapes[svgEmblem] ?? shapes.prism}<text x="120" y="247" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="700" letter-spacing="3" fill="#f8fafc">${safeLabel}</text></svg>`;
  }, [svgEmblem, svgLabel, svgPrimary, svgSecondary]);

  const seoReport = useMemo(() => {
    const words = seoContent.trim().split(/\s+/).filter(Boolean);
    const lower = seoContent.toLowerCase();
    const keyword = seoKeyword.trim().toLowerCase();
    const occurrences = keyword ? lower.split(keyword).length - 1 : 0;
    const density = words.length ? (occurrences / words.length) * 100 : 0;
    let score = 35;
    if (seoTitle.length >= 35 && seoTitle.length <= 65) score += 18;
    if (keyword && seoTitle.toLowerCase().includes(keyword)) score += 15;
    if (seoDescription.length >= 100 && seoDescription.length <= 160) score += 15;
    if (keyword && seoDescription.toLowerCase().includes(keyword)) score += 10;
    if (words.length >= 100) score += 12;
    if (density >= 0.5 && density <= 3) score += 12;
    score = Math.min(99, score);
    return {
      score,
      wordCount: words.length,
      readingTime: Math.max(1, Math.ceil(words.length / 200)),
      occurrences,
      density: Number(density.toFixed(2)),
      grade: score >= 85 ? "Excellent" : score >= 70 ? "Good" : "Needs Improvement",
    };
  }, [seoContent, seoDescription, seoKeyword, seoTitle]);

  const apiOutput = useMemo(() => {
    const apiResourceSingular = apiResource.replace(/s$/, "");
    const sampleItems = Array.from({ length: apiLimit }, (_, index) => ({
      id: index + 1,
      title: `${apiResource.slice(0, -1)} ${index + 1}`,
      category: index % 2 === 0 ? "3D Experience" : "AI Tool",
      status: "active",
      createdAt: "2026-01-15T10:00:00Z",
    }));
    const json = JSON.stringify({ method: apiMethod, endpoint: `/api/v1/${apiResource}`, total: apiLimit, data: sampleItems }, null, 2);
    const ts = `export interface ${apiResourceSingular.charAt(0).toUpperCase() + apiResourceSingular.slice(1)} {\n  id: number;\n  title: string;\n  category: string;\n  status: "active" | "draft";\n  createdAt: string;\n}`;
    const curl = `curl -X ${apiMethod} "https://api.nexusverse.app/api/v1/${apiResource}?limit=${apiLimit}" -H "Accept: application/json"`;
    return { json, ts, curl };
  }, [apiLimit, apiMethod, apiResource]);

  function enhancePrompt() {
    const additions: Record<string, string> = {
      "AI Image Art": "dramatic volumetric lighting, intricate fine details, rich atmospheric depth, cinematic color grading, ultra-crisp composition, high visual clarity",
      "3D Game Concept": "interactive 3D environment, stylized game-ready geometry, glowing environmental landmarks, clear player path, dynamic lighting, WebGL optimization",
      Storytelling: "vivid sensory details, compelling character motivation, mysterious atmosphere, evocative setting, emotional tension, memorable narrative hook",
      "Product UI": "clean dark glassmorphism interface, accessible contrast, responsive layout, crisp visual hierarchy, micro-interactions, modern SaaS design system",
    };
    const modifiers = promptDetail === "Minimal" ? ["clean composition", "refined simplicity", "balanced negative space"] : promptDetail === "Ultra Detailed" ? ["photorealistic textures", "intricate micro-details", "dramatic scale", "prismatic highlights"] : ["cinematic framing", "rich depth", "balanced color harmony"];
    const cleaned = rawPrompt.trim() || "A creative futuristic world";
    setEnhancedPrompt(`${cleaned}, ${additions[promptDomain] ?? additions["AI Image Art"]}, ${modifiers.join(", ")}. Avoid clutter, blur, watermarks, and distorted proportions.`);
  }

  function formatJson(mode: "format" | "minify") {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonError("");
      setJsonOutput(mode === "format" ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed));
    } catch (error) {
      setJsonError(error instanceof Error ? error.message : "Invalid JSON syntax");
      setJsonOutput("");
    }
  }

  const activeMeta = TOOL_MODES.find((tool) => tool.id === activeTool) ?? TOOL_MODES[0];

  return (
    <div className="space-y-4">
      {showEngineTabs && (
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#101424]/80 p-2">
          {TOOL_MODES.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                  active
                    ? "bg-violet-500/25 text-white ring-1 ring-violet-400/45"
                    : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: tool.color }} />
                {tool.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/20 ring-1 ring-violet-400/35">
              <activeMeta.icon className="h-5 w-5" style={{ color: activeMeta.color }} />
            </div>
            <div>
              <h2 className="display-font text-lg font-bold text-white">{title ?? activeMeta.label}</h2>
              <p className="text-xs text-slate-400">Interactive browser workspace · Instant results · No installation</p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">● TOOL ONLINE</span>
        </div>

        {activeTool === "prompt-enhancer" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">Your Idea or Short Prompt</label>
                <textarea value={rawPrompt} onChange={(event) => setRawPrompt(event.target.value)} rows={5} className="input-field p-3.5 text-sm" placeholder="Describe an image, 3D game, story, or UI..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">Creative Domain</label>
                  <select value={promptDomain} onChange={(event) => setPromptDomain(event.target.value)} className="input-field px-3 py-2.5 text-xs">
                    {["AI Image Art", "3D Game Concept", "Storytelling", "Product UI"].map((domain) => <option key={domain}>{domain}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">Detail Level</label>
                  <select value={promptDetail} onChange={(event) => setPromptDetail(event.target.value)} className="input-field px-3 py-2.5 text-xs">
                    {["Minimal", "Cinematic", "Ultra Detailed"].map((detail) => <option key={detail}>{detail}</option>)}
                  </select>
                </div>
              </div>
              <button type="button" onClick={enhancePrompt} className="btn-primary w-full">
                <WandSparkles className="h-4 w-4" /> Enhance Prompt
              </button>
            </div>
            <div className="flex flex-col rounded-xl border border-white/10 bg-[#080b18] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-violet-300">Enhanced Output</span>
                {enhancedPrompt && <CopyButton value={enhancedPrompt} />}
              </div>
              <p className="flex-1 text-sm leading-7 text-slate-200">
                {enhancedPrompt || "Enter an idea on the left and click Enhance Prompt to generate a structured, detailed creative prompt."}
              </p>
              <div className="mt-4 rounded-lg bg-violet-500/10 p-3 text-[11px] text-violet-200">
                Pro Tip: Paste this enhanced prompt directly into <Link href="/studio" className="font-bold underline">AI Image Studio</Link> for visual generation.
              </div>
            </div>
          </div>
        )}

        {activeTool === "color-palette" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Base Color</label>
                <input type="color" value={baseColor} onChange={(event) => setBaseColor(event.target.value)} className="h-11 w-16 cursor-pointer rounded-lg border border-white/15 bg-transparent" />
              </div>
              <div className="min-w-[180px] flex-1">
                <label className="mb-1.5 block text-xs text-slate-400">Harmony Rule</label>
                <select value={harmony} onChange={(event) => setHarmony(event.target.value)} className="input-field px-3 py-2.5 text-xs">
                  <option value="analogous">Analogous</option>
                  <option value="complementary">Complementary</option>
                  <option value="triadic">Triadic</option>
                  <option value="monochrome">Monochrome</option>
                </select>
              </div>
              <CopyButton value={palette.map((item) => `${item.name}: ${item.hex}`).join("\n")} label="Copy Palette" />
            </div>
            <div className="grid gap-3 sm:grid-cols-5">
              {palette.map((swatch) => (
                <div key={swatch.name} className="overflow-hidden rounded-xl border border-white/12 bg-[#0b1020]">
                  <div className="h-32 w-full transition-transform hover:scale-105" style={{ backgroundColor: swatch.hex }} />
                  <div className="p-3">
                    <div className="text-xs font-semibold text-white">{swatch.name}</div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono text-[11px] text-slate-400">{swatch.hex}</span>
                      <button type="button" onClick={() => void navigator.clipboard?.writeText(swatch.hex)} className="text-slate-400 hover:text-white" aria-label={`Copy ${swatch.hex}`}><Copy className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className="mt-2 flex gap-1.5 text-[10px]">
                      <span className="rounded bg-black/40 px-1.5 py-0.5 text-white" title="Contrast with black">vs #000 {contrastRatio(swatch.hex, "#000000")}:1</span>
                      <span className="rounded bg-white/15 px-1.5 py-0.5 text-white" title="Contrast with white">vs #FFF {contrastRatio(swatch.hex, "#ffffff")}:1</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTool === "json-formatter" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-400">Paste JSON, then format, minify, or validate instantly.</div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => formatJson("format")} className="btn-primary !px-3 !py-2 !text-xs"><Layers className="h-3.5 w-3.5" /> Format JSON</button>
                <button type="button" onClick={() => formatJson("minify")} className="btn-secondary !px-3 !py-2 !text-xs">Minify JSON</button>
                <button type="button" onClick={() => { setJsonInput('{"hello":"world","items":[1,2,3]}'); setJsonError(""); setJsonOutput(""); }} className="btn-ghost !text-xs">Load Sample</button>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400"><span>Input JSON</span><span>{jsonInput.length} characters</span></div>
                <textarea value={jsonInput} onChange={(event) => setJsonInput(event.target.value)} rows={12} spellCheck={false} className="input-field p-3 font-mono text-xs leading-5" />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400"><span>Output</span>{jsonOutput && <CopyButton value={jsonOutput} />}</div>
                {jsonError ? (
                  <div className="h-[276px] rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 font-mono text-xs text-rose-300">{jsonError}</div>
                ) : (
                  <pre className="h-[276px] overflow-auto rounded-xl border border-white/10 bg-[#080b18] p-3 font-mono text-xs leading-5 text-cyan-200">{jsonOutput || "Validated output will appear here."}</pre>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTool === "shape-explorer" && (
          <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
            <ShapeCanvas shape={shape} color={shapeColor} wireframe={wireframe} speed={spinSpeed} />
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-semibold text-slate-300">3D Primitive</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {["cube", "sphere", "torus", "icosahedron", "knot", "cylinder"].map((item) => (
                    <button key={item} type="button" onClick={() => setShape(item)} className={`rounded-lg border px-2 py-2 text-[11px] font-semibold capitalize ${shape === item ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:text-white"}`}>{item}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">Material Color</label>
                  <input type="color" value={shapeColor} onChange={(event) => setShapeColor(event.target.value)} className="h-10 w-16 cursor-pointer rounded-lg bg-transparent" />
                </div>
                <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
                  <input type="checkbox" checked={wireframe} onChange={(event) => setWireframe(event.target.checked)} className="accent-violet-500" />
                  Wireframe Mode
                </label>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-slate-400"><span>Rotation Speed</span><span>{spinSpeed}x</span></div>
                <input type="range" min={0} max={6} step={1} value={spinSpeed} onChange={(event) => setSpinSpeed(Number(event.target.value))} className="w-full accent-violet-500" />
              </div>
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs text-cyan-200">
                <strong>Geometry Specs:</strong> {shape === "knot" ? "Torus Knot · 2,400 vertices" : shape === "sphere" ? "UV Sphere · 768 vertices" : shape === "torus" ? "Torus · 1,008 vertices" : shape === "icosahedron" ? "Icosahedron · 12 vertices" : shape === "cylinder" ? "Octagonal Cylinder · 32 vertices" : "Subdivided Cube · 96 vertices"}
              </div>
            </div>
          </div>
        )}

        {activeTool === "svg-forge" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {["prism", "orbit", "bolt", "crystal", "hex", "flame"].map((emblem) => (
                  <button key={emblem} type="button" onClick={() => setSvgEmblem(emblem)} className={`rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize ${svgEmblem === emblem ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:text-white"}`}>{emblem}</button>
                ))}
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Badge Label</label>
                <input value={svgLabel} maxLength={12} onChange={(event) => setSvgLabel(event.target.value)} className="input-field px-3 py-2.5 text-sm" placeholder="YOUR BRAND" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="mb-1 block text-xs text-slate-400">Primary</label><input type="color" value={svgPrimary} onChange={(event) => setSvgPrimary(event.target.value)} className="h-10 w-16 bg-transparent" /></div>
                <div><label className="mb-1 block text-xs text-slate-400">Glow Edge</label><input type="color" value={svgSecondary} onChange={(event) => setSvgSecondary(event.target.value)} className="h-10 w-16 bg-transparent" /></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => downloadText(`nexusverse-${svgEmblem}.svg`, svgMarkup, "image/svg+xml")} className="btn-primary"><Download className="h-4 w-4" /> Download SVG</button>
                <CopyButton value={svgMarkup} label="Copy SVG Code" />
              </div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#080b18] p-5">
              <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`} alt="Custom vector emblem preview" className="h-64 w-auto rounded-2xl shadow-2xl" />
              <span className="mt-3 text-[11px] text-slate-400">Live scalable vector output · 240×280 base resolution</span>
            </div>
          </div>
        )}

        {activeTool === "code-generator" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Framework</label>
                <select value={codeFramework} onChange={(event) => setCodeFramework(event.target.value as "React" | "HTML" | "API")} className="input-field px-3 py-2 text-xs">
                  <option value="React">React + Tailwind</option>
                  <option value="HTML">HTML + CSS</option>
                  <option value="API">Next.js API Route</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Pattern</label>
                <select value={codePattern} onChange={(event) => setCodePattern(event.target.value as "Button" | "Card" | "Hero")} className="input-field px-3 py-2 text-xs">
                  <option value="Card">Asset Card</option>
                  <option value="Button">Glow Button</option>
                  <option value="Hero">Hero Section</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Accent</label>
                <input type="color" value={codeColor} onChange={(event) => setCodeColor(event.target.value)} className="h-9 w-14 bg-transparent" />
              </div>
              <button type="button" onClick={() => downloadText(`${codeFramework.toLowerCase()}-${codePattern.toLowerCase()}.txt`, generatedCode)} className="btn-secondary ml-auto mt-4"><Download className="h-4 w-4" /> Download</button>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080b18] px-4 py-2 text-xs text-slate-400">
              <span>Generated {codeFramework} {codePattern} Snippet</span>
              <CopyButton value={generatedCode} />
            </div>
            <pre className="max-h-[340px] overflow-auto rounded-xl border border-white/10 bg-[#070a16] p-4 font-mono text-xs leading-6 text-violet-200">{generatedCode}</pre>
          </div>
        )}

        {activeTool === "seo-analyzer" && (
          <div className="space-y-5">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-3">
                <div><label className="mb-1 block text-xs text-slate-400">Page Title</label><input value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} className="input-field px-3 py-2 text-xs" /></div>
                <div><label className="mb-1 block text-xs text-slate-400">Meta Description</label><textarea value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} rows={3} className="input-field p-3 text-xs" /></div>
                <div><label className="mb-1 block text-xs text-slate-400">Target Keyword</label><input value={seoKeyword} onChange={(event) => setSeoKeyword(event.target.value)} className="input-field px-3 py-2 text-xs" /></div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Article or Landing Page Content</label>
                <textarea value={seoContent} onChange={(event) => setSeoContent(event.target.value)} rows={8} className="input-field p-3 text-xs leading-5" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-4"><div className="text-[11px] text-slate-400">SEO Score</div><div className="display-font mt-1 text-3xl font-bold text-violet-300">{seoReport.score}/100</div><div className="mt-1 text-[11px] text-emerald-300">{seoReport.grade}</div></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4"><div className="text-[11px] text-slate-400">Word Count</div><div className="mt-1 text-2xl font-bold text-white">{seoReport.wordCount}</div><div className="mt-1 text-[11px] text-slate-400">~{seoReport.readingTime} min read</div></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4"><div className="text-[11px] text-slate-400">Keyword Hits</div><div className="mt-1 text-2xl font-bold text-cyan-300">{seoReport.occurrences}</div><div className="mt-1 text-[11px] text-slate-400">{seoReport.density}% density</div></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4"><div className="text-[11px] text-slate-400">Title Length</div><div className="mt-1 text-2xl font-bold text-amber-300">{seoTitle.length}</div><div className="mt-1 text-[11px] text-slate-400">Ideal: 35–65 characters</div></div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#080b18] p-4">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-emerald-400">Search Result Preview</div>
              <div className="text-xs text-emerald-300">https://nexusverse.app/explore</div>
              <div className="mt-1 text-base font-semibold text-blue-300">{seoTitle || "Your Page Title"}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{seoDescription || "Your search snippet preview will appear here."}</p>
            </div>
          </div>
        )}

        {activeTool === "api-builder" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div><label className="mb-1 block text-xs text-slate-400">Method</label><select value={apiMethod} onChange={(event) => setApiMethod(event.target.value)} className="input-field px-3 py-2 text-xs"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select></div>
              <div><label className="mb-1 block text-xs text-slate-400">Resource</label><select value={apiResource} onChange={(event) => setApiResource(event.target.value)} className="input-field px-3 py-2 text-xs"><option value="games">Games</option><option value="tools">Tools</option><option value="users">Users</option><option value="orders">Orders</option></select></div>
              <div><label className="mb-1 block text-xs text-slate-400">Records: {apiLimit}</label><input type="range" min={1} max={10} value={apiLimit} onChange={(event) => setApiLimit(Number(event.target.value))} className="w-28 accent-violet-500" /></div>
              <button type="button" onClick={() => downloadText("mock-response.json", apiOutput.json, "application/json")} className="btn-secondary ml-auto mt-5"><Download className="h-4 w-4" /> Export JSON</button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-400/25 bg-violet-500/10 px-4 py-3 font-mono text-sm text-violet-200">
              <span><strong className="text-emerald-300">{apiMethod}</strong> /api/v1/{apiResource}?limit={apiLimit}</span>
              <button type="button" onClick={() => setApiLimit((prev) => (prev % 10) + 1)} className="flex items-center gap-1.5 text-xs text-cyan-300 hover:text-white"><RefreshCw className="h-3.5 w-3.5" /> Refresh Mock</button>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div><div className="mb-1.5 flex items-center justify-between text-xs text-slate-400"><span>Mock JSON Response</span><CopyButton value={apiOutput.json} /></div><pre className="h-72 overflow-auto rounded-xl border border-white/10 bg-[#070a16] p-3 font-mono text-[11px] leading-5 text-cyan-200">{apiOutput.json}</pre></div>
              <div className="space-y-4">
                <div><div className="mb-1.5 flex items-center justify-between text-xs text-slate-400"><span>TypeScript Interface</span><CopyButton value={apiOutput.ts} /></div><pre className="h-32 overflow-auto rounded-xl border border-white/10 bg-[#070a16] p-3 font-mono text-[11px] leading-5 text-violet-200">{apiOutput.ts}</pre></div>
                <div><div className="mb-1.5 flex items-center justify-between text-xs text-slate-400"><span>cURL Example</span><CopyButton value={apiOutput.curl} /></div><pre className="overflow-auto rounded-xl border border-white/10 bg-[#070a16] p-3 font-mono text-[11px] leading-5 text-emerald-200">{apiOutput.curl}</pre></div>
              </div>
            </div>
          </div>
        )}

        {activeTool === "image-studio" && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-950/40 to-[#090c1a] p-8 text-center">
            <Sparkles className="h-9 w-9 text-violet-300" />
            <h3 className="display-font text-xl font-bold text-white">Full AI Image Generation Studio</h3>
            <p className="max-w-md text-xs leading-relaxed text-slate-400">Open the dedicated image studio to generate up to 4 variations per prompt, explore 6 art styles, save to your gallery, and download SVG or PNG artwork.</p>
            <Link href="/studio" className="btn-primary"><Play className="h-4 w-4" /> Launch AI Image Studio <ArrowRight className="h-4 w-4" /></Link>
          </div>
        )}
      </div>
    </div>
  );
}
