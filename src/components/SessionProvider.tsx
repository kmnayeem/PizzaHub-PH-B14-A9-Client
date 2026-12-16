"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { AppUser, UserRole } from "@/types/type";

export type { AppUser, UserRole };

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
        location: typeof raw.location === "string" ? raw.location : "",
        emailVerified: raw.emailVerified === true,
        createdAt: raw.createdAt || null,
        premiumActivatedAt: raw.premiumActivatedAt || null,
    };
}

export function SessionProvider({ children }: { children: ReactNode }) {
    const { data, isPending, isRefetching, refetch } = authClient.useSession();
    const [serverUser, setServerUser] = useState<AppUser | null>(null);

    const syncServerUser = useCallback(async () => {
        try {
            const res = await api.get<{ user: AppUser }>("/api/users/me");
            setServerUser(normalizeSessionUser(res?.user));
        } catch {
            // Keep existing session user if backend profile fetch fails temporarily
        }
    }, []);

    useEffect(() => {
        if (!data?.user) {
            setServerUser(null);
            return;
        }
        syncServerUser();
    }, [data?.user, syncServerUser]);

    const refresh = useCallback(async () => {
        await refetch();
        await syncServerUser();
    }, [refetch, syncServerUser]);

    const logout = useCallback(async () => {
        try {
            await authClient.signOut();
        } finally {
            setServerUser(null);
            await refetch();
        }
    }, [refetch]);

    const user = useMemo(() => {
        if (!data?.user) return null;
        if (serverUser && serverUser.id === String(data.user.id)) {
            return serverUser;
        }
        return normalizeSessionUser(data.user);
    }, [data?.user, serverUser]);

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
