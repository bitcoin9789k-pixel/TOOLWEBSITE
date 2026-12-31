"use client";

import type { ReactNode } from "react";
import { FavoritesProvider } from "@/components/favorites-provider";
import { ExperienceProvider, useExperience } from "@/components/experience-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

function ShellContent({ children }: { children: ReactNode }) {
  const { openSubmit } = useExperience();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onOpenSubmit={openSubmit} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <FavoritesProvider>
      <ExperienceProvider>
        <ShellContent>{children}</ShellContent>
      </ExperienceProvider>
    </FavoritesProvider>
  );
}
