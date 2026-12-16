"use client";

import { useCallback, useEffect, useState } from "react";
import {
    BadgeCheck,
    CheckCircle2,
    CreditCard,
    Database,
    Globe,
    Image as ImageIcon,
    Lock,
    RefreshCw,
    ShieldCheck,
    XCircle,
} from "lucide-react";
import { ErrorState, SkeletonBlock } from "@/components/ui/States";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/constants";
import { ui } from "@/lib/ui";

type Settings = {
    databaseName: string;
    clientUrl: string;
    premium: {
        productName: string;
        amount: number;
        currency: string;
        currencyLabel: string;
        unitAmount: number;
        mode: string;
        isOneTime: boolean;
        active: boolean;
    } | null;
    premiumError: boolean;
    customerOrders: {
        paymentMode: string;
        chargesOnline: boolean;
    };
    stripe: {
        configured: boolean;
        priceConfigured: boolean;
        webhooksEnabled: boolean;
        verification: string;
    };
    imgbb: { configured: boolean };
    auth: { provider: string; googleEnabled: boolean };
};

function StatusPill({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                ok
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
        >
            {ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
            {ok ? yes : no}
        </span>
    );
}

export default function AdminSettingsPage() {
    const [settings, setSettings] = useState<Settings | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadSettings = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await api.get<{ settings: Settings }>(
                "/api/admin/settings"
            );
            setSettings(data.settings);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load platform settings."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    if (loading) {
        return (
            <div className="grid gap-4 lg:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="space-y-3 rounded-2xl border border-border bg-card p-6"
                    >
                        <SkeletonBlock className="h-5 w-40" />
                        <SkeletonBlock className="h-4 w-full" />
                        <SkeletonBlock className="h-4 w-2/3" />
                    </div>
                ))}
            </div>
        );
    }

    if (error || !settings) {
        return (
            <ErrorState
                message={error || "Settings are unavailable."}
                onRetry={loadSettings}
            />
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <button type="button" onClick={loadSettings} className={ui.btnSecondary}>
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className={ui.card}>
                    <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                        <Database size={18} className="text-primary" />
                        Environment
                    </h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                            <dt className="text-muted">Database name</dt>
                            <dd className="font-semibold text-foreground">
                                {settings.databaseName}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="flex items-center gap-1.5 text-muted">
                                <Globe size={14} />
                                Client URL
                            </dt>
                            <dd className="max-w-[260px] truncate text-xs font-semibold text-foreground">
                                {settings.clientUrl}
                            </dd>
                        </div>
                    </dl>
                </div>

                <div className={ui.card}>
                    <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                        <BadgeCheck size={18} className="text-primary" />
                        Vendor Premium
                    </h2>
                    {settings.premiumError || !settings.premium ? (
                        <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs leading-5 text-foreground">
                            Stripe premium pricing could not be loaded. Check the
                            server Stripe configuration.
                        </p>
                    ) : (
                        <>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <StatusPill
                                    ok={settings.premium.active}
                                    yes="Price active"
                                    no="Price inactive"
                                />
                                <StatusPill
                                    ok={settings.premium.isOneTime}
                                    yes="One-time payment"
                                    no="Not one-time"
                                />
                            </div>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                                    <dt className="text-muted">Stripe product</dt>
                                    <dd className="font-semibold text-foreground">
                                        {settings.premium.productName}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                                    <dt className="text-muted">Amount</dt>
                                    <dd className="font-bold text-primary">
                                        {formatBDT(settings.premium.amount)}{" "}
                                        {settings.premium.currencyLabel}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                    <dt className="text-muted">Stripe mode</dt>
                                    <dd className="font-semibold capitalize text-foreground">
                                        {settings.premium.mode}
                                    </dd>
                                </div>
                            </dl>
                        </>
                    )}
                </div>

                <div className={ui.card}>
                    <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                        <CreditCard size={18} className="text-primary" />
                        Payments &amp; Stripe
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <StatusPill
                            ok={settings.stripe.configured}
                            yes="Secret key configured"
                            no="Secret key missing"
                        />
                        <StatusPill
                            ok={settings.stripe.priceConfigured}
                            yes="Price ID configured"
                            no="Price ID missing"
                        />
                        <StatusPill
                            ok={!settings.stripe.webhooksEnabled}
                            yes="No webhooks (manual verification)"
                            no="Webhooks enabled"
                        />
                    </div>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                            <dt className="text-muted">Customer orders</dt>
                            <dd className="font-semibold text-foreground">
                                Demo payment ·{" "}
                                {settings.customerOrders.chargesOnline
                                    ? "charges online"
                                    : "no online charge"}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="flex items-center gap-1.5 text-muted">
                                <ShieldCheck size={14} />
                                Verification
                            </dt>
                            <dd className="text-right text-xs font-semibold text-foreground">
                                {settings.stripe.verification}
                            </dd>
                        </div>
                    </dl>
                </div>

                <div className={ui.card}>
                    <h2 className="flex items-center gap-2 text-base font-bold text-heading">
                        <Lock size={18} className="text-primary" />
                        Integrations
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <StatusPill
                            ok={settings.imgbb.configured}
                            yes="ImgBB configured"
                            no="ImgBB missing"
                        />
                        <StatusPill
                            ok={settings.auth.googleEnabled}
                            yes="Google OAuth configured"
                            no="Google OAuth not configured"
                        />
                    </div>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                            <dt className="flex items-center gap-1.5 text-muted">
                                <ImageIcon size={14} />
                                Image hosting
                            </dt>
                            <dd className="font-semibold text-foreground">
                                ImgBB (server-side)
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Authentication provider</dt>
                            <dd className="font-semibold text-foreground">
                                {settings.auth.provider}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
