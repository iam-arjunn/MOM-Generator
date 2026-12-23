export type HistoryStorageMode = "indexeddb" | "supabase";

export interface AISettings {
    apiKey: string;
    model: string;
    historyStorageMode: HistoryStorageMode;
    supabaseUrl: string;
    supabaseAnonKey: string;
    supabaseTable: string;
}

export interface ModelOption {
    id: string;
    label: string;
}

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

export interface HistoryItem {
    id: string;
    savedAt: string;
    createdAt?: string;
    meeting: GenerateResponse;
}
