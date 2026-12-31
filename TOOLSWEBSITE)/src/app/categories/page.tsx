import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { ArrowRight, Gamepad2, Layers, Sparkles } from "lucide-react";
import { db } from "@/db";
import { catalogItems } from "@/db/schema";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { CategoryIcon } from "@/components/category-icon";
import { CATALOG_CATEGORIES } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "All 22 Categories & Detailed Directory | NexusVerse",
  description: "Browse all 22 categories across 5,000 AI/web tools and 5,000 playable 3D browser games with detailed descriptions and examples.",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await ensureCatalogSeeded();
  const [categoryCounts, samples] = await Promise.all([
    db.select({ category: catalogItems.category, total: sql<number>`count(*)::int` }).from(catalogItems).groupBy(catalogItems.category),
    db.select().from(catalogItems).orderBy(desc(catalogItems.plays)).limit(120),
  ]);
  const countMap = new Map(categoryCounts.map((row) => [row.category, row.total]));
  const toolCategories = CATALOG_CATEGORIES.filter((category) => category.type === "tool");
  const gameCategories = CATALOG_CATEGORIES.filter((category) => category.type === "game");

  function renderCategoryGroup(title: string, subtitle: string, categories: typeof toolCategories) {
    return (
      <section className="mt-11">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="section-kicker">{title.toUpperCase()}</div>
            <h2 className="display-font mt-2 text-2xl font-bold text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          </div>
          <Link href={categories[0].type === "tool" ? "/catalog?type=tool" : "/catalog?type=game"} className="btn-secondary !text-xs">View All <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {categories.map((category) => {
            const examples = samples.filter((entry) => entry.category === category.name).slice(0, 3);
            const count = countMap.get(category.name) ?? 0;
            return (
              <div key={category.name} className="glass-card flex flex-col rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/6" style={{ color: category.color }}>
                      <CategoryIcon name={category.icon} className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="display-font text-lg font-bold text-white">{category.name}</h3>
                      <div className="text-xs font-semibold" style={{ color: category.color }}>{count.toLocaleString()} items in catalog</div>
                    </div>
                  </div>
                  <Link href={`/catalog?type=${category.type}&category=${encodeURIComponent(category.name)}`} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-violet-500/30 hover:text-white" aria-label={`Browse ${category.name}`}><ArrowRight className="h-4 w-4" /></Link>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">{category.description}</p>
                <div className="mt-4 flex-1 space-y-1.5 rounded-xl border border-white/8 bg-[#080b18]/65 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Featured Examples</div>
                  {examples.map((entry) => (
                    <Link key={entry.id} href={`/item/${entry.slug}`} className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-xs text-slate-300 hover:bg-white/5 hover:text-white">
                      <span className="truncate">{entry.name}</span>
                      <span className="shrink-0 text-[10px] text-violet-300">{entry.type === "game" ? "Play 3D" : "Open Tool"} →</span>
                    </Link>
                  ))}
                </div>
                <Link href={`/catalog?type=${category.type}&category=${encodeURIComponent(category.name)}`} className="btn-secondary mt-4 !py-2 !text-xs">Explore {category.name}</Link>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="glass-panel overflow-hidden rounded-3xl p-7 sm:p-10">
        <div className="section-kicker"><Layers className="h-3.5 w-3.5" /> FULL CATEGORY DIRECTORY</div>
        <h1 className="display-font mt-2 text-3xl font-bold text-white sm:text-5xl">Every Category, Covered in Detail.</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          NexusVerse organizes exactly 10,000 browser-ready digital assets into 22 categories: 12 tool categories with 5,000 AI &amp; web utilities, and 10 playable 3D game genres with 5,000 browser-native 3D titles. Select any category to filter the live catalog.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-violet-400/20 bg-violet-500/10 p-4"><Sparkles className="h-6 w-6 text-violet-300" /><div><div className="text-xl font-bold text-white">12</div><div className="text-xs text-slate-400">AI &amp; Web Tool Categories</div></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-pink-400/20 bg-pink-500/10 p-4"><Gamepad2 className="h-6 w-6 text-pink-300" /><div><div className="text-xl font-bold text-white">10</div><div className="text-xs text-slate-400">Playable 3D Game Genres</div></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-4"><Layers className="h-6 w-6 text-cyan-300" /><div><div className="text-xl font-bold text-white">10,000</div><div className="text-xs text-slate-400">Indexed Tools &amp; 3D Games</div></div></div>
        </div>
      </div>
      {renderCategoryGroup("AI & Web Tool Categories", "12 detailed categories covering 5,000 creative, developer, business, and productivity tools.", toolCategories)}
      {renderCategoryGroup("3D Browser Game Genres", "10 interactive 3D genres with 5,000 WebGL games playable directly in the browser.", gameCategories)}
    </div>
  );
}
