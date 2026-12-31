import Link from "next/link";
import { Box, Database, Globe2, Heart, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#060812]">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-400">
                <Box className="h-5 w-5 text-white" />
              </div>
              <span className="display-font text-lg font-bold text-white">NEXUS<span className="text-violet-400">VERSE</span></span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              A complete English-language creative web platform combining AI image generation, interactive web tools, and 10,000 playable 3D games and utilities.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              10,000 Catalog Records Live
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-300">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link href="/catalog" className="hover:text-white">Complete 10,000 Directory</Link></li>
              <li><Link href="/categories" className="hover:text-white">All 22 Categories With Details</Link></li>
              <li><Link href="/catalog?type=tool" className="hover:text-white">5,000 Web & AI Tools</Link></li>
              <li><Link href="/catalog?type=game" className="hover:text-white">5,000 3D Browser Games</Link></li>
              <li><Link href="/arcade" className="hover:text-white">3D Arcade Playground</Link></li>
              <li><Link href="/saved" className="hover:text-white">Saved Collection</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-300">Creative Studios</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link href="/studio" className="hover:text-white">AI Image Generation Studio</Link></li>
              <li><Link href="/tools?engine=color-palette" className="hover:text-white">Color Palette Studio</Link></li>
              <li><Link href="/tools?engine=shape-explorer" className="hover:text-white">3D WebGL Shape Lab</Link></li>
              <li><Link href="/tools?engine=json-formatter" className="hover:text-white">Developer JSON Formatter</Link></li>
              <li><Link href="/tools?engine=prompt-enhancer" className="hover:text-white">AI Prompt Enhancer</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-300">Platform Features</h3>
            <div className="mt-4 space-y-3 text-xs text-slate-400">
              <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-violet-300" /> Prompt-aware SVG & PNG art generator</div>
              <div className="flex items-center gap-2"><Globe2 className="h-4 w-4 text-cyan-300" /> Real-time Three.js 3D game engines</div>
              <div className="flex items-center gap-2"><Heart className="h-4 w-4 text-pink-300" /> Persistent favorites & saved artwork</div>
              <div className="flex items-center gap-2"><Database className="h-4 w-4 text-slate-300" /> Next.js · PostgreSQL · Drizzle ORM</div>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} NexusVerse. Built for creators, developers and players.</span>
          <span>Always in English · Instant Browser Play · No Downloads Required</span>
        </div>
      </div>
    </footer>
  );
}
