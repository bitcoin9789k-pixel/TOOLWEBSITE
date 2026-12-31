import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const catalogItems = pgTable(
  "catalog_items",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    type: text("type").notNull(), // "tool" | "game"
    category: text("category").notNull(),
    subcategory: text("subcategory").notNull(),
    description: text("description").notNull(),
    details: text("details").notNull(),
    features: jsonb("features").$type<string[]>().notNull(),
    tags: jsonb("tags").$type<string[]>().notNull(),
    image: text("image").notNull(),
    accent: text("accent").notNull(),
    engine: text("engine").notNull(),
    pricing: text("pricing").notNull(),
    difficulty: text("difficulty").notNull(),
    rating: real("rating").notNull().default(4.5),
    plays: integer("plays").notNull().default(0),
    isFeatured: boolean("is_featured").notNull().default(false),
    isNew: boolean("is_new").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("catalog_items_slug_idx").on(table.slug),
    index("catalog_items_type_idx").on(table.type),
    index("catalog_items_category_idx").on(table.category),
    index("catalog_items_featured_idx").on(table.isFeatured),
    index("catalog_items_rating_idx").on(table.rating),
    index("catalog_items_plays_idx").on(table.plays),
  ]
);

export const favorites = pgTable(
  "favorites",
  {
    id: serial("id").primaryKey(),
    visitorId: text("visitor_id").notNull(),
    itemId: integer("item_id")
      .notNull()
      .references(() => catalogItems.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("favorites_visitor_item_idx").on(table.visitorId, table.itemId),
    index("favorites_visitor_idx").on(table.visitorId),
  ]
);

export const generations = pgTable(
  "generations",
  {
    id: serial("id").primaryKey(),
    visitorId: text("visitor_id").notNull(),
    prompt: text("prompt").notNull(),
    style: text("style").notNull(),
    aspectRatio: text("aspect_ratio").notNull(),
    mood: text("mood").notNull(),
    seed: integer("seed").notNull(),
    imageData: text("image_data").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("generations_visitor_idx").on(table.visitorId)]
);

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  visitorId: text("visitor_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("Under Review"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type CatalogItem = typeof catalogItems.$inferSelect;
export type NewCatalogItem = typeof catalogItems.$inferInsert;
export type Generation = typeof generations.$inferSelect;
