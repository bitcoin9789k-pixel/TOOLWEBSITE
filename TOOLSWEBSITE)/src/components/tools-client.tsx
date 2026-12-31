"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Search, Sparkles, Star, WandSparkles } from "lucide-react";
import { ToolWorkbench } from "@/components/tool-workbench";
import { useExperience } from "@/components/experience-provider";
import { TOOL_CATEGORIES } from "@/lib/catalog-data";
import type { CatalogItemDTO } from "@/lib/types";

const ENGINE_OPTIONS = [
  { id: "prompt-enhancer", label: "AI Prompt Enhancer" },
  { id: "color-palette", label: "Color Palette" },
  { id: "json-formatter", label: "JSON Formatter" },
  { id: "shape-explorer", label: "3D Shape Lab" },
  { id: "svg-forge", label: "SVG Forge" },
  { id: "code-generator", label: "Code Builder" },
  { id: "seo-analyzer", label: "SEO Analyzer" },
  { id: "api-builder", label: "API Architect" },
];

export function ToolsClient({ initialTools, totalTools, initialEngine }: { initialTools: CatalogItemDTO[]; totalTools: number; initialEngine?: string }) {
  const { openExperience } = useExperience();
  const [tools, setTools] = useState<CatalogItemDTO[]>(initialTools);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(totalTools);
  const [loading, setLoading] = useState(false);

  const loadTools = useCallback(async (nextPage: number, append: boolean) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: "tool", page: String(nextPage), limit: "18", sort: "popular" });
      if (query.trim()) params.set("q", query.trim());
      if (category !== "all") params.set("category", category);
      const response = await fetch(`/api/catalog?${params.toString()}`, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { items: CatalogItemDTO[]; total: number };
      setTools((previous) => append ? [...previous, ...data.items] : data.items);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      void loadTools(1, false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [loadTools]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="section-kicker text-cyan-300"><WandSparkles className="h-3.5 w-3.5" /> INTERACTIVE TOOL LAB</div>
          <h1 className="display-font mt-2 text-3xl font-bold text-white sm:text-4xl">5,000 Tools. 12 Creative Categories. One Lab.</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">Use the live interactive workbench below and explore 5,000 detailed tool listings across design, AI image creation, development, analytics, productivity, and more.</p>
        </div>
        <Link href="/studio" className="btn-primary !text-xs"><Sparkles className="h-4 w-4" /> Dedicated AI Image Studio <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>

      <div className="mt-6">
        <ToolWorkbench engine={initialEngine} showEngineTabs />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {ENGINE_OPTIONS.map((option) => (
          <a key={option.id} href={`/tools?engine=${option.id}#tool-workbench`} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-violet-400/40 hover:text-white">
            {option.label}
          </a>
        ))}
      </div>

      <section id="tool-workbench" className="mt-12 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display-font text-2xl font-bold text-white">Complete Tool Directory</h2>
            <p className="mt-1 text-sm text-slate-400">{total.toLocaleString()} utility, AI, design and development tools ready to launch.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search 5,000 web tools..." className="input-field !py-2.5 pl-9 pr-3 text-xs" />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setCategory("all")} className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold ${category === "all" ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400"}`}>All Tool Categories</button>
          {TOOL_CATEGORIES.map((entry) => (
            <button key={entry.name} type="button" onClick={() => setCategory(entry.name)} className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold ${category === entry.name ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:text-white"}`}>{entry.name}</button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <div key={tool.id} className="glass-card flex flex-col rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/8" style={{ color: tool.accent }}><Box className="h-5 w-5" /></div>
                <span className="flex items-center gap-1 text-xs text-amber-300"><Star className="h-3 w-3 fill-current" /> {tool.rating.toFixed(1)}</span>
              </div>
              <div className="mt-3 text-[11px] font-semibold text-violet-300">{tool.category} · {tool.subcategory}</div>
              <Link href={`/item/${tool.slug}`} className="display-font mt-1 truncate text-base font-bold text-white hover:text-violet-300">{tool.name}</Link>
              <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">{tool.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tool.tags.slice(0, 2).map((tag) => <span key={tag} className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">{tag}</span>)}
              </div>
              <div className="mt-4 flex gap-2 border-t border-white/10 pt-3">
                <button type="button" onClick={() => openExperience(tool)} className="btn-primary flex-1 !py-2 !text-xs"><Sparkles className="h-3.5 w-3.5" /> Launch Tool</button>
                <Link href={`/item/${tool.slug}`} className="btn-secondary !px-2.5 !py-2 !text-xs">Details</Link>
              </div>
            </div>
          ))}
        </div>
        {loading && <div className="mt-5 text-center text-xs text-slate-400">Loading tools...</div>}
        {tools.length < total && !loading && (
          <div className="mt-7 text-center">
            <button type="button" onClick={() => { const next = page + 1; setPage(next); void loadTools(next, true); }} className="btn-secondary !px-6">Load More Tools</button>
          </div>
        )}
      </section>
    </div>
  );
}
