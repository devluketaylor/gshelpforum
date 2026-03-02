"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Calendar, FileText, Heart, MessageSquare, PenLine } from "lucide-react";

import { trpc } from "@/trpc/client";
import { CreatePostDialog } from "@/components/dialogs/create-post";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

type MediaItem = {
    id: string;
    postId: string;
    url: string;
    key: string;
    mime: string | null;
    type: string;
    createdAt: Date;
};

type Post = {
    id: string;
    title: string;
    content: string;
    categoryId: string;
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
    media: MediaItem[];
    likeCount: number;
    commentCount: number;
};

export default function CategoryPostsPage() {
    const params = useParams<{ categorySlug: string }>();
    const categorySlug = params.categorySlug;

    const categoryQuery = trpc.categories.bySlug.useQuery(
        { slug: categorySlug },
        { staleTime: 30_000 }
    );

    const postsQuery = trpc.posts.list.useQuery(
        { categorySlug, limit: 30 },
        { enabled: !!categoryQuery.data?.id, staleTime: 10_000 }
    );

    if (categoryQuery.isLoading) return <CategorySkeleton />;

    if (categoryQuery.error) return (
        <div className="flex items-center justify-center h-40 text-sm text-destructive">
            {categoryQuery.error.message}
        </div>
    );

    const category = categoryQuery.data;
    if (!category) return (
        <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
            Category not found.
        </div>
    );

    const posts = (postsQuery.data ?? []) as Post[];

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground font-mono">#{category.slug}</span>
                        {!postsQuery.isLoading && (
                            <Badge variant="secondary">
                                {posts.length} {posts.length === 1 ? "post" : "posts"}
                            </Badge>
                        )}
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
                    {category.description && (
                        <p className="text-muted-foreground text-sm leading-relaxed">{category.description}</p>
                    )}
                </div>
                <div className="shrink-0">
                    <CreatePostDialog defaultCategoryId={category.id} triggerText="New Post" />
                </div>
            </div>

            <Separator />

            {postsQuery.isLoading ? (
                <PostsSkeleton />
            ) : posts.length === 0 ? (
                <EmptyState categoryId={category.id} />
            ) : (
                <div className="space-y-4">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </div>
    );
}

function PostCard({ post }: { post: Post }) {
    const images = post.media.filter((m) => m.type === "image");
    const videos = post.media.filter((m) => m.type === "video");
    const files = post.media.filter((m) => m.type === "file");

    return (
        <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
                <Link href={`/posts/${post.id}`} className="group">
                    <h2 className="text-lg font-semibold group-hover:underline line-clamp-2 leading-snug">
                        {post.title}
                    </h2>
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed mt-1">
                    {post.content}
                </p>
            </CardHeader>

            {post.media.length > 0 && (
                <CardContent className="pt-0 pb-3 space-y-2">
                    {images.length > 0 && <ImageGrid images={images} />}

                    {videos.map((v) => (
                        // eslint-disable-next-line jsx-a11y/media-has-caption
                        <video
                            key={v.id}
                            src={v.url}
                            controls
                            className="w-full rounded-md border max-h-64 bg-black"
                        />
                    ))}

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
                </CardContent>
            )}

            <CardFooter className="pt-0 pb-3">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5" />
                        <span>{post.likeCount}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{post.commentCount}</span>
                    </div>
                </div>
            </CardFooter>
        </Card>
    );
}

function ImageGrid({ images }: { images: MediaItem[] }) {
    const shown = images.slice(0, 4);
    const overflow = images.length - 4;

    if (images.length === 1) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={shown[0].url}
                alt="post media"
                className="w-full rounded-md border object-cover max-h-72"
            />
        );
    }

    return (
        <div className={`grid gap-1 rounded-md overflow-hidden ${images.length === 2 ? "grid-cols-2" : "grid-cols-2"}`}>
            {shown.map((img, i) => {
                const isLast = i === 3 && overflow > 0;
                return (
                    <div key={img.id} className="relative aspect-video">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={img.url}
                            alt="post media"
                            className="w-full h-full object-cover"
                        />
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

function EmptyState({ categoryId }: { categoryId: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                <PenLine className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
                <p className="font-medium">No posts yet</p>
                <p className="text-sm text-muted-foreground">Be the first to post in this category.</p>
            </div>
            <CreatePostDialog defaultCategoryId={categoryId} triggerText="Create first post" />
        </div>
    );
}

function CategorySkeleton() {
    return (
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-9 w-56" />
                    <Skeleton className="h-4 w-72" />
                </div>
                <Skeleton className="h-9 w-24 shrink-0" />
            </div>
            <Separator />
            <PostsSkeleton />
        </div>
    );
}

function PostsSkeleton() {
    return (
        <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                    <CardHeader className="pb-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full mt-2" />
                        <Skeleton className="h-4 w-2/3 mt-1" />
                    </CardHeader>
                    <CardFooter className="pt-0 pb-3">
                        <Skeleton className="h-3 w-28" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}
