"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    type ReactNode,
} from "react";
import { authClient } from "@/lib/auth-client";

export type UserRole = "customer" | "vendor" | "admin";

export type AppUser = {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
    premium: boolean;
    emailVerified?: boolean;
    createdAt?: string | null;
    premiumActivatedAt?: string | null;
};

type SessionContextValue = {
    user: AppUser | null;
    isPending: boolean;
    isRefetching: boolean;
    refresh: () => Promise<void>;
    logout: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue>({
    user: null,
    isPending: true,
    isRefetching: false,
    refresh: async () => {},
    logout: async () => {},
});

function normalizeSessionUser(raw: any): AppUser | null {
    if (!raw) return null;

    const role =
        raw.role === "vendor" || raw.role === "admin"
            ? raw.role
            : "customer";

    return {
        id: String(raw.id ?? raw._id ?? ""),
        name: typeof raw.name === "string" ? raw.name : "",
        email: typeof raw.email === "string" ? raw.email : "",
        image: typeof raw.image === "string" && raw.image ? raw.image : null,
        role,
        premium: raw.premium === true,
        emailVerified: raw.emailVerified === true,
        createdAt: raw.createdAt || null,
        premiumActivatedAt: raw.premiumActivatedAt || null,
    };
}

export function SessionProvider({ children }: { children: ReactNode }) {
    const { data, isPending, isRefetching, refetch } = authClient.useSession();

    const refresh = useCallback(async () => {
        await refetch();
    }, [refetch]);

    const logout = useCallback(async () => {
        try {
            await authClient.signOut();
        } finally {
            await refetch();
        }
    }, [refetch]);

    const user = useMemo(
        () => normalizeSessionUser(data?.user),
        [data?.user]
    );

    const value = useMemo<SessionContextValue>(
        () => ({
            user,
            isPending,
            isRefetching,
            refresh,
            logout,
        }),
        [user, isPending, isRefetching, refresh, logout]
    );

    return (
        <SessionContext.Provider value={value}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSessionUser() {
    return useContext(SessionContext);
}
