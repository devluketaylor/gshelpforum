import { pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { posts } from "@/db/schema/posts";
import { users } from "@/db/schema/auth";

export const postLikes = pgTable(
    "post_likes",
    {
        userId: text("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),

        postId: text("post_id")
            .notNull()
            .references(() => posts.id, { onDelete: "cascade" }),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => [primaryKey({ columns: [table.userId, table.postId] })],
);
