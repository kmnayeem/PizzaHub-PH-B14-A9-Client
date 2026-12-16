"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    BadgeCheck,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    CreditCard,
    Package,
    Plus,
    RefreshCw,
    ShoppingBag,
    Store,
    Users,
    Wallet,
    XCircle,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { useSessionUser } from "@/components/SessionProvider";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui/States";
import { api } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/constants";
import { ui } from "@/lib/ui";

type Order = {
    id: string;
    customerName: string;
    customerEmail: string;
    productName: string;
    productImage: string | null;
    vendorName: string;
    price: number;
    quantity: number;
    totalAmount: number;
    status: string;
    createdAt: string | null;
};

type CustomerStats = {
    totalOrders: number;
    pendingOrders: number;
    acceptedOrders: number;
    cancelledOrders: number;
    completedOrders: number;
};

type VendorStats = CustomerStats & {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
};

type AdminStats = {
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    totalPremiumVendors: number;
    totalProducts: number;
    pendingProducts: number;
    approvedProducts: number;
    rejectedProducts: number;
    totalOrders: number;
    pendingOrders: number;
    acceptedOrders: number;
    cancelledOrders: number;
    completedOrders: number;
    totalPayments: number;
    verifiedPayments: number;
    totalRevenueMinor: number;
};

