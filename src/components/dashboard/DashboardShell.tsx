"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    BadgeCheck,
    ClipboardCheck,
    LayoutDashboard,
    Package,
    Settings,
    ShieldCheck,
    ShoppingBag,
    Store,
    Users,
    UserRound,
    Wallet,
} from "lucide-react";
import { useSessionUser, type UserRole } from "@/components/SessionProvider";
import StatusBadge from "@/components/StatusBadge";
import { SkeletonBlock } from "@/components/ui/States";

type NavItem = {
    name: string;
    href: string;
    icon: typeof LayoutDashboard;
    roles: UserRole[];
    exact?: boolean;
};

const navItems: NavItem[] = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["customer", "vendor", "admin"],
        exact: true,
    },
    {
        name: "Orders",
        href: "/dashboard/orders",
        icon: ShoppingBag,
        roles: ["customer", "vendor", "admin"],
    },
    {
        name: "Products",
        href: "/dashboard/products",
        icon: Package,
        roles: ["vendor", "admin"],
    },
    {
        name: "Approvals",
        href: "/dashboard/approvals",
        icon: ClipboardCheck,
        roles: ["admin"],
    },
    {
        name: "Users",
        href: "/dashboard/users",
        icon: Users,
        roles: ["admin"],
    },
    {
        name: "Vendors",
        href: "/dashboard/vendors",
        icon: Store,
        roles: ["admin"],
    },
    {
        name: "Customers",
        href: "/dashboard/customers",
        icon: UserRound,
        roles: ["admin"],
    },
    {
        name: "Payments",
        href: "/dashboard/payments",
        icon: Wallet,
        roles: ["admin"],
    },
    {
        name: "Premium",
        href: "/dashboard/premium",
        icon: BadgeCheck,
        roles: ["vendor"],
    },
    {
        name: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        roles: ["admin"],
    },
    {
        name: "Profile",
        href: "/dashboard/profile",
        icon: UserRound,
        roles: ["customer", "vendor", "admin"],
    },
];

const pageMeta: { match: (path: string) => boolean; title: string; description: string }[] = [
    {
        match: (p) => p === "/dashboard",
        title: "Dashboard",
        description: "A quick overview of your PizzaHub activity.",
    },
    {
        match: (p) => p === "/dashboard/products/new",
        title: "Add Product",
        description: "Create a new pizza listing for admin approval.",
    },
    {
        match: (p) => /^\/dashboard\/products\/[^/]+\/edit$/.test(p),
        title: "Edit Product",
        description: "Update your listing. Material changes are re-submitted for approval.",
    },
    {
        match: (p) => p === "/dashboard/products",
        title: "Products",
        description: "Manage pizza listings and approval status.",
    },
    {
        match: (p) => p === "/dashboard/orders",
        title: "Orders",
        description: "Track and manage pizza orders.",
    },
    {
        match: (p) => p === "/dashboard/approvals",
        title: "Product Approvals",
        description: "Review pending vendor products before they appear on the menu.",
    },
    {
        match: (p) => p === "/dashboard/users",
        title: "Users",
        description: "Browse all registered PizzaHub accounts.",
    },
    {
        match: (p) => p === "/dashboard/vendors",
        title: "Vendors",
        description: "Vendor accounts, premium status, and marketplace stats.",
    },
    {
        match: (p) => p === "/dashboard/customers",
        title: "Customers",
        description: "Customer accounts and order activity.",
    },
    {
        match: (p) => p === "/dashboard/payments",
        title: "Payments",
        description: "Verified Stripe premium payment records.",
    },
    {
        match: (p) => p === "/dashboard/premium",
        title: "Vendor Premium",
        description: "Unlock product publishing with a one-time Stripe payment.",
    },
    {
        match: (p) => p === "/dashboard/settings",
        title: "Platform Settings",
        description: "Environment and integration status for PizzaHub.",
    },
    {
        match: (p) => p === "/dashboard/profile",
        title: "Profile Settings",
        description: "Update your personal details and profile photo.",
    },
];

function isForbidden(pathname: string, role: UserRole) {
    if (
        [
            "/dashboard/users",
            "/dashboard/vendors",
            "/dashboard/customers",
            "/dashboard/approvals",
            "/dashboard/payments",
            "/dashboard/settings",
        ].some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) &&
        role !== "admin"
    ) {
        return true;
    }

    if (
        (pathname === "/dashboard/products" ||
            pathname.startsWith("/dashboard/products/")) &&
        !["vendor", "admin"].includes(role)
    ) {
        return true;
    }

    if (
        (pathname === "/dashboard/premium" ||
            pathname.startsWith("/dashboard/premium/")) &&
        role !== "vendor"
    ) {
        return true;
    }

    return false;
}

