import {Navbar} from "@/components/navbar";
import {ReactNode} from "react";
import {headers} from "next/headers";
import {auth} from "@/lib/auth";
import {SidebarElement} from "@/components/sidebar";
import {getAuth, getCurrentUser} from "@/lib/auth-helpers";

const AppLayout = async ({ children }: { children: ReactNode }) => {
    const user = await getAuth();

    return (
            <div className={"relative w-full"}>
            <Navbar user={user} />
                <div className={"flex items-start w-full"}>
                <SidebarElement user={user} />
                    <div className={"w-full"}>
                    {children}
                    </div>
                </div>
            </div>
    )
}

export default AppLayout;