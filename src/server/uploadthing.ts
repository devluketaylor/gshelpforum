import { createUploadthing, type FileRouter } from "uploadthing/next";
import { getCurrentUser } from "@/lib/auth-helpers"; // or wherever your session/user helper lives

const f = createUploadthing();

export const uploadRouter = {
    postMedia: f({
        image: { maxFileSize: "4MB", maxFileCount: 6 },
        video: { maxFileSize: "64MB", maxFileCount: 1 },
    })
        // optional: auth gate
        .middleware(async () => {
            const user = await getCurrentUser();
            if (!user) throw new Error("Unauthorized");
            return { userId: user.id };
        })
        .onUploadComplete(async ({ file, metadata }) => {
            // You can optionally log / store info later
            return { url: file.url, key: file.key, userId: metadata.userId };
        }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;