
import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/Theme";
import { SessionProvider } from "@/components/SessionProvider";
import "./globals.css";
import Footer from "@/components/Footer";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
    display: "swap",
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: {
        default: "PizzaHub | Fresh & Delicious Pizza",
        template: "%s | PizzaHub",
    },
    description:
        "Discover delicious pizzas, explore our menu, and enjoy your favorite flavors at PizzaHub.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="flex min-h-screen flex-col bg-background text-foreground">
                <ThemeProvider>
                    <SessionProvider>
                        <Suspense
                            fallback={
                                <div className="h-16 border-b border-border bg-card" />
                            }
                        >
                            <Navbar />
                        </Suspense>

                        <main className="flex-1">
                            {children}
                        </main>

                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 3000,
                                style: {
                                    background: "var(--card)",
                                    color: "var(--heading)",
                                    border: "1px solid var(--border)",
                                },
                            }}
                        />
                        <Footer />
                    </SessionProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
