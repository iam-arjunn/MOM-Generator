import type { GenerateResponse } from "../types/mom.types";
import { loadAISettings } from "../utils/helpers";

export type { ActionItem, PipelineStep, GenerateResponse } from "../types/mom.types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function generateMOM(
    file?: File,
    text?: string
): Promise<GenerateResponse> {
    const { apiKey, model } = loadAISettings();

    if (!apiKey.trim()) {
        throw new Error("Please configure your Gemini API key in Settings before generating.");
    }

    const formData = new FormData();

    if (file) {
        formData.append("file", file);
    }

    if (text && text.trim().length > 0) {
        formData.append("text", text);
    }

    const response = await fetch(`${API_BASE_URL}/generate/`, {
        method: "POST",
        headers: {
            "X-Gemini-Api-Key": apiKey.trim(),
            "X-Gemini-Model": model,
        },
        body: formData,
    });

    if (!response.ok) {
        let errorMessage = "Failed to generate meeting minutes.";
        try {
            const error = await response.json();
            errorMessage =
                error.detail?.message ??
                error.detail ??
                errorMessage;
        } catch {
            // Ignore JSON parsing errors
        }
        throw new Error(errorMessage);
    }

    return await response.json();
}
