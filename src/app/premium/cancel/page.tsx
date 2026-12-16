import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";
import { ui } from "@/lib/ui";

export default function PremiumCancelPage() {
    return (
        <div className={ui.page}>
            <div className={`${ui.card} mx-auto max-w-xl text-center`}>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <XCircle size={28} />
                </div>
                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-heading">
                    Checkout cancelled
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted">
                    No payment was made and your account was not charged. You can
                    return to the Vendor Premium page whenever you are ready.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <Link href="/premium" className={ui.btnPrimary}>
                        Back to Vendor Premium
                    </Link>
                    <Link href="/dashboard" className={ui.btnSecondary}>
                        <ArrowLeft size={16} />
                        Go to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
