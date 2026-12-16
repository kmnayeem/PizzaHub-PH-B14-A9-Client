"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { MapPin, Search, Store } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/StatusBadge";
import {
    EmptyState,
    ErrorState,
    ListSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/constants";
import { ui } from "@/lib/ui";
import type { Vendor } from "@/types/type";

export default function AdminVendorsPage() {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [premium, setPremium] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadVendors = useCallback(
        async (signal?: AbortSignal) => {
            setLoading(true);
            setError("");
            try {
                const query = buildQuery({
                    search,
                    premium,
                    page,
                    limit: 12,
                });
                const data = await api.get<{
                    vendors: Vendor[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/vendors${query}`, signal);
                setVendors(data.vendors || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load vendors."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, premium, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadVendors(controller.signal);
        return () => controller.abort();
    }, [loadVendors]);

    return (
        <>
            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
                <div className="relative">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search vendors by name or email..."
                        aria-label="Search vendors"
                        className={`${ui.input} pl-10`}
                    />
                </div>
                <select
                    value={premium}
                    onChange={(e) => {
                        setPremium(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter vendors by premium"
                    className={ui.input}
                >
                    <option value="">All vendors</option>
                    <option value="true">Premium vendors</option>
                    <option value="false">Free vendors</option>
                </select>
            </div>

            {loading ? (
                <ListSkeleton rows={5} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadVendors()} />
            ) : !vendors.length ? (
                <EmptyState
                    title="No vendors found"
                    description="Try adjusting your search or premium filter."
                    icon={<Store size={20} />}
                />
            ) : (
                <>
                    <p className="mb-3 text-xs text-muted">
                        Showing{" "}
                        <span className="font-semibold text-foreground">
                            {vendors.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-foreground">{total}</span>{" "}
                        vendors
                    </p>
                    <div className="space-y-3">
                        {vendors.map((vendor) => (
                            <div
                                key={vendor.id}
                                className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
                            >
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                    <div className="flex min-w-0 items-center gap-3">
                                        {vendor.image ? (
                                            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                                                <Image
                                                    src={vendor.image}
                                                    alt={vendor.name || "Vendor"}
                                                    fill
                                                    sizes="48px"
                                                    className="object-cover"
                                                />
                                            </span>
                                        ) : (
                                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-primary-foreground">
                                                {(vendor.name || vendor.email || "V").slice(0, 1)}
                                            </span>
                                        )}
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="font-bold text-heading">
                                                    {vendor.name || "Unnamed vendor"}
                                                </p>
                                                <StatusBadge
                                                    value={vendor.premium ? "true" : "false"}
                                                    kind="premium"
                                                />
                                                <span
                                                    className={
                                                        vendor.stats.pendingOrders > 0
                                                            ? "inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                                                            : "inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted"
                                                    }
                                                >
                                                    {vendor.stats.pendingOrders}{" "}
                                                    {vendor.stats.pendingOrders === 1
                                                        ? "pending order"
                                                        : "pending orders"}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted">
                                                {vendor.email}
                                            </p>
                                            {vendor.location && (
                                                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                                                    <MapPin size={12} className="shrink-0 text-primary" />
                                                    <span>{vendor.location}</span>
                                                </p>
                                            )}
                                            <p className="mt-0.5 text-[11px] text-muted">
                                                Joined {formatDate(vendor.createdAt)}
                                                {vendor.premium &&
                                                    vendor.premiumActivatedAt &&
                                                    ` · Premium since ${formatDate(vendor.premiumActivatedAt)}`}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:min-w-[480px]">
                                        <div className="rounded-xl border border-border bg-secondary/40 p-3">
                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                                Products
                                            </p>
                                            <p className="mt-1 text-lg font-extrabold text-heading">
                                                {vendor.stats.totalProducts}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                {vendor.stats.approvedProducts} approved ·{" "}
                                                {vendor.stats.pendingProducts} pending
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-border bg-secondary/40 p-3">
                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                                Orders
                                            </p>
                                            <p className="mt-1 text-lg font-extrabold text-heading">
                                                {vendor.stats.totalOrders}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                {vendor.stats.pendingOrders} pending ·{" "}
                                                {vendor.stats.completedOrders} completed
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-border bg-secondary/40 p-3 col-span-2">
                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                                Order Revenue
                                            </p>
                                            <p className="mt-1 text-lg font-extrabold text-primary">
                                                {formatBDT(vendor.stats.revenue)}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                Non-cancelled demo orders
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Pagination
                        page={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                    />
                </>
            )}
        </>
    );
}
