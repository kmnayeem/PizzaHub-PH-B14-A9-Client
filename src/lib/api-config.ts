const envApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

export const API_URL = (
    envApiUrl ||
    (process.env.NODE_ENV !== "production" ? "http://localhost:8000" : "")
).replace(/\/+$/, "");
