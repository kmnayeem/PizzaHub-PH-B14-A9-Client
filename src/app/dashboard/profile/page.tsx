"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Mail, MapPin, Save, ShieldCheck, Trash2 } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { useSessionUser } from "@/components/SessionProvider";
import { Spinner } from "@/components/ui/States";
import { api, uploadImage } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { ui } from "@/lib/ui";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

export default function DashboardProfilePage() {
    const { user, refresh } = useSessionUser();
    const inputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [location, setLocation] = useState("");
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [imageError, setImageError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        setName(user.name || "");
        setLocation(user.location || "");
        setImageUrl(user.image);
        setPreviewUrl(null);
    }, [user]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    if (!user) return null;

    const handleImageChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0] || null;
        event.target.value = "";
        if (!file) return;

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB.");
            return;
        }

        setPreviewUrl(URL.createObjectURL(file));
        setImageError("");
        setUploading(true);

        try {
            const result = await uploadImage(file);
            setImageUrl(result.url);
            toast.success("Photo uploaded. Save changes to apply.");
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Photo upload failed.";
            setImageError(message);
            setPreviewUrl(null);
            toast.error(message);
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setPreviewUrl(null);
        setImageUrl(null);
        setImageError("");
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (saving) return;

        if (uploading) {
            toast.error("Please wait for the photo upload to finish.");
            return;
        }

        const trimmed = name.trim();
        if (trimmed.length < 2 || trimmed.length > 80) {
            toast.error("Name must be between 2 and 80 characters.");
            return;
        }

        const trimmedLocation = location.trim();
        if (trimmedLocation.length > 120) {
            toast.error("Location must be 120 characters or less.");
            return;
        }

        setSaving(true);
        try {
            await api.patch("/api/users/me", {
                name: trimmed,
                image: imageUrl,
                ...(user.role === "vendor" ? { location: trimmedLocation } : {}),
            });
            await refresh();
            toast.success("Profile updated successfully.");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const shownImage = previewUrl || imageUrl;

    return (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <form onSubmit={handleSave} className={ui.card}>
                <h2 className="text-lg font-bold text-heading">Personal Details</h2>
                <p className="mt-1 text-xs text-muted">
                    Update your display name and profile photo.
                </p>

                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
                    {previewUrl ? (
                        <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={previewUrl}
                                alt={user.name || "Profile"}
                                className="h-full w-full object-cover"
                            />
                        </span>
                    ) : shownImage ? (
                        <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
                            <Image
                                src={shownImage}
                                alt={user.name || "Profile"}
                                fill
                                sizes="80px"
                                className="object-cover"
                            />
                        </span>
                    ) : (
                        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold uppercase text-primary-foreground">
                            {(name || user.email || "U").slice(0, 1)}
                        </span>
                    )}

                    <div className="flex flex-wrap gap-2">
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            aria-label="Choose profile photo"
                            onChange={handleImageChange}
                        />
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            disabled={uploading}
                            className={ui.btnSecondary}
                        >
                            {uploading ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <ImagePlus size={16} />
                            )}
                            {uploading ? "Uploading..." : "Change Photo"}
                        </button>
                        {shownImage && (
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                disabled={uploading}
                                className={ui.btnSecondary}
                            >
                                <Trash2 size={16} />
                                Remove
                            </button>
                        )}
                    </div>
                </div>
                {imageError && (
                    <p className="mt-2 text-xs font-semibold text-red-600 dark:text-red-300">
                        {imageError}
                    </p>
                )}
                <p className="mt-2 text-[11px] text-muted">
                    Optional: JPG, PNG or WEBP, maximum 5 MB. Uploads go through
                    ImgBB.
                </p>

                <div className="mt-5 space-y-4">
                    <div>
                        <label htmlFor="profile-name" className={ui.label}>
                            Full Name
                        </label>
                        <input
                            id="profile-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            minLength={2}
                            maxLength={80}
                            required
                            className={ui.input}
                        />
                    </div>

                    <div>
                        <label htmlFor="profile-email" className={ui.label}>
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail
                                size={16}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                            />
                            <input
                                id="profile-email"
                                type="email"
                                value={user.email}
                                readOnly
                                className={`${ui.input} cursor-not-allowed pl-10 opacity-75`}
                            />
                        </div>
                        <p className="mt-1 text-[11px] text-muted">
                            Email cannot be changed here.
                        </p>
                    </div>

                    {user.role === "vendor" && (
                        <div>
                            <label htmlFor="profile-location" className={ui.label}>
                                Selling Location
                            </label>
                            <div className="relative">
                                <MapPin
                                    size={16}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                                />
                                <input
                                    id="profile-location"
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    maxLength={120}
                                    placeholder="e.g. Dhanmondi, Dhaka"
                                    className={`${ui.input} pl-10`}
                                />
                            </div>
                            <p className="mt-1 text-[11px] text-muted">
                                Area or kitchen address where you sell your pizzas.
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        type="submit"
                        disabled={saving || uploading}
                        className={ui.btnPrimary}
                    >
                        {saving ? <Spinner size={16} /> : <Save size={16} />}
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>

            <div className={`${ui.card} h-fit`}>
                <h2 className="flex items-center gap-2 text-lg font-bold text-heading">
                    <ShieldCheck size={19} className="text-primary" />
                    Account Overview
                </h2>
                <dl className="mt-5 space-y-4 text-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                        <dt className="text-muted">Role</dt>
                        <dd>
                            <StatusBadge value={user.role} kind="role" />
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                        <dt className="text-muted">Account Type</dt>
                        <dd>
                            {user.role === "vendor" || user.premium ? (
                                <StatusBadge
                                    value={user.premium ? "true" : "false"}
                                    kind="premium"
                                />
                            ) : (
                                <span className="text-xs font-semibold text-muted">
                                    Standard
                                </span>
                            )}
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                        <dt className="text-muted">Email verified</dt>
                        <dd className="font-semibold text-foreground">
                            {user.emailVerified ? "Yes" : "No"}
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                        <dt className="text-muted">Member since</dt>
                        <dd className="font-semibold text-foreground">
                            {formatDate(user.createdAt)}
                        </dd>
                    </div>
                    {user.premium && user.premiumActivatedAt && (
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Premium activated</dt>
                            <dd className="font-semibold text-foreground">
                                {formatDate(user.premiumActivatedAt)}
                            </dd>
                        </div>
                    )}
                </dl>
            </div>
        </div>
    );
}
