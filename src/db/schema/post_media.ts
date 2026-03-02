import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { posts } from "@/db/schema/posts";

export const postMedia = pgTable("post_media", {
    id: text("id").primaryKey(), // crypto.randomUUID()

    postId: text("post_id")
        .notNull()
        .references(() => posts.id, { onDelete: "cascade" }),

    url: text("url").notNull(),       // UploadThing file URL
    key: text("key").notNull(),       // UploadThing file key (useful for delete later)
    mime: text("mime"),               // e.g. image/png
    type: text("type").notNull(),     // "image" | "video" | "file"

    createdAt: timestamp("created_at").defaultNow().notNull(),
});