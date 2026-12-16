import type { ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export function SkeletonBlock({ className = "" }: { className?: string }) {
    return (
        <div
            className={`animate-pulse rounded-xl bg-secondary ${className}`}
            aria-hidden="true"
        />
    );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-border bg-card"
                >
                    <SkeletonBlock className="aspect-[4/3] rounded-none" />
                    <div className="space-y-3 p-4">
                        <SkeletonBlock className="h-4 w-1/3" />
                        <SkeletonBlock className="h-5 w-3/4" />
                        <SkeletonBlock className="h-4 w-full" />
                        <div className="flex items-center justify-between pt-2">
                            <SkeletonBlock className="h-5 w-20" />
                            <SkeletonBlock className="h-9 w-24" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: rows }).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4"
                >
                    <SkeletonBlock className="h-14 w-14 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2">
                        <SkeletonBlock className="h-4 w-1/3" />
                        <SkeletonBlock className="h-3 w-1/2" />
                    </div>
                    <SkeletonBlock className="h-7 w-20 rounded-full" />
                </div>
            ))}
        </div>
    );
}

export function StatsSkeleton({ cards = 4 }: { cards?: number }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: cards }).map((_, index) => (
                <div
                    key={index}
                    className="rounded-2xl border border-border bg-card p-5"
                >
                    <SkeletonBlock className="h-3 w-24" />
                    <SkeletonBlock className="mt-4 h-8 w-16" />
                </div>
            ))}
        </div>
    );
}

export function EmptyState({
    title,
    description,
    action,
    icon,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
    icon?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                {icon || <AlertCircle size={22} />}
            </div>
            <h3 className="text-base font-bold text-heading">{title}</h3>
            {description && (
                <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                    {description}
                </p>
            )}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function ErrorState({
    message,
    onRetry,
}: {
    message: string;
    onRetry?: () => void;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/5 px-6 py-12 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-300">
                <AlertCircle size={21} />
            </div>
            <h3 className="text-base font-bold text-heading">
                Something went wrong
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                {message}
            </p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                >
                    <RefreshCw size={15} />
                    Try again
                </button>
            )}
        </div>
    );
}

export function Spinner({ size = 18 }: { size?: number }) {
    return (
        <span
            className="inline-block animate-spin rounded-full border-2 border-current border-t-transparent"
            style={{ width: size, height: size }}
            aria-hidden="true"
        />
    );
}
