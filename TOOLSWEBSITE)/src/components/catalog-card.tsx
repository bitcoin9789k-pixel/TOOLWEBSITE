"use client";

import Link from "next/link";
import { ArrowUpRight, Bookmark, Gamepad2, Play, Sparkles, Star, WandSparkles } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { useExperience } from "@/components/experience-provider";
import { useFavorites } from "@/components/favorites-provider";
import { CATALOG_CATEGORIES } from "@/lib/catalog-data";
import { formatNumber, type CatalogItemDTO } from "@/lib/types";

export function CatalogCard({ item, variant = "default" }: { item: CatalogItemDTO; variant?: "default" | "compact" }) {
  const { openExperience } = useExperience();
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(item.id);
  const isGame = item.type === "game";
  const categoryConfig = CATALOG_CATEGORIES.find((entry) => entry.name === item.category);
  const Icon = CategoryIcon;

  return (
    <article className="glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl">
      <div
        className={`relative overflow-hidden ${variant === "compact" ? "h-36" : "h-44"}`}
        style={{ backgroundColor: `${item.accent}18` }}
      >
        {isGame ? (
          <Link href={`/item/${item.slug}`} className="block h-full w-full">
            <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e1b] via-[#0b0e1b]/15 to-transparent" />
          </Link>
        ) : (
          <Link href={`/item/${item.slug}`} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-grid">
            <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 65% 35%, ${item.accent}44, transparent 58%), linear-gradient(135deg, #11152b, #090c1a)` }} />
            <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full border border-white/12" />
            <div className="absolute -bottom-8 -left-5 h-24 w-24 rounded-3xl rotate-12 border border-white/10" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-[#0a0e20]/75 shadow-2xl backdrop-blur-md transition-transform duration-300 group-hover:scale-110" style={{ color: item.accent }}>
              <Icon name={categoryConfig?.icon ?? "Sparkles"} className="h-8 w-8" />
            </div>
            <div className="absolute bottom-3 left-3 rounded-md border border-white/12 bg-black/45 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-200">
              {item.subcategory}
            </div>
          </Link>
        )}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold backdrop-blur-md ${isGame ? "border-pink-400/35 bg-[#121022]/80 text-pink-200" : "border-cyan-400/35 bg-[#0d1a27]/80 text-cyan-200"}`}>
            {isGame ? <Gamepad2 className="h-3 w-3" /> : <WandSparkles className="h-3 w-3" />}
            {isGame ? "3D GAME" : "WEB TOOL"}
          </span>
          {item.isFeatured && (
            <span className="rounded-lg border border-amber-400/35 bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-200 backdrop-blur-md">FEATURED</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void toggleFavorite(item.id)}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${saved ? "border-pink-400/50 bg-pink-500/30 text-pink-200" : "border-white/20 bg-black/55 text-slate-200 hover:border-pink-400/50 hover:text-pink-200"}`}
          aria-label={saved ? "Remove from saved" : "Save to collection"}
        >
          <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-violet-300">
          <span>{item.category}</span>
          <span className="flex items-center gap-1 text-amber-300"><Star className="h-3 w-3 fill-current" /> {item.rating.toFixed(1)}</span>
        </div>
        <Link href={`/item/${item.slug}`} className="display-font mt-1.5 line-clamp-1 text-base font-bold text-white transition-colors group-hover:text-violet-200">
          {item.name}
        </Link>
        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">{item.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-md border border-white/8 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">{tag}</span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
          <span className="text-[11px] text-slate-500">{formatNumber(item.plays)} {isGame ? "plays" : "launches"}</span>
          <div className="flex items-center gap-1.5">
            <Link href={`/item/${item.slug}`} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/12 hover:text-white" aria-label="View full details">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button type="button" onClick={() => openExperience(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-500/22 px-2.5 py-1.5 text-[11px] font-bold text-violet-100 ring-1 ring-violet-400/35 transition-colors hover:bg-violet-500/40">
              {isGame ? <Play className="h-3 w-3 fill-current" /> : <Sparkles className="h-3 w-3" />}
              {isGame ? "Play 3D" : "Launch"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
