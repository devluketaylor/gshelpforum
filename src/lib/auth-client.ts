import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    //optional config
    baseURL: "http://localhost:3000",
});