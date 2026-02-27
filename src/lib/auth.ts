
import { betterAuth } from "better-auth"
import {drizzleAdapter} from "better-auth/adapters/drizzle";
import {db} from "@/db/client";
import * as schema from "@/db/schema/auth";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
        schema,
        usePlural: true,
    }),

    emailAndPassword: {
        enabled: true,
        requireEmailVerification: false
    },

    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "user"
            }
        }
    },

    emailVerification: {
        sendOnSignUp: true,
        sendVerificationEmail: async ({ user, url }) => {
         console.log("verufy url", url)
        }
    }
})