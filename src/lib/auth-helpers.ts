import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getCurrentUser() {
    const h = await headers();

    const session = await auth.api.getSession({
        headers: h, // Headers object is fine in Next server runtime
    });

    return session?.user ?? null;
}

export async function getAuth() {
    const h = await headers();

    const session = await auth.api.getSession({
        headers: h,
    });

    return {
        session: session ?? null,
        user: session?.user ?? null,
    };
}

export type AuthResult = Awaited<ReturnType<typeof getAuth>>;