export default function DashboardShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, isPending } = useSessionUser();

    useEffect(() => {
        if (!isPending && !user) {
            router.replace("/signin");
        }
    }, [isPending, user, router]);

    const visibleNav = useMemo(() => {
        if (!user) return [];
        return navItems.filter((item) => item.roles.includes(user.role));
    }, [user]);

    const meta = useMemo(() => {
        return (
            pageMeta.find((item) => item.match(pathname)) || {
                title: "Dashboard",
                description: "Manage your PizzaHub account.",
            }
        );
    }, [pathname]);

    if (isPending || !user) {
        return (
            <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
                    <div className="hidden space-y-3 rounded-2xl border border-border bg-card p-4 lg:block">
                        <SkeletonBlock className="h-16 w-full" />
                        {Array.from({ length: 6 }).map((_, i) => (
                            <SkeletonBlock key={i} className="h-10 w-full" />
                        ))}
                    </div>
                    <div className="space-y-4">
                        <SkeletonBlock className="h-9 w-56" />
                        <SkeletonBlock className="h-4 w-80 max-w-full" />
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <SkeletonBlock key={i} className="h-28 w-full rounded-2xl" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const forbidden = isForbidden(pathname, user.role);
    const ordersLabel =
        user.role === "vendor"
            ? "Incoming Orders"
            : user.role === "admin"
              ? "All Orders"
              : "My Orders";

    const isActive = (item: NavItem) =>
        item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

    const avatar = user.image ? (
        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
            <Image
                src={user.image}
                alt={user.name || "Profile"}
                fill
                sizes="40px"
                className="object-cover"
            />
        </span>
    ) : (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-primary-foreground">
            {(user.name || user.email || "U").slice(0, 1)}
        </span>
    );

    const sidebarCard = (
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
                {avatar}
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-heading">
                            {user.name || "PizzaHub user"}
                        </p>
                        {user.premium && (
                            <StatusBadge value="true" kind="premium" />
                        )}
                    </div>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge value={user.role} kind="role" />
            </div>
        </div>
    );

    const navLinks = (mobile = false) => (
        <nav
            aria-label={mobile ? "Dashboard mobile navigation" : "Dashboard navigation"}
            className={
                mobile
                    ? "flex gap-2 overflow-x-auto pb-1"
                    : "flex flex-col gap-1"
            }
        >
            {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                const label =
                    item.href === "/dashboard/orders" ? ordersLabel : item.name;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={
                            mobile
                                ? `flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                      active
                                          ? "border-primary/30 bg-primary/10 text-primary"
                                          : "border-border bg-card text-foreground hover:text-primary"
                                  }`
                                : `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                                      active
                                          ? "bg-secondary text-primary"
                                          : "text-foreground hover:bg-secondary hover:text-primary"
                                  }`
                        }
                    >
                        <Icon size={16} />
                        {label}
                    </Link>
                );
            })}
        </nav>
    );

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                <aside className="hidden lg:block">
                    <div className="sticky top-24 space-y-3">
                        {sidebarCard}
                        {navLinks()}
                    </div>
                </aside>

                <div className="min-w-0">
                    <div className="mb-5 flex flex-col gap-3">
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
                                {meta.title}
                            </h1>
                            <p className="mt-1.5 text-sm leading-6 text-muted">
                                {meta.description}
                            </p>
                        </div>
                        <div className="lg:hidden">
                            {sidebarCard}
                            <div className="mt-3">{navLinks(true)}</div>
                        </div>
                    </div>

                    {forbidden ? (
                        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                                <ShieldCheck size={22} />
                            </div>
                            <h2 className="text-lg font-bold text-heading">
                                You do not have access to this page
                            </h2>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                                This area is restricted to a different account role.
                                Return to your dashboard to continue.
                            </p>
                            <Link
                                href="/dashboard"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                            >
                                <LayoutDashboard size={16} />
                                Back to Dashboard
                            </Link>
                        </div>
                    ) : (
                        children
                    )}
                </div>
            </div>
        </div>
    );
}
