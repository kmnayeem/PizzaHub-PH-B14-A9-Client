// import { betterAuth } from "better-auth";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const client = new MongoClient(process.env.MONGO_URI as string);
// const db = client.db("pizzaHub");

// export const auth = betterAuth({
//     emailAndPassword: { 
//     enabled: true, 
//     autoSignIn: false,
//   },
//   socialProviders: { 
//     google: { 
//       clientId: process.env.GOOGLE_CLIENT_ID as string, 
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
//     }, 
//   },
//   user: {
//   additionalFields: {
//     role: {
//       type: ["ustomer", "vendor", "admin"],
//    required: true,
//    input: true,
//     },
//   },
// },

//   database: mongodbAdapter(db, {
//     client,
//   }),
// });



import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGO_URI as string);
const db = client.db("pizzaHub");

export const auth = betterAuth({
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
                required: true,
                defaultValue: "customer",
                input: true,
            },
        },
    },

    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const requestedRole = user.role;

                    const safeRole =
                        requestedRole === "vendor"
                            ? "vendor"
                            : "customer";

                    return {
                        data: {
                            ...user,
                            role: safeRole,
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
