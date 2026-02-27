import { createTRPCRouter } from "@/server/trpc";
import {categoriesRouter} from "@/server/routers/categories";
import {postsRouter} from "@/server/routers/posts";

export const appRouter = createTRPCRouter({
    categories: categoriesRouter,
    posts: postsRouter
});

export type AppRouter = typeof appRouter;