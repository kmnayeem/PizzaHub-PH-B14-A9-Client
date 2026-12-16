"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Wallet } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import {
    EmptyState,
    ErrorState,
    ListSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/constants";
import { ui } from "@/lib/ui";

type Payment = {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    stripeSessionId: string;
    stripePaymentIntentId: string | null;
    amount: number;
    currency: string;
    paymentStatus: string;
    sessionStatus: string;
    mode: string;
    verified: boolean;
    verifiedAt: string | null;
    premiumActivated: boolean;
    premiumActivationNote: string | null;
    createdAt: string | null;
};

const statusOptions = [
    { value: "", label: "All payments" },
    { value: "verified", label: "Verified" },
    { value: "unverified", label: "Not verified" },
    { value: "paid", label: "Stripe paid" },
    { value: "unpaid", label: "Stripe unpaid" },
    { value: "no_payment_required", label: "No payment required" },
];

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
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

    const loadPayments = useCallback(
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
                    payments: Payment[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/payments${query}`, signal);
                setPayments(data.payments || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load payment records."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, status, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadPayments(controller.signal);
        return () => controller.abort();
    }, [loadPayments]);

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
                        placeholder="Search user, email, session, or payment intent..."
                        aria-label="Search payments"
                        className={`${ui.input} pl-10`}
                    />
                </div>
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter payments by status"
                    className={ui.input}
                >
                    {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <ListSkeleton rows={6} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadPayments()} />
            ) : !payments.length ? (
                <EmptyState
                    title="No payment records"
                    description="Verified vendor premium purchases will appear here."
                    icon={<Wallet size={20} />}
                />
            ) : (
                <>
                    <p className="mb-3 text-xs text-muted">
                        Showing{" "}
                        <span className="font-semibold text-foreground">
                            {payments.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-foreground">{total}</span>{" "}
                        payment records
                    </p>
                    <div className={ui.card}>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1040px] border-collapse">
                                <thead className="border-b border-border">
                                    <tr>
                                        <th className={ui.th}>User</th>
                                        <th className={ui.th}>Amount</th>
                                        <th className={ui.th}>Stripe Status</th>
                                        <th className={ui.th}>Verified</th>
                                        <th className={ui.th}>Premium</th>
                                        <th className={ui.th}>Session / Intent</th>
                                        <th className={ui.th}>Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className={ui.td}>
                                                <p className="font-semibold text-heading">
                                                    {payment.userName || "Unknown"}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {payment.userEmail}
                                                </p>
                                            </td>
                                            <td className={`${ui.td} font-bold text-primary`}>
                                                {formatBDT(payment.amount / 100)}{" "}
                                                <span className="text-[11px] font-semibold text-muted">
                                                    {String(payment.currency || "").toUpperCase()}
                                                </span>
                                            </td>
                                            <td className={ui.td}>
                                                <span className="inline-flex rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold capitalize">
                                                    {String(payment.paymentStatus || "").replaceAll(
                                                        "_",
                                                        " "
                                                    )}
                                                </span>
                                                <p className="mt-1 text-[11px] text-muted">
                                                    Session: {payment.sessionStatus} · {payment.mode}
                                                </p>
                                            </td>
                                            <td className={ui.td}>
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                                                        payment.verified
                                                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                                            : "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                                    }`}
                                                >
                                                    {payment.verified ? "Verified" : "Pending"}
                                                </span>
                                                {payment.verifiedAt && (
                                                    <p className="mt-1 text-[11px] text-muted">
                                                        {formatDateTime(payment.verifiedAt)}
                                                    </p>
                                                )}
                                            </td>
                                            <td className={`${ui.td} text-xs`}>
                                                {payment.premiumActivated
                                                    ? "Activated"
                                                    : "Not activated"}
                                            </td>
                                            <td className={`${ui.td} max-w-[200px]`}>
                                                <p
                                                    className="truncate text-[11px] text-muted"
                                                    title={payment.stripeSessionId}
                                                >
                                                    {payment.stripeSessionId}
                                                </p>
                                                <p
                                                    className="mt-0.5 truncate text-[11px] text-muted"
                                                    title={
                                                        payment.stripePaymentIntentId || ""
                                                    }
                                                >
                                                    {payment.stripePaymentIntentId || "No payment intent"}
                                                </p>
                                            </td>
                                            <td className={`${ui.td} text-xs text-muted`}>
                                                {formatDateTime(payment.createdAt)}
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
