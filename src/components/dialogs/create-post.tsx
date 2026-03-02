"use client";

import { useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { trpc } from "@/trpc/client";
import { UploadButton } from "@/lib/uploadthing";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

type MediaItem = {
    url: string;
    key: string;
    type: "image" | "video" | "file";
    mime?: string;
};

const createPostSchema = z.object({
    categoryId: z.string().min(1, "Category is required"),
    title: z.string().min(3, "Title must be at least 3 characters").max(120, "Max 120 characters"),
    content: z.string().min(1, "Content is required").max(5000, "Max 5000 characters"),
});

type CreatePostValues = z.infer<typeof createPostSchema>;

export function CreatePostDialog({
                                     triggerText = "Create Post",
                                     defaultCategoryId,
                                 }: {
    triggerText?: string;
    defaultCategoryId?: string;
}) {
    const [open, setOpen] = useState(false);
    const [media, setMedia] = useState<MediaItem[]>([]);

    const utils = trpc.useUtils();

    const categoriesQuery = trpc.categories.list.useQuery();

    const form = useForm<CreatePostValues>({
        resolver: zodResolver(createPostSchema),
        defaultValues: {
            categoryId: defaultCategoryId ?? "",
            title: "",
            content: "",
        },
        mode: "onSubmit",
    });

    const create = trpc.posts.create.useMutation({
        onSuccess: async () => {
            toast.success("Post created");
            form.reset({
                categoryId: defaultCategoryId ?? "",
                title: "",
                content: "",
            });
            setMedia([]);
            setOpen(false);

            // refresh lists
            await utils.posts.list.invalidate();
        },
        onError: (err) => {
            toast.error(err.message);
            form.setError("root", { message: err.message ?? "Failed to create post" });
        },
    });


    const onSubmit = async (values: CreatePostValues) => {
        form.clearErrors("root");

        await create.mutateAsync({
            categoryId: values.categoryId,
            title: values.title,
            content: values.content,
            media, // <-- IMPORTANT: requires you to add media to posts.create input
        });
    };

    const isBusy = create.isPending || form.formState.isSubmitting;

    const uploadDisabled =
        isBusy || categoriesQuery.isLoading || !!categoriesQuery.error;

    const uploadHint = useMemo(() => {
        if (categoriesQuery.isLoading) return "Loading categories...";
        if (categoriesQuery.error) return "Categories failed to load";
        return "Upload images/videos (optional)";
    }, [categoriesQuery.isLoading, categoriesQuery.error]);

    const removeMedia = (key: string) => {
        setMedia((prev) => prev.filter((m) => m.key !== key));
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(v) => {
                setOpen(v);
                if (!v) form.clearErrors();
            }}
        >
            <DialogTrigger asChild>
                <Button type="button">{triggerText}</Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Create post</DialogTitle>
                    <DialogDescription>Write a post and optionally add media.</DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {/* Category dropdown */}
                        <FormField
                            control={form.control}
                            name="categoryId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <FormControl>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={isBusy || categoriesQuery.isLoading || !!categoriesQuery.error}
                                        >
                                            <SelectTrigger>
                                                <SelectValue
                                                    placeholder={
                                                        categoriesQuery.isLoading
                                                            ? "Loading categories..."
                                                            : categoriesQuery.error
                                                                ? "Failed to load categories"
                                                                : "Select a category"
                                                    }
                                                />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(categoriesQuery.data ?? []).map((c) => (
                                                    <SelectItem key={c.id} value={c.id}>
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Title */}
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Post title" autoComplete="off" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Content (swap this with a rich editor later) */}
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Content</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Write your post..."
                                            className="min-h-[160px]"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* UploadThing */}
                        <div className="space-y-2">
                            <div className="text-sm font-medium">{uploadHint}</div>

                            <UploadButton
                                endpoint="postMedia"
                                disabled={uploadDisabled}
                                onClientUploadComplete={(res) => {
                                    // res: [{ url, key, name, size, type, ... }]
                                    const next = (res ?? []).map((f) => {
                                        const isImage = (f.type ?? "").startsWith("image/");
                                        const isVideo = (f.type ?? "").startsWith("video/");
                                        const kind: MediaItem["type"] = isImage ? "image" : isVideo ? "video" : "file";

                                        return {
                                            url: f.url,
                                            key: f.key,
                                            mime: f.type,
                                            type: kind,
                                        } satisfies MediaItem;
                                    });

                                    setMedia((prev) => {
                                        // de-dupe by key
                                        const merged = [...prev];
                                        for (const m of next) {
                                            if (!merged.some((x) => x.key === m.key)) merged.push(m);
                                        }
                                        return merged;
                                    });

                                    toast.success("Upload complete");
                                }}
                                onUploadError={(err: Error) => {
                                    toast.error(err.message);
                                }}
                            />
                        </div>

                        {/* Media preview */}
                        {media.length > 0 ? (
                            <div className="space-y-2">
                                <div className="text-sm font-medium">Attached media</div>
                                <ul className="space-y-2">
                                    {media.map((m) => (
                                        <li key={m.key} className="flex items-center justify-between gap-3 rounded-md border p-2">
                                            <div className="min-w-0">
                                                <div className="text-sm">
                                                    <span className="font-medium">{m.type}</span>{" "}
                                                    <span className="text-muted-foreground truncate">{m.mime ?? ""}</span>
                                                </div>

                                                {m.type === "image" ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={m.url}
                                                        alt="upload"
                                                        className="mt-2 h-20 w-auto rounded-md border object-cover"
                                                    />
                                                ) : m.type === "video" ? (
                                                    <video className="mt-2 h-20 w-auto rounded-md border" src={m.url} controls />
                                                ) : (
                                                    <a className="mt-1 block text-sm underline" href={m.url} target="_blank" rel="noreferrer">
                                                        View file
                                                    </a>
                                                )}
                                            </div>

                                            <Button
                                                type="button"
                                                variant="secondary"
                                                onClick={() => removeMedia(m.key)}
                                                disabled={isBusy}
                                            >
                                                Remove
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}

                        {/* Root error */}
                        {form.formState.errors.root?.message && (
                            <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
                        )}

                        {/* Actions */}
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setOpen(false)}
                                disabled={isBusy}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isBusy || categoriesQuery.isLoading || !!categoriesQuery.error}
                            >
                                {isBusy ? "Creating..." : "Create post"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}