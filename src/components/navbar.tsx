
"use client";

import type { TRPCContext } from "@/server/trpc";
import {Button} from "@/components/ui/button";
import {LogIn, LogOut, Moon, Settings, Sun, User, UserPlus} from "lucide-react";
import Link from "next/link";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import {authClient} from "@/lib/auth-client";
import {useEffect, useState} from "react";
import {useTheme} from "next-themes";

export const Navbar = ({ user }: { user: TRPCContext | null }) => {
    console.log(user);
    return (
        <nav className={"px-5 py-3 border-b border-border flex items-center justify-between"}>
            <Link href={"/"}><span className={"font-person bg-linear-to-tr from-primary to-blue-500 text-transparent bg-clip-text"}>GS</span> Discourse</Link>

            { user ? (
                <div>
                    <NavbarAvatar user={user.user} />
                </div>
                ) : (
            <div className={"flex items-center gap-2"}>
                <Link href={"/auth/login"}>
                <Button variant={"secondary"}><LogIn />{" "}Login</Button>
                </Link>
                <Link href={"/auth/signup"}>
                <Button><UserPlus />{" "}Signup</Button>
                </Link>
            </div>
                )}
        </nav>
    )
}

const NavbarAvatar = ({ user }: { user: TRPCContext["user"] | null }) => {
    if (!user) return null;
    const router = useRouter();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger>
        <Avatar size={"lg"} className={"cursor-pointer"}>
            <AvatarImage src={user.image ?? undefined} alt={user.name ?? "User"} />
            <AvatarFallback>{user.name ?? "User"}</AvatarFallback>
        </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={"end"} className={"w-44"}>
                <DropdownMenuLabel>
                    <div className="text-sm font-medium leading-none">
                        {user.name ?? "Account"}
                    </div>
                    {user.email ? (
                        <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                    ) : null}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                    <Link href="/profile"><User />Profile</Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                    <Link href="/settings"><Settings />Settings</Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />
<ThemeToggleItem />
                <DropdownMenuItem
                    onClick={async () => {
                        try {
                            await authClient.signOut()
                        } finally {
                            // if your signOut already redirects, you can delete this
                            router.refresh()
                        }
                    }}
                >
                    <LogOut />Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

const ThemeToggleItem = () => {
    const { theme, setTheme, resolvedTheme } = useTheme();
    const [mount, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = (theme === "system" ? resolvedTheme : theme) === "dark";

    return (
        <DropdownMenuItem
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={"flex items-center justify-between"}
        >
            <span className={"flex items-center gap-2"}>
                {isDark ? <Moon className={"h-4 w-4"}/> : <Sun className={"h-4 w-4"} />}
                {isDark ? "Dark" : "Light"}
            </span>
            <span className={"text-xs text-muted-foreground"}>toggle</span>
        </DropdownMenuItem>
    )
}