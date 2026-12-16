"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    Beef,
    ChefHat,
    CircleDot,
    Drumstick,
    Leaf,
    Pizza,
    ShieldCheck,
    Sparkles,
    Store,
    Truck,
    UtensilsCrossed,
} from "lucide-react";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import {
    EmptyState,
    ErrorState,
    ProductGridSkeleton,
} from "@/components/ui/States";
import { api } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import heroImage from "@/assets/for_background.webp";

const categoryIcons: Record<string, typeof Pizza> = {
    "Vegetarian Pizza": Leaf,
    "Chicken Pizza": Drumstick,
    "Beef Pizza": Beef,
    "Cheese Pizza": CircleDot,
    "Pepperoni Pizza": Pizza,
    "Other Pizza": UtensilsCrossed,
};

const categoryBlurbs: Record<string, string> = {
    "Vegetarian Pizza": "Garden-fresh toppings",
    "Chicken Pizza": "Tender and smoky",
    "Beef Pizza": "Hearty and rich",
    "Cheese Pizza": "Extra melty goodness",
    "Pepperoni Pizza": "Classic spicy slices",
    "Other Pizza": "More from our kitchens",
};

export default function HomePage() {
    const [featured, setFeatured] = useState<ProductCardData[]>([]);
    const [popular, setPopular] = useState<ProductCardData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [featuredRes, popularRes] = await Promise.all([
                api.get<{ products: ProductCardData[] }>(
                    "/api/products?limit=6&sort=newest"
                ),
                api.get<{ products: ProductCardData[] }>(
                    "/api/products?limit=4&sort=rating_desc"
                ),
            ]);

            setFeatured(featuredRes.products || []);
            setPopular(popularRes.products || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load pizzas right now."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    return (
        <div className="bg-background">
            <section className="relative overflow-hidden border-b border-border bg-[linear-gradient(135deg,var(--secondary)_0%,var(--background)_55%,var(--background)_100%)]">
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-20">
                    <div className="relative z-10">
                        <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur">
                            <Sparkles size={14} />
                            Local pizzas, one marketplace
                        </span>

                        <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-5xl lg:text-6xl">
                            Hot pizza from kitchens near you.
                        </h1>

                        <p className="mt-5 max-w-lg text-base leading-7 text-muted sm:text-lg">
                            Browse freshly made pizzas from local vendors,
                            order in a few taps, and track every slice from
                            oven to doorstep.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                href="/browse"
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:opacity-90"
                            >
                                Browse Pizza
                                <ArrowRight size={16} />
                            </Link>

                            <Link
                                href="/browse?sort=price_asc"
                                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-bold text-foreground shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
                            >
                                Order Now
                            </Link>
                        </div>

                        <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
                            {[
                                { icon: Truck, label: "Simple demo ordering" },
                                { icon: ShieldCheck, label: "Verified vendors" },
                                { icon: Store, label: "Local pizza sellers" },
                            ].map(({ icon: Icon, label }) => (
                                <div
                                    key={label}
                                    className="rounded-2xl border border-border bg-card/75 p-3.5 shadow-sm backdrop-blur"
                                >
                                    <Icon
                                        size={18}
                                        className="text-primary"
                                    />
                                    <p className="mt-2 text-xs font-semibold leading-5 text-foreground">
                                        {label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10">
                        <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-[2rem] border-4 border-card shadow-2xl">
                            <Image
                                src={heroImage}
                                alt="Freshly baked pizza"
                                fill
                                priority
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 rounded-2xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur-md">
                                <div>
                                    <p className="text-xs font-medium text-white/80">
                                        Fresh out of the oven
                                    </p>
                                    <p className="mt-0.5 text-lg font-extrabold">
                                        Made to order
                                    </p>
                                </div>
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                                    <ChefHat size={21} />
                                </span>
                            </div>
                        </div>

                        <div className="absolute -right-2 top-5 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-xl sm:block">
                            <p className="text-xs text-muted">Order status</p>
                            <p className="mt-0.5 text-sm font-bold text-heading">
                                Locked in, pending vendor
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
                            Pick your pizza style
                        </h2>
                        <p className="mt-2 text-sm text-muted sm:text-base">
                            From veggie favorites to meaty classics — find your
                            next craving.
                        </p>
                    </div>
                    <Link
                        href="/browse"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition hover:gap-2.5"
                    >
                        View all pizzas
                        <ArrowRight size={15} />
                    </Link>
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {PRODUCT_CATEGORIES.map((category) => {
                        const Icon = categoryIcons[category] || Pizza;
                        return (
                            <Link
                                key={category}
                                href={`/browse?category=${encodeURIComponent(category)}`}
                                className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                            >
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                    <Icon size={22} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-bold text-heading">
                                        {category}
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-muted">
                                        {categoryBlurbs[category]}
                                    </span>
                                </span>
                                <ArrowRight
                                    size={16}
                                    className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
                                />
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="border-y border-border bg-card/40">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
                                Featured pizzas
                            </h2>
                            <p className="mt-2 text-sm text-muted sm:text-base">
                                The latest approved pies from PizzaHub vendors.
                            </p>
                        </div>
                        <Link
                            href="/browse"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        >
                            Browse all
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                    <div className="mt-7">
                        {loading ? (
                            <ProductGridSkeleton count={6} />
                        ) : error ? (
                            <ErrorState message={error} onRetry={loadProducts} />
                        ) : featured.length === 0 ? (
                            <EmptyState
                                icon={<Pizza size={22} />}
                                title="No pizzas on the menu yet"
                                description="Approved pizzas from PizzaHub vendors will show up here. Check back soon or explore categories."
                                action={
                                    <Link
                                        href="/browse"
                                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                                    >
                                        Open Browse Pizza
                                        <ArrowRight size={15} />
                                    </Link>
                                }
                            />
                        ) : (
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {featured.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {!loading && !error && popular.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
                                Popular pizzas
                            </h2>
                            <p className="mt-2 text-sm text-muted sm:text-base">
                                Big flavors that pizza lovers keep coming back
                                for.
                            </p>
                        </div>
                    </div>

                    <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {popular.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
                <div className="grid gap-5 lg:grid-cols-2">
                    <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
                        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary/10 blur-2xl" />
                        <Pizza size={26} className="text-primary" />
                        <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-heading">
                            Craving a slice?
                        </h3>
                        <p className="mt-2 max-w-md text-sm leading-7 text-muted">
                            Explore the menu, pick your favorite pizza, and
                            place your order with demo payment — no online
                            charge required.
                        </p>
                        <Link
                            href="/browse"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
                        >
                            Order Now
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary/60 p-7 shadow-sm sm:p-9">
                        <div className="absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-accent/15 blur-2xl" />
                        <Store size={26} className="text-primary" />
                        <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-heading">
                            Sell your own pizza
                        </h3>
                        <p className="mt-2 max-w-md text-sm leading-7 text-muted">
                            Join as a vendor, unlock Premium once, and start
                            adding pizzas for admin approval.
                        </p>
                        <Link
                            href="/signup"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-bold text-foreground shadow-sm transition hover:border-primary/40 hover:text-primary"
                        >
                            Become a Vendor
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
