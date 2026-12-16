import {
    ORDER_STATUS_LABELS,
    PRODUCT_STATUS_LABELS,
    ROLE_LABELS,
} from "@/lib/constants";

type StatusBadgeProps = {
    value: string;
    kind?: "order" | "product" | "role" | "premium";
};

const greenValues = ["approved", "accepted", "completed"];
const redValues = ["rejected", "cancelled", "admin"];
const amberValues = ["pending"];

export default function StatusBadge({
    value,
    kind = "order",
}: StatusBadgeProps) {
    const normalized = String(value || "").toLowerCase();

    let label = value;

    if (kind === "order") {
        label = ORDER_STATUS_LABELS[normalized] || value;
    } else if (kind === "product") {
        label = PRODUCT_STATUS_LABELS[normalized] || value;
    } else if (kind === "role") {
        label = ROLE_LABELS[normalized] || value;
    }

    if (kind === "premium") {
        const active = normalized === "true" || normalized === "premium";
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    active
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "border-border bg-secondary text-muted"
                }`}
            >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-amber-500" : "bg-muted"
                    }`}
                />
                {active ? "Premium" : "Free"}
            </span>
        );
    }

    if (kind === "role") {
        const roleClasses =
            normalized === "admin"
                ? "border-primary/30 bg-primary/10 text-primary"
                : normalized === "vendor"
                  ? "border-accent/30 bg-accent/10 text-accent"
                  : "border-border bg-secondary text-foreground";

        return (
            <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${roleClasses}`}
            >
                {label}
            </span>
        );
    }

    let tone =
        "border-border bg-secondary text-foreground";

    if (greenValues.includes(normalized)) {
        tone =
            "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    } else if (redValues.includes(normalized)) {
        tone =
            "border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-300";
    } else if (amberValues.includes(normalized)) {
        tone =
            "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300";
    }

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tone}`}
        >
            {label}
        </span>
    );
}
