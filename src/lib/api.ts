
import { API_URL } from "./api-config";
import { getTokenFromClient } from "./getTokenFromClient";

export { API_URL };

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

export async function apiFetch<T = unknown>(
    path: string,
    options: ApiFetchOptions = {}
): Promise<T> {
    const {
        method = "GET",
        body,
        headers = {},
        ...rest
    } = options;

    if (!API_URL) {
        throw new ApiError(
            "API configuration is missing. Set NEXT_PUBLIC_API_URL.",
            0,
            "API_URL_MISSING"
        );
    }

    const isFormData =
        typeof FormData !== "undefined" && body instanceof FormData;

    const finalHeaders: Record<string, string> = { ...headers };

    if (
        typeof window !== "undefined" &&
        !finalHeaders.Authorization &&
        !finalHeaders.authorization
    ) {
        const token = await getTokenFromClient();

        if (token) {
            finalHeaders.Authorization = `Bearer ${token}`;
        }
    }

    if (
        body !== undefined &&
        !isFormData &&
        !finalHeaders["Content-Type"] &&
        !finalHeaders["content-type"]
    ) {
        finalHeaders["Content-Type"] = "application/json";
    }

    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            ...rest,
            method,
            credentials: "include",
            headers: finalHeaders,
            body:
                body === undefined
                    ? undefined
                    : isFormData
                      ? body
                      : JSON.stringify(body),
            cache: "no-store",
        });
    } catch {
        throw new ApiError(
            "Unable to reach the PizzaHub server. Please check your connection and try again.",
            0,
            "NETWORK_ERROR"
        );
    }

    const text = await response.text();
    let data: unknown = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { message: text.slice(0, 300) };
        }
    }

    const result = data as {
        success?: boolean;
        message?: string;
        code?: string;
    } | null;

    if (!response.ok || result?.success === false) {
        throw new ApiError(
            result?.message ||
                `Request failed with status ${response.status}.`,
            response.status,
            result?.code
        );
    }

    return data as T;
}

export const api = {
    get<T = unknown>(path: string, signal?: AbortSignal) {
        return apiFetch<T>(path, { method: "GET", signal });
    },

    post<T = unknown>(path: string, body?: unknown) {
        return apiFetch<T>(path, { method: "POST", body });
    },

    patch<T = unknown>(path: string, body?: unknown) {
        return apiFetch<T>(path, { method: "PATCH", body });
    },

    delete<T = unknown>(path: string) {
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
