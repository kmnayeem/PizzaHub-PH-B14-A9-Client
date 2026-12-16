import { getTokenFromClient } from "./getTokenFromClient";

export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export class ApiError extends Error {
    status: number;
    code?: string;

    constructor(message: string, status: number, code?: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }
}

type ApiFetchOptions = {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
    signal?: AbortSignal;
    cache?: RequestCache;
};

export async function apiFetch<T = any>(
    path: string,
    options: ApiFetchOptions = {}
): Promise<T> {
    const { method = "GET", body, headers = {}, ...rest } = options;
    const isFormData =
        typeof FormData !== "undefined" && body instanceof FormData;

    const finalHeaders: Record<string, string> = { ...headers };

    if (
        typeof window !== "undefined" &&
        !finalHeaders["Authorization"] &&
        !finalHeaders["authorization"]
    ) {
        const token = await getTokenFromClient();
        if (token) {
            finalHeaders["Authorization"] = `Bearer ${token}`;
        }
    }

    if (body !== undefined && !isFormData && !finalHeaders["Content-Type"]) {
        finalHeaders["Content-Type"] = "application/json";
    }

    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            credentials: "include",
            headers: finalHeaders,
            body:
                body === undefined
                    ? undefined
                    : isFormData
                      ? (body as FormData)
                      : JSON.stringify(body),
            cache: "no-store",
            ...rest,
        });
    } catch {
        throw new ApiError(
            "Unable to reach the PizzaHub server. Please check your connection and try again.",
            0,
            "NETWORK_ERROR"
        );
    }

    const text = await response.text();
    let data: any = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { message: text.slice(0, 300) };
        }
    }

    if (!response.ok || data?.success === false) {
        throw new ApiError(
            data?.message || `Request failed with status ${response.status}.`,
            response.status,
            data?.code
        );
    }

    return data as T;
}

export const api = {
    get<T = any>(path: string, signal?: AbortSignal) {
        return apiFetch<T>(path, { method: "GET", signal });
    },
    post<T = any>(path: string, body?: unknown) {
        return apiFetch<T>(path, { method: "POST", body });
    },
    patch<T = any>(path: string, body?: unknown) {
        return apiFetch<T>(path, { method: "PATCH", body });
    },
    delete<T = any>(path: string) {
        return apiFetch<T>(path, { method: "DELETE" });
    },
};

export function uploadImage(file: File) {
    const formData = new FormData();
    formData.append("image", file);
    return apiFetch<{ success: true; url: string }>("/api/upload", {
        method: "POST",
        body: formData,
    });
}

export function buildQuery(
    params: Record<string, string | number | undefined | null>
) {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && String(value) !== "") {
            search.set(key, String(value));
        }
    }

    const query = search.toString();
    return query ? `?${query}` : "";
}
