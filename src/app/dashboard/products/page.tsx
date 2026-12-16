"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    BadgeCheck,
    CheckCircle2,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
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
    PRODUCT_CATEGORIES,
    PRODUCT_STATUSES,
    PRODUCT_STATUS_LABELS,
} from "@/lib/constants";
import { ui } from "@/lib/ui";

type Product = {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    status: string;
    rejectionReason?: string | null;
    vendorId: string;
    vendorName?: string;
    vendorEmail?: string;
    vendor?: { id: string; name: string; email: string; image?: string | null };
    createdAt: string | null;
    updatedAt: string | null;
};

function VendorProducts() {
    const { user } = useSessionUser();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState<Product | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await api.get<{ products: Product[] }>(
                "/api/products/mine"
            );
            setProducts(data.products || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your products."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    const confirmDelete = async () => {
        if (!deleting) return;
        setActionLoading(true);
        try {
            await api.delete(`/api/products/${deleting.id}`);
            toast.success("Product deleted.");
            setDeleting(null);
            await loadProducts();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to delete product."
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (!user) return null;

    const premium = user.premium === true;

    return (
        <>
            <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm">
                    <BadgeCheck
                        size={18}
                        className={
                            premium
                                ? "text-accent"
                                : "text-amber-600 dark:text-amber-300"
                        }
                    />
                    <span className="font-semibold text-heading">
                        {premium
                            ? "Vendor Premium is active"
                            : "Vendor Premium is not active"}
                    </span>
                    <span className="text-xs text-muted">
                        {premium
                            ? "You can publish new pizzas."
                            : "Activate premium to add products."}
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {premium ? (
                        <Link href="/dashboard/products/new" className={ui.btnPrimary}>
                            <Plus size={16} />
                            Add Product
                        </Link>
                    ) : (
                        <Link href="/dashboard/premium" className={ui.btnPrimary}>
                            <BadgeCheck size={16} />
                            Get Premium
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={loadProducts}
                        className={ui.btnSecondary}
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                </div>
            </div>

            {loading ? (
                <ListSkeleton rows={4} />
            ) : error ? (
                <ErrorState message={error} onRetry={loadProducts} />
            ) : !products.length ? (
                <EmptyState
                    title="No products yet"
                    description={
                        premium
                            ? "Add your first pizza. It will be reviewed by an admin before appearing on the menu."
                            : "Activate Vendor Premium, then add your first pizza for admin approval."
                    }
                    icon={<Plus size={20} />}
                    action={
                        premium ? (
                            <Link href="/dashboard/products/new" className={ui.btnPrimary}>
                                <Plus size={16} />
                                Add Product
                            </Link>
                        ) : (
                            <Link href="/dashboard/premium" className={ui.btnPrimary}>
                                Get Vendor Premium
                            </Link>
                        )
                    }
                />
            ) : (
                <div className="space-y-3">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex min-w-0 gap-4">
                                    <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            fill
                                            sizes="80px"
                                            className="object-cover"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Link
                                                href={`/pizza/${product.id}`}
                                                className="font-bold text-heading hover:text-primary"
                                            >
                                                {product.name}
                                            </Link>
                                            <StatusBadge
                                                value={product.status}
                                                kind="product"
                                            />
                                        </div>
                                        <p className="mt-1 text-xs text-muted">
                                            {product.category} ·{" "}
                                            {formatBDT(product.price)}
                                        </p>
                                        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">
                                            {product.description}
                                        </p>
                                        {product.status === "rejected" &&
                                            product.rejectionReason && (
                                                <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-300">
                                                    Rejection reason:{" "}
                                                    {product.rejectionReason}
                                                </p>
                                            )}
                                        <p className="mt-1 text-[11px] text-muted">
                                            Updated {formatDateTime(product.updatedAt || product.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap gap-2">
                                    <Link
                                        href={`/dashboard/products/${product.id}/edit`}
                                        className={ui.btnSmall}
                                    >
                                        <Pencil size={14} />
                                        Edit
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setDeleting(product)}
                                        className={ui.btnSmallDanger}
                                    >
                                        <Trash2 size={14} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleting)}
                title="Delete this product?"
                message={
                    <>
                        Delete{" "}
                        <span className="font-semibold text-heading">
                            {deleting?.name}
                        </span>
                        ? Existing orders keep their history, but the listing will
                        be removed permanently.
                    </>
                }
                confirmLabel="Delete Product"
                loading={actionLoading}
                onConfirm={confirmDelete}
                onCancel={() => !actionLoading && setDeleting(null)}
            />
        </>
    );
}

function AdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [category, setCategory] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionId, setActionId] = useState<string | null>(null);
    const [rejecting, setRejecting] = useState<Product | null>(null);
    const [reason, setReason] = useState("");
    const [deleting, setDeleting] = useState<Product | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadProducts = useCallback(
        async (signal?: AbortSignal) => {
            setLoading(true);
            setError("");
            try {
                const query = buildQuery({
                    search,
                    status,
                    category,
                    page,
                    limit: 12,
                });
                const data = await api.get<{
                    products: Product[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/products${query}`, signal);
                setProducts(data.products || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load products."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, status, category, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadProducts(controller.signal);
        return () => controller.abort();
    }, [loadProducts]);

    const approve = async (product: Product) => {
        setActionId(product.id);
        try {
            await api.patch(`/api/admin/products/${product.id}/approve`);
            toast.success(`Approved "${product.name}".`);
            await loadProducts();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to approve product."
            );
        } finally {
            setActionId(null);
        }
    };

    const submitReject = async () => {
        if (!rejecting) return;
        const trimmed = reason.trim();
        if (!trimmed) {
            toast.error("Please provide a rejection reason.");
            return;
        }
        const target = rejecting;
        setActionId(target.id);
        try {
            await api.patch(`/api/admin/products/${target.id}/reject`, {
                reason: trimmed,
            });
            toast.success(`Rejected "${target.name}".`);
            setRejecting(null);
            setReason("");
            await loadProducts();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to reject product."
            );
        } finally {
            setActionId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleting) return;
        const target = deleting;
        setActionId(target.id);
        try {
            await api.delete(`/api/products/${target.id}`);
            toast.success(`Deleted "${target.name}".`);
            setDeleting(null);
            await loadProducts();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to delete product."
            );
        } finally {
            setActionId(null);
        }
    };

    return (
        <>
            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_200px]">
                <div className="relative">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search product or vendor..."
                        aria-label="Search products"
                        className={`${ui.input} pl-10`}
                    />
                </div>
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter products by status"
                    className={ui.input}
                >
                    <option value="">All statuses</option>
                    {PRODUCT_STATUSES.map((value) => (
                        <option key={value} value={value}>
                            {PRODUCT_STATUS_LABELS[value] || value}
                        </option>
                    ))}
                </select>
                <select
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter products by category"
                    className={ui.input}
                >
                    <option value="">All categories</option>
                    {PRODUCT_CATEGORIES.map((value) => (
                        <option key={value} value={value}>
                            {value}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <ListSkeleton rows={6} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadProducts()} />
            ) : !products.length ? (
                <EmptyState
                    title="No products found"
                    description="Try adjusting your search or filters."
                    icon={<Search size={20} />}
                />
            ) : (
                <>
                    <p className="mb-3 text-xs text-muted">
                        Showing{" "}
                        <span className="font-semibold text-foreground">
                            {products.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-foreground">{total}</span>{" "}
                        products
                    </p>
                    <div className={ui.card}>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[980px] border-collapse">
                                <thead className="border-b border-border">
                                    <tr>
                                        <th className={ui.th}>Product</th>
                                        <th className={ui.th}>Vendor</th>
                                        <th className={ui.th}>Category</th>
                                        <th className={ui.th}>Price</th>
                                        <th className={ui.th}>Status</th>
                                        <th className={ui.th}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td className={ui.td}>
                                                <div className="flex items-center gap-3">
                                                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
                                                        <Image
                                                            src={product.image}
                                                            alt={product.name}
                                                            fill
                                                            sizes="48px"
                                                            className="object-cover"
                                                        />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <Link
                                                            href={`/pizza/${product.id}`}
                                                            className="font-semibold text-heading hover:text-primary"
                                                        >
                                                            {product.name}
                                                        </Link>
                                                        <p className="max-w-[220px] truncate text-xs text-muted">
                                                            {product.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={ui.td}>
                                                <p className="font-semibold">
                                                    {product.vendor?.name ||
                                                        product.vendorName ||
                                                        "-"}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {product.vendor?.email ||
                                                        product.vendorEmail ||
                                                        ""}
                                                </p>
                                            </td>
                                            <td className={`${ui.td} text-xs`}>
                                                {product.category}
                                            </td>
                                            <td className={`${ui.td} font-semibold`}>
                                                {formatBDT(product.price)}
                                            </td>
                                            <td className={ui.td}>
                                                <StatusBadge
                                                    value={product.status}
                                                    kind="product"
                                                />
                                                {product.status === "rejected" &&
                                                    product.rejectionReason && (
                                                        <p className="mt-1 max-w-[180px] text-[11px] text-red-600 dark:text-red-300">
                                                            {product.rejectionReason}
                                                        </p>
                                                    )}
                                            </td>
                                            <td className={ui.td}>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {product.status !== "approved" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => approve(product)}
                                                            disabled={actionId === product.id}
                                                            className={ui.btnSmallPrimary}
                                                        >
                                                            <CheckCircle2 size={13} />
                                                            Approve
                                                        </button>
                                                    )}
                                                    {product.status !== "rejected" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setRejecting(product);
                                                                setReason("");
                                                            }}
                                                            disabled={actionId === product.id}
                                                            className={ui.btnSmall}
                                                        >
                                                            <XCircle size={13} />
                                                            Reject
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleting(product)}
                                                        disabled={actionId === product.id}
                                                        className={ui.btnSmallDanger}
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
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

            <Modal
                open={Boolean(rejecting)}
                onClose={() =>
                    actionId ? undefined : setRejecting(null)
                }
                title={`Reject "${rejecting?.name || "product"}"?`}
                footer={
                    <>
                        <button
                            type="button"
                            onClick={() => setRejecting(null)}
                            disabled={Boolean(actionId)}
                            className={ui.btnSecondary}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={submitReject}
                            disabled={Boolean(actionId)}
                            className={ui.btnDanger}
                        >
                            {actionId ? "Rejecting..." : "Reject Product"}
                        </button>
                    </>
                }
            >
                <label htmlFor="rejection-reason" className={ui.label}>
                    Reason shown to the vendor
                </label>
                <textarea
                    id="rejection-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    maxLength={500}
                    placeholder="Explain what needs to be fixed..."
                    className={`${ui.input} resize-y`}
                />
            </Modal>

            <ConfirmDialog
                open={Boolean(deleting)}
                title="Delete this product?"
                message={
                    <>
                        Permanently delete{" "}
                        <span className="font-semibold text-heading">
                            {deleting?.name}
                        </span>
                        ?
                    </>
                }
                confirmLabel="Delete Product"
                loading={Boolean(actionId)}
                onConfirm={confirmDelete}
                onCancel={() => !actionId && setDeleting(null)}
            />
        </>
    );
}

export default function DashboardProductsPage() {
    const { user } = useSessionUser();

    if (!user) return null;

    if (user.role === "admin") return <AdminProducts />;
    if (user.role === "vendor") return <VendorProducts />;

    return null;
}
