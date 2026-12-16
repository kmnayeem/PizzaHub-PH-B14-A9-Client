import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Star, Store } from "lucide-react";
import { formatBDT } from "@/lib/constants";
import type { ProductCardData } from "@/types/type";

export type { ProductCardData };

export default function ProductCard({ product }: { product: ProductCardData }) {
    const vendorName =
        product.vendor?.name || product.vendorName || "PizzaHub Vendor";
    const sellingLocation =
        product.location || product.vendor?.location || "";

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
            <Link
                href={`/pizza/${product.id}`}
                className="relative block aspect-[4/3] overflow-hidden bg-secondary"
            >
                <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {product.category}
                </span>
            </Link>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                    <span className="flex min-w-0 items-center gap-1.5">
                        <Store size={13} className="shrink-0 text-primary" />
                        <span className="truncate">{vendorName}</span>
                    </span>
                    {sellingLocation && (
                        <span className="flex min-w-0 items-center gap-1 text-[11px] text-muted">
                            <MapPin size={12} className="shrink-0 text-primary" />
                            <span className="truncate">{sellingLocation}</span>
                        </span>
                    )}
                </div>

                <h3 className="mt-2 text-lg font-bold leading-snug tracking-tight text-heading">
                    <Link
                        href={`/pizza/${product.id}`}
                        className="transition-colors hover:text-primary"
                    >
                        {product.name}
                    </Link>
                </h3>

                <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted">
                    {product.description}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs">
                    <Star
                        size={14}
                        className={
                            (product.ratingCount || 0) > 0
                                ? "fill-amber-400 text-amber-500"
                                : "text-muted"
                        }
                    />
                    {(product.ratingCount || 0) > 0 ? (
                        <>
                            <span className="font-bold text-heading">
                                {Number(product.averageRating || 0).toFixed(1)}/5
                            </span>
                            <span className="text-muted">
                                ({product.ratingCount}{" "}
                                {product.ratingCount === 1 ? "rating" : "ratings"})
                            </span>
                        </>
                    ) : (
                        <span className="text-muted">No ratings yet</span>
                    )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="text-lg font-extrabold text-primary">
                        {formatBDT(product.price)}
                    </span>

                    <Link
                        href={`/pizza/${product.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
                    >
                        Order Now
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>
        </article>
    );
}
