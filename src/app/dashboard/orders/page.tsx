"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    CheckCircle2,
    PackageCheck,
    RefreshCw,
    Search,
    ShoppingBag,
    XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/StatusBadge";
import { useSessionUser } from "@/components/SessionProvider";
import {
    EmptyState,
    ErrorState,
    ListSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import {
    formatBDT,
    formatDateTime,
    ORDER_STATUSES,
    ORDER_STATUS_LABELS,
} from "@/lib/constants";
import { ui } from "@/lib/ui";
import type { Order } from "@/types/type";

function OrderThumb({ order }: { order: Order }) {
    return order.productImage ? (
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
            <Image
                src={order.productImage}
                alt={order.productName}
                fill
                sizes="56px"
                className="object-cover"
            />
        </span>
    ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <ShoppingBag size={20} />
        </span>
    );
}

function CustomerOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelling, setCancelling] = useState<Order | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await api.get<{ orders: Order[] }>("/api/orders/my");
            setOrders(data.orders || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load your orders."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const confirmCancel = async () => {
        if (!cancelling) return;
        setActionLoading(true);
        try {
            await api.patch(`/api/orders/${cancelling.id}/cancel`);
            toast.success("Order cancelled.");
            setCancelling(null);
            await loadOrders();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to cancel order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <ListSkeleton rows={5} />;
    if (error) return <ErrorState message={error} onRetry={loadOrders} />;

    if (!orders.length) {
        return (
            <EmptyState
                title="No orders yet"
                description="Browse our approved pizzas and place your first order with demo payment."
                icon={<ShoppingBag size={20} />}
                action={
                    <Link href="/browse" className={ui.btnPrimary}>
                        Browse Pizzas
                    </Link>
                }
            />
        );
    }

    return (
        <>
            <div className="space-y-3">
                {orders.map((order) => (
                    <div
                        key={order.id}
                        className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
                    >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex min-w-0 gap-4">
                                <OrderThumb order={order} />
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            href={`/pizza/${order.productId}`}
                                            className="font-bold text-heading hover:text-primary"
                                        >
                                            {order.productName}
                                        </Link>
                                        <StatusBadge value={order.status} kind="order" />
                                    </div>
                                    <p className="mt-1 text-xs text-muted">
                                        Vendor: {order.vendorName || "PizzaHub Vendor"}
                                    </p>
                                    <p className="mt-1 text-sm text-foreground">
                                        Qty {order.quantity} × {formatBDT(order.price)} ={" "}
                                        <span className="font-bold text-primary">
                                            {formatBDT(order.totalAmount)}
                                        </span>
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        Ordered {formatDateTime(order.createdAt)}
                                    </p>
                                    <p className="mt-1 text-[11px] font-semibold text-accent">
                                        Demo payment: no online charge
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                                {order.status === "pending" && (
                                    <button
                                        type="button"
                                        onClick={() => setCancelling(order)}
                                        className={ui.btnSmallDanger}
                                    >
                                        <XCircle size={14} />
                                        Cancel Order
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <ConfirmDialog
                open={Boolean(cancelling)}
                title="Cancel this order?"
                message={
                    <>
                        You are about to cancel{" "}
                        <span className="font-semibold text-heading">
                            {cancelling?.productName}
                        </span>
                        . This cannot be undone.
                    </>
                }
                confirmLabel="Cancel Order"
                cancelLabel="Keep Order"
                loading={actionLoading}
                onConfirm={confirmCancel}
                onCancel={() => !actionLoading && setCancelling(null)}
            />
        </>
    );
}

function VendorOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [freeOrderLimit, setFreeOrderLimit] = useState<{
        limit: number;
        used: number;
        remaining: number;
        unlimited: boolean;
    } | null>(null);
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pendingAction, setPendingAction] = useState<{
        order: Order;
        type: "accept" | "cancel" | "complete";
    } | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const loadOrders = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError("");
        try {
            const query = buildQuery({ status });
            const data = await api.get<{
                orders: Order[];
                freeOrderLimit?: {
                    limit: number;
                    used: number;
                    remaining: number;
                    unlimited: boolean;
                };
            }>(
                `/api/vendor/orders${query}`,
                signal
            );
            setOrders(data.orders || []);
            setFreeOrderLimit(data.freeOrderLimit || null);
        } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return;
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load incoming orders."
            );
        } finally {
            setLoading(false);
        }
    }, [status]);

    useEffect(() => {
        const controller = new AbortController();
        loadOrders(controller.signal);
        return () => controller.abort();
    }, [loadOrders]);

    const runAction = async () => {
        if (!pendingAction) return;
        setActionLoading(true);
        try {
            const { order, type } = pendingAction;
            const data = await api.patch<{ order: Order; message: string }>(
                `/api/vendor/orders/${order.id}/${type}`
            );
            toast.success(data.message || "Order updated.");
            setPendingAction(null);
            await loadOrders();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to update order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const actionCopy = {
        accept: {
            title: "Accept this order?",
            message: "The customer will see that you have accepted their order.",
            label: "Accept Order",
            tone: "primary" as const,
        },
        complete: {
            title: "Mark order as completed?",
            message: "Confirm that this order has been fulfilled.",
            label: "Mark Completed",
            tone: "primary" as const,
        },
        cancel: {
            title: "Cancel this order?",
            message: "The customer will see that the order was cancelled by the vendor.",
            label: "Cancel Order",
            tone: "danger" as const,
        },
    };

    if (loading) return <ListSkeleton rows={5} />;
    if (error) return <ErrorState message={error} onRetry={() => loadOrders()} />;

    return (
        <>
            {freeOrderLimit && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm">
                    {freeOrderLimit.unlimited ? (
                        <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                            Premium Membership Active — Unlimited orders enabled
                        </p>
                    ) : (
                        <>
                            <p className="text-foreground">
                                Free Vendor Order Limit:{" "}
                                <span className="font-bold">
                                    {freeOrderLimit.used} / {freeOrderLimit.limit}
                                </span>{" "}
                                used ({freeOrderLimit.remaining} remaining)
                            </p>
                            {freeOrderLimit.remaining === 0 && (
                                <Link
                                    href="/dashboard/premium"
                                    className={ui.btnSmallPrimary}
                                >
                                    Buy Premium
                                </Link>
                            )}
                        </>
                    )}
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-end gap-3">
                <div>
                    <label htmlFor="order-status-filter" className={ui.label}>
                        Filter by status
                    </label>
                    <select
                        id="order-status-filter"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className={`${ui.input} min-w-[180px]`}
                    >
                        <option value="">All statuses</option>
                        {ORDER_STATUSES.map((value) => (
                            <option key={value} value={value}>
                                {ORDER_STATUS_LABELS[value] || value}
                            </option>
                        ))}
                    </select>
                </div>
                <button type="button" onClick={() => loadOrders()} className={ui.btnSecondary}>
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

            {!orders.length ? (
                <EmptyState
                    title="No incoming orders"
                    description={
                        status
                            ? `No ${ORDER_STATUS_LABELS[status]?.toLowerCase() || status} orders found.`
                            : "Customer orders for your approved products will appear here."
                    }
                    icon={<ShoppingBag size={20} />}
                />
            ) : (
                <div className="space-y-3">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div className="flex min-w-0 gap-4">
                                    <OrderThumb order={order} />
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-bold text-heading">
                                                {order.productName}
                                            </p>
                                            <StatusBadge
                                                value={order.status}
                                                kind="order"
                                            />
                                        </div>
                                        <p className="mt-1 text-xs text-muted">
                                            Customer: {order.customerName} ·{" "}
                                            {order.customerEmail}
                                        </p>
                                        <p className="mt-1 text-sm text-foreground">
                                            Qty {order.quantity} ×{" "}
                                            {formatBDT(order.price)} ={" "}
                                            <span className="font-bold text-primary">
                                                {formatBDT(order.totalAmount)}
                                            </span>
                                        </p>
                                        <p className="mt-1 text-xs text-muted">
                                            Ordered {formatDateTime(order.createdAt)}
                                        </p>
                                        <p className="mt-1 text-[11px] font-semibold text-accent">
                                            Demo payment: no online charge
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap gap-2">
                                    {order.status === "pending" && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingAction({
                                                        order,
                                                        type: "accept",
                                                    })
                                                }
                                                className={ui.btnSmallPrimary}
                                            >
                                                <CheckCircle2 size={14} />
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingAction({
                                                        order,
                                                        type: "cancel",
                                                    })
                                                }
                                                className={ui.btnSmallDanger}
                                            >
                                                <XCircle size={14} />
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                    {order.status === "accepted" && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingAction({
                                                        order,
                                                        type: "complete",
                                                    })
                                                }
                                                className={ui.btnSmallPrimary}
                                            >
                                                <PackageCheck size={14} />
                                                Complete
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingAction({
                                                        order,
                                                        type: "cancel",
                                                    })
                                                }
                                                className={ui.btnSmallDanger}
                                            >
                                                <XCircle size={14} />
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={Boolean(pendingAction)}
                title={
                    pendingAction
                        ? actionCopy[pendingAction.type].title
                        : "Confirm action"
                }
                message={
                    pendingAction ? actionCopy[pendingAction.type].message : ""
                }
                confirmLabel={
                    pendingAction ? actionCopy[pendingAction.type].label : "Confirm"
                }
                tone={
                    pendingAction ? actionCopy[pendingAction.type].tone : "primary"
                }
                loading={actionLoading}
                onConfirm={runAction}
                onCancel={() => !actionLoading && setPendingAction(null)}
            />
        </>
    );
}

function AdminOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pendingAction, setPendingAction] = useState<{
        order: Order;
        type: "approve" | "reject";
    } | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadOrders = useCallback(
        async (signal?: AbortSignal) => {
            setLoading(true);
            setError("");
            try {
                const query = buildQuery({
                    search,
                    status,
                    page,
                    limit: 12,
                });
                const data = await api.get<{
                    orders: Order[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/orders${query}`, signal);
                setOrders(data.orders || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load all orders."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, status, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadOrders(controller.signal);
        return () => controller.abort();
    }, [loadOrders]);

    const runAdminAction = async () => {
        if (!pendingAction || actionLoading) return;
        setActionLoading(true);
        try {
            const { order, type } = pendingAction;
            const data = await api.patch<{ order: Order; message: string }>(
                `/api/admin/orders/${order.id}/${type}`
            );
            toast.success(
                data.message ||
                    (type === "approve" ? "Order approved." : "Order rejected.")
            );
            setPendingAction(null);
            await loadOrders();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to update order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <>
            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="relative">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search customer, vendor, or product..."
                        aria-label="Search orders"
                        className={`${ui.input} pl-10`}
                    />
                </div>
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter orders by status"
                    className={`${ui.input} sm:min-w-[180px]`}
                >
                    <option value="">All statuses</option>
                    {ORDER_STATUSES.map((value) => (
                        <option key={value} value={value}>
                            {ORDER_STATUS_LABELS[value] || value}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <ListSkeleton rows={6} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadOrders()} />
            ) : !orders.length ? (
                <EmptyState
                    title="No orders found"
                    description="Try adjusting the search or status filter."
                    icon={<ShoppingBag size={20} />}
                />
            ) : (
                <>
                    <p className="mb-3 text-xs text-muted">
                        Showing <span className="font-semibold text-foreground">{orders.length}</span>{" "}
                        of <span className="font-semibold text-foreground">{total}</span>{" "}
                        orders
                    </p>
                    <div className={ui.card}>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] border-collapse">
                                <thead className="border-b border-border">
                                    <tr>
                                        <th className={ui.th}>Product</th>
                                        <th className={ui.th}>Customer</th>
                                        <th className={ui.th}>Vendor</th>
                                        <th className={ui.th}>Amount</th>
                                        <th className={ui.th}>Status</th>
                                        <th className={ui.th}>Placed</th>
                                        <th className={ui.th}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {orders.map((order) => (
                                        <tr key={order.id}>
                                            <td className={ui.td}>
                                                <p className="font-semibold text-heading">
                                                    {order.productName}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    Qty {order.quantity} ×{" "}
                                                    {formatBDT(order.price)}
                                                </p>
                                            </td>
                                            <td className={ui.td}>
                                                <p className="font-semibold">
                                                    {order.customerName || "-"}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {order.customerEmail}
                                                </p>
                                            </td>
                                            <td className={ui.td}>
                                                {order.vendorName || "PizzaHub Vendor"}
                                            </td>
                                            <td className={`${ui.td} font-bold text-primary`}>
                                                {formatBDT(order.totalAmount)}
                                            </td>
                                            <td className={ui.td}>
                                                <StatusBadge
                                                    value={order.status}
                                                    kind="order"
                                                />
                                            </td>
                                            <td className={`${ui.td} text-xs text-muted`}>
                                                {formatDateTime(order.createdAt)}
                                            </td>
                                            <td className={ui.td}>
                                                {order.status === "pending" ? (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPendingAction({
                                                                    order,
                                                                    type: "approve",
                                                                })
                                                            }
                                                            className={ui.btnSmallPrimary}
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPendingAction({
                                                                    order,
                                                                    type: "reject",
                                                                })
                                                            }
                                                            className={ui.btnSmallDanger}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted">
                                                        Processed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <Pagination
                        page={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                    />
                </>
            )}

            <ConfirmDialog
                open={Boolean(pendingAction)}
                onCancel={() => !actionLoading && setPendingAction(null)}
                onConfirm={runAdminAction}
                title={
                    pendingAction?.type === "approve"
                        ? "Approve this order?"
                        : "Reject this order?"
                }
                message={
                    pendingAction?.type === "approve"
                        ? "This will mark the pending order as accepted."
                        : "This will reject and cancel the pending order."
                }
                confirmLabel={
                    pendingAction?.type === "approve" ? "Approve Order" : "Reject Order"
                }
                tone={pendingAction?.type === "reject" ? "danger" : "primary"}
                loading={actionLoading}
            />
        </>
    );
}

export default function DashboardOrdersPage() {
    const { user } = useSessionUser();

    if (!user) return null;

    if (user.role === "customer") return <CustomerOrders />;
    if (user.role === "vendor") return <VendorOrders />;
    return <AdminOrders />;
}
