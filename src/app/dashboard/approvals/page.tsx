"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    CheckCircle2,
    ClipboardCheck,
    Clock,
    RefreshCw,
    XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Modal from "@/components/ui/Modal";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/StatusBadge";
import {
    EmptyState,
    ErrorState,
    ProductGridSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/constants";
import { ui } from "@/lib/ui";

type PendingProduct = {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    status: string;
    vendorName?: string;
    vendorEmail?: string;
    vendor?: { name?: string; email?: string };
    createdAt: string | null;
    updatedAt: string | null;
};

export default function ApprovalsPage() {
    const [products, setProducts] = useState<PendingProduct[]>([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionId, setActionId] = useState<string | null>(null);
    const [rejecting, setRejecting] = useState<PendingProduct | null>(null);
    const [reason, setReason] = useState("");

    const loadPending = useCallback(
        async (signal?: AbortSignal) => {
            setLoading(true);
            setError("");
            try {
                const query = buildQuery({ page, limit: 12 });
                const data = await api.get<{
                    products: PendingProduct[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/products/pending${query}`, signal);
                setProducts(data.products || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load pending products."
                );
            } finally {
                setLoading(false);
            }
        },
        [page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadPending(controller.signal);
        return () => controller.abort();
    }, [loadPending]);

    const approve = async (product: PendingProduct) => {
        setActionId(product.id);
        try {
            await api.patch(`/api/admin/products/${product.id}/approve`);
            toast.success(`Approved "${product.name}".`);
            await loadPending();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to approve product."
            );
        } finally {
            setActionId(null);
        }
    };

    const rejectProduct = async () => {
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
            await loadPending();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to reject product."
            );
        } finally {
            setActionId(null);
        }
    };

    return (
        <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-center gap-2 text-sm">
                    <Clock size={17} className="text-amber-600 dark:text-amber-300" />
                    <span className="font-semibold text-heading">
                        {total} product{total === 1 ? "" : "s"} awaiting review
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => loadPending()}
                    className={ui.btnSecondary}
                >
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <ProductGridSkeleton count={4} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadPending()} />
            ) : !products.length ? (
                <EmptyState
                    title="All caught up"
                    description="There are no pending products waiting for admin approval right now."
                    icon={<ClipboardCheck size={20} />}
                />
            ) : (
                <>
                    <div className="grid gap-5 md:grid-cols-2">
                        {products.map((product) => (
                            <article
                                key={product.id}
                                className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                            >
                                <div className="relative aspect-[16/9] w-full bg-secondary">
                                    <Image
                                        src={product.image}
                                        alt={product.name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                    <span className="absolute left-3 top-3">
                                        <StatusBadge
                                            value={product.status}
                                            kind="product"
                                        />
                                    </span>
                                </div>
                                <div className="p-5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            href={`/pizza/${product.id}`}
                                            className="text-base font-bold text-heading hover:text-primary"
                                        >
                                            {product.name}
                                        </Link>
                                        <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-muted">
                                            {product.category}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm font-bold text-primary">
                                        {formatBDT(product.price)}
                                    </p>
                                    <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted">
                                        {product.description}
                                    </p>
                                    <div className="mt-3 border-t border-border pt-3 text-xs text-muted">
                                        <p>
                                            Vendor:{" "}
                                            <span className="font-semibold text-foreground">
                                                {product.vendor?.name ||
                                                    product.vendorName ||
                                                    "Unknown vendor"}
                                            </span>
                                        </p>
                                        <p className="mt-0.5 break-all">
                                            {product.vendor?.email ||
                                                product.vendorEmail ||
                                                ""}
                                        </p>
                                        <p className="mt-1">
                                            Submitted{" "}
                                            {formatDateTime(
                                                product.createdAt ||
                                                    product.updatedAt
                                            )}
                                        </p>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => approve(product)}
                                            disabled={actionId === product.id}
                                            className={ui.btnSmallPrimary}
                                        >
                                            <CheckCircle2 size={14} />
                                            {actionId === product.id
                                                ? "Working..."
                                                : "Approve"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setRejecting(product);
                                                setReason("");
                                            }}
                                            disabled={actionId === product.id}
                                            className={ui.btnSmallDanger}
                                        >
                                            <XCircle size={14} />
                                            Reject
                                        </button>
                                        <Link
                                            href={`/pizza/${product.id}`}
                                            className={ui.btnSmall}
                                        >
                                            View Page
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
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
                onClose={() => !actionId && setRejecting(null)}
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
                            onClick={rejectProduct}
                            disabled={Boolean(actionId)}
                            className={ui.btnDanger}
                        >
                            {actionId ? "Rejecting..." : "Reject Product"}
                        </button>
                    </>
                }
            >
                <label htmlFor="approval-rejection-reason" className={ui.label}>
                    Reason shown to the vendor
                </label>
                <textarea
                    id="approval-rejection-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    maxLength={500}
                    placeholder="Explain what needs to be fixed..."
                    className={`${ui.input} resize-y`}
                />
            </Modal>
        </>
    );
}
