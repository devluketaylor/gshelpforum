import {cloneElement, JSX, ReactNode} from "react";
import {Card} from "@/components/ui/card";


export const FormHeader = ({ icon, title, description }: { icon: JSX.Element, description: string, title: string }) => {
    const clonedIcon = cloneElement(icon, { className: "text-white drop-shadow-primary drop-shadow-xl" })
    return (
        <div className={"flex items-center gap-2 mb-12"}>
            <div className={"bg-primary/10 drop-shadow-sm drop-shadow-primary p-3 rounded-xl w-fit"}>{clonedIcon}</div>

            <div>
            <h1 className={"text-lg font-bold"}>{title}</h1>
                <p className={"text-muted-foreground"}>{description}</p>
            </div>
        </div>
    )
}