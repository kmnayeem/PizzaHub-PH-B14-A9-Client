"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

type ModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
    maxWidthClass?: string;
};

export default function Modal({
    open,
    onClose,
    title,
    children,
    footer,
    maxWidthClass = "max-w-lg",
}: ModalProps) {
    useEffect(() => {
        if (!open) return;

        const handler = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
            />

            <div
                className={`relative z-10 max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-6`}
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    <h2 className="text-lg font-bold text-heading">{title}</h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-foreground transition hover:text-primary"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="text-sm text-foreground">{children}</div>

                {footer && (
                    <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
