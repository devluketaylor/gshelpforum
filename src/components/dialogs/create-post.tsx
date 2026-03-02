"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { trpc } from "@/trpc/client";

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

const createPostSchema = z.object({
    categoryId: z.string().min(1, "Category is required"),
    title: z.string().min(3, "Title must be at least 3 characters").max(120, "Max 120 characters"),
    content: z.string().min(1, "Content is required").max(5000, "Max 5000 characters"),
});

type CreatePostValues = z.infer<typeof createPostSchema>;

export function CreatePostDialog({
                                     triggerText = "Create Post",
                                     defaultCategoryId,
                                     limitForInvalidate = 30,
                                 }: {
    triggerText?: string;
    defaultCategoryId?: string; // optional: preselect a category if you have it
    limitForInvalidate?: number;
}) {
    const [open, setOpen] = useState(false);
    const utils = trpc.useUtils();

    // Load categories for dropdown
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
        onSuccess: async (_created, vars) => {
            toast.success("Post created");
            form.reset({
                categoryId: defaultCategoryId ?? vars.categoryId ?? "",
                title: "",
                content: "",
            });
            setOpen(false);

            // Refresh post lists (general + common category list sizes)
            await utils.posts.list.invalidate();
            await utils.posts.list.invalidate({ limit: limitForInvalidate });

            // If your pages query by categorySlug, we can't reliably invalidate that here
            // without also knowing the slug; invalidating all posts.list is the safe default.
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
        });
    };

    const isBusy = create.isPending || form.formState.isSubmitting;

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

            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create post</DialogTitle>
                    <DialogDescription>Write a new post and choose a category.</DialogDescription>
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
                                            disabled={categoriesQuery.isLoading || !!categoriesQuery.error || isBusy}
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

                        {/* Content */}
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

                        {form.formState.errors.root?.message && (
                            <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
                        )}

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setOpen(false)}
                                disabled={isBusy}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isBusy || categoriesQuery.isLoading}>
                                {isBusy ? "Creating..." : "Create post"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}