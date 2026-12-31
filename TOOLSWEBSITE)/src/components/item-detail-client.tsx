"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Gamepad2,
  Play,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { CatalogCard } from "@/components/catalog-card";
import { useExperience } from "@/components/experience-provider";
import { useFavorites } from "@/components/favorites-provider";
import { GameStage } from "@/components/game-stage";
import { ToolWorkbench } from "@/components/tool-workbench";
import { formatNumber, type CatalogItemDTO } from "@/lib/types";

export function ItemDetailClient({ item, related }: { item: CatalogItemDTO; related: CatalogItemDTO[] }) {
  const { openExperience } = useExperience();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [liveEngine, setLiveEngine] = useState(item.engine);
  const saved = isFavorite(item.id);
  const isGame = item.type === "game";

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-white">Home</Link><ChevronRight className="h-3 w-3" />
        <Link href={isGame ? "/arcade" : "/tools"} className="hover:text-white">{isGame ? "3D Arcade" : "Tool Lab"}</Link><ChevronRight className="h-3 w-3" />
        <Link href={`/catalog?type=${item.type}&category=${encodeURIComponent(item.category)}`} className="hover:text-white">{item.category}</Link><ChevronRight className="h-3 w-3" />
        <span className="text-violet-300">{item.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0b0f1e]">
          {isGame ? (
            <img src={item.image} alt={item.name} className="h-[320px] w-full object-cover sm:h-[420px]" />
          ) : (
            <div className="relative flex h-[320px] flex-col items-center justify-center overflow-hidden bg-grid sm:h-[420px]" style={{ background: `radial-gradient(circle at 50% 45%, ${item.accent}55, transparent 62%), #0a0e1d` }}>
              <div className="absolute h-72 w-72 rounded-full border border-white/10" />
              <div className="absolute h-52 w-52 rotate-12 rounded-3xl border border-white/15" />
              <Sparkles className="relative h-16 w-16" style={{ color: item.accent }} />
              <div className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-slate-300">{item.subcategory}</div>
            </div>
          )}
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/20 bg-black/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">{isGame ? "PLAYABLE 3D WEBGL" : "INTERACTIVE WEB TOOL"}</span>
            {item.isFeatured && <span className="rounded-lg border border-amber-400/30 bg-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 backdrop-blur-md">FEATURED</span>}
          </div>
        </div>

        <div className="glass-panel flex flex-col justify-between rounded-2xl p-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-violet-300">
              <span>{item.category} · {item.subcategory}</span>
              <span className="flex items-center gap-1 text-amber-300"><Star className="h-4 w-4 fill-current" /> {item.rating.toFixed(1)} / 5.0</span>
            </div>
            <h1 className="display-font mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">{item.name}</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p>
            <p className="mt-3 text-xs leading-6 text-slate-400">{item.details}</p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="text-[10px] text-slate-500">Access</div><div className="mt-1 text-xs font-bold text-emerald-300">{item.pricing}</div></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="text-[10px] text-slate-500">Level</div><div className="mt-1 text-xs font-bold text-white">{item.difficulty}</div></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="text-[10px] text-slate-500">Usage</div><div className="mt-1 text-xs font-bold text-cyan-300">{formatNumber(item.plays)}</div></div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="text-[10px] text-slate-500">Engine</div><div className="mt-1 truncate text-xs font-bold text-violet-300">{item.engine.replaceAll("-", " ")}</div></div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => openExperience(item)} className="btn-primary flex-1 !py-3">
                {isGame ? <Play className="h-4 w-4 fill-current" /> : <Zap className="h-4 w-4" />}
                {isGame ? "Play in Fullscreen Modal" : "Launch Interactive Tool"}
              </button>
              <button type="button" onClick={() => void toggleFavorite(item.id)} className={`btn-secondary !px-4 ${saved ? "!border-pink-400/50 !bg-pink-500/20 !text-pink-200" : ""}`}>
                <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
                {saved ? "Saved" : "Save"}
              </button>
            </div>
            <Link href={isGame ? "/arcade" : "/tools"} className="btn-ghost w-full !text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to {isGame ? "3D Arcade" : "Tool Lab"}</Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="glass-panel rounded-2xl p-6">
          <div className="section-kicker"><CheckCircle2 className="h-3.5 w-3.5" /> KEY FEATURES</div>
          <h2 className="display-font mt-2 text-xl font-bold text-white">What You Get</h2>
          <ul className="mt-4 space-y-3">
            {item.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-slate-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-500/20 text-[10px] font-bold text-violet-200">{index + 1}</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="mb-2 text-xs font-semibold text-slate-400">Tags</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Link key={tag} href={`/catalog?q=${encodeURIComponent(tag)}`} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-violet-200 hover:border-violet-400/50">#{tag}</Link>
              ))}
            </div>
          </div>
          <div className="mt-5 rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs text-cyan-200">
            <Cpu className="mb-1 h-4 w-4" />
            Runs natively in modern browsers. No plugin installation or external download required.
          </div>
        </div>

        <div id="live-demo" className="scroll-mt-24">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            {isGame ? <Gamepad2 className="h-4 w-4 text-pink-300" /> : <Sparkles className="h-4 w-4 text-violet-300" />}
            {isGame ? "Play This 3D Experience Now" : "Try This Interactive Tool Now"}
          </div>
          {isGame ? (
            <GameStage engine={liveEngine} title={item.name} accent={item.accent} compact onEngineChange={setLiveEngine} />
          ) : (
            <ToolWorkbench engine={item.engine} title={item.name} showEngineTabs={false} />
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="display-font text-2xl font-bold text-white">Related {isGame ? "3D Games" : "Tools"} You Might Like</h2>
            <Link href={`/catalog?type=${item.type}&category=${encodeURIComponent(item.category)}`} className="text-xs font-semibold text-violet-300 hover:text-white">See category →</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((entry) => <CatalogCard key={entry.id} item={entry} variant="compact" />)}
          </div>
        </section>
      )}
    </div>
  );
}
