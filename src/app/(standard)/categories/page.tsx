"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/trpc/client";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const schema = z.object({
    name: z.string().min(2).max(40),
    description: z.string().max(200).optional(),
});
type Values = z.infer<typeof schema>;

export default function CategoriesPage() {
    const utils = trpc.useUtils();
    const list = trpc.categories.list.useQuery();

    const create = trpc.categories.create.useMutation({
        onSuccess: async () => {
            await utils.categories.list.invalidate();
        },
    });

    const form = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: { name: "", description: "" },
    });

    const onSubmit = async (values: Values) => {
        form.clearErrors("root");
        try {
            await create.mutateAsync(values);
            form.reset();
        } catch (e: any) {
            form.setError("root", { message: e?.message ?? "Failed to create category" });
        }
    };

    return (
        <div className="mx-auto max-w-3xl p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Categories</CardTitle>
                    <CardDescription>Browse all categories.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {list.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
                    {list.error && <p className="text-sm text-destructive">{list.error.message}</p>}

                    <div className="grid gap-3">
                        {list.data?.map((c) => (
                            <div key={c.id} className="rounded-md border p-3">
                                <div className="font-medium">{c.name}</div>
                                <div className="text-xs text-muted-foreground">/{c.slug}</div>
                                {c.description && <div className="mt-2 text-sm">{c.description}</div>}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Create category</CardTitle>
                    <CardDescription>Admins only (via ADMIN_EMAILS).</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Launch monitors" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="Optional description…" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {form.formState.errors.root?.message && (
                                <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
                            )}

                            <Button type="submit" disabled={create.isPending}>
                                {create.isPending ? "Creating…" : "Create"}
                            </Button>

                            {create.error && (
                                <p className="text-sm text-destructive mt-2">{create.error.message}</p>
                            )}
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}