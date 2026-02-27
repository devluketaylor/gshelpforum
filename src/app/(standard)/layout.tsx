import {Navbar} from "@/components/navbar";
import {ReactNode} from "react";
import {headers} from "next/headers";
import {auth} from "@/lib/auth";
import {SidebarElement} from "@/components/sidebar";
import {getAuth, getCurrentUser} from "@/lib/auth-helpers";

const AppLayout = async ({ children }: { children: ReactNode }) => {
    const h = await headers();
    const getUser = await getAuth();

    console.log(getUser);
    return (
            <div className={"relative w-full"}>
            <Navbar user={getUser} />
                <div className={"flex items-center w-full"}>
                <SidebarElement user={getUser} />
                    <div className={"w-full"}>
                    {children}
                    </div>
                </div>
            </div>
    )
}

export default AppLayout;