function RecentOrders({
    orders,
    role,
}: {
    orders: Order[];
    role: string;
}) {
    if (!orders.length) {
        return (
            <EmptyState
                title="No orders yet"
                description={
                    role === "vendor"
                        ? "Incoming customer orders will appear here."
                        : "Orders placed on PizzaHub will appear here."
                }
                icon={<ShoppingBag size={20} />}
                action={
                    role === "customer" ? (
                        <Link href="/browse" className={ui.btnPrimary}>
                            Browse Pizzas
                        </Link>
                    ) : undefined
                }
            />
        );
    }

    return (
        <div className="divide-y divide-border">
            {orders.map((order) => (
                <div
                    key={order.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-heading">{order.productName}</p>
                            <StatusBadge value={order.status} kind="order" />
                        </div>
                        <p className="mt-1 text-xs leading-5 text-muted">
                            Qty {order.quantity} × {formatBDT(order.price)} ={" "}
                            <span className="font-semibold text-foreground">
                                {formatBDT(order.totalAmount)}
                            </span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                            {role === "vendor"
                                ? `Customer: ${order.customerName || order.customerEmail}`
                                : `Vendor: ${order.vendorName || "PizzaHub Vendor"}`}
                            {" · "}
                            {formatDateTime(order.createdAt)}
                        </p>
                    </div>
                    <Link href="/dashboard/orders" className={ui.btnSmall}>
                        View Orders
                    </Link>
                </div>
            ))}
        </div>
    );
}

export default function DashboardOverviewPage() {
    const { user } = useSessionUser();
    const [stats, setStats] = useState<any>(null);
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [premium, setPremium] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        if (!user?.role) return;

        setLoading(true);
        setError("");

        try {
            const data = await api.get(`/api/dashboard/${user.role}`);
            setStats(data.stats || {});
            setRecentOrders(data.recentOrders || []);
            setPremium(data.premium === true);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
        }
    }, [user?.role]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    if (!user) return null;

    if (loading) {
        return (
            <div className="space-y-5">
                {!premium && (
                    <div className="flex flex-col gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                                <BadgeCheck size={19} className="text-amber-600 dark:text-amber-300" />
                                Unlock Vendor Premium
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-muted">
                                Purchase Premium once to publish pizzas and manage
                                unlimited orders.
                            </p>
                        </div>
                        <Link href="/dashboard/premium" className={ui.btnPrimary}>
                            Get Premium
                        </Link>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={i}
                            className="h-28 animate-pulse rounded-2xl border border-border bg-card"
                        />
                    ))}
                </div>
                <div className="rounded-2xl border border-border bg-card p-5">
                    <ListSkeleton rows={4} />
                </div>
            </div>
        );
    }

    if (error) {
        return <ErrorState message={error} onRetry={loadDashboard} />;
    }

    if (user.role === "customer") {
        const s = (stats || {}) as CustomerStats;

        return (
            <div className="space-y-5">
                {!premium && (
                    <div className="flex flex-col gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                                <BadgeCheck size={19} className="text-amber-600 dark:text-amber-300" />
                                Unlock Vendor Premium
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-muted">
                                Purchase Premium once to publish pizzas and manage
                                unlimited orders.
                            </p>
                        </div>
                        <Link href="/dashboard/premium" className={ui.btnPrimary}>
                            Get Premium
                        </Link>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Total Orders"
                        value={s.totalOrders ?? 0}
                        icon={<ShoppingBag size={19} />}
                    />
                    <StatCard
                        label="Pending"
                        value={s.pendingOrders ?? 0}
                        icon={<Clock size={19} />}
                        tone="amber"
                    />
                    <StatCard
                        label="Accepted"
                        value={s.acceptedOrders ?? 0}
                        icon={<CheckCircle2 size={19} />}
                        tone="primary"
                    />
                    <StatCard
                        label="Completed"
                        value={s.completedOrders ?? 0}
                        icon={<BadgeCheck size={19} />}
                        tone="accent"
                    />
                </div>

                <div className={ui.card}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-heading">
                                Recent Orders
                            </h2>
                            <p className="text-xs text-muted">
                                Your latest demo-payment orders. No online charge is made.
                            </p>
                        </div>
                        <Link href="/browse" className={ui.btnPrimary}>
                            <Plus size={16} />
                            Order Pizza
                        </Link>
                    </div>
                    <RecentOrders orders={recentOrders} role={user.role} />
                </div>
            </div>
        );
    }

    if (user.role === "vendor") {
        const s = (stats || {}) as VendorStats;

        return (
            <div className="space-y-5">
                {!premium && (
                    <div className="flex flex-col gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                                <BadgeCheck size={19} className="text-amber-600 dark:text-amber-300" />
                                Unlock Vendor Premium
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-muted">
                                Purchase Premium once to publish pizzas and manage
                                unlimited orders.
                            </p>
                        </div>
                        <Link href="/dashboard/premium" className={ui.btnPrimary}>
                            Get Premium
                        </Link>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Total Products"
                        value={s.totalProducts ?? 0}
                        icon={<Package size={19} />}
                    />
                    <StatCard
                        label="Approved"
                        value={s.approvedProducts ?? 0}
                        icon={<CheckCircle2 size={19} />}
                        tone="accent"
                    />
                    <StatCard
                        label="Pending Approval"
                        value={s.pendingProducts ?? 0}
                        icon={<Clock size={19} />}
                        tone="amber"
                    />
                    <StatCard
                        label="Rejected"
                        value={s.rejectedProducts ?? 0}
                        icon={<XCircle size={19} />}
                        tone="primary"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Incoming Orders"
                        value={s.totalOrders ?? 0}
                        icon={<ShoppingBag size={19} />}
                    />
                    <StatCard
                        label="Pending Orders"
                        value={s.pendingOrders ?? 0}
                        icon={<Clock size={19} />}
                        tone="amber"
                    />
                    <StatCard
                        label="Accepted Orders"
                        value={s.acceptedOrders ?? 0}
                        icon={<CheckCircle2 size={19} />}
                        tone="primary"
                    />
                    <StatCard
                        label="Completed Orders"
                        value={s.completedOrders ?? 0}
                        icon={<BadgeCheck size={19} />}
                        tone="accent"
                    />
                </div>

                <div className={ui.card}>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-heading">
                                Recent Incoming Orders
                            </h2>
                            <p className="text-xs text-muted">
                                Accept, complete, or cancel orders from your customers.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {premium && (
                                <Link href="/dashboard/products/new" className={ui.btnPrimary}>
                                    <Plus size={16} />
                                    Add Product
                                </Link>
                            )}
                            <Link href="/dashboard/products" className={ui.btnSecondary}>
                                <Package size={16} />
                                My Products
                            </Link>
                        </div>
                    </div>
                    <RecentOrders orders={recentOrders} role={user.role} />
                </div>
            </div>
        );
    }

    const s = (stats || {}) as AdminStats;

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Users"
                    value={s.totalUsers ?? 0}
                    hint={`${s.totalVendors ?? 0} vendors · ${s.totalCustomers ?? 0} customers`}
                    icon={<Users size={19} />}
                />
                <StatCard
                    label="Premium Vendors"
                    value={s.totalPremiumVendors ?? 0}
                    icon={<BadgeCheck size={19} />}
                    tone="amber"
                />
                <StatCard
                    label="Products"
                    value={s.totalProducts ?? 0}
                    hint={`${s.approvedProducts ?? 0} approved · ${s.pendingProducts ?? 0} pending`}
                    icon={<Package size={19} />}
                    tone="primary"
                />
                <StatCard
                    label="Orders"
                    value={s.totalOrders ?? 0}
                    hint={`${s.pendingOrders ?? 0} pending · ${s.completedOrders ?? 0} completed`}
                    icon={<ShoppingBag size={19} />}
                    tone="accent"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Pending Approvals"
                    value={s.pendingProducts ?? 0}
                    icon={<ClipboardCheck size={19} />}
                    tone="amber"
                />
                <StatCard
                    label="Verified Payments"
                    value={s.verifiedPayments ?? 0}
                    hint={`${s.totalPayments ?? 0} payment records`}
                    icon={<Wallet size={19} />}
                />
                <StatCard
                    label="Premium Revenue"
                    value={formatBDT((s.totalRevenueMinor ?? 0) / 100)}
                    icon={<CreditCard size={19} />}
                    tone="accent"
                />
                <StatCard
                    label="Active Vendors"
                    value={s.totalVendors ?? 0}
                    icon={<Store size={19} />}
                    tone="primary"
                />
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div className={ui.card}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-heading">
                                Recent Orders
                            </h2>
                            <p className="text-xs text-muted">
                                Latest marketplace activity.
                            </p>
                        </div>
                        <Link href="/dashboard/orders" className={ui.btnSmall}>
                            View All
                        </Link>
                    </div>
                    <RecentOrders orders={recentOrders} role={user.role} />
                </div>

                <div className={ui.card}>
                    <h2 className="text-lg font-bold text-heading">Quick Actions</h2>
                    <p className="mt-1 text-xs text-muted">
                        Jump to common admin tasks.
                    </p>
                    <div className="mt-4 grid gap-2">
                        <Link
                            href="/dashboard/approvals"
                            className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        >
                            <span className="flex items-center gap-2">
                                <ClipboardCheck size={16} />
                                Review Pending Products
                            </span>
                            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                                {s.pendingProducts ?? 0}
                            </span>
                        </Link>
                        <Link
                            href="/dashboard/payments"
                            className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        >
                            <span className="flex items-center gap-2">
                                <Wallet size={16} />
                                Premium Payments
                            </span>
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted">
                                {s.totalPayments ?? 0}
                            </span>
                        </Link>
                        <Link
                            href="/dashboard/vendors"
                            className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        >
                            <span className="flex items-center gap-2">
                                <Store size={16} />
                                Manage Vendors
                            </span>
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted">
                                {s.totalVendors ?? 0}
                            </span>
                        </Link>
                        <Link
                            href="/dashboard/users"
                            className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        >
                            <span className="flex items-center gap-2">
                                <Users size={16} />
                                All Users
                            </span>
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted">
                                {s.totalUsers ?? 0}
                            </span>
                        </Link>
                        <Link
                            href="/dashboard/settings"
                            className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        >
                            <span className="flex items-center gap-2">
                                <RefreshCw size={16} />
                                Platform Settings
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
