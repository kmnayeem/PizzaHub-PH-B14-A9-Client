import { createAuthClient } from "better-auth/react";

export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export const authClient = createAuthClient({
    baseURL: API_URL,
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;

export default authClient;
