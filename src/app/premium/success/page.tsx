"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    AlertCircle,
    BadgeCheck,
    CheckCircle2,
    Package,
    Wallet,
} from "lucide-react";
import { useSessionUser } from "@/components/SessionProvider";
import { ErrorState, SkeletonBlock } from "@/components/ui/States";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/constants";
import { ui } from "@/lib/ui";

type VerifyResult = {
    verified: boolean;
    premium: boolean;
    premiumActivatedNow?: boolean;
    alreadyVerified?: boolean;
    alreadyPremiumBefore?: boolean;
    payment?: {
        id: string;
        stripeSessionId: string;
        stripePaymentIntentId: string | null;
        amount: number;
        currency: string;
        paymentStatus: string;
        verified: boolean;
        verifiedAt: string | null;
        premiumActivated: boolean;
    } | null;
};

function PremiumSuccessContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id") || "";
    const { user, isPending, refresh } = useSessionUser();

    const [state, setState] = useState<"verifying" | "success" | "error">(
        "verifying"
    );
    const [message, setMessage] = useState("");
    const [result, setResult] = useState<VerifyResult | null>(null);
    const startedRef = useRef(false);

    useEffect(() => {
        if (isPending || startedRef.current) return;

        if (!sessionId) {
            setState("error");
            setMessage("Missing checkout session ID.");
            return;
        }

        if (!user) {
            setState("error");
            setMessage(
                "Please sign in with the account used for checkout, then reopen this page."
            );
            return;
        }

        startedRef.current = true;

        (async () => {
            try {
                const data = await api.post<VerifyResult>(
                    "/api/stripe/verify-payment",
                    { sessionId }
                );
                setResult(data);
                await refresh();
                setState("success");
            } catch (err) {
                setState("error");
                setMessage(
                    err instanceof Error
                        ? err.message
                        : "Unable to verify your payment."
                );
            }
        })();
    }, [isPending, user, sessionId, refresh]);

    if (isPending || state === "verifying") {
        return (
            <div className={`${ui.card} mx-auto max-w-2xl`}>
                <div className="flex items-center gap-3">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <h1 className="text-xl font-bold text-heading">
                        Verifying your payment with Stripe...
                    </h1>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted">
                    Please wait while we confirm the checkout session and activate
                    Vendor Premium on your account.
                </p>
                <div className="mt-5 space-y-3">
                    <SkeletonBlock className="h-16 w-full" />
                    <SkeletonBlock className="h-16 w-full" />
                </div>
            </div>
        );
    }

    if (state === "error" || !result) {
        return (
            <div className="mx-auto max-w-2xl space-y-4">
                <ErrorState
                    message={message || "Payment verification failed."}
                    onRetry={() => window.location.reload()}
                />
                <div className="flex flex-wrap justify-center gap-2">
                    <Link href="/dashboard/premium" className={ui.btnSecondary}>
                        Vendor Premium
                    </Link>
                    <Link href="/dashboard" className={ui.btnPrimary}>
                        Go to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    const payment = result.payment;

    return (
        <div className="mx-auto max-w-2xl space-y-4">
            <div className={`${ui.card} text-center`}>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 size={30} />
                </div>
                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-heading">
                    Payment verified
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted">
                    {result.alreadyVerified
                        ? "This Stripe checkout session was already verified earlier."
                        : "Your Stripe payment was confirmed on the server."}{" "}
                    {result.premium
                        ? "Vendor Premium is active on your account."
                        : "Premium could not be activated automatically for this account."}
                </p>

                {result.premium ? (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <BadgeCheck size={15} />
                        Premium active
                    </div>
                ) : (
                    <div className="mx-auto mt-4 flex max-w-md items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-left text-xs leading-5 text-foreground">
                        <AlertCircle
                            size={16}
                            className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                        />
                        Premium is not active yet. Please refresh your dashboard or
                        contact support with your payment session ID.
                    </div>
                )}

                {result.premiumActivatedNow && (
                    <p className="mt-3 text-xs font-semibold text-accent">
                        Premium was activated by this verified payment.
                    </p>
                )}
                {result.alreadyPremiumBefore && (
                    <p className="mt-3 text-xs font-semibold text-muted">
                        Your account was already premium before this verification.
                    </p>
                )}
            </div>

            {payment && (
                <div className={ui.card}>
                    <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                        <Wallet size={17} className="text-primary" />
                        Payment Details
                    </h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                            <dt className="text-muted">Amount paid</dt>
                            <dd className="font-bold text-heading">
                                {formatBDT(payment.amount / 100)}{" "}
                                {String(payment.currency || "").toUpperCase()}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                            <dt className="text-muted">Payment status</dt>
                            <dd className="font-semibold capitalize text-foreground">
                                {payment.paymentStatus}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                            <dt className="text-muted">Checkout session</dt>
                            <dd className="max-w-[240px] truncate text-xs text-muted">
                                {payment.stripeSessionId}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Payment record</dt>
                            <dd className="font-semibold text-foreground">
                                {payment.verified ? "Verified" : "Pending"}
                            </dd>
                        </div>
                    </dl>
                </div>
            )}

            <div className="flex flex-wrap justify-center gap-2">
                {result.premium && (
                    <Link href="/dashboard/products/new" className={ui.btnPrimary}>
                        <Package size={16} />
                        Add Your First Product
                    </Link>
                )}
                <Link href="/dashboard/products" className={ui.btnSecondary}>
                    My Products
                </Link>
                <Link href="/dashboard/premium" className={ui.btnSecondary}>
                    Vendor Premium
                </Link>
            </div>
        </div>
    );
}

export default function PremiumSuccessPage() {
    return (
        <div className={ui.page}>
            <Suspense
                fallback={
                    <div className={`${ui.card} mx-auto max-w-2xl`}>
                        <SkeletonBlock className="h-8 w-64" />
                        <SkeletonBlock className="mt-4 h-4 w-full" />
                    </div>
                }
            >
                <PremiumSuccessContent />
            </Suspense>
        </div>
    );
}
