"use client";

import {
  BarChart3,
  Box,
  Briefcase,
  Code2,
  Compass,
  Crosshair,
  Gamepad2,
  Gauge,
  Gem,
  GraduationCap,
  Layers,
  Music2,
  Palette,
  PenTool,
  Puzzle,
  Rocket,
  Shield,
  Sparkles,
  TrendingUp,
  Workflow,
  Zap,
  Castle,
  type LucideProps,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  Sparkles,
  Palette,
  Code2,
  Zap,
  Music2,
  TrendingUp,
  BarChart3,
  Briefcase,
  GraduationCap,
  PenTool,
  Box,
  Workflow,
  Gauge,
  Compass,
  Rocket,
  Castle,
  Crosshair,
  Gem,
  Puzzle,
  Layers,
  Gamepad2,
  Shield,
};

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon {...props} />;
}
