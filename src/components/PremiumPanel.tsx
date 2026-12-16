"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    BadgeCheck,
    Check,
    CreditCard,
    History,
    Lock,
    Package,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { useSessionUser } from "@/components/SessionProvider";
import { ErrorState, SkeletonBlock, Spinner } from "@/components/ui/States";
import { api } from "@/lib/api";
import { formatDateTime, formatUSD } from "@/lib/constants";
import { ui } from "@/lib/ui";
import type { Payment, PremiumInfo } from "@/types/type";

const benefits = [
    {
        icon: Package,
        title: "Publish pizza listings",
        text: "Add products to your menu and submit them for admin approval.",
    },
    {
        icon: ShieldCheck,
        title: "Admin quality review",
        text: "Approved products appear on Browse Pizza and can receive orders.",
    },
    {
        icon: CreditCard,
        title: "One-time payment",
        text: "Pay once with Stripe Checkout. There is no recurring subscription.",
    },
];

export default function PremiumPanel({
    showHistory = false,
}: {
    showHistory?: boolean;
}) {
    const router = useRouter();
    const { user, refresh } = useSessionUser();

    const [info, setInfo] = useState<PremiumInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [buying, setBuying] = useState(false);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [paymentsLoading, setPaymentsLoading] = useState(showHistory);

    const loadInfo = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await api.get<{ premium: PremiumInfo }>(
                "/api/premium/info"
            );
            setInfo(data.premium);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load premium pricing."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const loadPayments = useCallback(async () => {
        if (!showHistory || !user) return;
        setPaymentsLoading(true);
        try {
            const data = await api.get<{ payments: Payment[] }>(
                "/api/payments/me"
            );
            setPayments(data.payments || []);
        } catch {
            setPayments([]);
        } finally {
            setPaymentsLoading(false);
        }
    }, [showHistory, user]);

    useEffect(() => {
        loadInfo();
    }, [loadInfo]);

    useEffect(() => {
        loadPayments();
    }, [loadPayments]);

    const handlePurchase = async () => {
        if (buying) return;

        if (!user) {
            toast.error("Please sign in as a vendor to purchase premium.");
            router.push("/signin");
            return;
        }

        if (user.role !== "vendor") {
            toast.error("Only vendor accounts can purchase Vendor Premium.");
            return;
        }

        if (user.premium) return;

        setBuying(true);
        try {
            const data = await api.post<{ url: string; sessionId: string }>(
                "/api/stripe/create-checkout-session"
            );
            if (!data.url) {
                throw new Error("Stripe checkout URL was not returned.");
            }
            window.location.assign(data.url);
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Unable to start Stripe checkout."
            );
            setBuying(false);
        }
    };

    if (loading) {
        return (
            <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
                <div className={`${ui.card} space-y-4`}>
                    <SkeletonBlock className="h-6 w-40" />
                    <SkeletonBlock className="h-10 w-52" />
                    <SkeletonBlock className="h-4 w-full" />
                    <SkeletonBlock className="h-12 w-44" />
                </div>
                <div className={`${ui.card} space-y-3`}>
                    <SkeletonBlock className="h-5 w-32" />
                    {Array.from({ length: 3 }).map((_, i) => (
                        <SkeletonBlock key={i} className="h-14 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    if (error || !info) {
        return (
            <ErrorState
                message={error || "Premium pricing is unavailable."}
                onRetry={loadInfo}
            />
        );
    }

    const isPremium = user?.premium === true;

    return (
        <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
                <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" />
                    <div className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            <Sparkles size={13} />
                            One-time payment
                        </span>

                        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
                            PizzaHub Vendor Premium
                        </h2>
                        <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                            Unlock product publishing on PizzaHub. Every new or
                            materially edited product is reviewed by an admin
                            before it goes live.
                        </p>

                        <div className="mt-6 flex flex-wrap items-end gap-3">
                            <span className="text-4xl font-extrabold tracking-tight text-heading">
                                {formatUSD(info.amount)}
                            </span>
                            <span className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-bold text-foreground">
                                USD
                            </span>
                            <span className="text-xs text-muted">paid once</span>
                        </div>

                        <div className="mt-6">
                            {isPremium ? (
                                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                                    <p className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                                        <BadgeCheck size={18} />
                                        Premium Membership Active
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-muted">
                                        {user?.role === "vendor"
                                            ? "You already have Premium. You can add pizza products and manage unlimited orders."
                                            : "Premium membership is active on your account."}
                                    </p>
                                    {user?.role === "vendor" && (
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <Link
                                                href="/dashboard/products/new"
                                                className={ui.btnPrimary}
                                            >
                                                <Package size={16} />
                                                Add Product
                                            </Link>
                                            <Link
                                                href="/dashboard/products"
                                                className={ui.btnSecondary}
                                            >
                                                My Products
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            ) : user?.role === "customer" ? (
                                <div className="rounded-2xl border border-border bg-secondary/40 p-4 text-sm leading-6 text-muted">
                                    Premium membership upgrades are not offered on customer accounts.
                                </div>
                            ) : !user ? (
                                <div className="space-y-3">
                                    <button
                                        type="button"
                                        onClick={handlePurchase}
                                        className={ui.btnPrimary}
                                    >
                                        <Lock size={16} />
                                        Sign In to Purchase
                                    </button>
                                    <p className="text-xs text-muted">
                                        Use a vendor account to buy premium.
                                    </p>
                                </div>
                            ) : user.role !== "vendor" ? (
                                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-foreground">
                                    Vendor Premium is available only to{" "}
                                    <span className="font-bold">vendor</span>{" "}
                                    accounts. Your current role is{" "}
                                    <span className="font-bold">{user.role}</span>.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <button
                                        type="button"
                                        onClick={handlePurchase}
                                        disabled={buying || !info.active}
                                        className={ui.btnPrimary}
                                    >
                                        {buying ? (
                                            <Spinner size={16} />
                                        ) : (
                                            <CreditCard size={16} />
                                        )}
                                        {buying
                                            ? "Redirecting to Stripe..."
                                            : `Buy Premium (${formatUSD(info.amount)})`}
                                    </button>
                                    <p className="flex items-center gap-1.5 text-xs text-muted">
                                        <Lock size={12} />
                                        Secure checkout hosted by Stripe. Your
                                        premium is verified on the server after
                                        payment.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className={ui.card}>
                    <h3 className="text-lg font-bold text-heading">
                        What Premium includes
                    </h3>
                    <div className="mt-4 space-y-4">
                        {benefits.map((benefit) => {
                            const Icon = benefit.icon;
                            return (
                                <div key={benefit.title} className="flex gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                        <Icon size={18} />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-heading">
                                            {benefit.title}
                                        </p>
                                        <p className="mt-0.5 text-xs leading-5 text-muted">
                                            {benefit.text}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-6 rounded-2xl border border-border bg-secondary/50 p-4">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">
                            <Check size={14} className="text-accent" />
                            Payment details
                        </p>
                        <dl className="mt-3 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted">Billing</dt>
                                <dd className="font-semibold text-foreground">
                                    One-time
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted">Amount</dt>
                                <dd className="font-semibold text-foreground">
                                    {formatUSD(info.amount)} USD
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted">Status</dt>
                                <dd className="font-semibold text-foreground">
                                    {info.active ? "Available" : "Unavailable"}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted">Verification</dt>
                                <dd className="font-semibold text-foreground">
                                    Server-side Stripe check
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>

            {showHistory && (
                <div className={ui.card}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <h3 className="flex items-center gap-2 text-lg font-bold text-heading">
                                <History size={18} className="text-primary" />
                                Payment History
                            </h3>
                            <p className="mt-1 text-xs text-muted">
                                Stripe premium payments associated with your account.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={async () => {
                                await Promise.all([loadPayments(), refresh()]);
                            }}
                            className={ui.btnSmall}
                        >
                            Refresh
                        </button>
                    </div>

                    {paymentsLoading ? (
                        <SkeletonBlock className="h-24 w-full" />
                    ) : !payments.length ? (
                        <p className="rounded-xl border border-dashed border-border bg-secondary/40 px-4 py-6 text-center text-xs text-muted">
                            No premium payments recorded yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] border-collapse">
                                <thead className="border-b border-border">
                                    <tr>
                                        <th className={ui.th}>Date</th>
                                        <th className={ui.th}>Amount</th>
                                        <th className={ui.th}>Payment</th>
                                        <th className={ui.th}>Verified</th>
                                        <th className={ui.th}>Premium</th>
                                        <th className={ui.th}>Session</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className={`${ui.td} text-xs text-muted`}>
                                                {formatDateTime(payment.createdAt)}
                                            </td>
                                            <td className={`${ui.td} font-bold`}>
                                                {formatUSD(payment.amount / 100)}{" "}
                                                {String(payment.currency || "").toUpperCase()}
                                            </td>
                                            <td className={`${ui.td} text-xs capitalize`}>
                                                {String(payment.paymentStatus || "").replaceAll("_", " ")}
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
                                            </td>
                                            <td className={`${ui.td} text-xs`}>
                                                {payment.premiumActivated
                                                    ? "Activated"
                                                    : "Not activated by this payment"}
                                            </td>
                                            <td className={`${ui.td} max-w-[180px] truncate text-xs text-muted`}>
                                                {payment.stripeSessionId}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
