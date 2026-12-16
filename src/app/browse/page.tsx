"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
    ChevronLeft,
    ChevronRight,
    ListFilter,
    Pizza,
    Search,
    X,
} from "lucide-react";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import {
    EmptyState,
    ErrorState,
    ProductGridSkeleton,
} from "@/components/ui/States";
import { api, buildQuery } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import type { ProductsResponse } from "@/types/type";

const sortOptions = [
    { value: "newest", label: "Newest first" },
    { value: "rating_desc", label: "Highest rated" },
    { value: "price_asc", label: "Price: low to high" },
    { value: "price_desc", label: "Price: high to low" },
    { value: "name_asc", label: "Name: A to Z" },
];

function BrowseContent() {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get("category") || "";
    const initialSort = searchParams.get("sort") || "newest";

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState(
        (PRODUCT_CATEGORIES as readonly string[]).includes(initialCategory)
            ? initialCategory
            : ""
    );
    const [sort, setSort] = useState(
        sortOptions.some((option) => option.value === initialSort)
            ? initialSort
            : "newest"
    );
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [rangeError, setRangeError] = useState("");
    const [page, setPage] = useState(1);

    const [products, setProducts] = useState<ProductCardData[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const query = searchParams.toString();
        if (!query) return;

        const nextCategory = searchParams.get("category") || "";
        const nextSort = searchParams.get("sort") || "newest";

        if ((PRODUCT_CATEGORIES as readonly string[]).includes(nextCategory)) {
            setCategory(nextCategory);
        }

        if (sortOptions.some((option) => option.value === nextSort)) {
            setSort(nextSort);
        }

        setPage(1);
    }, [searchParams]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 350);

        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadProducts = useCallback(
        async (signal?: AbortSignal) => {
            const trimmedMin = minPrice.trim();
            const trimmedMax = maxPrice.trim();
            const hasMin = trimmedMin !== "";
            const hasMax = trimmedMax !== "";
            const parsedMin = hasMin ? Number(trimmedMin) : null;
            const parsedMax = hasMax ? Number(trimmedMax) : null;

            if (hasMin && (!Number.isFinite(parsedMin) || parsedMin! < 0)) {
                setRangeError("Minimum price must be 0 or greater.");
                setLoading(false);
                return;
            }

            if (hasMax && (!Number.isFinite(parsedMax) || parsedMax! < 0)) {
                setRangeError("Maximum price must be 0 or greater.");
                setLoading(false);
                return;
            }

            if (hasMin && hasMax && parsedMin! > parsedMax!) {
                setRangeError(
                    "Minimum price cannot be greater than maximum price."
                );
                setLoading(false);
                return;
            }

            setRangeError("");
            setLoading(true);
            setError("");

            try {
                const query = buildQuery({
                    search,
                    category,
                    minPrice: hasMin ? trimmedMin : undefined,
                    maxPrice: hasMax ? trimmedMax : undefined,
                    sort,
                    page,
                    limit: 9,
                });

                const data = await api.get<ProductsResponse>(
                    `/api/products${query}`,
                    signal
                );

                setProducts(data.products || []);
                setTotal(data.total || 0);
                setTotalPages(data.totalPages || 0);

                if (data.totalPages > 0 && page > data.totalPages) {
                    setPage(data.totalPages);
                }
            } catch (err) {
                if (err instanceof DOMException && err.name === "AbortError") {
                    return;
                }
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load pizzas."
                );
            } finally {
                setLoading(false);
            }
        },
        [search, category, minPrice, maxPrice, sort, page]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadProducts(controller.signal);
        return () => controller.abort();
    }, [loadProducts]);

    const hasFilters =
        Boolean(searchInput.trim()) ||
        Boolean(category) ||
        Boolean(minPrice) ||
        Boolean(maxPrice) ||
        sort !== "newest";

    const resetFilters = () => {
        setSearchInput("");
        setSearch("");
        setCategory("");
        setMinPrice("");
        setMaxPrice("");
        setRangeError("");
        setSort("newest");
        setPage(1);
    };

    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
        Math.max(0, page - 3),
        Math.max(0, page - 3) + 5
    );

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                        <Pizza size={13} />
                        PizzaHub menu
                    </p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
                        Browse Pizza
                    </h1>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-muted sm:text-base">
                        Search approved pizzas from local vendors by name,
                        category, and price.
                    </p>
                </div>
            </div>

            <div className="mt-7 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
                <div className="grid gap-3 lg:grid-cols-12">
                    <div className="relative lg:col-span-4">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search pizza by name..."
                            aria-label="Search pizza by name"
                            className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div className="lg:col-span-3">
                        <select
                            value={category}
                            onChange={(event) => {
                                setCategory(event.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter by category"
                            className="h-11 w-full cursor-pointer rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                            <option value="">All categories</option>
                            {PRODUCT_CATEGORIES.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="lg:col-span-2">
                        <input
                            type="number"
                            min="0"
                            step="1"
                            inputMode="decimal"
                            value={minPrice}
                            onChange={(event) => {
                                setMinPrice(event.target.value);
                                setPage(1);
                            }}
                            placeholder="Min price"
                            aria-label="Minimum price"
                            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div className="lg:col-span-2">
                        <input
                            type="number"
                            min="0"
                            step="1"
                            inputMode="decimal"
                            value={maxPrice}
                            onChange={(event) => {
                                setMaxPrice(event.target.value);
                                setPage(1);
                            }}
                            placeholder="Max price"
                            aria-label="Maximum price"
                            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div className="lg:col-span-12">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                                    <ListFilter size={14} />
                                    Quick filters:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCategory("");
                                        setPage(1);
                                    }}
                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                        !category
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-border bg-background text-foreground hover:border-primary/40 hover:text-primary"
                                    }`}
                                >
                                    All
                                </button>
                                {PRODUCT_CATEGORIES.slice(0, 4).map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => {
                                            setCategory(item);
                                            setPage(1);
                                        }}
                                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                            category === item
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-border bg-background text-foreground hover:border-primary/40 hover:text-primary"
                                        }`}
                                    >
                                        {item.replace(" Pizza", "")}
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center gap-2">
                                <select
                                    value={sort}
                                    onChange={(event) => {
                                        setSort(event.target.value);
                                        setPage(1);
                                    }}
                                    aria-label="Sort products"
                                    className="h-10 cursor-pointer rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                                >
                                    {sortOptions.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>

                                {hasFilters && (
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-muted transition hover:border-primary/40 hover:text-primary"
                                    >
                                        <X size={14} />
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {rangeError && (
                        <div className="lg:col-span-12 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-600 dark:text-red-300">
                            {rangeError}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-7 flex items-center justify-between gap-3">
                <p className="text-sm text-muted">
                    {loading
                        ? "Loading pizzas..."
                        : `${total} pizza${total === 1 ? "" : "s"} found`}
                </p>
            </div>

            <div className="mt-4">
                {loading ? (
                    <ProductGridSkeleton count={6} />
                ) : error ? (
                    <ErrorState
                        message={error}
                        onRetry={() => loadProducts()}
                    />
                ) : products.length === 0 ? (
                    <EmptyState
                        icon={<Pizza size={22} />}
                        title="No pizzas match your filters"
                        description="Try a different category, widen your price range, or clear your search."
                        action={
                            hasFilters ? (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                                >
                                    Clear filters
                                </button>
                            ) : (
                                <span className="text-sm text-muted">
                                    Approved pizzas will appear here soon.
                                </span>
                            )
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1)
                                        )
                                    }
                                    disabled={page <= 1}
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <ChevronLeft size={16} />
                                    Prev
                                </button>

                                {pageNumbers.map((number) => (
                                    <button
                                        key={number}
                                        type="button"
                                        onClick={() => setPage(number)}
                                        className={`h-10 w-10 rounded-xl border text-sm font-bold transition ${
                                            page === number
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary"
                                        }`}
                                    >
                                        {number}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(totalPages, current + 1)
                                        )
                                    }
                                    disabled={page >= totalPages}
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default function BrowsePage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <div className="h-8 w-48 animate-pulse rounded-lg bg-secondary" />
                    <div className="mt-6 h-28 animate-pulse rounded-2xl bg-secondary" />
                    <div className="mt-6">
                        <ProductGridSkeleton count={6} />
                    </div>
                </div>
            }
        >
            <BrowseContent />
        </Suspense>
    );
}
