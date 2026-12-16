import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { API_URL } from "./api-config";

export { API_URL };

export const authClient = createAuthClient({
    baseURL: API_URL,
    plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;

export default authClient;
