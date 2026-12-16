import { Loader2, Pizza } from "lucide-react";

export default function Loading() {
    return (
        <div
            className="flex min-h-[60vh] w-full items-center justify-center px-4 py-12"
            role="status"
            aria-live="polite"
        >
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-8 py-6 text-center shadow-sm">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Pizza className="h-6 w-6" aria-hidden="true" />
                    <Loader2
                        className="absolute -right-1 -top-1 h-4 w-4 animate-spin text-primary"
                        aria-hidden="true"
                    />
                </div>
                <p className="text-sm font-semibold text-foreground">
                    Preparing something delicious...
                </p>
                <p className="text-xs text-muted">
                    Loading PizzaHub
                </p>
            </div>
        </div>
    );
}
