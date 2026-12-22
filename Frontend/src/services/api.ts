import type { GenerateResponse } from "../types/mom.types";
import { loadAISettings } from "../utils/helpers";

export type { ActionItem, PipelineStep, GenerateResponse } from "../types/mom.types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export class AppApiError extends Error {
    public status?: number;
    public errorType?: string;

    constructor(message: string, status?: number, errorType?: string) {
        super(message);
        this.name = "AppApiError";
        this.status = status;
        this.errorType = errorType;
    }
}

export async function testGeminiAPIConnection(
    apiKey: string,
    model: string
): Promise<{
    ok: boolean;
    message: string;
    status?: number;
}> {
    const trimmedKey = apiKey.trim();
    const trimmedModel = model.trim();

    if (!trimmedKey) {
        return { ok: false, message: "Please enter a Gemini API key first." };
    }
    if (!trimmedModel) {
        return { ok: false, message: "Please select a model first." };
    }

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            trimmedModel
        )}:generateContent?key=${encodeURIComponent(trimmedKey)}`;

        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Ping" }] }],
                generationConfig: { maxOutputTokens: 4 },
            }),
        });

        if (res.ok) {
            return {
                ok: true,
                status: res.status,
                message: `API connection successful! Model "${trimmedModel}" is active and ready.`,
            };
        }

        let errMsg = `Gemini API returned HTTP ${res.status}.`;
        try {
            const data = await res.json();
            if (data?.error?.message) {
                errMsg = data.error.message;
            }
        } catch {
            // Keep fallback message
        }

        return { ok: false, status: res.status, message: errMsg };
    } catch (err) {
        return {
            ok: false,
            message:
                err instanceof Error
                    ? `Network error testing API: ${err.message}`
                    : "Network error while contacting Google Gemini API.",
        };
    }
}

export async function generateMOM(
    file?: File,
    text?: string
): Promise<GenerateResponse> {
    const { apiKey, model } = loadAISettings();

    if (!apiKey.trim()) {
        throw new AppApiError(
            "Please configure your Gemini API key in Settings before generating.",
            400,
            "MissingAPIKey"
        );
    }

    const formData = new FormData();

    if (file) {
        formData.append("file", file);
    }

    if (text && text.trim().length > 0) {
        formData.append("text", text);
    }

    let response: Response;
    try {
        response = await fetch(`${API_BASE_URL}/generate/`, {
            method: "POST",
            headers: {
                "X-Gemini-Api-Key": apiKey.trim(),
                "X-Gemini-Model": model,
            },
            body: formData,
        });
    } catch {
        throw new AppApiError(
            `Unable to reach the server at ${API_BASE_URL}. If hosted on Render free tier, it may be waking up—please wait 30–60 seconds and try again.`,
            0,
            "NetworkError"
        );
    }

    if (!response.ok) {
        let errorMessage = `Request failed (HTTP ${response.status}).`;
        let errorType = `HTTP_${response.status}`;
        try {
            const error = await response.json();
            errorMessage =
                error.message ??
                error.detail?.message ??
                (typeof error.detail === "string" ? error.detail : errorMessage);
            errorType = error.error ?? error.detail?.error ?? errorType;
        } catch {
            // Keep fallback message
        }
        throw new AppApiError(errorMessage, response.status, errorType);
    }

    return await response.json();
}
