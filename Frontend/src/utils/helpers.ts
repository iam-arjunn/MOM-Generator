import type { AISettings, GenerateResponse } from "../types/mom.types";

const SETTINGS_KEY = "mom_gemini_settings";

export const DEFAULT_SETTINGS: AISettings = {
    apiKey: "",
    model: "gemini-3.5-flash-lite",
    historyStorageMode: "indexeddb",
    supabaseUrl: "",
    supabaseAnonKey: "",
    supabaseTable: "mom_history",
};

const DEPRECATED_MODELS: Record<string, string> = {
    "gemini-2.5-flash": "gemini-3.5-flash-lite",
    "gemini-2.0-flash": "gemini-3.5-flash-lite",
};

export function loadAISettings(): AISettings {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        const parsed = JSON.parse(raw) as Partial<AISettings>;
        const rawModel = parsed.model?.trim() || DEFAULT_SETTINGS.model;
        return {
            ...DEFAULT_SETTINGS,
            ...parsed,
            apiKey: parsed.apiKey ?? "",
            model: DEPRECATED_MODELS[rawModel] ?? rawModel,
            historyStorageMode:
                parsed.historyStorageMode === "supabase" ? "supabase" : "indexeddb",
            supabaseUrl: parsed.supabaseUrl ?? "",
            supabaseAnonKey: parsed.supabaseAnonKey ?? "",
            supabaseTable: parsed.supabaseTable?.trim() || "mom_history",
        };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function saveAISettings(settings: AISettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function clearAISettings(): void {
    try {
        const existing = loadAISettings();
        saveAISettings({
            ...existing,
            apiKey: "",
        });
    } catch {
        localStorage.removeItem(SETTINGS_KEY);
    }
}

export function meetingToMarkdown(meeting: GenerateResponse): string {
    const decisions =
        meeting.decisions.length > 0
            ? meeting.decisions.map((d) => `- ${d}`).join("\n")
            : "- No key decisions identified.";

    const actions =
        meeting.actionItems.length > 0
            ? meeting.actionItems
                  .map(
                      (a) =>
                          `| ${a.owner} | ${a.task} | ${a.due_date ?? "No Due Date"} |`
                  )
                  .join("\n")
            : "| - | No action items identified. | - |";

    return `# ${meeting.meetingTitle}

- **Model:** ${meeting.model}
- **Duration:** ${meeting.totalDuration ?? "Unknown"}
- **Processing Time:** ${meeting.processingTime.toFixed(2)} s
- **Source File:** ${meeting.fileName} (${meeting.fileSize})

## Executive Summary
${meeting.meetingSummary}

## Key Decisions
${decisions}

## Action Items
| Owner | Task | Due Date |
| :--- | :--- | :--- |
${actions}
`;
}

export function downloadTextFile(
    filename: string,
    content: string,
    mime = "text/plain;charset=utf-8"
): void {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
