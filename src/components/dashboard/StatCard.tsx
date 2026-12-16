import type { ReactNode } from "react";

type StatCardProps = {
    label: string;
    value: ReactNode;
    hint?: string;
    icon?: ReactNode;
    tone?: "default" | "primary" | "accent" | "amber";
};

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
    default: "bg-secondary text-primary",
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/15 text-accent",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

export default function StatCard({
    label,
    value,
    hint,
    icon,
    tone = "default",
}: StatCardProps) {
    return (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {label}
                    </p>
                    <p className="mt-2 text-2xl font-extrabold tracking-tight text-heading">
                        {value}
                    </p>
                    {hint && (
                        <p className="mt-1.5 text-xs leading-5 text-muted">{hint}</p>
                    )}
                </div>
                {icon && (
                    <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}
                    >
                        {icon}
                    </span>
                )}
            </div>
        </div>
    );
}
