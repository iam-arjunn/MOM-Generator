import type { AISettings, GenerateResponse, HistoryItem } from "../types/mom.types";

const SETTINGS_KEY = "mom_gemini_settings";
const HISTORY_KEY = "mom_meeting_history";
const MAX_HISTORY = 15;

export const DEFAULT_SETTINGS: AISettings = {
    apiKey: "",
    model: "gemini-3.5-flash-lite",
};

export function loadAISettings(): AISettings {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        const parsed = JSON.parse(raw) as Partial<AISettings>;
        return {
            apiKey: parsed.apiKey ?? "",
            model: parsed.model || DEFAULT_SETTINGS.model,
        };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function saveAISettings(settings: AISettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function clearAISettings(): void {
    localStorage.removeItem(SETTINGS_KEY);
}

export function loadHistory(): HistoryItem[] {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        return JSON.parse(raw) as HistoryItem[];
    } catch {
        return [];
    }
}

export function saveToHistory(meeting: GenerateResponse): HistoryItem[] {
    const existing = loadHistory();
    const item: HistoryItem = {
        id: `${Date.now()}`,
        savedAt: new Date().toLocaleString(),
        meeting,
    };
    const updated = [item, ...existing].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
}

export function deleteHistoryItem(id: string): HistoryItem[] {
    const updated = loadHistory().filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
}

export function clearHistory(): void {
    localStorage.removeItem(HISTORY_KEY);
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

export function downloadTextFile(filename: string, content: string, mime = "text/plain;charset=utf-8"): void {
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
