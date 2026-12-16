
// "use client";

// import React, { useRef, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//     UserRound,
//     Mail,
//     Image as ImageIcon,
//     Lock,
//     Eye,
//     EyeOff,
//     ArrowRight,
//     Check,
//     X,
// } from "lucide-react";

// import logo from "@/assets/PageLogo.png";
// import signBackground from "@/assets/for_login_signup_page.jpg";
// import { signIn, signUp } from "@/lib/auth-client";

// type UploadResponse = {
//     success?: boolean;
//     url?: string;
//     message?: string;
// };

// export default function SignUpPage() {
//     const router = useRouter();

//     const imageInputRef = useRef<HTMLInputElement>(null);

//     const [showPassword, setShowPassword] = useState(false);
//     const [isLoading, setIsLoading] = useState(false);
//     const [isGoogleLoading, setIsGoogleLoading] = useState(false);
//     const [password, setPassword] = useState("");
//     const [selectedImage, setSelectedImage] = useState<File | null>(null);

//     const hasUppercase = /[A-Z]/.test(password);
//     const hasLowercase = /[a-z]/.test(password);
//     const hasMinLength = password.length >= 8;

//     // Email Sign Up
//     const handleSubmit = async (
//         e: React.SyntheticEvent<HTMLFormElement>
//     ) => {
//         e.preventDefault();

//         if (isLoading) return;

//         const formData = new FormData(e.currentTarget);

//         const nameValue = formData.get("name");
//         const emailValue = formData.get("email");
//         const imageFile = formData.get("image");
//         const passwordValue = formData.get("password");

//         const name =
//             typeof nameValue === "string" ? nameValue.trim() : "";

//         const email =
//             typeof emailValue === "string" ? emailValue.trim() : "";

//         const passwordValueString =
//             typeof passwordValue === "string" ? passwordValue : "";

//         if (!name || !email || !passwordValueString) {
//             toast.error("Please fill in all required fields.");
//             return;
//         }

//         if (!hasUppercase || !hasLowercase || !hasMinLength) {
//             toast.error("Please meet all password requirements.", {
//                 id: "signup-validation-error",
//             });
//             return;
//         }

//         // Validate selected image
//         if (imageFile instanceof File && imageFile.size > 0) {
//             const allowedTypes = [
//                 "image/jpeg",
//                 "image/png",
//                 "image/webp",
//             ];

//             if (!allowedTypes.includes(imageFile.type)) {
//                 toast.error(
//                     "Only JPG, PNG and WEBP images are allowed."
//                 );
//                 return;
//             }

//             if (imageFile.size > 5 * 1024 * 1024) {
//                 toast.error(
//                     "Image size must be less than 5 MB."
//                 );
//                 return;
//             }
//         }

//         try {
//             setIsLoading(true);

//             let imageUrl: string | undefined;

//             // Upload Profile Photo to ImgBB
//             if (
//                 imageFile instanceof File &&
//                 imageFile.size > 0
//             ) {
//                 const uploadData = new FormData();

//                 uploadData.append("image", imageFile);

//                 const uploadResponse = await fetch("/api/upload", {
//                     method: "POST",
//                     body: uploadData,
//                 });

//                 // Read response as text first
//                 const responseText = await uploadResponse.text();

//                 let uploadResult: UploadResponse;

//                 // Convert response to JSON
//                 try {
//                     uploadResult = JSON.parse(responseText) as UploadResponse;
//                 } catch {
//                     console.error("Invalid Upload API Response:", {
//                         status: uploadResponse.status,
//                         contentType: uploadResponse.headers.get(
//                             "content-type"
//                         ),
//                         response: responseText.slice(0, 1000),
//                     });

//                     throw new Error(
//                         `Upload API returned an invalid response (HTTP ${uploadResponse.status}). Check your API route location and terminal.`
//                     );
//                 }

//                 // Check upload result
//                 if (
//                     !uploadResponse.ok ||
//                     !uploadResult.success ||
//                     !uploadResult.url
//                 ) {
//                     console.error("Image Upload Failed:", uploadResult);

//                     toast.error(
//                         uploadResult.message ||
//                             "Profile photo upload failed.",
//                         { id: "image-upload-error" }
//                     );

//                     return;
//                 }

//                 imageUrl = uploadResult.url;
//             }

