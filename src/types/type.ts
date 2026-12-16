export type UserRole = "customer" | "vendor" | "admin";

export interface AppUser {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
    premium: boolean;
    emailVerified?: boolean;
    createdAt?: string | null;
    premiumActivatedAt?: string | null;
}

export interface ProductCardData {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    vendorName?: string;
    vendor?: {
        name?: string;
        image?: string | null;
    };
}

export interface Order {
    id: string;
    customerId: string;
    customerName: string;
    customerEmail: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    productId: string;
    productName: string;
    productImage: string | null;
    price: number;
    quantity: number;
    totalAmount: number;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string | null;
    acceptedAt: string | null;
    cancelledAt: string | null;
    completedAt: string | null;
}

export interface Payment {
    id: string;
    userId?: string;
    userName?: string;
    userEmail?: string;
    stripeSessionId: string;
    stripePaymentIntentId: string | null;
    amount: number;
    currency: string;
    paymentStatus: string;
    sessionStatus?: string;
    mode?: string;
    verified: boolean;
    verifiedAt: string | null;
    premiumActivated: boolean;
    premiumActivationNote?: string | null;
    createdAt: string | null;
}
