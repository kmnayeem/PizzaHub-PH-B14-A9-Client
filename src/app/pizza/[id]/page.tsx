"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Store,
    Truck,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSessionUser } from "@/components/SessionProvider";
import { ErrorState, SkeletonBlock, Spinner } from "@/components/ui/States";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/constants";
import type { ProductDetail } from "@/types/type";

function ProductDetailContent() {
    const params = useParams();
    const router = useRouter();
    const productId = String(params?.id || "");
    const { user } = useSessionUser();

    const [product, setProduct] = useState<ProductDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [ordering, setOrdering] = useState(false);

    const loadProduct = useCallback(async () => {
        if (!productId) return;

        setLoading(true);
        setError("");

        try {
            const data = await api.get<{ product: ProductDetail }>(
                `/api/products/${productId}`
            );
            setProduct(data.product);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load this pizza."
            );
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        loadProduct();
    }, [loadProduct]);

    const handleOrder = async () => {
        if (!product || ordering) return;

        if (!user) {
            toast.error("Please sign in to place an order.", {
                id: "signin-required",
            });
            router.push("/signin");
            return;
        }

        if (user.role === "vendor" || user.role === "admin") {
            toast.error(
                user.role === "admin"
                    ? "Admin accounts cannot place pizza orders."
                    : "Vendor accounts cannot place customer pizza orders.",
                {
                    id: "order-role-blocked",
                }
            );
            return;
        }

        setOrdering(true);

        try {
            await api.post("/api/orders", {
                productId: product.id,
                quantity,
            });

            toast.success(
                "Order placed with demo payment. Track it in My Orders."
            );
            router.push("/dashboard/orders");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to place order."
            );
        } finally {
            setOrdering(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                <SkeletonBlock className="h-5 w-32" />
                <div className="mt-6 grid gap-8 lg:grid-cols-2">
                    <SkeletonBlock className="aspect-square w-full rounded-3xl" />
                    <div className="space-y-4">
                        <SkeletonBlock className="h-6 w-32 rounded-full" />
                        <SkeletonBlock className="h-10 w-3/4" />
                        <SkeletonBlock className="h-4 w-full" />
                        <SkeletonBlock className="h-4 w-2/3" />
                        <SkeletonBlock className="h-12 w-40" />
                        <SkeletonBlock className="h-14 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
                <ErrorState
                    message={error || "This pizza could not be found."}
                    onRetry={loadProduct}
                />
                <div className="mt-5 text-center">
                    <Link
                        href="/browse"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                    >
                        <ArrowLeft size={15} />
                        Back to Browse Pizza
                    </Link>
                </div>
            </div>
        );
    }

    const vendorName =
        product.vendor?.name || product.vendorName || "PizzaHub Vendor";
    const total = product.price * quantity;

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <Link
                href="/browse"
                className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-primary"
            >
                <ArrowLeft size={15} />
                Back to Browse Pizza
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
                <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-secondary shadow-sm">
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                        {product.category}
                    </span>
                </div>

                <div className="flex flex-col">
                    <div className="flex items-center gap-2 text-sm text-muted">
                        <Store size={15} className="text-primary" />
                        <span>{vendorName}</span>
                    </div>

                    <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-heading sm:text-4xl">
                        {product.name}
                    </h1>

                    <p className="mt-4 text-base leading-7 text-muted">
                        {product.description}
                    </p>

                    <div className="mt-6 flex items-end gap-2">
                        <span className="text-3xl font-extrabold text-primary">
                            {formatBDT(product.price)}
                        </span>
                        <span className="pb-1 text-sm text-muted">per pizza</span>
                    </div>

                    <div className="mt-6 rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                <Store size={18} />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs text-muted">Sold by</p>
                                <p className="truncate text-sm font-bold text-heading">
                                    {vendorName}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6">
                        <p className="mb-2 text-sm font-semibold text-foreground">
                            Quantity
                        </p>
                        <div className="inline-flex items-center rounded-xl border border-border bg-card shadow-sm">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                    setQuantity((value) =>
                                        Math.max(1, value - 1)
                                    )
                                }
                                disabled={quantity <= 1}
                                className="flex h-11 w-11 items-center justify-center text-foreground transition hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Minus size={16} />
                            </button>
                            <span className="w-12 text-center text-base font-bold text-heading">
                                {quantity}
                            </span>
                            <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() =>
                                    setQuantity((value) =>
                                        Math.min(99, value + 1)
                                    )
                                }
                                disabled={quantity >= 99}
                                className="flex h-11 w-11 items-center justify-center text-foreground transition hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-primary/25 bg-secondary/70 p-4">
                        <div className="flex items-start gap-3">
                            <ShieldCheck
                                size={18}
                                className="mt-0.5 shrink-0 text-primary"
                            />
                            <div>
                                <p className="text-sm font-bold text-heading">
                                    Demo Payment — no online charge
                                </p>
                                <p className="mt-1 text-xs leading-5 text-muted">
                                    PizzaHub customer orders use demo payment.
                                    You will not be charged online; pay the
                                    vendor when your order arrives.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                        <div>
                            <p className="text-xs text-muted">Order total</p>
                            <p className="text-xl font-extrabold text-heading">
                                {formatBDT(total)}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleOrder}
                            disabled={
                                ordering ||
                                user?.role === "vendor" ||
                                user?.role === "admin"
                            }
                            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                        >
                            {ordering ? (
                                <>
                                    <Spinner size={16} />
                                    Placing order...
                                </>
                            ) : user?.role === "admin" ? (
                                <>
                                    <ShoppingBag size={17} />
                                    Admins Cannot Order
                                </>
                            ) : user?.role === "vendor" ? (
                                <>
                                    <ShoppingBag size={17} />
                                    Vendors Cannot Order
                                </>
                            ) : (
                                <>
                                    <ShoppingBag size={17} />
                                    {user ? "Place Order" : "Sign in to Order"}
                                </>
                            )}
                        </button>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                            <Truck size={14} className="text-primary" />
                            Fresh from a local kitchen
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck size={14} className="text-primary" />
                            Vendor-verified listing
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ProductDetailPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                    <SkeletonBlock className="h-5 w-32" />
                    <div className="mt-6 grid gap-8 lg:grid-cols-2">
                        <SkeletonBlock className="aspect-square w-full rounded-3xl" />
                        <div className="space-y-4">
                            <SkeletonBlock className="h-6 w-32" />
                            <SkeletonBlock className="h-10 w-3/4" />
                            <SkeletonBlock className="h-4 w-full" />
                        </div>
                    </div>
                </div>
            }
        >
            <ProductDetailContent />
        </Suspense>
    );
}
