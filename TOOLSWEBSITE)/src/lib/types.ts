import type { CatalogItem } from "@/db/schema";

export type CatalogItemDTO = Omit<CatalogItem, "createdAt"> & {
  createdAt: string;
};

export function toCatalogItemDTO(item: CatalogItem): CatalogItemDTO {
  return {
    ...item,
    createdAt: item.createdAt instanceof Date ? item.createdAt.toISOString() : String(item.createdAt),
  };
}

export type GenerationDTO = {
  id: number;
  visitorId?: string;
  prompt: string;
  style: string;
  aspectRatio: string;
  mood: string;
  seed: number;
  imageData: string;
  createdAt: string;
};

export function formatNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}K`;
  return String(value);
}
