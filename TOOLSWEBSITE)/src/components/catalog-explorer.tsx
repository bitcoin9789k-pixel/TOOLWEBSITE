"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Grid2X2,
  Layers,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { CatalogCard } from "@/components/catalog-card";
import { CategoryIcon } from "@/components/category-icon";
import { useExperience } from "@/components/experience-provider";
import { CATALOG_CATEGORIES } from "@/lib/catalog-data";
import { formatNumber, type CatalogItemDTO } from "@/lib/types";

type InitialFilters = {
  q: string;
  type: string;
  category: string;
};

type CategoryCount = { category: string; type: string; total: number };

type CatalogResponse = {
  items: CatalogItemDTO[];
  total: number;
  totalTools: number;
  totalGames: number;
  totalCatalog: number;
  page: number;
  totalPages: number;
  categoryCounts: CategoryCount[];
};

export function CatalogExplorer({ initial }: { initial: InitialFilters }) {
  const router = useRouter();
  const { openExperience } = useExperience();
  const [query, setQuery] = useState(initial.q);
  const [debouncedQuery, setDebouncedQuery] = useState(initial.q);
  const [type, setType] = useState(initial.type === "tool" || initial.type === "game" ? initial.type : "all");
  const [category, setCategory] = useState(initial.category || "all");
  const [sort, setSort] = useState("popular");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CatalogResponse>({
    items: [],
    total: 10000,
    totalTools: 5000,
    totalGames: 5000,
    totalCatalog: 10000,
    page: 1,
    totalPages: 1,
    categoryCounts: [],
  });
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
    if (type !== "all") params.set("type", type);
    if (category !== "all") params.set("category", category);
    const url = params.size ? `/catalog?${params.toString()}` : "/catalog";
    window.history.replaceState(null, "", url);
  }, [debouncedQuery, type, category]);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: debouncedQuery,
        type,
        category,
        sort,
        page: String(page),
        limit: "24",
      });
      if (featuredOnly) params.set("featured", "true");
      const response = await fetch(`/api/catalog?${params.toString()}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Catalog request failed");
      const result = (await response.json()) as CatalogResponse;
      setData(result);
    } catch {
      // Keep previous results on transient network failure.
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, type, category, sort, page, featuredOnly]);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  function selectType(nextType: string) {
    setType(nextType);
    if (category !== "all") {
      const matched = CATALOG_CATEGORIES.find((cat) => cat.name === category);
      if (matched && nextType !== "all" && matched.type !== nextType) setCategory("all");
    }
    setPage(1);
  }

  function selectCategory(nextCategory: string) {
    setCategory(nextCategory);
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setDebouncedQuery("");
    setType("all");
    setCategory("all");
    setSort("popular");
    setFeaturedOnly(false);
    setPage(1);
    router.replace("/catalog");
  }

  const visibleCategories = CATALOG_CATEGORIES.filter((entry) => type === "all" || entry.type === type);
  const countMap = new Map(data.categoryCounts.map((entry) => [entry.category, entry.total]));

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="section-kicker"><Layers className="h-3.5 w-3.5" /> COMPLETE DIRECTORY</div>
          <h1 className="display-font mt-2 text-3xl font-bold text-white sm:text-4xl">Explore 10,000 Tools &amp; 3D Games</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Search every category with real-time PostgreSQL filters. Launch any tool or 3D game instantly, inspect full specifications, and save your favorites.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-violet-400/25 bg-violet-500/10 px-4 py-2.5 text-xs font-semibold text-violet-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>{data.totalCatalog.toLocaleString()} indexed records live</span>
        </div>
      </div>

      {/* MAIN SEARCH + TYPE BAR */}
      <div className="glass-panel mt-6 rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, feature, category, or keyword across 10,000 items..."
              className="input-field !py-3 pl-10 pr-9 text-sm"
            />
            {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All (${data.totalCatalog.toLocaleString()})` },
              { id: "tool", label: `Tools (${data.totalTools.toLocaleString()})` },
              { id: "game", label: `3D Games (${data.totalGames.toLocaleString()})` },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => selectType(option.id)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${type === option.id ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="text-xs text-slate-400">
            Showing <span className="font-bold text-white">{data.total.toLocaleString()}</span> results
            {category !== "all" && <span className="ml-2 rounded-md bg-violet-500/20 px-2 py-0.5 text-violet-200">{category}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300">
              <input type="checkbox" checked={featuredOnly} onChange={(event) => { setFeaturedOnly(event.target.checked); setPage(1); }} className="accent-violet-500" />
              Featured Only
            </label>
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="input-field !w-auto px-3 py-1.5 text-xs">
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest Added</option>
              <option value="az">Name A–Z</option>
            </select>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-1">
              <button type="button" onClick={() => setView("grid")} className={`rounded-md p-1.5 ${view === "grid" ? "bg-violet-500 text-white" : "text-slate-400 hover:text-white"}`} aria-label="Grid view"><Grid2X2 className="h-4 w-4" /></button>
              <button type="button" onClick={() => setView("list")} className={`rounded-md p-1.5 ${view === "list" ? "bg-violet-500 text-white" : "text-slate-400 hover:text-white"}`} aria-label="List view"><List className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
        {/* SIDEBAR */}
        <aside className="space-y-4">
          <div className="glass-panel rounded-2xl p-4 lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white"><SlidersHorizontal className="h-4 w-4 text-violet-300" /> Categories</div>
              {(category !== "all" || query || type !== "all" || featuredOnly) && (
                <button type="button" onClick={clearFilters} className="text-[11px] font-semibold text-pink-300 hover:text-white">Reset</button>
              )}
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => selectCategory("all")}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold ${category === "all" ? "bg-violet-500/25 text-white" : "text-slate-400 hover:bg-white/6 hover:text-white"}`}
              >
                <span>All Categories</span>
                <span className="text-[10px] text-slate-400">{type === "tool" ? data.totalTools : type === "game" ? data.totalGames : data.totalCatalog}</span>
              </button>
              {visibleCategories.map((entry) => {
                const count = countMap.get(entry.name) ?? 0;
                const active = category === entry.name;
                return (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => selectCategory(entry.name)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${active ? "bg-violet-500/25 font-semibold text-white" : "text-slate-400 hover:bg-white/6 hover:text-slate-100"}`}
                  >
                    <span className="flex min-w-0 items-center gap-2"><CategoryIcon name={entry.icon} className="h-3.5 w-3.5 shrink-0" style={{ color: entry.color }} /><span className="truncate">{entry.name}</span></span>
                    <span className="shrink-0 text-[10px] text-slate-500">{count.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* RESULTS */}
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {visibleCategories.slice(0, 12).map((entry) => (
              <button key={entry.name} type="button" onClick={() => selectCategory(category === entry.name ? "all" : entry.name)} className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${category === entry.name ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/4 text-slate-400 hover:text-white"}`}>
                {entry.name}
              </button>
            ))}
          </div>

          {loading && data.items.length === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/5" />)}
            </div>
          ) : data.items.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <Search className="mx-auto h-10 w-10 text-slate-500" />
              <h3 className="mt-4 text-lg font-bold text-white">No matching tools or games</h3>
              <p className="mt-1 text-sm text-slate-400">Try a broader search term or clear your active category filter.</p>
              <button type="button" onClick={clearFilters} className="btn-primary mt-5">Reset Filters</button>
            </div>
          ) : view === "grid" ? (
            <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-70" : ""}`}>
              {data.items.map((item) => <CatalogCard key={item.id} item={item} variant="compact" />)}
            </div>
          ) : (
            <div className={`space-y-2.5 ${loading ? "opacity-70" : ""}`}>
              {data.items.map((item) => (
                <div key={item.id} className="glass-card flex flex-col gap-3 rounded-xl p-3 sm:flex-row sm:items-center">
                  <img src={item.image} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className={`font-bold uppercase ${item.type === "game" ? "text-pink-300" : "text-cyan-300"}`}>{item.type === "game" ? "3D Game" : "Web Tool"}</span>
                      <span className="text-slate-500">·</span>
                      <span className="text-violet-300">{item.category}</span>
                      <span className="flex items-center gap-0.5 text-amber-300"><Star className="h-3 w-3 fill-current" /> {item.rating.toFixed(1)}</span>
                    </div>
                    <div className="display-font mt-1 truncate text-sm font-bold text-white">{item.name}</div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-400">{item.description}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden text-[11px] text-slate-500 xl:inline">{formatNumber(item.plays)} uses</span>
                    <button type="button" onClick={() => openExperience(item)} className="btn-primary !px-3 !py-2 !text-xs">
                      {item.type === "game" ? <Gamepad2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                      {item.type === "game" ? "Play 3D" : "Launch"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.totalPages > 1 && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/4 px-4 py-3">
              <div className="text-xs text-slate-400">
                Page <span className="font-bold text-white">{data.page}</span> of <span className="font-bold text-white">{data.totalPages.toLocaleString()}</span> · {data.total.toLocaleString()} matching items
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" disabled={page <= 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))} className="btn-secondary !px-2.5 !py-1.5 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Prev</button>
                <span className="px-2 text-xs font-semibold text-violet-200">{data.page}</span>
                <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((prev) => Math.min(data.totalPages, prev + 1))} className="btn-secondary !px-2.5 !py-1.5 disabled:opacity-40">Next <ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
