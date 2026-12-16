export const PRODUCT_CATEGORIES = [
    "Vegetarian Pizza",
    "Chicken Pizza",
    "Beef Pizza",
    "Cheese Pizza",
    "Pepperoni Pizza",
    "Other Pizza",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const ORDER_STATUSES = [
    "pending",
    "accepted",
    "cancelled",
    "completed",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PRODUCT_STATUSES = ["pending", "approved", "rejected"] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<string, string> = {
    pending: "Pending",
    accepted: "Accepted",
    cancelled: "Cancelled",
    completed: "Completed",
};

export const PRODUCT_STATUS_LABELS: Record<string, string> = {
    pending: "Pending approval",
    approved: "Approved",
    rejected: "Rejected",
};

export const ROLE_LABELS: Record<string, string> = {
    customer: "Customer",
    vendor: "Vendor",
    admin: "Admin",
};

export function formatBDT(value: unknown) {
    const amount = Number(value) || 0;
    return `\u09F3${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

const usdFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export function formatUSD(value: unknown) {
    const amount = Number(value) || 0;
    return usdFormatter.format(amount);
}

export function formatDate(value: unknown) {
    if (!value) return "—";
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export function formatDateTime(value: unknown) {
    if (!value) return "—";
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}
