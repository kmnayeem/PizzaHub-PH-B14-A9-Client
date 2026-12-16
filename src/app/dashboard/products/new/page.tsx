"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, BadgeCheck, ShieldCheck } from "lucide-react";
import ProductForm from "@/components/dashboard/ProductForm";
import { useSessionUser } from "@/components/SessionProvider";
import { ui } from "@/lib/ui";
import { api } from "@/lib/api";

export default function NewProductPage() {
    const router = useRouter();
    const { user } = useSessionUser();
    const [submitting, setSubmitting] = useState(false);

    if (!user) return null;

    if (user.role !== "vendor") {
        return (
            <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <ShieldCheck size={22} />
                </div>
                <h2 className="text-lg font-bold text-heading">
                    Vendor account required
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                    Only vendor accounts can create pizza listings.
                </p>
                <Link href="/dashboard" className={`${ui.btnPrimary} mt-5`}>
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    if (!user.premium) {
        return (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <BadgeCheck size={22} />
                </div>
                <h2 className="text-lg font-bold text-heading">
                    Premium membership required
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                    Activate Vendor Premium with a one-time Stripe payment before
                    adding products to your menu.
                </p>
                <Link href="/dashboard/premium" className={`${ui.btnPrimary} mt-5`}>
                    Get Vendor Premium
                </Link>
            </div>
        );
    }

    const handleSubmit = async (values: {
        name: string;
        description: string;
        price: number;
        category: string;
        image: string;
        location?: string;
    }) => {
        if (submitting) return;
        setSubmitting(true);
        try {
            await api.post("/api/products", values);
            toast.success("Product submitted for admin approval.");
            window.dispatchEvent(new Event("pizzahub:products-updated"));
            router.push("/dashboard/products");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to create product."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            <Link href="/dashboard/products" className={ui.btnSecondary}>
                <ArrowLeft size={16} />
                Back to Products
            </Link>
            <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs leading-5 text-foreground">
                New products start as{" "}
                <span className="font-bold">Pending approval</span> and become
                visible on the menu once an admin approves them.
            </div>
            <ProductForm
                initialValues={{ location: user.location || "" }}
                submitLabel="Submit for Approval"
                submitting={submitting}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
