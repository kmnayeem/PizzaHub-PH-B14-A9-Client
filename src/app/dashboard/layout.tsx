import { Suspense, type ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense
            fallback={
                <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                        <div className="hidden h-80 animate-pulse rounded-2xl border border-border bg-card lg:block" />
                        <div className="space-y-4">
                            <div className="h-9 w-56 animate-pulse rounded-lg bg-secondary" />
                            <div className="h-28 w-full animate-pulse rounded-2xl bg-secondary" />
                        </div>
                    </div>
                </div>
            }
        >
            <DashboardShell>{children}</DashboardShell>
        </Suspense>
    );
}
