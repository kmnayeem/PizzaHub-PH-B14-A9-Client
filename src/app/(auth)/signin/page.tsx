
// "use client";

// import React, { Suspense, useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter, useSearchParams } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//     Mail,
//     Lock,
//     Eye,
//     EyeOff,
//     ArrowRight,
// } from "lucide-react";

// import logo from "@/assets/PageLogo.png";
// import signBackground from "@/assets/for_login_signup_page.jpg";
// // import { signIn } from "@/lib/auth-client";

// function SignInForm() {
//     const router = useRouter();
//     const searchParams = useSearchParams();

//     const [showPassword, setShowPassword] = useState(false);
//     const [isLoading, setIsLoading] = useState(false);
//     const [isGoogleLoading, setIsGoogleLoading] = useState(false);

//     const inputContainerClass =
//         "flex h-[46px] items-center rounded-xl border border-white/30 bg-white/10 px-3.5 shadow-sm backdrop-blur-sm transition focus-within:border-white/60 focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-white/20";

//     const inputClass =
//         "h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-white/60";

//     const iconClass = "mr-3 shrink-0 text-white/80";

//     // Handle Authentication Redirect
//     useEffect(() => {
//         if (searchParams.get("error") === "auth_required") {
//             toast.error("Please sign in to continue.", {
//                 id: "auth-required",
//                 duration: 1500,
//             });

//             router.replace("/signin");
//         }
//     }, [searchParams, router]);

//     // Email Sign In
//     const handleSubmit = async (
//         e: React.SyntheticEvent<HTMLFormElement>
//     ) => {
//         e.preventDefault();

//         if (isLoading) return;

//         const formData = new FormData(e.currentTarget);
//         const email = (formData.get("email") as string).trim();
//         const password = formData.get("password") as string;

//         try {
//             setIsLoading(true);

//             const { error } = await signIn.email({
//                 email,
//                 password,
//                 callbackURL: "/",
//             });

//             if (error) {
//                 toast.error(error.message || "Sign in failed.", {
//                     id: "signin-error",
//                 });
//                 return;
//             }

//             toast.success("Successfully signed in!", {
//                 id: "signin-success",
//             });

//             router.push("/");
//             router.refresh();
//         } catch (error) {
//             console.error("Email Sign In Error:", error);

//             toast.error("Unable to sign in. Please try again.", {
//                 id: "signin-error",
//             });
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // Google Sign In
//     const handleGoogleSignIn = async () => {
//         if (isGoogleLoading) return;

//         try {
//             setIsGoogleLoading(true);

//             const { error } = await signIn.social({
//                 provider: "google",
//                 callbackURL: "/",
//                 errorCallbackURL: "/signin",
//             });

//             if (error) {
//                 console.error("Google Sign In Error:", error);

//                 toast.error(
//                     error.message || "Google sign in failed.",
//                     { id: "google-signin-error" }
//                 );

//                 setIsGoogleLoading(false);
//             }
//         } catch (error) {
//             console.error("Google Sign In Error:", error);

//             toast.error(
//                 "Unable to sign in with Google. Please try again.",
//                 { id: "google-signin-error" }
//             );

//             setIsGoogleLoading(false);
//         }
//     };

//     return (
//         <main className="flex min-h-screen items-center justify-center bg-[#f4f8f3] px-4 py-8">

//             {/* Elevated Sign In Card */}
//             <div className="relative isolate w-full max-w-[460px] overflow-hidden rounded-[28px] border border-white/30 shadow-[0_20px_60px_rgba(20,60,40,0.18)] sm:rounded-[32px]">

//                 {/* Background Image Inside Card */}
//                 <div className="absolute inset-0 -z-20">
//                     <Image
//                         src={signBackground}
//                         alt="Shomilora sign in background"
//                         fill
//                         priority
//                         sizes="(max-width: 500px) 100vw, 460px"
//                         className="object-cover"
//                     />
//                 </div>

//                 {/* Dark Overlay */}
//                 <div className="absolute inset-0 -z-10 bg-black/60" />

//                 {/* Card Content */}
//                 <div className="relative px-6 py-10 sm:px-10 sm:py-12">

//                     {/* Centered Logo */}
//                     <div className="mb-6 flex justify-center">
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
//                                 className="h-auto w-[125px] object-contain sm:w-[140px]"
//                             />
//                         </Link>
//                     </div>