//             // Create Account with Better Auth
//             const { error } = await signUp.email({
//                 name,
//                 email,
//                 password: passwordValueString,
//                 image: imageUrl,
//                 callbackURL: "/dashboard",
//             });

//             if (error) {
//                 console.error("Better Auth Signup Error:", error);

//                 toast.error(
//                     error.message || "Account creation failed.",
//                     { id: "signup-error" }
//                 );

//                 return;
//             }

//             toast.success("Account created successfully!", {
//                 id: "signup-success",
//             });

//             router.push("/signin");

//         } catch (error) {
//             console.error("Email Sign Up Error:", error);

//             const errorMessage =
//                 error instanceof Error
//                     ? error.message
//                     : "Unknown error occurred.";

//             toast.error(errorMessage, {
//                 id: "signup-error",
//             });

//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // Google Sign Up
//     const handleGoogleSignUp = async () => {
//         if (isGoogleLoading) return;

//         try {
//             setIsGoogleLoading(true);

//             const { error } = await signIn.social({
//                 provider: "google",
//                 callbackURL: "/dashboard",
//                 errorCallbackURL: "/signup",
//             });

//             if (error) {
//                 console.error("Google Sign Up Error:", error);

//                 toast.error(
//                     error.message || "Google sign up failed.",
//                     { id: "google-signup-error" }
//                 );

//                 setIsGoogleLoading(false);
//             }

//         } catch (error) {
//             console.error("Google Sign Up Error:", error);

//             const errorMessage =
//                 error instanceof Error
//                     ? error.message
//                     : "Unknown error occurred.";

//             toast.error(errorMessage, {
//                 id: "google-signup-error",
//             });

//             setIsGoogleLoading(false);
//         }
//     };

//     // Transparent input styles
//     const inputContainerClass =
//         "flex h-[44px] items-center rounded-xl border border-white/30 bg-white/10 px-3.5 shadow-sm backdrop-blur-sm transition focus-within:border-white/60 focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-white/20";

//     const inputClass =
//         "h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-white/60";

//     const iconClass = "mr-3 shrink-0 text-white/80";

//     return (
//         <main className="flex min-h-screen items-center justify-center bg-background text-foreground px-4 py-8 sm:px-6">

//             {/* Elevated Sign Up Card */}
//             <section className="relative isolate my-auto w-full max-w-[460px] overflow-hidden rounded-[26px] border border-white/30 shadow-[0_20px_60px_rgba(20,60,40,0.18)] sm:rounded-[30px]">

//                 {/* Background Image Inside Card */}
//                 <div className="absolute inset-0 -z-20">
//                     <Image
//                         src={signBackground}
//                         alt="PizzaHub signup background"
//                         fill
//                         priority
//                         sizes="(max-width: 500px) 100vw, 460px"
//                         className="object-cover"
//                     />
//                 </div>

//                 {/* Dark Overlay */}
//                 <div className="absolute inset-0 -z-10 bg-black/60" />

//                 {/* Card Content */}
//                 <div className="relative px-6 py-8 sm:px-8 sm:py-9">

//                     {/* Centered Logo */}
//                     <div className="mb-5 flex justify-center">
//                         <Link
//                             href="/"
//                             aria-label="Go to PizzaHub homepage"
//                             className="transition hover:opacity-80"
//                         >
//                             <Image
//                                 src={logo}
//                                 alt="PizzaHub Logo"
//                                 width={150}
//                                 height={55}
//                                 priority
//                                 className="h-auto w-[100px] object-contain sm:w-[115px]"
//                             />
//                         </Link>
//                     </div>

//                     {/* Heading */}
//                     <div className="mb-7 text-center">
//                         <h1 className="text-[28px] font-extrabold tracking-tight text-white sm:text-[30px]">
//                             Create Account
//                         </h1>

//                         <p className="mt-2 text-sm leading-6 text-white/85">
//                             Join PizzaHub and discover your favorite pizzas
//                         </p>
//                     </div>

//                     {/* Sign Up Form */}
//                     <form onSubmit={handleSubmit} className="space-y-4">

//                         {/* Full Name */}
//                         <div>
//                             <label
//                                 htmlFor="name"
//                                 className="mb-1.5 block text-xs font-semibold text-white"
//                             >
//                                 Full Name
//                             </label>

