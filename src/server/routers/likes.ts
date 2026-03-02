import { z } from "zod";
import { and, count, eq } from "drizzle-orm";

import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/trpc";
import { db } from "@/db/client";
import { postLikes } from "@/db/schema/post_likes";

export const likesRouter = createTRPCRouter({
    // Returns like count + whether the current user (if any) has liked a post
    getStatus: publicProcedure
        .input(z.object({ postId: z.string() }))
        .query(async ({ ctx, input }) => {
            const [row] = await db
                .select({ count: count() })
                .from(postLikes)
                .where(eq(postLikes.postId, input.postId));

            const likeCount = row?.count ?? 0;

            if (!ctx.user) return { liked: false, count: likeCount };

            const [existing] = await db
                .select({ userId: postLikes.userId })
                .from(postLikes)
                .where(
                    and(
                        eq(postLikes.postId, input.postId),
                        eq(postLikes.userId, ctx.user.id),
                    )
                );

            return { liked: !!existing, count: likeCount };
        }),

    // Toggle like — returns new state
    toggle: protectedProcedure
        .input(z.object({ postId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const [existing] = await db
                .select({ userId: postLikes.userId })
                .from(postLikes)
                .where(
                    and(
                        eq(postLikes.postId, input.postId),
                        eq(postLikes.userId, ctx.user.id),
                    )
                );

            if (existing) {
                await db
                    .delete(postLikes)
                    .where(
                        and(
                            eq(postLikes.postId, input.postId),
                            eq(postLikes.userId, ctx.user.id),
                        )
                    );
            } else {
                await db.insert(postLikes).values({
                    userId: ctx.user.id,
                    postId: input.postId,
                });
            }

            const [row] = await db
                .select({ count: count() })
                .from(postLikes)
                .where(eq(postLikes.postId, input.postId));

            return { liked: !existing, count: row?.count ?? 0 };
        }),
});
