import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { posts } from "@/db/schema/posts";
import { users } from "@/db/schema/auth";

export const comments = pgTable("comments", {
    id: text("id").primaryKey(),

    postId: text("post_id")
        .notNull()
        .references(() => posts.id, { onDelete: "cascade" }),

    authorId: text("author_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),

    content: text("content").notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
});
