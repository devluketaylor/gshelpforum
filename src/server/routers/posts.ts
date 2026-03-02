import { z } from "zod";
import { count, desc, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/trpc";
import { db } from "@/db/client";
import { posts } from "@/db/schema/posts";
import { postMedia } from "@/db/schema/post_media";
import { postLikes } from "@/db/schema/post_likes";
import { comments } from "@/db/schema/comments";
import { categories } from "@/db/schema/categories";
import { users } from "@/db/schema/auth";

const postFields = {
    id: posts.id,
    title: posts.title,
    content: posts.content,
    categoryId: posts.categoryId,
    authorId: posts.authorId,
    createdAt: posts.createdAt,
    updatedAt: posts.updatedAt,
};

async function attachExtras(postsList: typeof postFields extends Record<string, unknown> ? any[] : any[]) {
    if (postsList.length === 0) return [];

    const postIds = postsList.map((p) => p.id);

    const [mediaList, likeCounts, commentCounts] = await Promise.all([
        db.select().from(postMedia).where(inArray(postMedia.postId, postIds)),
        db
            .select({ postId: postLikes.postId, count: count() })
            .from(postLikes)
            .where(inArray(postLikes.postId, postIds))
            .groupBy(postLikes.postId),
        db
            .select({ postId: comments.postId, count: count() })
            .from(comments)
            .where(inArray(comments.postId, postIds))
            .groupBy(comments.postId),
    ]);

    const likeMap = Object.fromEntries(likeCounts.map((r) => [r.postId, r.count]));
    const commentMap = Object.fromEntries(commentCounts.map((r) => [r.postId, r.count]));

    return postsList.map((p) => ({
        ...p,
        media: mediaList.filter((m) => m.postId === p.id),
        likeCount: likeMap[p.id] ?? 0,
        commentCount: commentMap[p.id] ?? 0,
    }));
}

export const postsRouter = createTRPCRouter({
    list: publicProcedure
        .input(
            z.object({
                categorySlug: z.string().optional(),
                limit: z.number().min(1).max(50).default(20),
            }).optional()
        )
        .query(async ({ input }) => {
            const limit = input?.limit ?? 20;

            const postsList = input?.categorySlug
                ? await db
                    .select(postFields)
                    .from(posts)
                    .innerJoin(categories, eq(posts.categoryId, categories.id))
                    .where(eq(categories.slug, input.categorySlug))
                    .orderBy(desc(posts.createdAt))
                    .limit(limit)
                : await db
                    .select(postFields)
                    .from(posts)
                    .orderBy(desc(posts.createdAt))
                    .limit(limit);

            return attachExtras(postsList);
        }),

    byId: publicProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ input }) => {
            const [post] = await db
                .select({
                    ...postFields,
                    category: {
                        name: categories.name,
                        slug: categories.slug,
                    },
                    author: {
                        name: users.name,
                        image: users.image,
                    },
                })
                .from(posts)
                .innerJoin(categories, eq(posts.categoryId, categories.id))
                .innerJoin(users, eq(posts.authorId, users.id))
                .where(eq(posts.id, input.id));

            if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });

            const [mediaList, [likeRow], [commentRow]] = await Promise.all([
                db.select().from(postMedia).where(eq(postMedia.postId, input.id)),
                db
                    .select({ count: count() })
                    .from(postLikes)
                    .where(eq(postLikes.postId, input.id)),
                db
                    .select({ count: count() })
                    .from(comments)
                    .where(eq(comments.postId, input.id)),
            ]);

            return {
                ...post,
                media: mediaList,
                likeCount: likeRow?.count ?? 0,
                commentCount: commentRow?.count ?? 0,
            };
        }),

    create: protectedProcedure
        .input(
            z.object({
                categoryId: z.string().min(1),
                title: z.string().min(3).max(120),
                content: z.string().min(1).max(5000),
                media: z.array(z.object({
                    url: z.string().url(),
                    key: z.string(),
                    type: z.enum(["image", "video", "file"]),
                    mime: z.string().optional(),
                })).default([]),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const [cat] = await db
                .select({ id: categories.id })
                .from(categories)
                .where(eq(categories.id, input.categoryId));

            if (!cat) throw new TRPCError({ code: "NOT_FOUND", message: "Category not found" });

            const [created] = await db
                .insert(posts)
                .values({
                    id: crypto.randomUUID(),
                    categoryId: input.categoryId,
                    authorId: ctx.user.id,
                    title: input.title,
                    content: input.content,
                })
                .returning();

            if (input.media.length > 0) {
                await db.insert(postMedia).values(
                    input.media.map((m) => ({
                        id: crypto.randomUUID(),
                        postId: created.id,
                        url: m.url,
                        key: m.key,
                        mime: m.mime ?? null,
                        type: m.type,
                    }))
                );
            }

            return created;
        }),
});
