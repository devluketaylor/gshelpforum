"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/trpc/client";

export default function CategoryPostsPage() {
    const params = useParams<{ categorySlug: string }>();
    const categorySlug = params.categorySlug;

    // 1) Get category by ID
    const categoryQuery = trpc.categories.bySlug.useQuery(
        { slug: categorySlug },
        { staleTime: 30_000 }
    );

    // 2) Once we have the slug, fetch posts by slug
    const slugId = categoryQuery.data?.id;

    const postsQuery = trpc.posts.list.useQuery(
        { categorySlug: categorySlug, limit: 30 },
        { enabled: !!slugId, staleTime: 10_000 }
    );

    if (categoryQuery.isLoading) return <div>Loading...</div>;
    if (categoryQuery.error)
        return <div className="text-destructive">{categoryQuery.error.message}</div>;

    const category = categoryQuery.data;
    if (!category) return <div>Category not found.</div>;

    if (postsQuery.isLoading) return <div>Loading posts...</div>;
    if (postsQuery.error)
        return <div className="text-destructive">{postsQuery.error.message}</div>;

    const posts = postsQuery.data ?? [];

    return (
        <div className="space-y-6">
            <header className="space-y-1">
                <div className="text-sm text-muted-foreground">Category</div>
                <h1 className="text-2xl font-semibold">{category.name}</h1>
                {category.description ? (
                    <p className="text-muted-foreground">{category.description}</p>
                ) : null}
            </header>

            {posts.length === 0 ? (
                <p className="text-muted-foreground">No posts yet.</p>
            ) : (
                <ul className="space-y-3">
                    {posts.map((p) => (
                        <li key={p.id} className="rounded-lg border p-4">
                            <Link href={`/posts/${p.id}`} className="font-medium hover:underline">
                                {p.title}
                            </Link>

                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                {p.content}
                            </p>

                            <div className="mt-2 text-xs text-muted-foreground">
                                {new Date(p.createdAt).toLocaleString()}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}