"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ChevronDown,
    ClipboardCheck,
    ClipboardList,
    House,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    Settings,
    Sun,
    Users,
    UtensilsCrossed,
    X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTheme } from "@/components/Theme";
import { useSessionUser } from "@/components/SessionProvider";
import { api } from "@/lib/api";
import logo from "@/assets/NavLogo.png";

const baseLinks = [
    { name: "Home", href: "/", icon: House },
    { name: "Browse Pizza", href: "/browse", icon: UtensilsCrossed },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { dark, toggleTheme } = useTheme();
    const { user, isPending, logout } = useSessionUser();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [pendingOrdersCount, setPendingOrdersCount] = useState<number | null>(
        null
    );
    const [pendingProductsCount, setPendingProductsCount] = useState<
        number | null
    >(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (user?.role !== "admin") {
            setPendingOrdersCount(null);
            setPendingProductsCount(null);
            return;
        }

        let cancelled = false;
        const refreshAdminCounts = () => {
            api.get<{
                stats?: { pendingOrders?: number; pendingProducts?: number };
            }>("/api/dashboard/admin")
                .then((data) => {
                    if (!cancelled) {
                        setPendingOrdersCount(
                            typeof data?.stats?.pendingOrders === "number"
                                ? data.stats.pendingOrders
                                : 0
                        );
                        setPendingProductsCount(
                            typeof data?.stats?.pendingProducts === "number"
                                ? data.stats.pendingProducts
                                : 0
                        );
                    }
                })
                .catch(() => {
                    // Keep previous counts if refresh fails
                });
        };

        refreshAdminCounts();
        window.addEventListener("pizzahub:orders-updated", refreshAdminCounts);
        window.addEventListener(
            "pizzahub:products-updated",
            refreshAdminCounts
        );

        return () => {
            cancelled = true;
            window.removeEventListener(
                "pizzahub:orders-updated",
                refreshAdminCounts
            );
            window.removeEventListener(
                "pizzahub:products-updated",
                refreshAdminCounts
            );
        };
    }, [user?.role, pathname]);

    useEffect(() => {
        setMobileOpen(false);
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!menuOpen) return;

        const handler = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [menuOpen]);

    const links: Array<{
        name: string;
        href: string;
        matchPath?: string;
        exact?: boolean;
        icon: typeof House;
        badge?: number | null;
    }> = user
        ? [
              ...baseLinks,
              {
                  name: "Dashboard",
                  href: "/dashboard",
                  exact: user.role === "admin",
                  icon: LayoutDashboard,
              },
              ...(user.role === "admin"
                  ? [
                        {
                            name: "Product Approvals",
                            href: "/dashboard/approvals",
                            matchPath: "/dashboard/approvals",
                            icon: ClipboardCheck,
                            badge: pendingProductsCount,
                        },
                        {
                            name: "Pending Orders",
                            href: "/dashboard/orders?status=pending",
                            matchPath: "/dashboard/orders",
                            icon: ClipboardList,
                            badge: pendingOrdersCount,
                        },
                        {
                            name: "Manage Users",
                            href: "/dashboard/users",
                            matchPath: "/dashboard/users",
                            icon: Users,
                        },
                    ]
                  : []),
          ]
        : baseLinks;

    const isActive = (href: string, matchPath?: string, exact?: boolean) => {
        const target = matchPath || href;
        if (exact || target === "/") {
            return pathname === target;
        }
        return pathname === target || pathname.startsWith(`${target}/`);
    };

    const handleLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);

        try {
            await logout();
            toast.success("Signed out successfully.");
            router.push("/");
            router.refresh();
        } catch {
            toast.error("Unable to sign out. Please try again.");
        } finally {
            setLoggingOut(false);
            setMenuOpen(false);
            setMobileOpen(false);
        }
    };

    const themeButton = (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-primary transition-colors hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
            {dark ? (
                <Sun size={19} aria-hidden="true" />
            ) : (
                <Moon size={19} aria-hidden="true" />
            )}
        </button>
    );

    const userAvatar = user?.image ? (
        <span className="relative h-8 w-8 overflow-hidden rounded-full border border-border bg-secondary">
            <Image
                src={user.image}
                alt={user.name || "Profile"}
                fill
                sizes="32px"
                className="object-cover"
            />
        </span>
    ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold uppercase text-primary-foreground">
            {(user?.name || user?.email || "U").slice(0, 1)}
        </span>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-card/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/85">
            <nav
                aria-label="Main navigation"
                className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
            >
                <Link
                    href="/"
                    aria-label="PizzaHub home"
                    className="flex shrink-0 items-center transition-opacity hover:opacity-85"
                >
                    <Image
                        src={logo}
                        alt="PizzaHub Logo"
                        width={160}
                        height={160}
                        priority
                        className="h-14 w-auto object-contain sm:h-16"
                    />
                </Link>

                <div className="hidden items-center gap-1 md:flex">
                    {links.map(
                        ({ name, href, matchPath, exact, icon: Icon, badge }) => {
                            const active = isActive(href, matchPath, exact);

                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors ${
                                        active
                                            ? "bg-secondary text-primary"
                                            : "text-foreground hover:bg-secondary hover:text-primary"
                                    }`}
                                >
                                <Icon size={17} aria-hidden="true" />
                                <span>{name}</span>
                                {typeof badge === "number" && (
                                    <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[11px] font-bold leading-none text-amber-700 dark:text-amber-300">
                                        {badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    {themeButton}

                    {!user && !isPending && (
                        <div className="hidden items-center gap-2 md:flex">
                            <Link
                                href="/signin"
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-secondary hover:text-primary"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/signup"
                                className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}

                    {user && (
                        <div className="relative hidden md:block" ref={menuRef}>
                            <button
                                type="button"
                                onClick={() => setMenuOpen((open) => !open)}
                                aria-haspopup="menu"
                                aria-expanded={menuOpen}
                                className="flex items-center gap-2 rounded-xl border border-border bg-secondary/60 py-1.5 pl-1.5 pr-2.5 text-left transition hover:border-primary/40"
                            >
                                {userAvatar}
                                <span className="max-w-[120px] truncate text-sm font-semibold text-foreground">
                                    {user.name || user.email}
                                </span>
                                <ChevronDown
                                    size={15}
                                    className={`text-muted transition-transform ${
                                        menuOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            {menuOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-2xl"
                                >
                                    <div className="rounded-xl bg-secondary/60 px-3 py-2.5">
                                        <div className="flex items-center gap-2">
                                            <p className="truncate text-sm font-bold text-heading">
                                                {user.name || "PizzaHub user"}
                                            </p>
                                            {user.premium && (
                                                <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                                                    Premium
                                                </span>
                                            )}
                                        </div>
                                        <p className="truncate text-xs text-muted">
                                            {user.email}
                                        </p>
                                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                                            {user.role}
                                        </p>
                                    </div>

                                    <Link
                                        href="/dashboard"
                                        role="menuitem"
                                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary hover:text-primary"
                                    >
                                        <LayoutDashboard size={16} />
                                        Dashboard
                                    </Link>

                                    <Link
                                        href="/dashboard/profile"
                                        role="menuitem"
                                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary hover:text-primary"
                                    >
                                        <Settings size={16} />
                                        Profile Settings
                                    </Link>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        disabled={loggingOut}
                                        className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-500/10 disabled:opacity-60 dark:text-red-300"
                                    >
                                        <LogOut size={16} />
                                        {loggingOut ? "Signing out..." : "Sign Out"}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="button"
                        aria-label={mobileOpen ? "Close menu" : "Open menu"}
                        aria-expanded={mobileOpen}
                        onClick={() => setMobileOpen((open) => !open)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-secondary text-foreground transition hover:text-primary md:hidden"
                    >
                        {mobileOpen ? <X size={19} /> : <Menu size={19} />}
                    </button>
                </div>
            </nav>

            {mobileOpen && (
                <div className="border-t border-border bg-card px-4 pb-5 pt-3 md:hidden">
                    <div className="flex flex-col gap-1">
                        {links.map(
                            ({ name, href, matchPath, exact, icon: Icon, badge }) => {
                                const active = isActive(href, matchPath, exact);

                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                                        active
                                            ? "bg-secondary text-primary"
                                            : "text-foreground hover:bg-secondary hover:text-primary"
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Icon size={17} />
                                        {name}
                                    </span>
                                    {typeof badge === "number" && (
                                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                                            {badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="mt-4 border-t border-border pt-4">
                        {user ? (
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 rounded-xl bg-secondary/60 px-3 py-3">
                                    {userAvatar}
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-heading">
                                            {user.name || "PizzaHub user"}
                                        </p>
                                        <p className="truncate text-xs text-muted">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href="/dashboard/profile"
                                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
                                >
                                    <Settings size={16} />
                                    Profile Settings
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-500/10 disabled:opacity-60 dark:text-red-300"
                                >
                                    <LogOut size={16} />
                                    {loggingOut ? "Signing out..." : "Sign Out"}
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <Link
                                    href="/signin"
                                    className="rounded-xl border border-border bg-secondary px-4 py-2.5 text-center text-sm font-semibold text-foreground transition hover:text-primary"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/signup"
                                    className="rounded-xl bg-primary px-4 py-2.5 text-center text-sm font-bold text-primary-foreground transition hover:opacity-90"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