//                             <div className={inputContainerClass}>
//                                 <UserRound
//                                     size={17}
//                                     className={iconClass}
//                                 />

//                                 <input
//                                     id="name"
//                                     name="name"
//                                     type="text"
//                                     placeholder="Your Name"
//                                     autoComplete="name"
//                                     required
//                                     minLength={2}
//                                     className={inputClass}
//                                 />
//                             </div>
//                         </div>

//                         {/* Email */}
//                         <div>
//                             <label
//                                 htmlFor="email"
//                                 className="mb-1.5 block text-xs font-semibold text-white"
//                             >
//                                 Email Address
//                             </label>

//                             <div className={inputContainerClass}>
//                                 <Mail
//                                     size={17}
//                                     className={iconClass}
//                                 />

//                                 <input
//                                     id="email"
//                                     name="email"
//                                     type="email"
//                                     placeholder="name@example.com"
//                                     autoComplete="email"
//                                     required
//                                     className={inputClass}
//                                 />
//                             </div>
//                         </div>

//                         {/* Profile Photo Upload */}
//                         <div>
//                             <label
//                                 htmlFor="image"
//                                 className="mb-1.5 block text-xs font-semibold text-white"
//                             >
//                                 Profile Photo
//                             </label>

//                             <div className={inputContainerClass}>
//                                 <ImageIcon
//                                     size={17}
//                                     className={iconClass}
//                                 />

//                                 {/* Choose File Button */}
//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         imageInputRef.current?.click()
//                                     }
//                                     className="inline-flex h-[30px] shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/20 px-3 text-xs font-semibold text-white transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
//                                 >
//                                     Choose File
//                                 </button>

//                                 {/* Selected File Name */}
//                                 <span
//                                     className="ml-3 min-w-0 flex-1 truncate text-xs text-white/80"
//                                     title={selectedImage?.name || "No file chosen"}
//                                 >
//                                     {selectedImage
//                                         ? selectedImage.name
//                                         : "No file chosen"}
//                                 </span>

//                                 {/* Hidden File Input */}
//                                 <input
//                                     ref={imageInputRef}
//                                     id="image"
//                                     name="image"
//                                     type="file"
//                                     accept="image/jpeg,image/png,image/webp"
//                                     className="sr-only"
//                                     aria-label="Choose profile photo"
//                                     onChange={(e) => {
//                                         setSelectedImage(
//                                             e.target.files?.[0] || null
//                                         );
//                                     }}
//                                 />
//                             </div>

//                             <p className="mt-1.5 text-[11px] text-white/80">
//                                 Optional: JPG, PNG or WEBP (Maximum 5 MB)
//                             </p>
//                         </div>

//                         {/* Password */}
//                         <div>
//                             <label
//                                 htmlFor="password"
//                                 className="mb-1.5 block text-xs font-semibold text-white"
//                             >
//                                 Password
//                             </label>

//                             <div className={inputContainerClass}>
//                                 <Lock
//                                     size={17}
//                                     className={iconClass}
//                                 />

//                                 <input
//                                     id="password"
//                                     name="password"
//                                     type={showPassword ? "text" : "password"}
//                                     placeholder="Enter your password"
//                                     autoComplete="new-password"
//                                     value={password}
//                                     onChange={(e) =>
//                                         setPassword(e.target.value)
//                                     }
//                                     required
//                                     minLength={8}
//                                     className={inputClass}
//                                 />

//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         setShowPassword((previous) => !previous)
//                                     }
//                                     className="ml-2 shrink-0 text-white/80 transition hover:text-white"
//                                     aria-label={
//                                         showPassword
//                                             ? "Hide password"
//                                             : "Show password"
//                                     }
//                                 >
//                                     {showPassword ? (
//                                         <EyeOff size={17} />
//                                     ) : (
//                                         <Eye size={17} />
//                                     )}
//                                 </button>
//                             </div>

//                             {/* Password Requirements */}
//                             <div className="mt-3 space-y-1.5" aria-live="polite">

//                                 <div className="flex items-center gap-2">
//                                     {hasUppercase ? (
//                                         <Check
//                                             size={14}
//                                             className="text-emerald-300"
//                                         />
//                                     ) : (
//                                         <X
//                                             size={14}
//                                             className="text-white/80"
//                                         />
//                                     )}

