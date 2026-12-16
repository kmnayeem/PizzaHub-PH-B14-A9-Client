"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import ProductForm from "@/components/dashboard/ProductForm";
import { useSessionUser } from "@/components/SessionProvider";
import { ErrorState, SkeletonBlock } from "@/components/ui/States";
import { api } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { ui } from "@/lib/ui";

type EditableProduct = {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    status: string;
    rejectionReason?: string | null;
};

function EditProductContent() {
    const params = useParams();
    const router = useRouter();
    const { user } = useSessionUser();
    const productId = String(params?.id || "");

    const [product, setProduct] = useState<EditableProduct | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const loadProduct = useCallback(async () => {
        if (!productId) return;
        setLoading(true);
        setError("");
        try {
            const data = await api.get<{ product: EditableProduct }>(
                `/api/products/${productId}`
            );
            setProduct(data.product);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load product."
            );
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        if (user?.role === "vendor") {
            loadProduct();
        }
    }, [loadProduct, user?.role]);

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
                    Only vendor accounts can edit pizza listings.
                </p>
                <Link href="/dashboard" className={`${ui.btnPrimary} mt-5`}>
                    Back to Dashboard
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
    }) => {
        if (submitting) return;
        setSubmitting(true);
        try {
            await api.patch(`/api/products/${productId}`, values);
            toast.success("Product updated.");
            router.push("/dashboard/products");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to update product."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-3xl space-y-4 rounded-2xl border border-border bg-card p-6">
                <SkeletonBlock className="h-8 w-48" />
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-28 w-full" />
                <SkeletonBlock className="h-11 w-40" />
            </div>
        );
    }

    if (error || !product) {
        return (
            <ErrorState
                message={error || "Product not found."}
                onRetry={loadProduct}
            />
        );
    }

    return (
        <div className="space-y-4">
            <Link href="/dashboard/products" className={ui.btnSecondary}>
                <ArrowLeft size={16} />
                Back to Products
            </Link>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-foreground">
                Saving material changes resets this product to{" "}
                <span className="font-bold">Pending approval</span> so an admin can
                review the updated listing.
            </div>

            {product.status === "rejected" && product.rejectionReason && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs leading-5 text-foreground">
                    <span className="font-bold">Admin rejection reason:</span>{" "}
                    {product.rejectionReason}
                </div>
            )}

            <ProductForm
                initialValues={{
                    name: product.name,
                    description: product.description,
                    price: String(product.price),
                    category: (PRODUCT_CATEGORIES as readonly string[]).includes(
                        product.category
                    )
                        ? product.category
                        : PRODUCT_CATEGORIES[0],
                    image: product.image,
                }}
                submitLabel="Save and Resubmit"
                submitting={submitting}
                onSubmit={handleSubmit}
            />
        </div>
    );
}

export default function EditProductPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-3xl space-y-4 rounded-2xl border border-border bg-card p-6">
                    <SkeletonBlock className="h-8 w-48" />
                    <SkeletonBlock className="h-11 w-full" />
                    <SkeletonBlock className="h-28 w-full" />
                </div>
            }
        >
            <EditProductContent />
        </Suspense>
    );
}
