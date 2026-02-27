import {pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
    id: text("id").primaryKey().$default(() => crypto.randomUUID()),
    name: text("name").notNull().unique(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
})