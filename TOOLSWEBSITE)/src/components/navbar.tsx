"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  Box,
  Compass,
  Gamepad2,
  LayoutGrid,
  Menu,
  Plus,
  Search,
  Sparkles,
  WandSparkles,
  X,
} from "lucide-react";
import { useFavorites } from "@/components/favorites-provider";
import type { CatalogItemDTO } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Discover" },
  { href: "/catalog", label: "All 10,000" },
  { href: "/categories", label: "Categories" },
  { href: "/arcade", label: "3D Arcade" },
  { href: "/studio", label: "AI Image Studio" },
  { href: "/tools", label: "Tool Lab" },
];

export function Navbar({ onOpenSubmit }: { onOpenSubmit?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CatalogItemDTO[]>([]);
  const [searching, setSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/api/catalog?q=${encodeURIComponent(trimmed)}&limit=6`, {
          signal: controller.signal,
        });
        if (response.ok) {
          const data = (await response.json()) as { items?: CatalogItemDTO[] };
          setResults(data.items ?? []);
        }
      } catch {
        // Ignore aborted searches.
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((previous) => !previous);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : "/catalog");
  }

  return (
    <>
      <div className="border-b border-violet-500/15 bg-[#090b18]/95 px-4 py-2 text-center text-[11px] tracking-wide text-slate-300">
        <span className="mr-2 inline-flex items-center gap-1.5 font-semibold text-violet-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          LIVE PLATFORM
        </span>
        10,000 AI & Web Tools + Playable 3D Games · Instant Browser Access · English Creative Universe
      </div>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080a16]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-400 shadow-[0_0_24px_rgba(139,92,246,0.45)] transition-transform group-hover:scale-105">
              <Box className="h-5 w-5 text-white" strokeWidth={2.4} />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#080a16] bg-emerald-400" />
            </div>
            <div className="leading-none">
              <div className="display-font text-[18px] font-bold tracking-tight text-white">
                NEXUS<span className="text-violet-400">VERSE</span>
              </div>
              <div className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-slate-400">
                AI STUDIO · 3D ARCADE
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-violet-500/16 text-violet-200 ring-1 ring-violet-400/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 items-center gap-2.5 rounded-xl border border-white/12 bg-white/5 px-3 text-xs text-slate-400 transition-colors hover:border-violet-400/40 hover:text-white md:flex"
              aria-label="Search 10,000 tools and games"
            >
              <Search className="h-4 w-4" />
              <span>Search 10,000...</span>
              <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-slate-200 md:hidden"
              aria-label="Open search"
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              href="/saved"
              className="relative flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-400/40 hover:text-white"
              aria-label="Saved collection"
            >
              <Bookmark className="h-4 w-4 text-violet-300" />
              <span className="hidden sm:inline">Saved</span>
              {favoriteIds.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-500 px-1 text-[10px] text-white">
                  {favoriteIds.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => onOpenSubmit?.()}
              className="hidden h-10 items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/25 xl:flex"
            >
              <Plus className="h-4 w-4" />
              Submit Asset
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((previous) => !previous)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-slate-200 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#0b0e1c] px-4 py-4 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-200"
                >
                  {link.href === "/arcade" ? <Gamepad2 className="h-4 w-4 text-pink-400" /> : null}
                  {link.href === "/studio" ? <WandSparkles className="h-4 w-4 text-violet-400" /> : null}
                  {link.href === "/catalog" ? <LayoutGrid className="h-4 w-4 text-cyan-400" /> : null}
                  {link.href === "/" ? <Compass className="h-4 w-4 text-cyan-400" /> : null}
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSubmit?.();
                }}
                className="flex items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-2.5 text-sm text-violet-200"
              >
                <Plus className="h-4 w-4" />
                Submit Asset
              </button>
            </div>
          </div>
        )}
      </header>

      {searchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-md" onClick={() => setSearchOpen(false)}>
          <div className="glass-panel w-full max-w-2xl overflow-hidden rounded-2xl" onClick={(event) => event.stopPropagation()}>
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
              <Search className="h-5 w-5 shrink-0 text-violet-300" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search any of 10,000 AI tools and 3D games..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </form>
            <div className="max-h-[420px] overflow-y-auto p-3">
              {!query.trim() ? (
                <div className="space-y-3 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">Popular Searches</div>
                  <div className="flex flex-wrap gap-2">
                    {["AI Image", "3D Racing", "Crystal", "JSON", "City Builder", "Color Palette", "Mech"].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-violet-400/40 hover:text-white"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl bg-violet-500/10 p-3 text-xs leading-relaxed text-violet-200">
                    <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
                    Tip: Press Ctrl+K or ⌘K anytime to search the full 10,000-item PostgreSQL catalog.
                  </div>
                </div>
              ) : searching && results.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400">Searching the universe...</div>
              ) : results.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400">No matches found for &ldquo;{query}&rdquo;.</div>
              ) : (
                <div className="space-y-1.5">
                  {results.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/7">
                      <Link href={`/item/${item.slug}`} onClick={() => setSearchOpen(false)} className="flex min-w-0 flex-1 items-center gap-3">
                        <img src={item.image} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">{item.name}</div>
                          <div className="text-xs text-slate-400">{item.category} · {item.type === "game" ? "3D Game" : "Web Tool"}</div>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() => void toggleFavorite(item.id)}
                        className={`rounded-lg p-2 ${isFavorite(item.id) ? "text-pink-400" : "text-slate-500 hover:text-pink-300"}`}
                        aria-label="Toggle favorite"
                      >
                        <Bookmark className="h-4 w-4" fill={isFavorite(item.id) ? "currentColor" : "none"} />
                      </button>
                      <Link href={`/item/${item.slug}`} onClick={() => setSearchOpen(false)} className="rounded-lg bg-violet-500/20 p-2 text-violet-200 hover:bg-violet-500/35">
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-violet-200 hover:bg-white/10"
                  >
                    View all results for &ldquo;{query}&rdquo; <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
