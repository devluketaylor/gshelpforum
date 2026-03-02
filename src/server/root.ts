import { createTRPCRouter } from "@/server/trpc";
import { categoriesRouter } from "@/server/routers/categories";
import { postsRouter } from "@/server/routers/posts";
import { likesRouter } from "@/server/routers/likes";
import { commentsRouter } from "@/server/routers/comments";

export const appRouter = createTRPCRouter({
    categories: categoriesRouter,
    posts: postsRouter,
    likes: likesRouter,
    comments: commentsRouter,
});

export type AppRouter = typeof appRouter;
