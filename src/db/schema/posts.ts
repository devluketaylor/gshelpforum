import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { categories } from "@/db/schema/categories";
import { users } from "@/db/schema/auth";

export const posts = pgTable("posts", {
    id: text("id").primaryKey(),

    categoryId: text("category_id")
        .notNull()
        .references(() => categories.id, { onDelete: "cascade" }),

    authorId: text("author_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),

    title: text("title").notNull(),

    content: text("content").notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .notNull()
        .$onUpdate(() => new Date()),
});