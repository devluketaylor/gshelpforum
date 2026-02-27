"use client"

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@/server/root";
import {httpBatchLink} from "@trpc/client";

export const trpc = createTRPCReact<AppRouter>();

export function makeTRPCClient() {
    return trpc.createClient({
        links: [
            httpBatchLink({
                url: "/api/trpc",
                fetch(url, opts) {
                    return fetch(url, { ...opts, credentials: "include" });
                }
            })
        ]
    })
}