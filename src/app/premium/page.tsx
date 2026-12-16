import Link from "next/link";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import PremiumPanel from "@/components/PremiumPanel";
import { ui } from "@/lib/ui";

export default function PremiumPage() {
    return (
        <div className={ui.page}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <Link href="/dashboard" className={ui.btnSecondary}>
                    <ArrowLeft size={16} />
                    Back to Dashboard
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                    <BadgeCheck size={15} className="text-accent" />
                    Vendor Premium
                </span>
            </div>
            <PremiumPanel />
        </div>
    );
}
