"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Search, UserRound } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import {
    EmptyState,
    ErrorState,
    ListSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/constants";
import { ui } from "@/lib/ui";

type Customer = {
    id: string;
    name: string;
    email: string;
    image: string | null;
    emailVerified: boolean;
    createdAt: string | null;
    stats: {
        totalOrders: number;
        completedOrders: number;
        totalSpent: number;
    };
};

export default function AdminCustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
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

    const loadCustomers = useCallback(
        async (signal?: AbortSignal) => {
            setLoading(true);
            setError("");
            try {
                const query = buildQuery({ search, page, limit: 12 });
                const data = await api.get<{
                    customers: Customer[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/customers${query}`, signal);
                setCustomers(data.customers || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load customers."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadCustomers(controller.signal);
        return () => controller.abort();
    }, [loadCustomers]);

    return (
        <>
            <div className="mb-4">
                <div className="relative max-w-xl">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search customers by name or email..."
                        aria-label="Search customers"
                        className={`${ui.input} pl-10`}
                    />
                </div>
            </div>

            {loading ? (
                <ListSkeleton rows={6} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadCustomers()} />
            ) : !customers.length ? (
                <EmptyState
                    title="No customers found"
                    description="Try adjusting your search."
                    icon={<UserRound size={20} />}
                />
            ) : (
                <>
                    <p className="mb-3 text-xs text-muted">
                        Showing{" "}
                        <span className="font-semibold text-foreground">
                            {customers.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-foreground">{total}</span>{" "}
                        customers
                    </p>
                    <div className={ui.card}>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[780px] border-collapse">
                                <thead className="border-b border-border">
                                    <tr>
                                        <th className={ui.th}>Customer</th>
                                        <th className={ui.th}>Orders</th>
                                        <th className={ui.th}>Completed</th>
                                        <th className={ui.th}>Total Spent</th>
                                        <th className={ui.th}>Joined</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {customers.map((customer) => (
                                        <tr key={customer.id}>
                                            <td className={ui.td}>
                                                <div className="flex items-center gap-3">
                                                    {customer.image ? (
                                                        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                                                            <Image
                                                                src={customer.image}
                                                                alt={customer.name || "Customer"}
                                                                fill
                                                                sizes="36px"
                                                                className="object-cover"
                                                            />
                                                        </span>
                                                    ) : (
                                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold uppercase text-primary-foreground">
                                                            {(
                                                                customer.name ||
                                                                customer.email ||
                                                                "C"
                                                            ).slice(0, 1)}
                                                        </span>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-heading">
                                                            {customer.name || "Unnamed customer"}
                                                        </p>
                                                        <p className="text-xs text-muted">
                                                            {customer.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={`${ui.td} font-semibold`}>
                                                {customer.stats.totalOrders}
                                            </td>
                                            <td className={`${ui.td} text-xs`}>
                                                {customer.stats.completedOrders}
                                            </td>
                                            <td className={`${ui.td} font-bold text-primary`}>
                                                {formatBDT(customer.stats.totalSpent)}
                                            </td>
                                            <td className={`${ui.td} text-xs text-muted`}>
                                                {formatDate(customer.createdAt)}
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
        </>
    );
}
