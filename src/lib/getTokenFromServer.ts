import { headers } from "next/headers";
import { API_URL } from "./api-config";

export const getTokenFromServer = async (): Promise<string | null> => {
    try {
        const requestHeaders = await headers();
        const cookie = requestHeaders.get("cookie") || "";

        if (!cookie) {
            return null;
        }

        const response = await fetch(`${API_URL}/api/auth/token`, {
            method: "GET",
            headers: { cookie },
            cache: "no-store",
        });

        if (!response.ok) {
            return null;
        }

        const data = await response.json();
        return typeof data?.token === "string" ? data.token : null;
    } catch {
        return null;
    }
};
