
"use client";

import React, { useRef, useState } from "react";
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
} from "lucide-react";

import logo from "@/assets/PageLogo.png";
import signBackground from "@/assets/for_login_signup_page.jpg";
import { signIn, signUp } from "@/lib/auth-client";

type UploadResponse = {
    success?: boolean;
    url?: string;
    message?: string;
};

export default function SignUpPage() {
    const router = useRouter();

    const imageInputRef = useRef<HTMLInputElement>(null);

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [password, setPassword] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasMinLength = password.length >= 8;

    // Email Sign Up
    const handleSubmit = async (
        e: React.SyntheticEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (isLoading) return;

        const formData = new FormData(e.currentTarget);

        const nameValue = formData.get("name");
        const emailValue = formData.get("email");
        const imageFile = formData.get("image");
        const passwordValue = formData.get("password");

        const name =
            typeof nameValue === "string" ? nameValue.trim() : "";

        const email =
            typeof emailValue === "string" ? emailValue.trim() : "";

        const passwordValueString =
            typeof passwordValue === "string" ? passwordValue : "";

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

        // Validate selected image
        if (imageFile instanceof File && imageFile.size > 0) {
            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp",
            ];

            if (!allowedTypes.includes(imageFile.type)) {
                toast.error(
                    "Only JPG, PNG and WEBP images are allowed."
                );
                return;
            }

            if (imageFile.size > 5 * 1024 * 1024) {
                toast.error(
                    "Image size must be less than 5 MB."
                );
                return;
            }
        }

        try {
            setIsLoading(true);

            let imageUrl: string | undefined;

            // Upload Profile Photo to ImgBB
            if (
                imageFile instanceof File &&
                imageFile.size > 0
            ) {
                const uploadData = new FormData();

                uploadData.append("image", imageFile);

                const uploadResponse = await fetch("/api/upload", {
                    method: "POST",
                    body: uploadData,
                });

                // Read response as text first
                const responseText = await uploadResponse.text();

                let uploadResult: UploadResponse;

                // Convert response to JSON
                try {
                    uploadResult = JSON.parse(responseText) as UploadResponse;
                } catch {
                    console.error("Invalid Upload API Response:", {
                        status: uploadResponse.status,
                        contentType: uploadResponse.headers.get(
                            "content-type"
                        ),
                        response: responseText.slice(0, 1000),
                    });

                    throw new Error(
                        `Upload API returned an invalid response (HTTP ${uploadResponse.status}). Check your API route location and terminal.`
                    );
                }

                // Check upload result
                if (
                    !uploadResponse.ok ||
                    !uploadResult.success ||
                    !uploadResult.url
                ) {
                    console.error("Image Upload Failed:", uploadResult);

                    toast.error(
                        uploadResult.message ||
                            "Profile photo upload failed.",
                        { id: "image-upload-error" }
                    );

                    return;
                }

                imageUrl = uploadResult.url;
            }

            // Create Account with Better Auth
            const { error } = await signUp.email({
                name,
                email,
                password: passwordValueString,
                image: imageUrl,
                callbackURL: "/dashboard",
            });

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

                                {/* Choose File Button */}
                                <button
                                    type="button"
                                    onClick={() =>
                                        imageInputRef.current?.click()
                                    }
                                    className="inline-flex h-[30px] shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/20 px-3 text-xs font-semibold text-white transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                                >
                                    Choose File
                                </button>

                                {/* Selected File Name */}
                                <span
                                    className="ml-3 min-w-0 flex-1 truncate text-xs text-white/80"
                                    title={selectedImage?.name || "No file chosen"}
                                >
                                    {selectedImage
                                        ? selectedImage.name
                                        : "No file chosen"}
                                </span>

                                {/* Hidden File Input */}
                                <input
                                    ref={imageInputRef}
                                    id="image"
                                    name="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="sr-only"
                                    aria-label="Choose profile photo"
                                    onChange={(e) => {
                                        setSelectedImage(
                                            e.target.files?.[0] || null
                                        );
                                    }}
                                />
                            </div>

                            <p className="mt-1.5 text-[11px] text-white/80">
                                Optional: JPG, PNG or WEBP (Maximum 5 MB)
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
// } from "lucide-react";
// import { signIn, signUp } from "@/lib/auth-client";
// import logo from "@/assets/PageLogo.png";
// import signBackground from "@/assets/for_login_signup_page.jpg";

// export default function SignUpPage() {
//     const router = useRouter();
//     const fileInputRef = useRef<HTMLInputElement>(null);

//     const [name, setName] = useState("");
//     const [email, setEmail] = useState("");
//     const [password, setPassword] = useState("");
//     const [image, setImage] = useState<File | null>(null);
//     const [showPassword, setShowPassword] = useState(false);
//     const [loading, setLoading] = useState(false);
//     const [googleLoading, setGoogleLoading] = useState(false);

//     const handleSubmit = async (
//         event: React.FormEvent<HTMLFormElement>
//     ) => {
//         event.preventDefault();

//         if (!name.trim()) {
//             toast.error("Please enter your name.");
//             return;
//         }

//         if (!email.trim()) {
//             toast.error("Please enter your email.");
//             return;
//         }

//         if (password.length < 8) {
//             toast.error("Password must be at least 8 characters long.");
//             return;
//         }

//         if (!/[A-Z]/.test(password)) {
//             toast.error(
//                 "Password must contain at least one uppercase letter."
//             );
//             return;
//         }

//         if (!/[a-z]/.test(password)) {
//             toast.error(
//                 "Password must contain at least one lowercase letter."
//             );
//             return;
//         }

//         if (
//             image &&
//             !["image/jpeg", "image/png", "image/webp"].includes(image.type)
//         ) {
//             toast.error("Please select a JPG, PNG, or WEBP image.");
//             return;
//         }

//         if (image && image.size > 5 * 1024 * 1024) {
//             toast.error("Profile image must be smaller than 5 MB.");
//             return;
//         }

//         setLoading(true);

//         try {
//             let imageUrl: string | undefined;

//             // Upload the optional profile image to the Express backend.
//             if (image) {
//                 const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL;

//                 if (!serverUrl) {
//                     throw new Error(
//                         "Backend server URL is missing. Check your frontend .env file."
//                     );
//                 }

//                 const uploadData = new FormData();
//                 uploadData.append("image", image);

//                 const uploadResponse = await fetch(
//                     `${serverUrl.replace(/\/$/, "")}/upload`,
//                     {
//                         method: "POST",
//                         body: uploadData,
//                     }
//                 );

//                 const uploadResult = await uploadResponse.json();

//                 if (!uploadResponse.ok || !uploadResult.success) {
//                     throw new Error(
//                         uploadResult.message || "Profile image upload failed."
//                     );
//                 }

//                 imageUrl = uploadResult.url;
//             }

//             // Create the account with Better Auth.
//             const result = await signUp.email({
//                 name: name.trim(),
//                 email: email.trim(),
//                 password,
//                 ...(imageUrl ? { image: imageUrl } : {}),
//                 callbackURL: "/dashboard",
//             });

//             if (result.error) {
//                 throw new Error(
//                     result.error.message || "Unable to create your account."
//                 );
//             }

//             toast.success("Account created successfully!");
//             router.push("/dashboard");
//             router.refresh();
//         } catch (error: unknown) {
//             const message =
//                 error instanceof Error
//                     ? error.message
//                     : "Something went wrong. Please try again.";

//             toast.error(message);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleGoogleSignUp = async () => {
//         setGoogleLoading(true);

//         try {
//             const result = await signIn.social({
//                 provider: "google",
//                 callbackURL: "/dashboard",
//             });

//             if (result?.error) {
//                 throw new Error(
//                     result.error.message || "Google sign-up failed."
//                 );
//             }
//         } catch (error: unknown) {
//             const message =
//                 error instanceof Error
//                     ? error.message
//                     : "Unable to sign up with Google.";

//             toast.error(message);
//             setGoogleLoading(false);
//         }
//     };

//     return (
//         <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
//             <Image
//                 src={signBackground}
//                 alt="Pizza background"
//                 fill
//                 priority
//                 sizes="100vw"
//                 className="object-cover"
//             />

//             <div className="absolute inset-0 bg-black/60" />

//             <div className="relative z-10 w-full max-w-md">
//                 <div className="rounded-2xl border border-white/20 bg-card/75 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
//                     <Link
//                         href="/"
//                         className="mb-5 flex justify-center"
//                         aria-label="PizzaHub home"
//                     >
//                         <Image
//                             src={logo}
//                             alt="PizzaHub"
//                             priority
//                             className="h-auto w-36 object-contain"
//                         />
//                     </Link>

//                     <div className="mb-6 text-center">
//                         <h1 className="text-3xl font-bold text-heading">
//                             Create Account
//                         </h1>

//                         <p className="mt-2 text-sm text-foreground">
//                             Join PizzaHub and enjoy your favorite pizza.
//                         </p>
//                     </div>

//                     <form onSubmit={handleSubmit} className="space-y-4">
//                         <div>
//                             <label
//                                 htmlFor="name"
//                                 className="mb-1.5 block text-sm font-medium text-foreground"
//                             >
//                                 Full Name
//                             </label>

//                             <div className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/10 px-3 py-3 backdrop-blur-sm">
//                                 <UserRound
//                                     size={18}
//                                     className="shrink-0 text-foreground"
//                                 />

//                                 <input
//                                     id="name"
//                                     name="name"
//                                     type="text"
//                                     autoComplete="name"
//                                     placeholder="Enter your full name"
//                                     value={name}
//                                     onChange={(e) => setName(e.target.value)}
//                                     required
//                                     className="w-full bg-transparent text-foreground outline-none placeholder:text-foreground/60"
//                                 />
//                             </div>
//                         </div>

//                         <div>
//                             <label
//                                 htmlFor="email"
//                                 className="mb-1.5 block text-sm font-medium text-foreground"
//                             >
//                                 Email Address
//                             </label>

//                             <div className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/10 px-3 py-3 backdrop-blur-sm">
//                                 <Mail
//                                     size={18}
//                                     className="shrink-0 text-foreground"
//                                 />

//                                 <input
//                                     id="email"
//                                     name="email"
//                                     type="email"
//                                     autoComplete="email"
//                                     placeholder="Enter your email"
//                                     value={email}
//                                     onChange={(e) => setEmail(e.target.value)}
//                                     required
//                                     className="w-full bg-transparent text-foreground outline-none placeholder:text-foreground/60"
//                                 />
//                             </div>
//                         </div>

//                         <div>
//                             <label
//                                 htmlFor="password"
//                                 className="mb-1.5 block text-sm font-medium text-foreground"
//                             >
//                                 Password
//                             </label>

//                             <div className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/10 px-3 py-3 backdrop-blur-sm">
//                                 <Lock
//                                     size={18}
//                                     className="shrink-0 text-foreground"
//                                 />

//                                 <input
//                                     id="password"
//                                     name="password"
//                                     type={showPassword ? "text" : "password"}
//                                     autoComplete="new-password"
//                                     placeholder="Create a password"
//                                     value={password}
//                                     onChange={(e) =>
//                                         setPassword(e.target.value)
//                                     }
//                                     required
//                                     className="w-full bg-transparent text-foreground outline-none placeholder:text-foreground/60"
//                                 />

//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         setShowPassword((previous) => !previous)
//                                     }
//                                     className="shrink-0 text-foreground"
//                                     aria-label={
//                                         showPassword
//                                             ? "Hide password"
//                                             : "Show password"
//                                     }
//                                 >
//                                     {showPassword ? (
//                                         <EyeOff size={18} />
//                                     ) : (
//                                         <Eye size={18} />
//                                     )}
//                                 </button>
//                             </div>

//                             <p className="mt-1.5 text-xs text-foreground/70">
//                                 At least 8 characters, including uppercase and
//                                 lowercase letters.
//                             </p>
//                         </div>

//                         <div>
//                             <label
//                                 htmlFor="image"
//                                 className="mb-1.5 block text-sm font-medium text-foreground"
//                             >
//                                 Profile Photo{" "}
//                                 <span className="font-normal opacity-70">
//                                     (Optional)
//                                 </span>
//                             </label>

//                             <div className="flex min-w-0 items-center rounded-lg border border-white/20 bg-white/10 px-3 py-3 backdrop-blur-sm">
//                                 <ImageIcon
//                                     size={18}
//                                     className="mr-3 shrink-0 text-foreground"
//                                 />

//                                 <button
//                                     type="button"
//                                     onClick={() => fileInputRef.current?.click()}
//                                     className="shrink-0 rounded-md border border-white/30 bg-white/10 px-3 py-1.5 text-sm text-foreground transition hover:bg-white/20"
//                                 >
//                                     Choose File
//                                 </button>

//                                 <span
//                                     className="ml-3 min-w-0 truncate text-sm text-foreground/80"
//                                     title={image?.name || "No file chosen"}
//                                 >
//                                     {image?.name || "No file chosen"}
//                                 </span>

//                                 <input
//                                     ref={fileInputRef}
//                                     id="image"
//                                     name="image"
//                                     type="file"
//                                     accept="image/jpeg,image/png,image/webp"
//                                     className="hidden"
//                                     onChange={(e) =>
//                                         setImage(e.target.files?.[0] ?? null)
//                                     }
//                                 />
//                             </div>

//                             <p className="mt-1.5 text-xs text-foreground/70">
//                                 JPG, PNG or WEBP. Maximum size 5 MB.
//                             </p>
//                         </div>

//                         <button
//                             type="submit"
//                             disabled={loading || googleLoading}
//                             className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {loading
//                                 ? "Creating account..."
//                                 : "Create Account"}

//                             {!loading && <ArrowRight size={18} />}
//                         </button>
//                     </form>

//                     <div className="my-5 flex items-center gap-3">
//                         <div className="h-px flex-1 bg-border" />
//                         <span className="text-xs text-foreground/70">
//                             OR CONTINUE WITH
//                         </span>
//                         <div className="h-px flex-1 bg-border" />
//                     </div>

//                     <button
//                         type="button"
//                         onClick={handleGoogleSignUp}
//                         disabled={loading || googleLoading}
//                         className="flex w-full items-center justify-center gap-3 rounded-lg border border-border bg-card px-4 py-3 font-medium text-foreground transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                         <svg
//                             aria-hidden="true"
//                             width="19"
//                             height="19"
//                             viewBox="0 0 48 48"
//                         >
//                             <path
//                                 fill="#EA4335"
//                                 d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
//                             />
//                             <path
//                                 fill="#4285F4"
//                                 d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.92 46.98 31.76 46.98 24.55Z"
//                             />
//                             <path
//                                 fill="#FBBC05"
//                                 d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
//                             />
//                             <path
//                                 fill="#34A853"
//                                 d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
//                             />
//                         </svg>

//                         {googleLoading
//                             ? "Connecting to Google..."
//                             : "Continue with Google"}
//                     </button>

//                     <p className="mt-6 text-center text-sm text-foreground">
//                         Already have an account?{" "}
//                         <Link
//                             href="/signin"
//                             className="font-semibold text-primary hover:underline"
//                         >
//                             Sign In
//                         </Link>
//                     </p>
//                 </div>
//             </div>
//         </main>
//     );
// }
