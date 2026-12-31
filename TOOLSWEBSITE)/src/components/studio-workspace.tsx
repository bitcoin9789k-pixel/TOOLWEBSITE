"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Download,
  Expand,
  Image as ImageIcon,
  Layers,
  Loader2,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  WandSparkles,
  X,
} from "lucide-react";
import { ASPECT_RATIOS, MOOD_PRESETS, PROMPT_IDEAS, STYLE_PRESETS } from "@/lib/art-engine";
import { ART_IMAGES } from "@/lib/catalog-data";
import type { GenerationDTO } from "@/lib/types";

function downloadSvg(svg: string, filename: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function downloadPng(svg: string, filename: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to render SVG image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 1280;
    canvas.height = img.naturalHeight || 720;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    const pngUrl = canvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = pngUrl;
    anchor.download = filename;
    anchor.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function StudioWorkspace() {
  const [prompt, setPrompt] = useState(PROMPT_IDEAS[0]);
  const [style, setStyle] = useState<string>("cinematic-3d");
  const [mood, setMood] = useState<string>("epic");
  const [aspectRatio, setAspectRatio] = useState<string>("16:9");
  const [count, setCount] = useState<number>(4);
  const [seedInput, setSeedInput] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<GenerationDTO[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [latest, setLatest] = useState<GenerationDTO[]>([]);
  const [previewItem, setPreviewItem] = useState<GenerationDTO | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/generations", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { generations?: GenerationDTO[] };
        setHistory(data.generations ?? []);
      }
    } catch {
      // Keep current state if offline.
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function handleGenerate(event: React.FormEvent) {
    event.preventDefault();
    if (prompt.trim().length < 3) {
      setError("Describe what you want to create with at least 3 characters.");
      return;
    }
    setError("");
    setGenerating(true);
    try {
      const body: Record<string, unknown> = { prompt: prompt.trim(), style, mood, aspectRatio, count };
      if (seedInput.trim()) body.seed = Number(seedInput.trim()) || Math.floor(Math.random() * 999999);
      const response = await fetch("/api/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { generations?: GenerationDTO[]; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Generation failed");
      const created = data.generations ?? [];
      setLatest(created);
      setHistory((previous) => [...created, ...previous].slice(0, 40));
      if (created[0]) setPreviewItem(created[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate images");
    } finally {
      setGenerating(false);
    }
  }

  async function deleteArtwork(id: number) {
    try {
      const response = await fetch(`/api/generations?id=${id}`, { method: "DELETE" });
      if (response.ok) {
        setHistory((previous) => previous.filter((item) => item.id !== id));
        if (previewItem?.id === id) setPreviewItem(null);
      }
    } catch {
      // Ignore transient deletion errors.
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[430px_1fr]">
        <form onSubmit={handleGenerate} className="glass-panel space-y-5 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300"><WandSparkles className="h-5 w-5" /></div>
              <div>
                <h2 className="display-font text-base font-bold text-white">Creation Controls</h2>
                <p className="text-[11px] text-slate-400">Prompt-aware visual synthesis engine</p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">ONLINE</span>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200">Describe Your Artwork</label>
              <span className="text-[11px] text-slate-500">{prompt.length}/500</span>
            </div>
            <textarea
              value={prompt}
              maxLength={500}
              onChange={(event) => setPrompt(event.target.value)}
              rows={4}
              className="input-field resize-none p-3 text-sm leading-6"
              placeholder="A glowing crystal citadel floating above waterfalls at sunset..."
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PROMPT_IDEAS.slice(0, 4).map((idea, index) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setPrompt(idea)}
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-slate-300 hover:border-violet-400/40 hover:text-white"
                >
                  Idea {index + 1}: {idea.split(" ").slice(0, 4).join(" ")}...
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-200">Visual Style</label>
            <div className="grid grid-cols-2 gap-2">
              {STYLE_PRESETS.map((preset) => {
                const active = style === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setStyle(preset.id)}
                    className={`rounded-xl border p-2.5 text-left transition-all ${active ? "border-violet-400 bg-violet-500/20" : "border-white/10 bg-white/4 hover:border-white/25"}`}
                  >
                    <div className="text-xs font-semibold text-white">{preset.label}</div>
                    <div className="mt-0.5 text-[10px] leading-tight text-slate-400">{preset.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-200">Atmosphere / Mood</label>
            <div className="grid grid-cols-4 gap-1.5">
              {MOOD_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setMood(preset.id)}
                  className={`rounded-lg border py-2 text-[11px] font-semibold ${mood === preset.id ? "border-cyan-400 bg-cyan-500/20 text-cyan-200" : "border-white/10 bg-white/5 text-slate-400 hover:text-white"}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-200">Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-1.5">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() => setAspectRatio(ratio.id)}
                    className={`rounded-lg border py-1.5 text-[11px] font-semibold ${aspectRatio === ratio.id ? "border-violet-400 bg-violet-500/20 text-white" : "border-white/10 bg-white/5 text-slate-400"}`}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-200">Variations</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 4].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCount(value)}
                    className={`rounded-lg border py-2 text-xs font-semibold ${count === value ? "border-violet-400 bg-violet-500/20 text-white" : "border-white/10 bg-white/5 text-slate-400"}`}
                  >
                    {value}x
                  </button>
                ))}
              </div>
              <div className="relative mt-2">
                <input
                  type="number"
                  value={seedInput}
                  onChange={(event) => setSeedInput(event.target.value)}
                  placeholder="Seed (optional)"
                  className="input-field px-2.5 py-1.5 text-[11px]"
                />
              </div>
            </div>
          </div>

          {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">{error}</div>}

          <button type="submit" disabled={generating} className="btn-primary w-full !py-3.5">
            {generating ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Sparkles className="h-4.5 w-4.5" />}
            {generating ? "Rendering Art Variations..." : `Generate ${count} AI Artwork${count > 1 ? "s" : ""}`}
          </button>
          <div className="text-center text-[11px] text-slate-500">Every generated image is saved automatically to your NexusVerse gallery.</div>
        </form>

        <div className="glass-panel flex flex-col overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="display-font text-base font-bold text-white">Generation Canvas</h2>
              <p className="text-xs text-slate-400">Inspect, zoom, and download vector or high-resolution PNG artwork</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Layers className="h-4 w-4 text-violet-300" />
              {latest.length ? `${latest.length} fresh outputs` : "Ready to render"}
            </div>
          </div>
          <div className="flex-1 p-4 sm:p-5">
            {generating ? (
              <div className="flex h-full min-h-[430px] flex-col items-center justify-center rounded-xl border border-violet-400/20 bg-grid text-center">
                <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600/35 to-cyan-500/30 shadow-[0_0_60px_rgba(139,92,246,0.45)]">
                  <Sparkles className="h-10 w-10 animate-pulse text-violet-200" />
                </div>
                <div className="display-font mt-5 text-lg font-bold text-white">Synthesizing visual layers...</div>
                <p className="mt-1 max-w-xs text-xs text-slate-400">Composing scene geometry, lighting, atmospheric depth and seeded style variations.</p>
              </div>
            ) : latest.length > 0 ? (
              <div className={`grid gap-4 ${latest.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"}`}>
                {latest.map((item, index) => (
                  <div key={item.id} className="group overflow-hidden rounded-xl border border-violet-400/25 bg-[#090d1b]">
                    <div className="relative overflow-hidden bg-[#060914]">
                      <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.imageData)}`} alt={item.prompt} className="max-h-[380px] w-full object-contain" />
                      <div className="absolute right-2.5 top-2.5 flex gap-1.5">
                        <button type="button" onClick={() => setPreviewItem(item)} className="rounded-lg bg-black/70 p-2 text-white hover:bg-violet-600" aria-label="Expand artwork"><Expand className="h-4 w-4" /></button>
                        <button type="button" onClick={() => void downloadPng(item.imageData, `nexusverse-art-${item.seed}.png`)} className="rounded-lg bg-black/70 p-2 text-cyan-300 hover:bg-cyan-600 hover:text-white" aria-label="Download PNG"><Download className="h-4 w-4" /></button>
                      </div>
                      <span className="absolute left-2.5 top-2.5 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-semibold text-violet-200">Variation {index + 1}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-white">{item.prompt}</div>
                        <div className="mt-0.5 text-[10px] text-slate-400">{item.style} · {item.mood} · {item.aspectRatio} · Seed #{item.seed}</div>
                      </div>
                      <button type="button" onClick={() => downloadSvg(item.imageData, `nexusverse-art-${item.seed}.svg`)} className="rounded-lg border border-white/12 bg-white/5 px-2 py-1.5 text-[10px] font-semibold text-slate-200 hover:bg-white/12">SVG</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative flex h-full min-h-[430px] flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#090d1c] p-6 text-center">
                <img src={ART_IMAGES.ai} alt="AI creative studio preview" className="absolute inset-0 h-full w-full object-cover opacity-35" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080b18] via-[#080b18]/55 to-[#080b18]/45" />
                <div className="relative z-10 max-w-md">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/25 ring-1 ring-violet-400/40 backdrop-blur-md">
                    <ImageIcon className="h-7 w-7 text-violet-200" />
                  </div>
                  <h3 className="display-font mt-4 text-2xl font-bold text-white">Your Next World Starts With a Prompt</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">Enter any idea on the left, select a visual style and mood, and generate up to 4 unique downloadable artworks in seconds.</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] text-violet-200">6 Art Styles</span>
                    <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] text-cyan-200">PNG + SVG Export</span>
                    <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] text-emerald-200">Saved Gallery</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Save className="h-5 w-5 text-violet-300" />
            <div>
              <h2 className="display-font text-base font-bold text-white">Saved Artwork Gallery</h2>
              <p className="text-xs text-slate-400">Your generated creations persist in PostgreSQL for this browser session</p>
            </div>
          </div>
          <button type="button" onClick={() => void loadHistory()} className="btn-ghost !text-xs"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
        </div>
        {loadingHistory ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading your artwork gallery...</div>
        ) : history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-white/3 py-10 text-center text-xs text-slate-400">
            No saved artwork yet. Generate your first creation above to populate your gallery.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {history.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#090d1a]">
                <button type="button" onClick={() => setPreviewItem(item)} className="relative block h-40 w-full overflow-hidden bg-black/40">
                  <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.imageData)}`} alt={item.prompt} className="h-full w-full object-cover transition-transform hover:scale-105" />
                </button>
                <div className="p-3">
                  <div className="truncate text-xs font-semibold text-white">{item.prompt}</div>
                  <div className="mt-1 text-[10px] text-slate-400">{item.style} · Seed {item.seed}</div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button type="button" onClick={() => void downloadPng(item.imageData, `nexusverse-${item.seed}.png`)} className="flex-1 rounded-lg bg-violet-500/20 py-1.5 text-[10px] font-semibold text-violet-200 hover:bg-violet-500/35">PNG</button>
                    <button type="button" onClick={() => downloadSvg(item.imageData, `nexusverse-${item.seed}.svg`)} className="rounded-lg bg-white/8 px-2.5 py-1.5 text-[10px] text-slate-200 hover:bg-white/15">SVG</button>
                    <button type="button" onClick={() => void deleteArtwork(item.id)} className="rounded-lg bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/25" aria-label="Delete artwork"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewItem && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md" onClick={() => setPreviewItem(null)}>
          <div className="glass-panel max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-4" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-white">{previewItem.prompt}</h3>
                <div className="text-[11px] text-slate-400">{previewItem.style} · {previewItem.mood} · {previewItem.aspectRatio} · Seed #{previewItem.seed}</div>
              </div>
              <button type="button" onClick={() => setPreviewItem(null)} className="rounded-lg bg-white/10 p-2 text-slate-200 hover:bg-white/20"><X className="h-4 w-4" /></button>
            </div>
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewItem.imageData)}`} alt={previewItem.prompt} className="mx-auto max-h-[65vh] w-auto rounded-xl object-contain" />
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setPrompt(previewItem.prompt)} className="btn-secondary !text-xs"><SlidersHorizontal className="h-3.5 w-3.5" /> Load Prompt</button>
              <button type="button" onClick={() => downloadSvg(previewItem.imageData, `nexusverse-${previewItem.seed}.svg`)} className="btn-secondary !text-xs"><Download className="h-3.5 w-3.5" /> Download SVG</button>
              <button type="button" onClick={() => void downloadPng(previewItem.imageData, `nexusverse-${previewItem.seed}.png`)} className="btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> Download PNG</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
