import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { auth } from "@/lib/auth";

type SessionResult = Awaited<ReturnType<typeof auth.api.getSession>>;
// SessionResult is: { session: {...}; user: {...} } | null

export type TRPCContext = {
    session: SessionResult;                 // keep the whole thing
    user: NonNullable<SessionResult>["user"] | null; // user extracted for convenience
};

export async function createTRPCContext(opts: { req: Request }): Promise<TRPCContext> {
    const session = await auth.api.getSession({
        headers: Object.fromEntries(opts.req.headers), // safer than Headers
    });

    return {
        session,
        user: session?.user ?? null,
    };
}

const t = initTRPC.context<TRPCContext>().create({
    transformer: superjson,
    errorFormatter({ shape, error }) {
        return {
            ...shape,
            data: {
                ...shape.data,
                zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
            },
        };
    },
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
    if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
    return next({ ctx: { ...ctx, user: ctx.user } });
});
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
    if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
    return next({ ctx });
});