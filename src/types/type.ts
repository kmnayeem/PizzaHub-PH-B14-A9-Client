export type UserRole = "customer" | "vendor" | "admin";

export interface AppUser {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
    premium: boolean;
    disabled?: boolean;
    location?: string;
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
    averageRating?: number;
    ratingCount?: number;
    location?: string;
    vendorName?: string;
    vendor?: {
        name?: string;
        image?: string | null;
        location?: string;
    };
}

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    status: string;
    rejectionReason?: string | null;
    location?: string;
    vendorId?: string;
    vendorName?: string;
    vendorEmail?: string;
    vendor?: {
        id?: string;
        name?: string;
        email?: string;
        image?: string | null;
    };
    createdAt: string | null;
    updatedAt: string | null;
}

export interface ProductDetail {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    averageRating?: number;
    ratingCount?: number;
    location?: string;
    vendorId: string;
    vendorName: string;
    vendor?: {
        id: string;
        name: string;
        image?: string | null;
        location?: string;
    };
}

export interface ProductFormValues {
    name: string;
    description: string;
    price: string;
    category: string;
    image: string;
    location?: string;
}

export interface ProductsResponse {
    success: true;
    products: ProductCardData[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface Order {
    id: string;
    customerId?: string;
    customerName: string;
    customerEmail: string;
    vendorId?: string;
    vendorName: string;
    vendorEmail?: string;
    productId?: string;
    productName: string;
    productImage: string | null;
    price: number;
    quantity: number;
    totalAmount: number;
    status: string;
    paymentMethod?: string;
    paymentStatus?: string;
    createdAt: string | null;
    acceptedAt?: string | null;
    cancelledAt?: string | null;
    completedAt?: string | null;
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

export interface PremiumInfo {
    priceId: string | null;
    unitAmount: number;
    amount: number;
    currency: string;
    currencyLabel: string;
    mode: string;
    isOneTime: boolean;
    active: boolean;
    productName: string;
}

export interface VerifyResult {
    verified: boolean;
    premium: boolean;
    premiumActivatedNow?: boolean;
    alreadyVerified?: boolean;
    alreadyPremiumBefore?: boolean;
    payment?: {
        id: string;
        stripeSessionId: string;
        stripePaymentIntentId: string | null;
        amount: number;
        currency: string;
        paymentStatus: string;
        verified: boolean;
        verifiedAt: string | null;
        premiumActivated: boolean;
    } | null;
}

export interface CustomerStats {
    totalOrders: number;
    pendingOrders: number;
    acceptedOrders: number;
    cancelledOrders: number;
    completedOrders: number;
}

export interface VendorStats extends CustomerStats {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
}

export interface AdminStats {
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    totalPremiumVendors: number;
    totalProducts: number;
    pendingProducts: number;
    approvedProducts: number;
    rejectedProducts: number;
    totalOrders: number;
    pendingOrders: number;
    acceptedOrders: number;
    cancelledOrders: number;
    completedOrders: number;
    totalPayments: number;
    verifiedPayments: number;
    totalRevenueMinor: number;
}

export interface AdminUser {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: string;
    premium: boolean;
    disabled?: boolean;
    location?: string;
    emailVerified: boolean;
    createdAt: string | null;
    premiumActivatedAt?: string | null;
}

export interface UserDetail extends AdminUser {
    stats?: {
        ordersPlaced: number;
        productsCreated: number;
        paymentsMade: number;
        ordersReceived: number;
    };
}

export interface Customer {
    id: string;
    name: string;
    email: string;
    image: string | null;
    emailVerified: boolean;
    createdAt: string | null;
    stats: {
        totalOrders: number;
        completedOrders: number;
        totalSpent: number;
    };
}

export interface Vendor extends AdminUser {
    stats: {
        totalProducts: number;
        approvedProducts: number;
        pendingProducts: number;
        rejectedProducts: number;
        totalOrders: number;
        pendingOrders: number;
        completedOrders: number;
        revenue: number;
    };
}
