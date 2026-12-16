"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home, Pizza } from "lucide-react";
import { ui } from "@/lib/ui";

export default function NotFound() {
    const router = useRouter();

    const handleGoBack = () => {
        if (typeof window !== "undefined" && window.history.length > 1) {
            router.back();
        } else {
            router.push("/");
        }
    };

    return (
        <section className={`${ui.page} flex min-h-[70vh] items-center justify-center`}>
            <div className={`${ui.card} w-full max-w-lg text-center`}>
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Pizza className="h-8 w-8" aria-hidden="true" />
                </div>

                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                    404 Error
                </p>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    404 — Page Not Found
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    Looks like this slice went missing from the oven. The page you are
                    looking for does not exist or may have been moved.
                </p>

                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link href="/" className={ui.btnPrimary}>
                        <Home className="h-4 w-4" aria-hidden="true" />
                        Back to Home
                    </Link>
                    <button
                        type="button"
                        onClick={handleGoBack}
                        className={ui.btnSecondary}
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Go Back
                    </button>
                </div>
            </div>
        </section>
    );
}
