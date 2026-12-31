import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronRight,
  Gamepad2,
  Layers,
  Play,
  Sparkles,
  WandSparkles,
  Zap,
} from "lucide-react";
import { db } from "@/db";
import { catalogItems } from "@/db/schema";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { CatalogCard } from "@/components/catalog-card";
import { CategoryIcon } from "@/components/category-icon";
import { ART_IMAGES, CATALOG_CATEGORIES } from "@/lib/catalog-data";
import { generateArtworkSvg } from "@/lib/art-engine";
import { toCatalogItemDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureCatalogSeeded();

  const [featuredItems, typeCounts, categoryCounts] = await Promise.all([
    db.select().from(catalogItems).where(eq(catalogItems.isFeatured, true)).orderBy(desc(catalogItems.plays)).limit(24),
    db.select({ type: catalogItems.type, total: sql<number>`count(*)::int` }).from(catalogItems).groupBy(catalogItems.type),
    db.select({ category: catalogItems.category, total: sql<number>`count(*)::int` }).from(catalogItems).groupBy(catalogItems.category),
  ]);

  const featuredGames = featuredItems.filter((item) => item.type === "game").slice(0, 4).map(toCatalogItemDTO);
  const featuredTools = featuredItems.filter((item) => item.type === "tool").slice(0, 4).map(toCatalogItemDTO);
  const totalGames = typeCounts.find((row) => row.type === "game")?.total ?? 5000;
  const totalTools = typeCounts.find((row) => row.type === "tool")?.total ?? 5000;
  const totalsByCategory = new Map(categoryCounts.map((row) => [row.category, row.total]));

  const sampleArtworks = [
    { prompt: "A glowing crystal citadel floating above emerald waterfalls at twilight", style: "fantasy-realm", mood: "epic", ratio: "4:3", seed: 4218 },
    { prompt: "Futuristic neon supercar drifting through a rain-soaked cyberpunk city", style: "cyberpunk", mood: "vibrant", ratio: "4:3", seed: 9021 },
    { prompt: "Luminous neural AI orb suspended inside a cosmic portal surrounded by stars", style: "cinematic-3d", mood: "dreamy", ratio: "4:3", seed: 3177 },
  ].map((config) => ({
    ...config,
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      generateArtworkSvg({ prompt: config.prompt, style: config.style, mood: config.mood, aspectRatio: config.ratio, seed: config.seed })
    )}`,
  }));

  const highlightCategories = [
    ...CATALOG_CATEGORIES.filter((cat) => cat.type === "tool").slice(0, 6),
    ...CATALOG_CATEGORIES.filter((cat) => cat.type === "game").slice(0, 6),
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[28px] border border-violet-400/18 bg-[#0c0f1e] shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute -left-24 -top-28 h-80 w-80 rounded-full bg-violet-600/20 blur-[90px]" />
        <div className="absolute -bottom-28 right-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[100px]" />
        <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/15 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              THE CREATIVE GAMING UNIVERSE · 2026
            </div>
            <h1 className="display-font mt-6 text-[clamp(2.55rem,5.1vw,4.65rem)] font-bold leading-[1.04] tracking-tight text-white">
              Create AI Art. <br />
              Explore <span className="gradient-text">10,000 Tools</span> <br />
              &amp; Play <span className="text-cyan-300">3D Worlds.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              One English-language platform for everything digital. Generate downloadable AI-inspired artwork, browse detailed listings across every tool category, and launch real-time 3D games instantly in your browser.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/catalog" className="btn-primary !px-5 !py-3.5">
                <Layers className="h-4.5 w-4.5" /> Explore All 10,000 <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/studio" className="btn-secondary !px-5 !py-3.5">
                <WandSparkles className="h-4.5 w-4.5 text-violet-300" /> AI Image Studio
              </Link>
              <Link href="/arcade" className="btn-secondary !px-5 !py-3.5">
                <Play className="h-4 w-4 fill-current text-pink-300" /> Play 3D Games
              </Link>
            </div>
            <div className="mt-9 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { value: (totalTools + totalGames).toLocaleString(), label: "Total Assets" },
                { value: totalTools.toLocaleString(), label: "Web & AI Tools" },
                { value: totalGames.toLocaleString(), label: "3D Browser Games" },
                { value: String(CATALOG_CATEGORIES.length), label: "Categories" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur-md">
                  <div className="display-font text-xl font-bold text-white sm:text-2xl">{stat.value}</div>
                  <div className="mt-0.5 text-[10px] font-medium text-slate-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[30px] bg-gradient-to-tr from-violet-600/30 via-fuchsia-500/20 to-cyan-400/30 blur-2xl" />
            <div className="relative overflow-hidden rounded-[24px] border border-white/20 bg-[#080b18] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <img src={ART_IMAGES.hero} alt="Futuristic 3D creative gaming portal with floating islands, AI orb, and neon car" className="h-[340px] w-full object-cover sm:h-[440px] lg:h-[500px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070914] via-transparent to-transparent" />
              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/60 px-3 py-2 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                WEBGL 3D ARCADE ONLINE
              </div>
              <div className="absolute right-4 top-4 rounded-xl border border-violet-400/30 bg-violet-950/75 px-3 py-2 text-right backdrop-blur-md">
                <div className="text-[10px] font-semibold text-violet-300">NEXUS ART ENGINE</div>
                <div className="text-xs font-bold text-white">6 Styles · 4K SVG/PNG</div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0a0e1e]/80 p-3 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 text-white"><Gamepad2 className="h-5 w-5" /></div>
                  <div>
                    <div className="text-xs font-bold text-white">5 Playable 3D Engines Ready</div>
                    <div className="text-[10px] text-slate-400">Racing · Adventure · Space · Builder · Mech</div>
                  </div>
                </div>
                <Link href="/arcade" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/12 text-white hover:bg-violet-500" aria-label="Launch 3D Arcade"><ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <div className="animate-float absolute -bottom-4 -left-4 hidden rounded-xl border border-cyan-400/30 bg-[#0d1428]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-2">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              <span className="text-[11px] font-bold text-white">AI Image Generator</span>
              <span className="text-[10px] text-emerald-300">Instant</span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY EXPLORER */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="section-kicker"><Layers className="h-3.5 w-3.5" /> ALL CATEGORIES INDEX</div>
            <h2 className="display-font mt-2 text-2xl font-bold text-white sm:text-3xl">Find Anything in Seconds</h2>
            <p className="mt-1.5 text-sm text-slate-400">Browse curated categories spanning creative AI, development, productivity, and 3D genres.</p>
          </div>
          <Link href="/catalog" className="btn-secondary !text-xs">View All 22 Categories <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {highlightCategories.map((category) => {
            const count = totalsByCategory.get(category.name) ?? 0;
            return (
              <Link key={category.name} href={`/catalog?type=${category.type}&category=${encodeURIComponent(category.name)}`} className="glass-card group rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/6" style={{ color: category.color }}>
                    <CategoryIcon name={category.icon} className="h-5 w-5" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-200" />
                </div>
                <div className="mt-3.5 text-sm font-bold text-white">{category.name}</div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">{category.description}</p>
                <div className="mt-3 text-[11px] font-semibold" style={{ color: category.color }}>{count.toLocaleString()} items →</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED 3D GAMES */}
      <section className="mt-18">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="section-kicker text-pink-300"><Gamepad2 className="h-3.5 w-3.5" /> PLAYABLE WEBGL 3D ARCADE</div>
            <h2 className="display-font mt-2 text-2xl font-bold text-white sm:text-3xl">Featured 3D Games</h2>
            <p className="mt-1.5 text-sm text-slate-400">Click Play 3D on any title to enter a live Three.js experience right inside the browser.</p>
          </div>
          <Link href="/catalog?type=game" className="btn-secondary !text-xs">Browse All {totalGames.toLocaleString()} 3D Games <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredGames.map((item) => <CatalogCard key={item.id} item={item} />)}
        </div>
      </section>

      {/* AI IMAGE STUDIO SPOTLIGHT */}
      <section className="mt-18 overflow-hidden rounded-[26px] border border-violet-400/20 bg-[#101325]">
        <div className="grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="section-kicker"><WandSparkles className="h-3.5 w-3.5" /> AI IMAGE GENERATION STUDIO</div>
            <h2 className="display-font mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">Turn Any Prompt Into Downloadable Art.</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Our prompt-aware creative engine transforms your ideas into detailed illustrations across cinematic 3D, cyberpunk neon, fantasy realms, pixel art, isometric worlds, and neon wireframe styles. Generate variations, inspect them full-screen, and download PNG or SVG files.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs text-slate-300">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><Sparkles className="mb-1.5 h-4 w-4 text-violet-300" />Prompt-aware synthesis</div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><Layers className="mb-1.5 h-4 w-4 text-cyan-300" />Up to 4 seeded variations</div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><Zap className="mb-1.5 h-4 w-4 text-amber-300" />Instant browser rendering</div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><Box className="mb-1.5 h-4 w-4 text-emerald-300" />Saved gallery + exports</div>
            </div>
            <Link href="/studio" className="btn-primary mt-6 w-full sm:w-auto !px-5 !py-3"><WandSparkles className="h-4 w-4" /> Open AI Image Studio <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {sampleArtworks.map((art) => (
              <div key={art.seed} className="overflow-hidden rounded-xl border border-white/12 bg-[#080b18]">
                <img src={art.src} alt={art.prompt} className="aspect-[4/5] w-full object-cover" />
                <div className="p-2.5">
                  <div className="truncate text-[11px] font-semibold text-white">{art.style.replaceAll("-", " ")}</div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-400">{art.prompt}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED TOOLS */}
      <section className="mt-18">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="section-kicker text-cyan-300"><Sparkles className="h-3.5 w-3.5" /> ALL-IN-ONE TOOLBOX</div>
            <h2 className="display-font mt-2 text-2xl font-bold text-white sm:text-3xl">Featured AI &amp; Web Tools</h2>
            <p className="mt-1.5 text-sm text-slate-400">Every listing opens a functional interactive workspace—no dead links.</p>
          </div>
          <Link href="/catalog?type=tool" className="btn-secondary !text-xs">Browse All {totalTools.toLocaleString()} Tools <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTools.map((item) => <CatalogCard key={item.id} item={item} />)}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="relative mt-18 overflow-hidden rounded-[26px] border border-violet-400/25 bg-gradient-to-r from-violet-950/65 via-[#151632] to-cyan-950/50 p-8 sm:p-12">
        <img src={ART_IMAGES.cosmic} alt="Cosmic 3D universe" className="absolute right-0 top-0 h-full w-full object-cover opacity-25" />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="section-kicker">START CREATING TODAY</div>
            <h2 className="display-font mt-2 text-2xl font-bold text-white sm:text-4xl">10,000 Worlds &amp; Tools. One Browser Tab.</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">Search every category, save favorites, create unique artwork, and play 3D games with zero installs.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/catalog" className="btn-primary"><Layers className="h-4 w-4" /> Explore Catalog</Link>
            <Link href="/tools" className="btn-secondary"><WandSparkles className="h-4 w-4" /> Open Tool Lab</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
