import {ReactNode} from "react";
import Providers from "@/app/providers";
import "./globals.css";
import localFont from "next/font/local";
import {SidebarProvider} from "@/components/ui/sidebar";
import {ThemeProvider} from "next-themes";
import {Toaster} from "@/components/ui/sonner";

const personalization = localFont({
    src: "../../public/fonts/Personalization.otf",
    variable: "--font-person",
    display: "swap"
});

const RootLayout = ({ children }: { children: ReactNode }) => {
    return (
        <html>
        <body className={`${personalization.variable} w-full`} suppressHydrationWarning>
        <ThemeProvider attribute={"class"} defaultTheme={"system"} enableSystem disableTransitionOnChange>
        <SidebarProvider>
        <Providers>{children}<Toaster /></Providers>
        </SidebarProvider></ThemeProvider>
        </body>
        </html>
    )
}

export default RootLayout;