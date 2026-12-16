import { NextRequest, NextResponse } from "next/server";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export async function proxy(request: NextRequest) {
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
