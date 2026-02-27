import {pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import { posts } from "./posts";

export const comments = pgTable("comments", {
    id: text("id").primaryKey(),
    postId: text("post_id")
        .notNull()
        .references(() => posts.id, { onDelete: "cascade" }),

    title: text("title").notNull(),
    body: text("body").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})