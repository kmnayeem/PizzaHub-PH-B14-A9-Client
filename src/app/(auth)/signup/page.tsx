
// "use client";

// import React, { useState } from "react";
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
// // import { signIn, signUp } from "@/lib/auth-client";

// export default function SignUpPage() {
//     const router = useRouter();

//     const [showPassword, setShowPassword] = useState(false);
//     const [isLoading, setIsLoading] = useState(false);
//     const [isGoogleLoading, setIsGoogleLoading] = useState(false);
//     const [password, setPassword] = useState("");

//     const hasUppercase = /[A-Z]/.test(password);
//     const hasLowercase = /[a-z]/.test(password);
//     const hasMinLength = password.length >= 8;

//     // Email Sign Up
//     const handleSubmit = async (
//         e: React.FormEvent<HTMLFormElement>
//     ) => {
//         e.preventDefault();

//         if (isLoading) return;

//         const formData = new FormData(e.currentTarget);

//         const name = (formData.get("name") as string).trim();
//         const email = (formData.get("email") as string).trim();
//         const image = (formData.get("image") as string).trim();

//         if (!hasUppercase || !hasLowercase || !hasMinLength) {
//             toast.error("Please meet all password requirements.", {
//                 id: "signup-validation-error",
//             });
//             return;
//         }

//         if (image) {
//             try {
//                 const parsedUrl = new URL(image);

//                 if (
//                     parsedUrl.protocol !== "https:" &&
//                     parsedUrl.protocol !== "http:"
//                 ) {
//                     toast.error("Please enter a valid profile photo URL.");
//                     return;
//                 }
//             } catch {
//                 toast.error("Please enter a valid profile photo URL.");
//                 return;
//             }
//         }

//         try {
//             setIsLoading(true);

//             const { error } = await signUp.email({
//                 name,
//                 email,
//                 password,
//                 image: image || undefined,
//                 callbackURL: "/dashboard",
//             });

//             if (error) {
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

//             toast.error(
//                 "Unable to create your account. Please try again.",
//                 { id: "signup-error" }
//             );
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

//             toast.error(
//                 "Unable to sign up with Google. Please try again.",
//                 { id: "google-signup-error" }
//             );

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
//         <main className="flex min-h-screen items-center justify-center bg-[#f4f8f3] px-4 py-8 sm:px-6">

//             {/* Elevated Sign Up Card */}
//             <section className="relative isolate my-auto w-full max-w-[460px] overflow-hidden rounded-[26px] border border-white/30 shadow-[0_20px_60px_rgba(20,60,40,0.18)] sm:rounded-[30px]">

//                 {/* Background Image Inside Card */}
//                 <div className="absolute inset-0 -z-20">
//                     <Image
//                         src={signBackground}
//                         alt="Shomilora signup background"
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
//                             aria-label="Go to Shomilora homepage"
//                             className="transition hover:opacity-80"
//                         >
//                             <Image
//                                 src={logo}
//                                 alt="Shomilora Logo"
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
//                             Join the community and start driving social change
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
//                                 <UserRound size={17} className={iconClass} />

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
//                                 <Mail size={17} className={iconClass} />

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

//                         {/* Profile Photo URL */}
//                         <div>
//                             <label
//                                 htmlFor="image"
//                                 className="mb-1.5 block text-xs font-semibold text-white"
//                             >
//                                 Profile Photo URL
//                             </label>

//                             <div className={inputContainerClass}>
//                                 <ImageIcon size={17} className={iconClass} />

//                                 <input
//                                     id="image"
//                                     name="image"
//                                     type="url"
//                                     placeholder="https://images.unsplash.com/..."
//                                     autoComplete="url"
//                                     className={inputClass}
//                                 />
//                             </div>

//                             <p className="mt-1.5 text-[11px] text-white/80">
//                                 Optional: Leave empty for default avatar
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
//                                 <Lock size={17} className={iconClass} />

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
//                                         <Check size={14} className="text-emerald-300" />
//                                     ) : (
//                                         <X size={14} className="text-white/80" />
//                                     )}

//                                     <span className={`text-[11px] ${
//                                         hasUppercase
//                                             ? "text-emerald-200"
//                                             : "text-white/90"
//                                     }`}>
//                                         At least one uppercase letter (A-Z)
//                                     </span>
//                                 </div>

