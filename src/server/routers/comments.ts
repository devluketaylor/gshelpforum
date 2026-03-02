import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/trpc";
import { db } from "@/db/client";
import { comments } from "@/db/schema/comments";
import { users } from "@/db/schema/auth";

export const commentsRouter = createTRPCRouter({
    list: publicProcedure
        .input(z.object({ postId: z.string() }))
        .query(async ({ input }) => {
            return db
                .select({
                    id: comments.id,
                    postId: comments.postId,
                    authorId: comments.authorId,
                    content: comments.content,
                    createdAt: comments.createdAt,
                    author: {
                        name: users.name,
                        image: users.image,
                    },
                })
                .from(comments)
                .innerJoin(users, eq(comments.authorId, users.id))
                .where(eq(comments.postId, input.postId))
                .orderBy(desc(comments.createdAt));
        }),

    create: protectedProcedure
        .input(z.object({
            postId: z.string(),
            content: z.string().min(1, "Comment cannot be empty").max(2000),
        }))
        .mutation(async ({ ctx, input }) => {
            const [created] = await db
                .insert(comments)
                .values({
                    id: crypto.randomUUID(),
                    postId: input.postId,
                    authorId: ctx.user.id,
                    content: input.content,
                })
                .returning();

            return created;
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const [comment] = await db
                .select({ authorId: comments.authorId })
                .from(comments)
                .where(eq(comments.id, input.id));

            if (!comment) throw new TRPCError({ code: "NOT_FOUND" });

            const isOwner = comment.authorId === ctx.user.id;
            const isAdmin = ctx.user.role === "admin";
            if (!isOwner && !isAdmin) throw new TRPCError({ code: "FORBIDDEN" });

            await db.delete(comments).where(eq(comments.id, input.id));
        }),
});
