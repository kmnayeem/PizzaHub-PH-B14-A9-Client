import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

let cachedAuth: ReturnType<typeof createAuth> | null = null;

function createAuth() {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || "";

    if (
        !mongoUri ||
        (!mongoUri.startsWith("mongodb://") &&
            !mongoUri.startsWith("mongodb+srv://"))
    ) {
        throw new Error(
            "Invalid or missing MongoDB connection string. " +
                "Please check MONGODB_URI or MONGO_URI in your .env file."
        );
    }

    const dbName = process.env.MONGODB_DB_NAME || "pizzaHub";
    const client = new MongoClient(mongoUri);
    const db = client.db(dbName);
    const baseURL = (
        process.env.BETTER_AUTH_URL ||
        process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
        (process.env.NODE_ENV !== "production" ? "http://localhost:3000" : "")
    ).replace(/\/$/, "");

    return betterAuth({
        secret: process.env.BETTER_AUTH_SECRET,
        baseURL,
        plugins: [jwt()],
        session: {
            cookieCache: {
                enabled: true,
                strategy: "jwt",
                maxAge: 7 * 24 * 60 * 60,
            },
        },
        emailAndPassword: {
            enabled: true,
            autoSignIn: false,
        },
        socialProviders: {
            google: {
                clientId: process.env.GOOGLE_CLIENT_ID as string,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            },
        },
        user: {
            additionalFields: {
                role: {
                    type: "string",
                    required: false,
                    defaultValue: "customer",
                    input: true,
                },
                premium: {
                    type: "boolean",
                    required: false,
                    defaultValue: false,
                    input: false,
                },
            },
        },
        databaseHooks: {
            user: {
                create: {
                    before: async (user) => {
                        const requestedRole =
                            typeof user.role === "string" ? user.role : "";
                        const safeRole =
                            requestedRole === "vendor" ? "vendor" : "customer";

                        return {
                            data: {
                                ...user,
                                role: safeRole,
                                premium: false,
                            },
                        };
                    },
                },
            },
        },
        database: mongodbAdapter(db, {
            client,
        }),
    });
}

export function getAuth() {
    if (!cachedAuth) {
        cachedAuth = createAuth();
    }
    return cachedAuth;
}

// Lazy wrapper so Next.js build evaluation does not require MONGODB_URI at build time
export const auth = {
    handler(request: Request) {
        return getAuth().handler(request);
    },
    get api() {
        return getAuth().api;
    },
};

export default auth;
