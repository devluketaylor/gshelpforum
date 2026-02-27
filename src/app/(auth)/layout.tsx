import {Navbar} from "@/components/navbar";
import {ReactNode} from "react";
import {SidebarElement} from "@/components/sidebar";

const AuthLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div className={"relative w-full"}>
            <Navbar user={null} />

            <div className={"flex"}>
                <SidebarElement user={null} />
                <div className={"w-full px-5 pt-24"}>
            {children}
                </div>
            </div>
        </div>
    )
}

export default AuthLayout;