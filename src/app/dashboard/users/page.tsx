"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Eye, Search, UserX, Users } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/StatusBadge";
import {
    EmptyState,
    ErrorState,
    ListSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { ui } from "@/lib/ui";
import type { AdminUser, UserDetail } from "@/types/type";

function UserAvatar({ user }: { user: AdminUser }) {
    return user.image ? (
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
            <Image
                src={user.image}
                alt={user.name || "User"}
                fill
                sizes="36px"
                className="object-cover"
            />
        </span>
    ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold uppercase text-primary-foreground">
            {(user.name || user.email || "U").slice(0, 1)}
        </span>
    );
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [premium, setPremium] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [detail, setDetail] = useState<UserDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [deactivating, setDeactivating] = useState<AdminUser | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadUsers = useCallback(
        async (signal?: AbortSignal) => {
            setLoading(true);
            setError("");
            try {
                const query = buildQuery({
                    search,
                    role,
                    premium,
                    page,
                    limit: 12,
                });
                const data = await api.get<{
                    users: AdminUser[];
                    total: number;
                    totalPages: number;
                }>(`/api/admin/users${query}`, signal);
                setUsers(data.users || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(
                    err instanceof Error ? err.message : "Unable to load users."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, role, premium, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadUsers(controller.signal);
        return () => controller.abort();
    }, [loadUsers]);

    const openDetail = async (user: AdminUser) => {
        setDetail({ ...user });
        setDetailLoading(true);
        try {
            const data = await api.get<{ user: UserDetail }>(
                `/api/admin/users/${user.id}`
            );
            setDetail(data.user);
        } catch {
            setDetail(user);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleDeactivate = async () => {
        if (!deactivating || actionLoading) return;
        setActionLoading(true);
        try {
            const data = await api.patch<{
                message?: string;
                deactivatedProducts?: number;
            }>(`/api/admin/users/${deactivating.id}/deactivate`);
            toast.success(data.message || "User account deactivated.");
            setDeactivating(null);
            await loadUsers();
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Unable to deactivate user account."
            );
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <>
            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_160px_160px]">
                <div className="relative">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by name or email..."
                        aria-label="Search users"
                        className={`${ui.input} pl-10`}
                    />
                </div>
                <select
                    value={role}
                    onChange={(e) => {
                        setRole(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter users by role"
                    className={ui.input}
                >
                    <option value="">All roles</option>
                    <option value="customer">Customers</option>
                    <option value="vendor">Vendors</option>
                    <option value="admin">Admins</option>
                </select>
                <select
                    value={premium}
                    onChange={(e) => {
                        setPremium(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter users by premium"
                    className={ui.input}
                >
                    <option value="">Any premium status</option>
                    <option value="true">Premium only</option>
                    <option value="false">Free only</option>
                </select>
            </div>

            {loading ? (
                <ListSkeleton rows={6} />
            ) : error ? (
                <ErrorState message={error} onRetry={() => loadUsers()} />
            ) : !users.length ? (
                <EmptyState
                    title="No users found"
                    description="Try adjusting the search or filters."
                    icon={<Users size={20} />}
                />
            ) : (
                <>
                    <p className="mb-3 text-xs text-muted">
                        Showing{" "}
                        <span className="font-semibold text-foreground">
                            {users.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-foreground">{total}</span>{" "}
                        users
                    </p>
                    <div className={ui.card}>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[820px] border-collapse">
                                <thead className="border-b border-border">
                                    <tr>
                                        <th className={ui.th}>User</th>
                                        <th className={ui.th}>Role</th>
                                        <th className={ui.th}>Status</th>
                                        <th className={ui.th}>Premium</th>
                                        <th className={ui.th}>Verified</th>
                                        <th className={ui.th}>Joined</th>
                                        <th className={ui.th}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td className={ui.td}>
                                                <div className="flex items-center gap-3">
                                                    <UserAvatar user={user} />
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-heading">
                                                            {user.name || "Unnamed user"}
                                                        </p>
                                                        <p className="text-xs text-muted">
                                                            {user.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={ui.td}>
                                                <StatusBadge
                                                    value={user.role}
                                                    kind="role"
                                                />
                                            </td>
                                            <td className={ui.td}>
                                                {user.disabled ? (
                                                    <span className="inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold text-red-700 dark:text-red-300">
                                                        Deactivated
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                                        Active
                                                    </span>
                                                )}
                                            </td>
                                            <td className={ui.td}>
                                                {user.role === "vendor" ? (
                                                    <StatusBadge
                                                        value={
                                                            user.premium
                                                                ? "true"
                                                                : "false"
                                                        }
                                                        kind="premium"
                                                    />
                                                ) : (
                                                    <span className="text-xs text-muted">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                            <td className={`${ui.td} text-xs`}>
                                                {user.emailVerified ? "Yes" : "No"}
                                            </td>
                                            <td className={`${ui.td} text-xs text-muted`}>
                                                {formatDate(user.createdAt)}
                                            </td>
                                            <td className={ui.td}>
                                                <div className="flex flex-wrap gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openDetail(user)}
                                                        className={ui.btnSmall}
                                                    >
                                                        <Eye size={13} />
                                                        View
                                                    </button>
                                                    {user.role !== "admin" &&
                                                        !user.disabled && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setDeactivating(user)
                                                                }
                                                                className={ui.btnSmallDanger}
                                                            >
                                                                <UserX size={13} />
                                                                Deactivate
                                                            </button>
                                                        )}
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
                open={Boolean(detail)}
                onClose={() => setDetail(null)}
                title={detail?.name || "User Details"}
            >
                {detail && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <UserAvatar user={detail} />
                            <div className="min-w-0">
                                <p className="font-bold text-heading">
                                    {detail.name || "Unnamed user"}
                                </p>
                                <p className="text-xs text-muted">{detail.email}</p>
                            </div>
                        </div>

                        <div className="grid gap-2 text-sm sm:grid-cols-2">
                            <div className="rounded-xl border border-border bg-secondary/40 px-3 py-2.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                    Role
                                </p>
                                <div className="mt-1">
                                    <StatusBadge value={detail.role} kind="role" />
                                </div>
                            </div>
                            <div className="rounded-xl border border-border bg-secondary/40 px-3 py-2.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                    Premium
                                </p>
                                <div className="mt-1">
                                    {detail.role === "vendor" ? (
                                        <StatusBadge
                                            value={detail.premium ? "true" : "false"}
                                            kind="premium"
                                        />
                                    ) : (
                                        <span className="text-xs text-muted">
                                            Not applicable
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="rounded-xl border border-border bg-secondary/40 px-3 py-2.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                    Joined
                                </p>
                                <p className="mt-1 font-semibold text-foreground">
                                    {formatDate(detail.createdAt)}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-secondary/40 px-3 py-2.5">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                                    Email verified
                                </p>
                                <p className="mt-1 font-semibold text-foreground">
                                    {detail.emailVerified ? "Yes" : "No"}
                                </p>
                            </div>
                        </div>

                        {detailLoading ? (
                            <p className="text-xs text-muted">Loading stats...</p>
                        ) : (
                            detail.stats && (
                                <div>
                                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                                        Activity
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                        <div className="rounded-xl border border-border p-3 text-center">
                                            <p className="text-lg font-extrabold text-heading">
                                                {detail.stats.ordersPlaced}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                Orders placed
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-border p-3 text-center">
                                            <p className="text-lg font-extrabold text-heading">
                                                {detail.stats.ordersReceived}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                Orders received
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-border p-3 text-center">
                                            <p className="text-lg font-extrabold text-heading">
                                                {detail.stats.productsCreated}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                Products created
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-border p-3 text-center">
                                            <p className="text-lg font-extrabold text-heading">
                                                {detail.stats.paymentsMade}
                                            </p>
                                            <p className="text-[11px] text-muted">
                                                Payments made
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                open={Boolean(deactivating)}
                onCancel={() => !actionLoading && setDeactivating(null)}
                onConfirm={handleDeactivate}
                title="Deactivate this account?"
                message={
                    deactivating?.role === "vendor"
                        ? `Deactivating "${deactivating.name || deactivating.email}" will end their active sessions and hide their pizza listings while keeping historical orders intact.`
                        : `Deactivating "${deactivating?.name || deactivating?.email}" will end their active sessions while preserving historical order records.`
                }
                confirmLabel="Deactivate Account"
                tone="danger"
                loading={actionLoading}
            />
        </>
    );
}
