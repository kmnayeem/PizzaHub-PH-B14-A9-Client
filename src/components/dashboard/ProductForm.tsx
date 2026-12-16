"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/States";
import { uploadImage } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { ui } from "@/lib/ui";
import type { ProductFormValues } from "@/types/type";

export type { ProductFormValues };

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

export default function ProductForm({
    initialValues,
    submitLabel,
    submitting,
    onSubmit,
}: {
    initialValues?: Partial<ProductFormValues>;
    submitLabel: string;
    submitting: boolean;
    onSubmit: (values: {
        name: string;
        description: string;
        price: number;
        category: string;
        image: string;
        location?: string;
    }) => Promise<void> | void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [name, setName] = useState(initialValues?.name || "");
    const [description, setDescription] = useState(
        initialValues?.description || ""
    );
    const [price, setPrice] = useState(initialValues?.price || "");
    const [category, setCategory] = useState(
        initialValues?.category || PRODUCT_CATEGORIES[0]
    );
    const [location, setLocation] = useState(initialValues?.location || "");
    const [image, setImage] = useState(initialValues?.image || "");
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [imageError, setImageError] = useState("");

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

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
            setImage(result.url);
            toast.success("Image uploaded.");
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Image upload failed.";
            setImageError(message);
            setPreviewUrl(null);
            toast.error(message);
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setPreviewUrl(null);
        setImage("");
        setImageError("");
        if (inputRef.current) inputRef.current.value = "";
    };

    const shownImage = previewUrl || image;

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submitting) return;

        if (uploading) {
            toast.error("Please wait for the image upload to finish.");
            return;
        }

        const trimmedName = name.trim();
        const trimmedDescription = description.trim();
        const numericPrice = Number(price);

        if (trimmedName.length < 2 || trimmedName.length > 120) {
            toast.error("Product name must be between 2 and 120 characters.");
            return;
        }

        if (trimmedDescription.length < 5 || trimmedDescription.length > 2000) {
            toast.error("Description must be between 5 and 2000 characters.");
            return;
        }

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            toast.error("Price must be a positive number.");
            return;
        }

        if (!PRODUCT_CATEGORIES.includes(category as any)) {
            toast.error("Please choose a valid pizza category.");
            return;
        }

        if (!image) {
            toast.error("Please upload a product image.");
            return;
        }

        const trimmedLocation = location.trim();

        if (trimmedLocation.length < 2 || trimmedLocation.length > 120) {
            toast.error("Selling location must be between 2 and 120 characters.");
            return;
        }

        await onSubmit({
            name: trimmedName,
            description: trimmedDescription,
            price: numericPrice,
            category,
            image,
            location: trimmedLocation,
        });
    };

    return (
        <form onSubmit={handleSubmit} className={`${ui.card} max-w-3xl`}>
            <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="product-name" className={ui.label}>
                        Pizza Name
                    </label>
                    <input
                        id="product-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Spicy Chicken Supreme"
                        minLength={2}
                        maxLength={120}
                        required
                        className={ui.input}
                    />
                </div>

                <div>
                    <label htmlFor="product-category" className={ui.label}>
                        Category
                    </label>
                    <select
                        id="product-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                        className={ui.input}
                    >
                        {PRODUCT_CATEGORIES.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="product-price" className={ui.label}>
                        Price (BDT)
                    </label>
                    <input
                        id="product-price"
                        type="number"
                        min="0.01"
                        max="1000000"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="e.g. 550"
                        required
                        className={ui.input}
                    />
                </div>

                <div className="sm:col-span-2">
                    <label htmlFor="product-location" className={ui.label}>
                        Where are you selling from?
                    </label>
                    <input
                        id="product-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Enter your selling location (e.g., Mirpur 10, Dhaka)"
                        minLength={2}
                        maxLength={120}
                        required
                        className={ui.input}
                    />
                    <p className="mt-1 text-[11px] text-muted">
                        City, area, neighborhood, or shop location for this pizza listing.
                    </p>
                </div>

                <div className="sm:col-span-2">
                    <label htmlFor="product-description" className={ui.label}>
                        Description
                    </label>
                    <textarea
                        id="product-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        minLength={5}
                        maxLength={2000}
                        placeholder="Describe the toppings, size, and what makes this pizza special..."
                        required
                        className={`${ui.input} resize-y`}
                    />
                    <p className="mt-1 text-[11px] text-muted">
                        {description.trim().length}/2000 characters
                    </p>
                </div>

                <div className="sm:col-span-2">
                    <label className={ui.label}>Product Image</label>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        {previewUrl ? (
                            <span className="relative h-36 w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-secondary sm:w-52">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={previewUrl}
                                    alt="Product preview"
                                    className="h-full w-full object-cover"
                                />
                            </span>
                        ) : shownImage ? (
                            <span className="relative h-36 w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-secondary sm:w-52">
                                <Image
                                    src={shownImage}
                                    alt="Product preview"
                                    fill
                                    sizes="208px"
                                    className="object-cover"
                                />
                            </span>
                        ) : (
                            <span className="flex h-36 w-full shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/50 text-muted sm:w-52">
                                <ImagePlus size={24} />
                                <span className="text-xs font-semibold">
                                    No image uploaded
                                </span>
                            </span>
                        )}

                        <div className="flex flex-1 flex-col gap-2">
                            <input
                                ref={inputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                aria-label="Choose product image"
                                onChange={handleImageChange}
                            />
                            <div className="flex flex-wrap gap-2">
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
                                    {uploading
                                        ? "Uploading..."
                                        : shownImage
                                          ? "Change Image"
                                          : "Upload Image"}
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
                            <p className="text-[11px] leading-5 text-muted">
                                Upload a JPG, PNG or WEBP image up to 5 MB. Images
                                are stored through ImgBB.
                            </p>
                            {imageError && (
                                <p className="text-xs font-semibold text-red-600 dark:text-red-300">
                                    {imageError}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-border pt-5">
                <button
                    type="submit"
                    disabled={submitting || uploading}
                    className={ui.btnPrimary}
                >
                    {submitting ? <Spinner size={16} /> : <Save size={16} />}
                    {submitting ? "Saving..." : submitLabel}
                </button>
            </div>
        </form>
    );
}
