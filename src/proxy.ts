import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/api-config";

function isSameCookieSite(requestUrl: string, apiUrl: string): boolean {
    try {
        const reqHost = new URL(requestUrl).hostname;
        const apiHost = new URL(apiUrl).hostname;
        return reqHost === apiHost;
    } catch {
        return false;
    }
}

export async function proxy(request: NextRequest) {
    // Cross-origin Express cookies (e.g. separate Vercel domains) are stored on API_URL,
    // not on the frontend host, so DashboardShell verifies the session with credentials: "include".
    if (!isSameCookieSite(request.url, API_URL)) {
        return NextResponse.next();
    }

    const cookie = request.headers.get("cookie") || "";

    if (!cookie) {
        return NextResponse.redirect(
            new URL("/signin?error=auth_required", request.url)
        );
    }

    try {
        const response = await fetch(`${API_URL}/api/auth/get-session`, {
            method: "GET",
            headers: { cookie },
            cache: "no-store",
        });

        if (!response.ok) {
            return NextResponse.redirect(
                new URL("/signin?error=auth_required", request.url)
            );
        }

        const session = await response.json();
        if (!session?.user) {
            return NextResponse.redirect(
                new URL("/signin?error=auth_required", request.url)
            );
        }

        return NextResponse.next();
    } catch {
        return NextResponse.redirect(
            new URL("/signin?error=auth_required", request.url)
        );
    }
}

export const config = {
    matcher: ["/dashboard", "/dashboard/:path*"],
};