//                                 <div className="flex items-center gap-2">
//                                     {hasLowercase ? (
//                                         <Check size={14} className="text-emerald-300" />
//                                     ) : (
//                                         <X size={14} className="text-white/80" />
//                                     )}

//                                     <span className={`text-[11px] ${
//                                         hasLowercase
//                                             ? "text-emerald-200"
//                                             : "text-white/90"
//                                     }`}>
//                                         At least one lowercase letter (a-z)
//                                     </span>
//                                 </div>

//                                 <div className="flex items-center gap-2">
//                                     {hasMinLength ? (
//                                         <Check size={14} className="text-emerald-300" />
//                                     ) : (
//                                         <X size={14} className="text-white/80" />
//                                     )}

//                                     <span className={`text-[11px] ${
//                                         hasMinLength
//                                             ? "text-emerald-200"
//                                             : "text-white/90"
//                                     }`}>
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

import React, { useState } from "react";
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
// import { signIn, signUp } from "@/lib/auth-client";

export default function SignUpPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [password, setPassword] = useState("");

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasMinLength = password.length >= 8;

    // Email Sign Up
    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (isLoading) return;

        const formData = new FormData(e.currentTarget);

        const name = (formData.get("name") as string).trim();
        const email = (formData.get("email") as string).trim();
        const image = (formData.get("image") as string).trim();

        if (!hasUppercase || !hasLowercase || !hasMinLength) {
            toast.error("Please meet all password requirements.", {
                id: "signup-validation-error",
            });
            return;
        }

        if (image) {
            try {
                const parsedUrl = new URL(image);

                if (
                    parsedUrl.protocol !== "https:" &&
                    parsedUrl.protocol !== "http:"
                ) {
                    toast.error("Please enter a valid profile photo URL.");
                    return;
                }
            } catch {
                toast.error("Please enter a valid profile photo URL.");
                return;
            }
        }

        try {
            setIsLoading(true);

            const { error } = await signUp.email({
                name,
                email,
                password,
                image: image || undefined,
                callbackURL: "/dashboard",
            });

            if (error) {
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

            toast.error(
                "Unable to create your account. Please try again.",
                { id: "signup-error" }
            );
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

            toast.error(
                "Unable to sign up with Google. Please try again.",
                { id: "google-signup-error" }
            );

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
                        alt="Shomilora signup background"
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
                            aria-label="Go to Shomilora homepage"
                            className="transition hover:opacity-80"
                        >
                            <Image
                                src={logo}
                                alt="Shomilora Logo"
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
                            Join the community and start driving social change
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
                                <UserRound size={17} className={iconClass} />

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
                                <Mail size={17} className={iconClass} />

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

                        {/* Profile Photo URL */}
                        <div>
                            <label
                                htmlFor="image"
                                className="mb-1.5 block text-xs font-semibold text-white"
                            >
                                Profile Photo URL
                            </label>

                            <div className={inputContainerClass}>
                                <ImageIcon size={17} className={iconClass} />

                                <input
                                    id="image"
                                    name="image"
                                    type="url"
                                    placeholder="https://images.unsplash.com/..."
                                    autoComplete="url"
                                    className={inputClass}
                                />
                            </div>

                            <p className="mt-1.5 text-[11px] text-white/80">
                                Optional: Leave empty for default avatar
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
                                <Lock size={17} className={iconClass} />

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
                                        <Check size={14} className="text-emerald-300" />
                                    ) : (
                                        <X size={14} className="text-white/80" />
                                    )}

                                    <span className={`text-[11px] ${
                                        hasUppercase
                                            ? "text-emerald-200"
                                            : "text-white/90"
                                    }`}>
                                        At least one uppercase letter (A-Z)
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {hasLowercase ? (
                                        <Check size={14} className="text-emerald-300" />
                                    ) : (
                                        <X size={14} className="text-white/80" />
                                    )}

                                    <span className={`text-[11px] ${
                                        hasLowercase
                                            ? "text-emerald-200"
                                            : "text-white/90"
                                    }`}>
                                        At least one lowercase letter (a-z)
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {hasMinLength ? (
                                        <Check size={14} className="text-emerald-300" />
                                    ) : (
                                        <X size={14} className="text-white/80" />
                                    )}

                                    <span className={`text-[11px] ${
                                        hasMinLength
                                            ? "text-emerald-200"
                                            : "text-white/90"
                                    }`}>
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

