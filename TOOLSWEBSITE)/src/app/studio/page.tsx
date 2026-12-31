import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gamepad2, Sparkles, WandSparkles } from "lucide-react";
import { StudioWorkspace } from "@/components/studio-workspace";

export const metadata: Metadata = {
  title: "AI Image Generation Studio | NexusVerse",
  description: "Create unique prompt-driven artwork in 6 visual styles, generate variations, save your gallery, and export PNG or SVG.",
};

export default function StudioPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="section-kicker"><WandSparkles className="h-3.5 w-3.5" /> AI CREATIVE ENGINE</div>
          <h1 className="display-font mt-2 text-3xl font-bold text-white sm:text-4xl">AI Web Image Studio</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">Describe your idea, select a style and atmosphere, generate up to four unique variations, and save or export your artwork as PNG or SVG.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/tools?engine=prompt-enhancer" className="btn-secondary !text-xs"><Sparkles className="h-3.5 w-3.5 text-violet-300" /> Enhance a Prompt</Link>
          <Link href="/arcade" className="btn-secondary !text-xs"><Gamepad2 className="h-3.5 w-3.5 text-pink-300" /> Play 3D Games <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </div>
      <StudioWorkspace />
    </div>
  );
}
