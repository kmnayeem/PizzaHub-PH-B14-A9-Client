
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun, House, UtensilsCrossed } from "lucide-react";
import { useTheme } from "@/components/Theme";
import logo from "@/assets/NavLogo.png";

const links = [
    {
        name: "Home",
        href: "/",
        icon: House,
    },
    {
        name: "Menu",
        href: "/menu",
        icon: UtensilsCrossed,
    },
];

export default function Navbar() {
    const pathname = usePathname();
    const { dark, toggleTheme } = useTheme();

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
            <nav
                aria-label="Main navigation"
                className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
            >
                {/* Logo */}
                <Link
                    href="/"
                    aria-label="PizzaHub home"
                    className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80"
                >
                    <Image
                        src={logo}
                        alt="PizzaHub logo"
                        width={42}
                        height={42}
                        priority
                        className="rounded-xl object-contain"
                    />

                    <span className="text-lg font-extrabold tracking-tight text-primary sm:text-xl">
                        PizzaHub
                    </span>
                </Link>

                {/* Navigation Links and Theme Toggle */}
                <div className="flex items-center gap-1 sm:gap-3">
                    {links.map(({ name, href, icon: Icon }) => {
                        const active =
                            href === "/"
                                ? pathname === "/"
                                : pathname === href ||
                                  pathname.startsWith(`${href}/`);

                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors sm:gap-2 sm:px-4 ${
                                    active
                                        ? "bg-secondary text-primary"
                                        : "text-foreground hover:bg-secondary hover:text-primary"
                                }`}
                            >
                                <Icon size={18} aria-hidden="true" />
                                <span>{name}</span>
                            </Link>
                        );
                    })}

                    {/* Theme Toggle */}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={
                            dark
                                ? "Switch to light mode"
                                : "Switch to dark mode"
                        }
                        title={dark ? "Light mode" : "Dark mode"}
                        className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-primary transition-colors hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                        {dark ? (
                            <Sun size={19} aria-hidden="true" />
                        ) : (
                            <Moon size={19} aria-hidden="true" />
                        )}
                    </button>
                </div>
            </nav>
        </header>
    );
}
