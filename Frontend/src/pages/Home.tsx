import "./Home.css";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import Header from "../components/Header";
import TranscriptInput from "../components/TranscriptInput";
import MeetingSummary from "../components/MeetingSummary";
import AIProcessing from "../components/AIProcessing";
import SettingsModal from "../components/SettingsModal";
import HistoryDrawer from "../components/HistoryDrawer";

import { generateMOM } from "../services/api";
import {
    clearHistoryEntries,
    deleteHistoryEntry,
    importHistoryEntries,
    isSupabaseConfigured,
    listHistory,
    saveHistoryEntry,
    type HistoryStorageConfig,
} from "../services/historyStorage";
import type { AISettings, GenerateResponse, HistoryItem } from "../types/mom.types";
import {
    loadAISettings,
    saveAISettings,
    clearAISettings,
    DEFAULT_SETTINGS,
} from "../utils/helpers";

const Home = () => {
    const [loading, setLoading] = useState(false);
    const [meeting, setMeeting] = useState<GenerateResponse | null>(null);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [aiSettings, setAiSettings] = useState<AISettings>(() => loadAISettings());
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [storageError, setStorageError] = useState<string | null>(null);

    const hasApiKey = Boolean(aiSettings.apiKey.trim());

    const storageConfig = useMemo<HistoryStorageConfig>(
        () => ({
            mode: aiSettings.historyStorageMode,
            supabaseUrl: aiSettings.supabaseUrl,
            supabaseAnonKey: aiSettings.supabaseAnonKey,
            supabaseTable: aiSettings.supabaseTable,
        }),
        [
            aiSettings.historyStorageMode,
            aiSettings.supabaseUrl,
            aiSettings.supabaseAnonKey,
            aiSettings.supabaseTable,
        ]
    );

    const storageLabel = isSupabaseConfigured(storageConfig) ? "Supabase" : "IndexedDB";

    const refreshHistory = useCallback(async () => {
        try {
            const loaded = await listHistory(storageConfig);
            setHistory(loaded);
            setStorageError(null);
        } catch (err) {
            setStorageError(err instanceof Error ? err.message : "Failed to load history.");
        }
    }, [storageConfig]);

    useEffect(() => {
        void refreshHistory();
    }, [refreshHistory]);

    const handleSaveSettings = (updated: AISettings) => {
        saveAISettings(updated);
        setAiSettings(updated);
        toast.success("Settings saved.");
    };

    const handleClearSettings = () => {
        clearAISettings();
        setAiSettings((prev) => ({
            ...DEFAULT_SETTINGS,
            historyStorageMode: prev.historyStorageMode,
            supabaseUrl: prev.supabaseUrl,
            supabaseAnonKey: prev.supabaseAnonKey,
            supabaseTable: prev.supabaseTable,
        }));
        toast.success("API key cleared.");
    };

    const handleGenerate = async (file?: File, text?: string) => {
        if (!hasApiKey) {
            toast.error("Please add your Gemini API key in Settings first.");
            setSettingsOpen(true);
            return;
        }

        const loadingToast = toast.loading("Generating meeting minutes...");

        try {
            setLoading(true);
            const response = await generateMOM(file, text);
            setMeeting(response);

            const entry: HistoryItem = {
                id: String(Date.now()),
                savedAt: new Date().toLocaleString(),
                createdAt: new Date().toISOString(),
                meeting: response,
            };
            setHistory((prev) => [entry, ...prev.filter((i) => i.id !== entry.id)]);
            void saveHistoryEntry(storageConfig, entry)
                .then(() => setStorageError(null))
                .catch((err: unknown) => {
                    setStorageError(
                        err instanceof Error ? err.message : "Failed to save to archive."
                    );
                });

            toast.dismiss(loadingToast);
            toast.success("Meeting minutes generated and archived.");
        } catch (error) {
            toast.dismiss(loadingToast);
            if (error instanceof Error) {
                if (error.message.includes("RESOURCE_EXHAUSTED")) {
                    toast.error("AI quota exceeded. Please try again later.");
                } else if (error.message.includes("Failed to fetch")) {
                    toast.error("Unable to connect to the backend server.");
                } else {
                    toast.error(error.message);
                }
            } else {
                toast.error("Failed to generate meeting minutes.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: string) => {
        setHistory((prev) => prev.filter((item) => item.id !== id));
        void deleteHistoryEntry(storageConfig, id)
            .then(() => {
                setStorageError(null);
                toast.success("Removed from archive.");
            })
            .catch((err: unknown) => {
                setStorageError(err instanceof Error ? err.message : "Delete failed.");
            });
    };

    const handleClearAll = () => {
        setHistory([]);
        void clearHistoryEntries(storageConfig)
            .then(() => {
                setStorageError(null);
                toast.success("Archive cleared.");
            })
            .catch((err: unknown) => {
                setStorageError(err instanceof Error ? err.message : "Clear failed.");
            });
    };

    const handleImport = async (items: HistoryItem[]) => {
        const valid = items.filter(
            (i): i is HistoryItem =>
                typeof i === "object" &&
                i !== null &&
                typeof i.id === "string" &&
                typeof i.meeting === "object" &&
                i.meeting !== null
        );
        if (valid.length === 0) {
            throw new Error("No valid meeting records found in file.");
        }
        await importHistoryEntries(storageConfig, valid);
        await refreshHistory();
    };

    const handleWarning = (message: string) => {
        toast(message);
    };

    return (
        <div className="home">
            <Header
                hasApiKey={hasApiKey}
                activeModel={aiSettings.model}
                historyCount={history.length}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenHistory={() => setHistoryOpen(true)}
            />

            <div className="top-section no-print">
                <div className="transcript-panel">
                    <TranscriptInput
                        loading={loading}
                        onGenerate={handleGenerate}
                        onWarning={handleWarning}
                    />
                </div>

                <div className="pipeline-panel">
                    <AIProcessing
                        loading={loading}
                        pipeline={meeting?.pipeline}
                    />
                </div>
            </div>

            {meeting && (
                <div className="summary-panel">
                    <MeetingSummary meeting={meeting} />
                </div>
            )}

            <SettingsModal
                isOpen={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                settings={aiSettings}
                onSave={handleSaveSettings}
                onClear={handleClearSettings}
            />

            <HistoryDrawer
                isOpen={historyOpen}
                onClose={() => setHistoryOpen(false)}
                history={history}
                storageLabel={storageLabel}
                storageError={storageError}
                onSelect={(item) => {
                    setMeeting(item.meeting);
                    toast.success(`Loaded "${item.meeting.meetingTitle}"`);
                }}
                onDelete={handleDelete}
                onClearAll={handleClearAll}
                onImport={handleImport}
            />
        </div>
    );
};

export default Home;
