import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || "";
const dbName = process.env.MONGODB_DB_NAME || "pizzaHub";

const client = new MongoClient(mongoUri);
const db = client.db(dbName);

export const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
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

export default auth;
