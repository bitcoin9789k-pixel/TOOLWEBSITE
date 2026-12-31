"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Gamepad2, Play, Search, Sparkles, Star } from "lucide-react";
import { GameStage, GAME_ENGINES } from "@/components/game-stage";
import { useExperience } from "@/components/experience-provider";
import { GAME_CATEGORIES } from "@/lib/catalog-data";
import type { CatalogItemDTO } from "@/lib/types";

export function ArcadeClient({ initialGames, totalGames }: { initialGames: CatalogItemDTO[]; totalGames: number }) {
  const { openExperience } = useExperience();
  const [stageEngine, setStageEngine] = useState<string>("neon-drift");
  const [stageTitle, setStageTitle] = useState<string>("Neon Drift Velocity 3D");
  const [games, setGames] = useState<CatalogItemDTO[]>(initialGames);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(totalGames);
  const [loading, setLoading] = useState(false);

  const loadGames = useCallback(async (nextPage: number, append: boolean) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: "game", page: String(nextPage), limit: "18", sort: "popular" });
      if (query.trim()) params.set("q", query.trim());
      if (category !== "all") params.set("category", category);
      const response = await fetch(`/api/catalog?${params.toString()}`, { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as { items: CatalogItemDTO[]; total: number };
      setGames((previous) => append ? [...previous, ...payload.items] : payload.items);
      setTotal(payload.total);
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      void loadGames(1, false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [loadGames]);

  function selectGame(item: CatalogItemDTO) {
    setStageEngine(item.engine);
    setStageTitle(item.name);
    document.getElementById("live-3d-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="section-kicker text-pink-300"><Gamepad2 className="h-3.5 w-3.5" /> REAL-TIME 3D WEBGL ARCADE</div>
          <h1 className="display-font mt-2 text-3xl font-bold text-white sm:text-4xl">5,000 Real 3D Games. Zero Downloads.</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">Play genuine Three.js 3D worlds with PBR materials, shadows, environment reflections, chase and orbit cameras. Race through neon cities, explore floating islands, battle in space and mech arenas, or build a floating metropolis.</p>
        </div>
        <Link href="/catalog?type=game" className="btn-secondary !text-xs">Browse Full 3D Game Catalog <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>

      <div id="live-3d-stage" className="mt-6 scroll-mt-24">
        <GameStage engine={stageEngine} title={stageTitle} onEngineChange={(nextEngine) => {
          setStageEngine(nextEngine);
          const meta = GAME_ENGINES.find((item) => item.id === nextEngine);
          if (meta) setStageTitle(`${meta.label} 3D`);
        }} />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {GAME_ENGINES.map((item) => {
          const Icon = item.icon;
          const active = stageEngine === item.id;
          return (
            <button key={item.id} type="button" onClick={() => { setStageEngine(item.id); setStageTitle(`${item.label} 3D`); document.getElementById("live-3d-stage")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`glass-card flex items-center gap-3 rounded-xl p-3 text-left ${active ? "!border-violet-400/60 bg-violet-500/15" : ""}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/8" style={{ color: item.accent }}><Icon className="h-4.5 w-4.5" /></div>
              <div className="min-w-0"><div className="truncate text-xs font-bold text-white">{item.label}</div><div className="text-[10px] text-slate-400">{item.category}</div></div>
            </button>
          );
        })}
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display-font text-2xl font-bold text-white">Explore the 3D Game Library</h2>
            <p className="mt-1 text-sm text-slate-400">{total.toLocaleString()} playable 3D games available. Select any game to load its compatible WebGL engine.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search 5,000 3D games..." className="input-field !py-2.5 pl-9 pr-3 text-xs" />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setCategory("all")} className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold ${category === "all" ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400"}`}>All Genres</button>
          {GAME_CATEGORIES.map((entry) => (
            <button key={entry.name} type="button" onClick={() => setCategory(entry.name)} className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold ${category === entry.name ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:text-white"}`}>{entry.name}</button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <div key={game.id} className="glass-card overflow-hidden rounded-2xl">
              <div className="relative h-36 overflow-hidden">
                <img src={game.image} alt={game.name} className="h-full w-full object-cover transition-transform hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e1b] via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-1 text-[10px] font-semibold text-pink-200">{game.category}</span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/item/${game.slug}`} className="display-font truncate text-sm font-bold text-white hover:text-violet-300">{game.name}</Link>
                  <span className="flex shrink-0 items-center gap-0.5 text-[11px] text-amber-300"><Star className="h-3 w-3 fill-current" /> {game.rating.toFixed(1)}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{game.description}</p>
                <div className="mt-3.5 flex gap-2">
                  <button type="button" onClick={() => selectGame(game)} className="btn-primary flex-1 !py-2 !text-xs"><Play className="h-3.5 w-3.5 fill-current" /> Play in Stage</button>
                  <button type="button" onClick={() => openExperience(game)} className="btn-secondary !px-2.5 !py-2 !text-xs">Popup</button>
                  <Link href={`/item/${game.slug}`} className="btn-secondary !px-2.5 !py-2 !text-xs">Details</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        {loading && <div className="mt-5 text-center text-xs text-slate-400">Loading 3D worlds...</div>}
        {games.length < total && !loading && (
          <div className="mt-7 text-center">
            <button type="button" onClick={() => { const next = page + 1; setPage(next); void loadGames(next, true); }} className="btn-secondary !px-6">
              <Sparkles className="h-4 w-4 text-violet-300" /> Load More 3D Games
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
