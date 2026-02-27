import {createTRPCRouter, protectedProcedure, publicProcedure} from "@/server/trpc";
import { z } from "zod";
import {db} from "@/db/client";
import {posts} from "@/db/schema/posts";
import {desc, eq} from "drizzle-orm";
import {categories} from "@/db/schema/categories";

export const postsRouter = createTRPCRouter({
    list: publicProcedure
        .input(
            z.object({
                categorySlug: z.string().optional(),
                limit: z.number().min(1).max(50).default(20)
            }).optional()
        )
        .query(async ({ input })=> {
            const limit = input?.limit ?? 20;

            if (!input?.categorySlug) {
                return db
                    .select()
                    .from(posts)
                    .orderBy(desc(posts.createdAt))
                    .limit(limit)
            }

            return db
            .select({
                id: posts.id,
                title: posts.title,
                content: posts.content,
                categoryId: posts.categoryId,
                authorId: posts.authorId,
                createdAt: posts.createdAt,
                updatedAt: posts.updatedAt
            })
                .from(posts)
                .innerJoin(categories, eq(posts.categoryId, categories.id))
                .where(eq(categories.slug, input.categorySlug))
                .orderBy(desc(posts.createdAt))
                .limit(limit);
        }),

    create: protectedProcedure
        .input(
            z.object({
                categoryId: z.string().min(1),
                title: z.string().min(3).max(120),
                content: z.string().min(1).max(5000)
            })
        )
        .mutation(async ({ ctx, input }) => {
            const [cat] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, input.categoryId))
            if (!cat) throw new Error("Category not found");

            const [created] = await db
                .insert(posts)
                .values({
                    id: crypto.randomUUID(),
                    categoryId: input.categoryId,
                    authorId: ctx.user.id,
                    title: input.title,
                    content: input.content
                })
                .returning()
            return created;
        })
})