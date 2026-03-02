"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, ChevronRight, FileText, Heart, MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { trpc } from "@/trpc/client";
import { authClient } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";

const commentSchema = z.object({
    content: z.string().min(1, "Comment cannot be empty").max(2000),
});
type CommentValues = z.infer<typeof commentSchema>;

export default function PostPage() {
    const { id } = useParams<{ id: string }>();
    const { data: session } = authClient.useSession();
    const currentUser = session?.user ?? null;
    const utils = trpc.useUtils();

    const postQuery = trpc.posts.byId.useQuery({ id }, { staleTime: 10_000 });
    const likeQuery = trpc.likes.getStatus.useQuery({ postId: id }, { staleTime: 10_000 });
    const commentsQuery = trpc.comments.list.useQuery({ postId: id }, { staleTime: 10_000 });

    const toggleLike = trpc.likes.toggle.useMutation({
        onSuccess: () => utils.likes.getStatus.invalidate({ postId: id }),
    });

    const createComment = trpc.comments.create.useMutation({
        onSuccess: async () => {
            form.reset();
            await utils.comments.list.invalidate({ postId: id });
        },
        onError: (err) => toast.error(err.message),
    });

    const deleteComment = trpc.comments.delete.useMutation({
        onSuccess: () => utils.comments.list.invalidate({ postId: id }),
        onError: (err) => toast.error(err.message),
    });

    const form = useForm<CommentValues>({
        resolver: zodResolver(commentSchema),
        defaultValues: { content: "" },
    });

    const onComment = (values: CommentValues) => {
        if (!currentUser) { toast.error("Sign in to comment"); return; }
        createComment.mutate({ postId: id, content: values.content });
    };

    if (postQuery.isLoading) return <PostSkeleton />;
    if (postQuery.error) return (
        <div className="max-w-3xl mx-auto px-4 py-8 text-sm text-destructive">
            {postQuery.error.message}
        </div>
    );

    const post = postQuery.data;
    if (!post) return null;

    const images = post.media.filter((m) => m.type === "image");
    const videos = post.media.filter((m) => m.type === "video");
    const files = post.media.filter((m) => m.type === "file");

    const liked = likeQuery.data?.liked ?? false;
    const likeCount = likeQuery.data?.count ?? post.likeCount;
    const commentList = commentsQuery.data ?? [];

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Link href="/categories" className="hover:text-foreground transition-colors">
                    Categories
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link
                    href={`/categories/${post.category.slug}`}
                    className="hover:text-foreground transition-colors"
                >
                    {post.category.name}
                </Link>
            </nav>

            {/* Post */}
            <Card>
                <CardHeader className="pb-4 space-y-3">
                    <h1 className="text-2xl font-bold leading-snug">{post.title}</h1>

                    <div className="flex items-center gap-2">
                        <Avatar className="w-7 h-7">
                            <AvatarImage src={post.author.image ?? undefined} />
                            <AvatarFallback className="text-xs">
                                {post.author.name?.[0]?.toUpperCase() ?? "?"}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{post.author.name}</span>
                        <span className="text-muted-foreground text-xs">·</span>
                        <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </span>
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>

                    {/* Images */}
                    {images.length > 0 && <ImageGrid images={images} />}

                    {/* Videos */}
                    {videos.map((v) => (
                        // eslint-disable-next-line jsx-a11y/media-has-caption
                        <video
                            key={v.id}
                            src={v.url}
                            controls
                            className="w-full rounded-md border max-h-96 bg-black"
                        />
                    ))}

                    {/* Files */}
                    {files.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {files.map((f) => (
                                <a
                                    key={f.id}
                                    href={f.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs hover:bg-accent transition-colors"
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    {f.mime ?? "File"}
                                </a>
                            ))}
                        </div>
                    )}

                    <Separator />

                    {/* Like + comment counts */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                if (!currentUser) { toast.error("Sign in to like posts"); return; }
                                toggleLike.mutate({ postId: id });
                            }}
                            disabled={toggleLike.isPending}
                            className={`flex items-center gap-1.5 text-sm transition-colors ${
                                liked
                                    ? "text-red-500 hover:text-red-400"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
                            <span>{likeCount}</span>
                        </button>

                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MessageSquare className="w-4 h-4" />
                            <span>{commentsQuery.data?.length ?? post.commentCount}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Comments */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold">
                    Comments
                    {commentList.length > 0 && (
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                            ({commentList.length})
                        </span>
                    )}
                </h2>

                {/* Create comment */}
                {currentUser ? (
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onComment)} className="space-y-2">
                            <FormField
                                control={form.control}
                                name="content"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Share your thoughts on this shot…"
                                                className="min-h-[80px] resize-none"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={createComment.isPending}
                                >
                                    {createComment.isPending ? "Posting…" : "Post comment"}
                                </Button>
                            </div>
                        </form>
                    </Form>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        <Link href="/auth/login" className="underline hover:text-foreground">
                            Sign in
                        </Link>{" "}
                        to leave a comment.
                    </p>
                )}

                {/* Comment list */}
                {commentsQuery.isLoading ? (
                    <CommentsSkeleton />
                ) : commentList.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4">
                        No comments yet. Be the first!
                    </p>
                ) : (
                    <div className="space-y-3">
                        {commentList.map((c) => {
                            const isOwn = currentUser?.id === c.authorId;
                            const isAdmin = currentUser?.role === "admin";
                            return (
                                <div key={c.id} className="flex gap-3">
                                    <Avatar className="w-8 h-8 shrink-0 mt-0.5">
                                        <AvatarImage src={c.author.image ?? undefined} />
                                        <AvatarFallback className="text-xs">
                                            {c.author.name?.[0]?.toUpperCase() ?? "?"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-baseline justify-between gap-2">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-sm font-medium">{c.author.name}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                                                </span>
                                            </div>
                                            {(isOwn || isAdmin) && (
                                                <button
                                                    onClick={() => deleteComment.mutate({ id: c.id })}
                                                    disabled={deleteComment.isPending}
                                                    className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                                                    aria-label="Delete comment"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-0.5 text-sm leading-relaxed whitespace-pre-wrap">
                                            {c.content}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

type MediaItem = { id: string; url: string; type: string; mime: string | null };

function ImageGrid({ images }: { images: MediaItem[] }) {
    const shown = images.slice(0, 4);
    const overflow = images.length - 4;

    if (images.length === 1) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={shown[0].url}
                alt="post media"
                className="w-full rounded-md border object-cover max-h-[480px]"
            />
        );
    }

    return (
        <div className="grid grid-cols-2 gap-1 rounded-md overflow-hidden">
            {shown.map((img, i) => {
                const isLast = i === 3 && overflow > 0;
                return (
                    <div key={img.id} className="relative aspect-video">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.url} alt="post media" className="w-full h-full object-cover" />
                        {isLast && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <span className="text-white font-semibold text-xl">+{overflow}</span>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function PostSkeleton() {
    return (
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            <Skeleton className="h-4 w-48" />
            <Card>
                <CardHeader className="space-y-3">
                    <Skeleton className="h-8 w-3/4" />
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-7 w-7 rounded-full" />
                        <Skeleton className="h-4 w-28" />
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </CardContent>
            </Card>
        </div>
    );
}

function CommentsSkeleton() {
    return (
        <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                    <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}
