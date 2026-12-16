import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export const authClient = createAuthClient({
    baseURL: API_URL,
    plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;

export default authClient;
