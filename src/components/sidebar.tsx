"use client";

import Link from "next/link";
import { trpc } from "@/trpc/client";
import {
    Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton,
    SidebarSeparator
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import {cloneElement, JSX, useEffect, useState} from "react";
import {LogIn, Settings, User, UserPlus} from "lucide-react";
import {TRPCContext} from "@/server/trpc";
import { CreatePostDialog} from "@/components/dialogs/create-post";
import {authClient} from "@/lib/auth-client";

export const SidebarElement = (user: TRPCContext | null) => {
    const { data, isLoading, error } = trpc.categories.list.useQuery();
    const [user2, setUser] = useState<TRPCContext | null>()
    useEffect(() => {
            authClient.getSession().then((res) => {
                setUser(res.data);
                console.log(res)
            });
    }, [user]);
    return (
        <Sidebar className="relative">
            <SidebarContent className="p-2">
                <SidebarGroup>
                    <SidebarTitle title={"Categories"} />
                    {isLoading && (
                        <div className="space-y-2 px-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                        </div>
                    )}

                    {error && (
                        <p className="px-2 text-sm text-destructive">
                            {error.message}
                        </p>
                    )}

                    {!isLoading && !error && (
                        <SidebarMenu>
                            {(data ?? []).map((c) => (
                                <SidebarMenuItem key={c.id}>
                                    <Link href={`/categories/${c.slug}`} className={"flex items-center gap-4 hover:bg-accent px-3 py-2 text-sm transition-all rounded-md"}>
                                        <span className={"font-person text-sm"}>#</span><p>{c.name}</p>
                                    </Link>
                                </SidebarMenuItem>
                            ))}

                            {(data?.length ?? 0) === 0 && (
                                <p className="px-2 text-sm text-muted-foreground">
                                    No categories yet.
                                </p>
                            )}


                        </SidebarMenu>
                    )}

                    <SidebarMenu>
                        <SidebarTitle title={"Navigation"} />

                        {user2 === null ? (
                            <>
                                <Item link={"/auth/login"} icon={<LogIn />} text={"Login"} />
                                <Item link={"/auth/signup"} icon={<UserPlus />} text={"Signup"} />
                                </>
                            ) : <>

                            <Item link={"/profile"} icon={<User />} text={"Profile"} />
                            <Item link={"/settings"} icon={<Settings />} text={"Settings"} />
                            <CreatePostDialog categoryId={""} />
                        </> }

                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
};

const Item = ({ link, icon, text }: { link: string, icon: JSX.Element, text: string }) => {
    const clonedIcon = cloneElement(icon, { className: "w-5 h-5 group-hover:drop-shadow-lg hover:drop-shadow-white" });

    return (
        <Link href={link}>
            <span className={"flex items-center gap-4 hover:bg-accent px-2 py-2 rounded-md group"}>
                <div>
                {clonedIcon}
            </div>
                <p className={"group-hover:drop-shadow-xl text-sm group-hover:drop-shadow-white"}>{text}</p>
            </span>
        </Link>
    )
}
const SidebarTitle = ({ title }: { title: string }) => {
    return (
        <div className={"flex items-center gap-2 bg-linear-to-r from-accent/50 to-transparent rounded-lg px-3 py-2 mt-5 mb-3"}>
            <div className={"bg-linear-to-tl from-primary to-blue-500 w-1.5 h-1.5 rounded-full"} />
            <p className={"text-xs"}>{title}</p>
        </div>
    )
}