//                     {/* Heading */}
//                     <div className="mb-8 text-center">
//                         <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-[34px]">
//                             Welcome Back!
//                         </h1>

//                         <p className="mt-2 text-sm leading-6 text-white/80">
//                             Sign in to organize and join community drives
//                         </p>
//                     </div>

//                     {/* Sign In Form */}
//                     <form
//                         onSubmit={handleSubmit}
//                         className="space-y-4"
//                     >

//                         {/* Email */}
//                         <div>
//                             <label
//                                 htmlFor="email"
//                                 className="mb-2 block text-sm font-semibold text-white"
//                             >
//                                 Email
//                             </label>

//                             <div className={inputContainerClass}>
//                                 <Mail
//                                     size={17}
//                                     className={iconClass}
//                                 />

//                                 <input
//                                     id="email"
//                                     type="email"
//                                     name="email"
//                                     placeholder="name@example.com"
//                                     autoComplete="email"
//                                     required
//                                     className={inputClass}
//                                 />
//                             </div>
//                         </div>

//                         {/* Password */}
//                         <div>
//                             <label
//                                 htmlFor="password"
//                                 className="mb-2 block text-sm font-semibold text-white"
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
//                                     type={showPassword ? "text" : "password"}
//                                     name="password"
//                                     placeholder="Enter your password"
//                                     autoComplete="current-password"
//                                     required
//                                     className={inputClass}
//                                 />

//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         setShowPassword(
//                                             (previous) => !previous
//                                         )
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
//                         </div>

//                         {/* Forgot Password */}
//                         <div className="flex justify-end">
//                             <Link
//                                 href="/forgot-password"
//                                 className="text-xs font-medium text-white/90 transition hover:text-white hover:underline"
//                             >
//                                 Forgot Password?
//                             </Link>
//                         </div>

//                         {/* Login Button */}
//                         <button
//                             type="submit"
//                             disabled={isLoading}
//                             className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#176b4b] text-sm font-bold text-white shadow-md transition hover:bg-[#12583d] disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {isLoading ? "Signing in..." : "Sign In"}

//                             {!isLoading && (
//                                 <ArrowRight size={17} />
//                             )}
//                         </button>
//                     </form>

//                     {/* Divider */}
//                     <div className="my-6 flex items-center gap-3">
//                         <div className="h-px flex-1 bg-white/40" />

//                         <span className="whitespace-nowrap text-xs font-medium text-white/90">
//                             OR CONTINUE WITH
//                         </span>

//                         <div className="h-px flex-1 bg-white/40" />
//                     </div>

//                     {/* Google Sign In */}
//                     <button
//                         type="button"
//                         onClick={handleGoogleSignIn}
//                         disabled={isGoogleLoading}
//                         className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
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

//                     {/* Register Link */}
//                     <div className="mt-7 text-center">
//                         <p className="text-xs text-white/90">
//                             Don&apos;t have an account?{" "}

//                             <Link
//                                 href="/signup"
//                                 className="font-bold text-white underline-offset-4 transition hover:underline"
//                             >
//                                 Register here
//                             </Link>
//                         </p>
//                     </div>
//                 </div>
//             </div>
//         </main>
//     );
// }

// export default function SignInPage() {
//     return (
//         <Suspense
//             fallback={
//                 <div className="flex min-h-screen items-center justify-center bg-[#f4f8f3]">
//                     <p className="text-sm text-gray-500">
//                         Loading...
//                     </p>
//                 </div>
//             }
//         >
//             <SignInForm />
//         </Suspense>
//     );
// }



"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
} from "lucide-react";

import logo from "@/assets/PageLogo.png";
import signBackground from "@/assets/for_login_signup_page.jpg";
// import { signIn } from "@/lib/auth-client";

function SignInForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const inputContainerClass =
        "flex h-[46px] items-center rounded-xl border border-white/30 bg-white/10 px-3.5 shadow-sm backdrop-blur-sm transition focus-within:border-white/60 focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-white/20";

    const inputClass =
        "h-full w-full bg-transparent text-sm text-white outline-none placeholder:text-white/60";

    const iconClass = "mr-3 shrink-0 text-white/80";

    // Handle Authentication Redirect
    useEffect(() => {
        if (searchParams.get("error") === "auth_required") {
            toast.error("Please sign in to continue.", {
                id: "auth-required",
                duration: 1500,
            });

            router.replace("/signin");
        }
    }, [searchParams, router]);

    // Email Sign In
    const handleSubmit = async (
        e: React.SyntheticEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (isLoading) return;

        const formData = new FormData(e.currentTarget);
        const email = (formData.get("email") as string).trim();
        const password = formData.get("password") as string;

        try {
            setIsLoading(true);

            const { error } = await signIn.email({
                email,
                password,
                callbackURL: "/",
            });

            if (error) {
                toast.error(error.message || "Sign in failed.", {
                    id: "signin-error",
                });
                return;
            }

            toast.success("Successfully signed in!", {
                id: "signin-success",
            });

            router.push("/");
            router.refresh();
        } catch (error) {
            console.error("Email Sign In Error:", error);

            toast.error("Unable to sign in. Please try again.", {
                id: "signin-error",
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Google Sign In
    const handleGoogleSignIn = async () => {
        if (isGoogleLoading) return;

        try {
            setIsGoogleLoading(true);

            const { error } = await signIn.social({
                provider: "google",
                callbackURL: "/",
                errorCallbackURL: "/signin",
            });

            if (error) {
                console.error("Google Sign In Error:", error);

                toast.error(
                    error.message || "Google sign in failed.",
                    { id: "google-signin-error" }
                );

                setIsGoogleLoading(false);
            }
        } catch (error) {
            console.error("Google Sign In Error:", error);

            toast.error(
                "Unable to sign in with Google. Please try again.",
                { id: "google-signin-error" }
            );

            setIsGoogleLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-background text-foreground px-4 py-8">

            {/* Elevated Sign In Card */}
            <div className="relative isolate w-full max-w-[460px] overflow-hidden rounded-[28px] border border-white/30 shadow-[0_20px_60px_rgba(20,60,40,0.18)] sm:rounded-[32px]">

                {/* Background Image Inside Card */}
                <div className="absolute inset-0 -z-20">
                    <Image
                        src={signBackground}
                        alt="Shomilora sign in background"
                        fill
                        priority
                        sizes="(max-width: 500px) 100vw, 460px"
                        className="object-cover"
                    />
                </div>

                {/* Dark Overlay */}
                <div className="absolute inset-0 -z-10 bg-black/60" />

                {/* Card Content */}
                <div className="relative px-6 py-10 sm:px-10 sm:py-12">

                    {/* Centered Logo */}
                    <div className="mb-6 flex justify-center">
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
                                className="h-auto w-[125px] object-contain sm:w-[140px]"
                            />
                        </Link>
                    </div>

                    {/* Heading */}
                    <div className="mb-8 text-center">
                        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-[34px]">
                            Welcome Back!
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-white/80">
                            Sign in to organize and join community drives
                        </p>
                    </div>

                    {/* Sign In Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-white"
                            >
                                Email
                            </label>

                            <div className={inputContainerClass}>
                                <Mail
                                    size={17}
                                    className={iconClass}
                                />

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-white"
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
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className={inputClass}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(
                                            (previous) => !previous
                                        )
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
                        </div>

                        {/* Forgot Password */}
                        <div className="flex justify-end">
                            <Link
                                href="/forgot-password"
                                className="text-xs font-medium text-white/90 transition hover:text-white hover:underline"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#176b4b] text-sm font-bold text-white shadow-md transition hover:bg-[#12583d] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isLoading ? "Signing in..." : "Sign In"}

                            {!isLoading && (
                                <ArrowRight size={17} />
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-white/40" />

                        <span className="whitespace-nowrap text-xs font-medium text-white/90">
                            OR CONTINUE WITH
                        </span>

                        <div className="h-px flex-1 bg-white/40" />
                    </div>

                    {/* Google Sign In */}
                    <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={isGoogleLoading}
                        className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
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

                    {/* Register Link */}
                    <div className="mt-7 text-center">
                        <p className="text-xs text-white/90">
                            Don&apos;t have an account?{" "}

                            <Link
                                href="/signup"
                                className="font-bold text-white underline-offset-4 transition hover:underline"
                            >
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default function SignInPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
                    <p className="text-sm text-muted">
                        Loading...
                    </p>
                </div>
            }
        >
            <SignInForm />
        </Suspense>
    );
}

