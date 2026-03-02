import { adminProcedure, createTRPCRouter, publicProcedure } from "@/server/trpc";
import { categories } from "@/db/schema/categories";
import { db } from "@/db/client";
import { z } from "zod";
import { slugify } from "@/lib/utils";
import { eq } from "drizzle-orm";

export const categoriesRouter = createTRPCRouter({
    list: publicProcedure.query(async () => {
        return db.select().from(categories).orderBy(categories.createdAt);
    }),

    bySlug: publicProcedure
        .input(z.object({ slug: z.string().min(1) }))
        .query(async ({ input }) => {
            const [cat] = await db
                .select()
                .from(categories)
                .where(eq(categories.slug, input.slug));

            return cat ?? null;
        }),

    create: adminProcedure
        .input(
            z.object({
                name: z.string().min(2).max(40),
                description: z.string().max(200).optional(),
            })
        )
        .mutation(async ({ input }) => {
            const slug = slugify(input.name);

            const existing = await db
                .select({ id: categories.id })
                .from(categories)
                .where(eq(categories.slug, slug));

            if (existing.length) {
                throw new Error("That category already exists.");
            }

            const [created] = await db
                .insert(categories)
                .values({
                    name: input.name,
                    slug,
                    description: input.description || null,
                })
                .returning();

            return created;
        }),
});