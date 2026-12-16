"use client";

import type { ReactNode } from "react";
import Modal from "@/components/ui/Modal";

type ConfirmDialogProps = {
    open: boolean;
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    tone?: "danger" | "primary";
    onConfirm: () => void;
    onCancel: () => void;
};

export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    loading = false,
    tone = "danger",
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <Modal
            open={open}
            onClose={loading ? () => {} : onCancel}
            title={title}
            footer={
                <>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-xl border border-border bg-secondary px-4 py-2 text-sm font-semibold text-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 ${
                            tone === "danger"
                                ? "bg-red-600"
                                : "bg-primary text-primary-foreground"
                        }`}
                    >
                        {loading ? "Working..." : confirmLabel}
                    </button>
                </>
            }
        >
            <div className="leading-6 text-muted">{message}</div>
        </Modal>
    );
}
