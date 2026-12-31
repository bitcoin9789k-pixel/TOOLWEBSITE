"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Download, Expand, Image as ImageIcon, Layers, Sparkles, Trash2, X } from "lucide-react";
import { CatalogCard } from "@/components/catalog-card";
import type { CatalogItemDTO, GenerationDTO } from "@/lib/types";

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
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 1280;
    canvas.height = img.naturalHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const anchor = document.createElement("a");
    anchor.href = canvas.toDataURL("image/png");
    anchor.download = filename;
    anchor.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function SavedPage() {
  const [items, setItems] = useState<CatalogItemDTO[]>([]);
  const [artworks, setArtworks] = useState<GenerationDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<GenerationDTO | null>(null);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    try {
      const [favRes, genRes] = await Promise.all([
        fetch("/api/favorites", { cache: "no-store" }),
        fetch("/api/generations", { cache: "no-store" }),
      ]);
      if (favRes.ok) {
        const data = (await favRes.json()) as { items?: CatalogItemDTO[] };
        setItems(data.items ?? []);
      }
      if (genRes.ok) {
        const data = (await genRes.json()) as { generations?: GenerationDTO[] };
        setArtworks(data.generations ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSaved();
  }, [loadSaved]);

  async function deleteArtwork(id: number) {
    const response = await fetch(`/api/generations?id=${id}`, { method: "DELETE" });
    if (response.ok) {
      setArtworks((previous) => previous.filter((item) => item.id !== id));
      if (preview?.id === id) setPreview(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="section-kicker"><Bookmark className="h-3.5 w-3.5" /> YOUR PERSONAL VAULT</div>
          <h1 className="display-font mt-2 text-3xl font-bold text-white sm:text-4xl">Saved Tools, 3D Games &amp; AI Art</h1>
          <p className="mt-2 text-sm text-slate-400">Favorites and generated artwork are stored in PostgreSQL and automatically restored for this browser.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/catalog" className="btn-secondary !text-xs"><Layers className="h-3.5 w-3.5" /> Explore Catalog</Link>
          <Link href="/studio" className="btn-primary !text-xs"><Sparkles className="h-3.5 w-3.5" /> Create More Art</Link>
        </div>
      </div>

      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="display-font text-xl font-bold text-white">Saved Catalog Items ({items.length})</h2>
        </div>
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading your saved collection...</div>
        ) : items.length === 0 ? (
          <div className="glass-panel rounded-2xl border-dashed p-10 text-center">
            <Bookmark className="mx-auto h-9 w-9 text-violet-300" />
            <h3 className="mt-3 text-base font-bold text-white">Nothing Saved Yet</h3>
            <p className="mt-1 text-xs text-slate-400">Click the bookmark icon on any tool or 3D game to save it here.</p>
            <Link href="/catalog" className="btn-primary mt-4 !text-xs">Discover 10,000 Assets</Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => <CatalogCard key={item.id} item={item} variant="compact" />)}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="display-font mb-4 text-xl font-bold text-white">Generated AI Artwork ({artworks.length})</h2>
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading generated artwork...</div>
        ) : artworks.length === 0 ? (
          <div className="glass-panel rounded-2xl border-dashed p-10 text-center">
            <ImageIcon className="mx-auto h-9 w-9 text-cyan-300" />
            <h3 className="mt-3 text-base font-bold text-white">Your Art Gallery Is Empty</h3>
            <p className="mt-1 text-xs text-slate-400">Generate artwork in AI Image Studio and it will appear here automatically.</p>
            <Link href="/studio" className="btn-primary mt-4 !text-xs">Open AI Image Studio</Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {artworks.map((art) => (
              <div key={art.id} className="glass-card overflow-hidden rounded-2xl">
                <button type="button" onClick={() => setPreview(art)} className="relative block h-44 w-full bg-[#080b18]">
                  <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.imageData)}`} alt={art.prompt} className="h-full w-full object-cover" />
                  <span className="absolute right-2 top-2 rounded-md bg-black/70 p-1.5 text-white"><Expand className="h-3.5 w-3.5" /></span>
                </button>
                <div className="p-3">
                  <div className="truncate text-xs font-semibold text-white">{art.prompt}</div>
                  <div className="mt-1 text-[10px] text-slate-400">{art.style} · Seed #{art.seed}</div>
                  <div className="mt-2.5 flex gap-1.5">
                    <button type="button" onClick={() => void downloadPng(art.imageData, `nexusverse-${art.seed}.png`)} className="flex-1 rounded-lg bg-violet-500/20 py-1.5 text-[10px] font-semibold text-violet-200">PNG</button>
                    <button type="button" onClick={() => downloadSvg(art.imageData, `nexusverse-${art.seed}.svg`)} className="rounded-lg bg-white/8 px-2 py-1.5 text-[10px] text-slate-200">SVG</button>
                    <button type="button" onClick={() => void deleteArtwork(art.id)} className="rounded-lg bg-rose-500/15 px-2 py-1.5 text-rose-300 hover:bg-rose-500/30"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {preview && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md" onClick={() => setPreview(null)}>
          <div className="glass-panel max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-4" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0"><div className="truncate text-sm font-bold text-white">{preview.prompt}</div><div className="text-[11px] text-slate-400">{preview.style} · {preview.aspectRatio} · Seed #{preview.seed}</div></div>
              <button type="button" onClick={() => setPreview(null)} className="rounded-lg bg-white/10 p-2 text-white"><X className="h-4 w-4" /></button>
            </div>
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(preview.imageData)}`} alt={preview.prompt} className="mx-auto max-h-[65vh] w-auto rounded-xl" />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => downloadSvg(preview.imageData, `nexusverse-${preview.seed}.svg`)} className="btn-secondary !text-xs"><Download className="h-3.5 w-3.5" /> SVG</button>
              <button type="button" onClick={() => void downloadPng(preview.imageData, `nexusverse-${preview.seed}.png`)} className="btn-primary !text-xs"><Download className="h-3.5 w-3.5" /> PNG</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
