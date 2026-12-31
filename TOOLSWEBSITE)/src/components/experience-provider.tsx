"use client";

import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  Sparkles,
  X,
} from "lucide-react";
import { GameStage } from "@/components/game-stage";
import { ToolWorkbench } from "@/components/tool-workbench";
import { useFavorites } from "@/components/favorites-provider";
import { CATALOG_CATEGORIES } from "@/lib/catalog-data";
import type { CatalogItemDTO } from "@/lib/types";

type ExperienceContextValue = {
  openExperience: (item: CatalogItemDTO) => void;
  openSubmit: () => void;
  closeExperience: () => void;
};

const ExperienceContext = createContext<ExperienceContextValue>({
  openExperience: () => {},
  openSubmit: () => {},
  closeExperience: () => {},
});

export function useExperience() {
  return useContext(ExperienceContext);
}

function SubmitAssetModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"tool" | "game">("tool");
  const [category, setCategory] = useState("AI Image & Art");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const availableCategories = CATALOG_CATEGORIES.filter((entry) => entry.type === type);

  useEffect(() => {
    setCategory(availableCategories[0]?.name ?? "AI Image & Art");
  }, [type, availableCategories.length]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, category, description }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Submission failed");
      setSuccess(true);
      setName("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="glass-panel w-full max-w-lg rounded-2xl p-6" onClick={(event) => event.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <div className="section-kicker"><Sparkles className="h-3.5 w-3.5" /> COMMUNITY CATALOG</div>
            <h2 className="display-font mt-1.5 text-xl font-bold text-white">Submit a Tool or 3D Game</h2>
            <p className="mt-1 text-xs text-slate-400">Suggest a new creative utility or browser game. Your idea is saved directly to PostgreSQL.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg bg-white/8 p-2 text-slate-300 hover:bg-white/15"><X className="h-4 w-4" /></button>
        </div>

        {success ? (
          <div className="space-y-4 py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <div className="text-lg font-bold text-white">Submission Received!</div>
            <p className="text-xs text-slate-400">Your idea is now stored in the NexusVerse review queue. Keep exploring 10,000 live tools and games.</p>
            <button type="button" onClick={onClose} className="btn-primary">Done</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setType("tool")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${type === "tool" ? "border-violet-400 bg-violet-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400"}`}><Sparkles className="h-4 w-4" /> Web Tool</button>
              <button type="button" onClick={() => setType("game")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${type === "game" ? "border-pink-400 bg-pink-500/25 text-white" : "border-white/10 bg-white/5 text-slate-400"}`}><Gamepad2 className="h-4 w-4" /> 3D Game</button>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} required minLength={3} placeholder="e.g. Nebula Shader Composer" className="input-field px-3 py-2.5 text-xs" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Category</label>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="input-field px-3 py-2.5 text-xs">
                {availableCategories.map((cat) => <option key={cat.name} value={cat.name}>{cat.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">What Should It Do?</label>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} required minLength={10} rows={3} placeholder="Describe the features and experience..." className="input-field p-3 text-xs" />
            </div>
            {error && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-300">{error}</div>}
            <button type="submit" disabled={submitting} className="btn-primary w-full">{submitting ? "Submitting..." : "Submit to Catalog"}</button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [activeItem, setActiveItem] = useState<CatalogItemDTO | null>(null);
  const [modalEngine, setModalEngine] = useState<string>("");
  const [submitOpen, setSubmitOpen] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  const openExperience = useCallback((item: CatalogItemDTO) => {
    setActiveItem(item);
    setModalEngine(item.type === "game" ? item.engine : "");
  }, []);

  const openSubmit = useCallback(() => setSubmitOpen(true), []);
  const closeExperience = useCallback(() => setActiveItem(null), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveItem(null);
        setSubmitOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <ExperienceContext.Provider value={{ openExperience, openSubmit, closeExperience }}>
      {children}
      {activeItem && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/85 p-2 backdrop-blur-lg sm:p-4" onClick={closeExperience}>
          <div className="glass-panel flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#101424] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200">
                  {activeItem.type === "game" ? <Gamepad2 className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                  <div className="truncate display-font text-sm font-bold text-white sm:text-base">{activeItem.name}</div>
                  <div className="text-[11px] text-slate-400">{activeItem.category} · {activeItem.subcategory} · {activeItem.type === "game" ? "Playable 3D WebGL" : "Interactive Browser Tool"}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => void toggleFavorite(activeItem.id)} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${isFavorite(activeItem.id) ? "border-pink-400/40 bg-pink-500/20 text-pink-200" : "border-white/12 bg-white/5 text-slate-200"}`}>
                  <Bookmark className="h-3.5 w-3.5" fill={isFavorite(activeItem.id) ? "currentColor" : "none"} />
                  <span className="hidden sm:inline">{isFavorite(activeItem.id) ? "Saved" : "Save"}</span>
                </button>
                <Link href={`/item/${activeItem.slug}`} onClick={closeExperience} className="btn-secondary !px-2.5 !py-1.5 !text-xs">
                  Full Details <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button type="button" onClick={closeExperience} className="rounded-lg bg-white/10 p-2 text-slate-200 hover:bg-white/20" aria-label="Close experience"><X className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="overflow-y-auto p-3 sm:p-4">
              {activeItem.type === "game" ? (
                <GameStage engine={modalEngine} title={activeItem.name} accent={activeItem.accent} compact onEngineChange={setModalEngine} />
              ) : (
                <ToolWorkbench engine={activeItem.engine} title={activeItem.name} />
              )}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/4 px-4 py-3">
                <div className="min-w-0 max-w-2xl text-xs text-slate-400">{activeItem.details}</div>
                <Link href={`/item/${activeItem.slug}`} onClick={closeExperience} className="inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-white">Explore details <ArrowUpRight className="h-3.5 w-3.5" /></Link>
              </div>
            </div>
          </div>
        </div>
      )}
      {submitOpen && <SubmitAssetModal onClose={() => setSubmitOpen(false)} />}
    </ExperienceContext.Provider>
  );
}