//                                     <span
//                                         className={`text-[11px] ${
//                                             hasUppercase
//                                                 ? "text-emerald-200"
//                                                 : "text-white/90"
//                                         }`}
//                                     >
//                                         At least one uppercase letter (A-Z)
//                                     </span>
//                                 </div>

//                                 <div className="flex items-center gap-2">
//                                     {hasLowercase ? (
//                                         <Check
//                                             size={14}
//                                             className="text-emerald-300"
//                                         />
//                                     ) : (
//                                         <X
//                                             size={14}
//                                             className="text-white/80"
//                                         />
//                                     )}

//                                     <span
//                                         className={`text-[11px] ${
//                                             hasLowercase
//                                                 ? "text-emerald-200"
//                                                 : "text-white/90"
//                                         }`}
//                                     >
//                                         At least one lowercase letter (a-z)
//                                     </span>
//                                 </div>

//                                 <div className="flex items-center gap-2">
//                                     {hasMinLength ? (
//                                         <Check
//                                             size={14}
//                                             className="text-emerald-300"
//                                         />
//                                     ) : (
//                                         <X
//                                             size={14}
//                                             className="text-white/80"
//                                         />
//                                     )}

//                                     <span
//                                         className={`text-[11px] ${
//                                             hasMinLength
//                                                 ? "text-emerald-200"
//                                                 : "text-white/90"
//                                         }`}
//                                     >
//                                         Minimum 8 characters length
//                                     </span>
//                                 </div>

//                             </div>
//                         </div>

//                         {/* Register Button */}
//                         <button
//                             type="submit"
//                             disabled={isLoading}
//                             className="flex h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#196b4b] text-sm font-bold text-white shadow-md transition duration-200 hover:bg-[#14583e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {isLoading ? "Creating account..." : "Register"}

//                             {!isLoading && <ArrowRight size={17} />}
//                         </button>

//                     </form>

//                     {/* Divider */}
//                     <div className="my-5 flex items-center gap-3">
//                         <div className="h-px flex-1 bg-white/40" />

//                         <span className="text-xs font-medium text-white/90">
//                             OR
//                         </span>

//                         <div className="h-px flex-1 bg-white/40" />
//                     </div>

//                     {/* Google Sign Up */}
//                     <button
//                         type="button"
//                         onClick={handleGoogleSignUp}
//                         disabled={isGoogleLoading}
//                         className="flex h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                         <svg
//                             viewBox="0 0 24 24"
//                             className="h-[18px] w-[18px]"
//                             aria-hidden="true"
//                         >
//                             <path
//                                 fill="#4285F4"
//                                 d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//                             />

//                             <path
//                                 fill="#34A853"
//                                 d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//                             />

//                             <path
//                                 fill="#FBBC05"
//                                 d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
//                             />

//                             <path
//                                 fill="#EA4335"
//                                 d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
//                             />
//                         </svg>

//                         {isGoogleLoading
//                             ? "Connecting to Google..."
//                             : "Continue with Google"}
//                     </button>

//                     {/* Login Link */}
//                     <div className="mt-6 text-center">
//                         <p className="text-xs text-white/90">
//                             Already have an account?{" "}

//                             <Link
//                                 href="/signin"
//                                 className="font-bold text-white underline-offset-4 transition hover:underline"
//                             >
//                                 Login here
//                             </Link>
//                         </p>
//                     </div>

//                 </div>
//             </section>
//         </main>
//     );
// }















"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    UserRound,
    Mail,
    Image as ImageIcon,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Check,
    X,
    Loader2,
} from "lucide-react";

import logo from "@/assets/PageLogo.png";
import signBackground from "@/assets/for_login_signup_page.jpg";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImage } from "@/lib/api";

type UserRole = "customer" | "vendor";

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

