const API_BASE_URL = "http://127.0.0.1:8000";

export interface ActionItem {
    owner: string;
    task: string;
    due_date: string | null;
}

export interface PipelineStep {
    name: string;
    status: string;
    duration_ms?: number;
}

export interface GenerateResponse {
    fileName: string;
    fileSize: string;
    processingTime: number;
    model: string;
    pipeline: PipelineStep[];
    meetingTitle: string;
    meetingSummary: string;
    totalDuration: string | null;
    decisions: string[];
    actionItems: ActionItem[];
}

export async function generateMOM(
    file?: File,
    text?: string
): Promise<GenerateResponse> {

    const formData = new FormData();

    if (file) {
        formData.append("file", file);
    }

    if (text && text.trim().length > 0) {
        formData.append("text", text);
    }

    const response = await fetch(
        `${API_BASE_URL}/generate/`,
        {
            method: "POST",
            body: formData,
        }
    );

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