export default function SignUpPage() {
    const router = useRouter();
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [password, setPassword] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(
        null
    );
    const [isImageUploading, setIsImageUploading] = useState(false);
    const [imageError, setImageError] = useState("");
    const [role, setRole] = useState<UserRole>("customer");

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

        if (!allowedImageTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB.");
            return;
        }

        setSelectedImage(file);
        setPreviewUrl(URL.createObjectURL(file));
        setUploadedImageUrl(null);
        setImageError("");
        setIsImageUploading(true);

        try {
            const result = await uploadImage(file);
            setUploadedImageUrl(result.url);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Profile photo upload failed.";
            setImageError(message);
            setUploadedImageUrl(null);
            toast.error(message, { id: "image-upload-error" });
        } finally {
            setIsImageUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setPreviewUrl(null);
        setUploadedImageUrl(null);
        setImageError("");
        setIsImageUploading(false);
        if (imageInputRef.current) imageInputRef.current.value = "";
    };

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasMinLength = password.length >= 8;

    // Email Sign Up
    const handleSubmit = async (
        e: React.SyntheticEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (isLoading) return;

        if (isImageUploading) {
            toast.error(
                "Please wait for the profile image upload to finish.",
                { id: "image-upload-pending" }
            );
            return;
        }

        const formData = new FormData(e.currentTarget);

        const nameValue = formData.get("name");
        const emailValue = formData.get("email");
        const passwordValue = formData.get("password");
        const roleValue = formData.get("role");

        const name =
            typeof nameValue === "string" ? nameValue.trim() : "";

        const email =
            typeof emailValue === "string" ? emailValue.trim() : "";

        const passwordValueString =
            typeof passwordValue === "string" ? passwordValue : "";

        // Validate the public signup role
        if (
            roleValue !== "customer" &&
            roleValue !== "vendor"
        ) {
            toast.error("Please select a valid account type.");
            return;
        }

        const selectedRole: UserRole = roleValue;

        if (!name || !email || !passwordValueString) {
            toast.error("Please fill in all required fields.");
            return;
        }

        if (!hasUppercase || !hasLowercase || !hasMinLength) {
            toast.error("Please meet all password requirements.", {
                id: "signup-validation-error",
            });
            return;
        }

        if (selectedImage && !uploadedImageUrl) {
            toast.error(
                imageError ||
                    "Profile image upload has not completed. Please try again or remove the image.",
                { id: "image-upload-error" }
            );
            return;
        }

        try {
            setIsLoading(true);

            const imageUrl = uploadedImageUrl || undefined;

            // Create Account with Better Auth
            const { error } = await signUp.email({
                name,
                email,
                password: passwordValueString,
                image: imageUrl,
                role: selectedRole,
                callbackURL: "/dashboard",
            } as Parameters<typeof signUp.email>[0]);

            if (error) {
                console.error("Better Auth Signup Error:", error);

                toast.error(
                    error.message || "Account creation failed.",
                    { id: "signup-error" }
                );

                return;
            }

            toast.success("Account created successfully!", {
                id: "signup-success",
            });

            router.push("/signin");
        } catch (error) {
            console.error("Email Sign Up Error:", error);

            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "Unknown error occurred.";

            toast.error(errorMessage, {
                id: "signup-error",
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Google Sign Up
    const handleGoogleSignUp = async () => {
        if (isGoogleLoading) return;

        try {
            setIsGoogleLoading(true);

            const { error } = await signIn.social({
                provider: "google",
                callbackURL: "/dashboard",
                errorCallbackURL: "/signup",
            });

            if (error) {
                console.error("Google Sign Up Error:", error);

                toast.error(
                    error.message || "Google sign up failed.",
                    { id: "google-signup-error" }
                );

                setIsGoogleLoading(false);
            }
        } catch (error) {
            console.error("Google Sign Up Error:", error);

            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "Unknown error occurred.";

            toast.error(errorMessage, {
                id: "google-signup-error",
            });

            setIsGoogleLoading(false);
        }
    };

    // Transparent input styles
    const inputContainerClass =
        "flex h-[44px] items-center rounded-xl border border-white/30 bg-white/10 px-3.5 shadow-sm backdrop-blur-sm transition focus-within:border-white/60 focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-white/20";

    const inputClass =
        "h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-white/60";

    const iconClass = "mr-3 shrink-0 text-white/80";

    return (
        <main className="flex min-h-screen items-center justify-center bg-background text-foreground px-4 py-8 sm:px-6">

            {/* Elevated Sign Up Card */}
            <section className="relative isolate my-auto w-full max-w-[460px] overflow-hidden rounded-[26px] border border-white/30 shadow-[0_20px_60px_rgba(20,60,40,0.18)] sm:rounded-[30px]">

                {/* Background Image Inside Card */}
                <div className="absolute inset-0 -z-20">
                    <Image
                        src={signBackground}
                        alt="PizzaHub signup background"
                        fill
                        priority
                        sizes="(max-width: 500px) 100vw, 460px"
                        className="object-cover"
                    />
                </div>

                {/* Dark Overlay */}
                <div className="absolute inset-0 -z-10 bg-black/60" />

                {/* Card Content */}
                <div className="relative px-6 py-8 sm:px-8 sm:py-9">

                    {/* Centered Logo */}
                    <div className="mb-5 flex justify-center">
                        <Link
                            href="/"
                            aria-label="Go to PizzaHub homepage"
                            className="transition hover:opacity-80"
                        >
                            <Image
                                src={logo}
                                alt="PizzaHub Logo"
                                width={150}
                                height={55}
                                priority
                                className="h-auto w-[100px] object-contain sm:w-[115px]"
                            />
                        </Link>
                    </div>

                    {/* Heading */}
                    <div className="mb-7 text-center">
                        <h1 className="text-[28px] font-extrabold tracking-tight text-white sm:text-[30px]">
                            Create Account
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-white/85">
                            Join PizzaHub and discover your favorite pizzas
                        </p>
                    </div>

                    {/* Sign Up Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-1.5 block text-xs font-semibold text-white"
                            >
                                Full Name
                            </label>

                            <div className={inputContainerClass}>
                                <UserRound
                                    size={17}
                                    className={iconClass}
                                />

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    placeholder="Your Name"
                                    autoComplete="name"
                                    required
                                    minLength={2}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-xs font-semibold text-white"
                            >
                                Email Address
                            </label>

                            <div className={inputContainerClass}>
                                <Mail
                                    size={17}
                                    className={iconClass}
                                />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Profile Photo Upload */}
                        <div>
                            <label
                                htmlFor="image"
                                className="mb-1.5 block text-xs font-semibold text-white"
                            >
                                Profile Photo
                            </label>

                            <div className={inputContainerClass}>
                                <ImageIcon
                                    size={17}
                                    className={iconClass}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        imageInputRef.current?.click()
                                    }
                                    className="inline-flex h-[30px] shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/20 px-3 text-xs font-semibold text-white transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                                >
                                    Choose File
                                </button>

                                <span
                                    className="ml-3 min-w-0 flex-1 truncate text-xs text-white/80"
                                    title={selectedImage?.name || "No file chosen"}
                                >
                                    {selectedImage
                                        ? selectedImage.name
                                        : "No file chosen"}
                                </span>

                                <input
                                    ref={imageInputRef}
                                    id="image"
                                    name="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="sr-only"
                                    aria-label="Choose profile photo"
                                    onChange={handleImageChange}
                                />
                            </div>

                            {previewUrl && (
                                <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/25 bg-white/10 p-2 backdrop-blur-sm">
                                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-white/30 bg-black/20">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={previewUrl}
                                            alt="Profile preview"
                                            className="h-full w-full object-cover"
                                        />
                                    </span>

                                    <span className="min-w-0 flex-1 text-[11px] leading-5 text-white/85">
                                        {isImageUploading
                                            ? "Uploading image..."
                                            : imageError
                                              ? "Upload failed"
                                              : uploadedImageUrl
                                                ? "Image ready"
                                                : "Preview"}
                                        {imageError && (
                                            <span className="block text-red-200">
                                                {imageError}
                                            </span>
                                        )}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            imageInputRef.current?.click()
                                        }
                                        disabled={isImageUploading}
                                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-white/25 bg-white/15 px-2.5 text-[11px] font-semibold text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isImageUploading && (
                                            <Loader2
                                                size={12}
                                                className="animate-spin"
                                            />
                                        )}
                                        Change
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        disabled={isImageUploading}
                                        className="inline-flex h-7 shrink-0 items-center rounded-lg border border-white/25 bg-white/15 px-2.5 text-[11px] font-semibold text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}

                            <p className="mt-1.5 text-[11px] text-white/80">
                                Optional: JPG, PNG or WEBP (Maximum 5 MB)
                            </p>
                        </div>

                        {/* Role Selection */}
                        <div>
                            <label
                                htmlFor="role"
                                className="mb-1.5 block text-xs font-semibold text-white"
                            >
                                Account Type
                            </label>

                            <div className={inputContainerClass}>
                                <UserRound
                                    size={17}
                                    className={iconClass}
                                />

                                <select
                                    id="role"
                                    name="role"
                                    value={role}
                                    onChange={(e) =>
                                        setRole(
                                            e.target.value === "vendor"
                                                ? "vendor"
                                                : "customer"
                                        )
                                    }
                                    required
                                    className="h-full w-full cursor-pointer bg-transparent text-sm text-white outline-none"
                                >
                                    <option
                                        value="customer"
                                        className="bg-[#302521] text-white"
                                    >
                                        Customer — Buy Pizza
                                    </option>

                                    <option
                                        value="vendor"
                                        className="bg-[#302521] text-white"
                                    >
                                        Vendor — Sell Pizza
                                    </option>
                                </select>
                            </div>

                            <p className="mt-1.5 text-[11px] text-white/80">
                                Choose whether you want to buy or sell pizza.
                            </p>
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-xs font-semibold text-white"
                            >
                                Password
                            </label>

                            <div className={inputContainerClass}>
                                <Lock
                                    size={17}
                                    className={iconClass}
                                />

                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                    minLength={8}
                                    className={inputClass}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((previous) => !previous)
                                    }
                                    className="ml-2 shrink-0 text-white/80 transition hover:text-white"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={17} />
                                    ) : (
                                        <Eye size={17} />
                                    )}
                                </button>
                            </div>

                            {/* Password Requirements */}
                            <div className="mt-3 space-y-1.5" aria-live="polite">

                                <div className="flex items-center gap-2">
                                    {hasUppercase ? (
                                        <Check
                                            size={14}
                                            className="text-emerald-300"
                                        />
                                    ) : (
                                        <X
                                            size={14}
                                            className="text-white/80"
                                        />
                                    )}

                                    <span
                                        className={`text-[11px] ${
                                            hasUppercase
                                                ? "text-emerald-200"
                                                : "text-white/90"
                                        }`}
                                    >
                                        At least one uppercase letter (A-Z)
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {hasLowercase ? (
                                        <Check
                                            size={14}
                                            className="text-emerald-300"
                                        />
                                    ) : (
                                        <X
                                            size={14}
                                            className="text-white/80"
                                        />
                                    )}

                                    <span
                                        className={`text-[11px] ${
                                            hasLowercase
                                                ? "text-emerald-200"
                                                : "text-white/90"
                                        }`}
                                    >
                                        At least one lowercase letter (a-z)
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {hasMinLength ? (
                                        <Check
                                            size={14}
                                            className="text-emerald-300"
                                        />
                                    ) : (
                                        <X
                                            size={14}
                                            className="text-white/80"
                                        />
                                    )}

                                    <span
                                        className={`text-[11px] ${
                                            hasMinLength
                                                ? "text-emerald-200"
                                                : "text-white/90"
                                        }`}
                                    >
                                        Minimum 8 characters length
                                    </span>
                                </div>

                            </div>
                        </div>

                        {/* Register Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#196b4b] text-sm font-bold text-white shadow-md transition duration-200 hover:bg-[#14583e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isLoading ? "Creating account..." : "Register"}

                            {!isLoading && <ArrowRight size={17} />}
                        </button>

                    </form>

                    {/* Divider */}
                    <div className="my-5 flex items-center gap-3">
                        <div className="h-px flex-1 bg-white/40" />

                        <span className="text-xs font-medium text-white/90">
                            OR
                        </span>

                        <div className="h-px flex-1 bg-white/40" />
                    </div>

                    {/* Google Sign Up */}
                    <button
                        type="button"
                        onClick={handleGoogleSignUp}
                        disabled={isGoogleLoading}
                        className="flex h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            className="h-[18px] w-[18px]"
                            aria-hidden="true"
                        >
                            <path
                                fill="#4285F4"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />

                            <path
                                fill="#34A853"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />

                            <path
                                fill="#FBBC05"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />

                            <path
                                fill="#EA4335"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                        </svg>

                        {isGoogleLoading
                            ? "Connecting to Google..."
                            : "Continue with Google"}
                    </button>

                    {/* Login Link */}
                    <div className="mt-6 text-center">
                        <p className="text-xs text-white/90">
                            Already have an account?{" "}

                            <Link
                                href="/signin"
                                className="font-bold text-white underline-offset-4 transition hover:underline"
                            >
                                Login here
                            </Link>
                        </p>
                    </div>

                </div>
            </section>
        </main>
    );
}
