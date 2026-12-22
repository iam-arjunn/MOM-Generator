import "./Home.css";

import { useState } from "react";
import toast from "react-hot-toast";

import Header from "../components/Header";
import TranscriptInput from "../components/TranscriptInput";
import MeetingSummary from "../components/MeetingSummary";
import AIProcessing from "../components/AIProcessing";
import SettingsModal from "../components/SettingsModal";
import HistoryDrawer from "../components/HistoryDrawer";

import { generateMOM } from "../services/api";
import type { AISettings, GenerateResponse, HistoryItem } from "../types/mom.types";
import {
    loadAISettings,
    saveAISettings,
    clearAISettings,
    loadHistory,
    saveToHistory,
    deleteHistoryItem,
    clearHistory,
    DEFAULT_SETTINGS,
} from "../utils/helpers";

const Home = () => {
    const [loading, setLoading] = useState(false);
    const [meeting, setMeeting] = useState<GenerateResponse | null>(null);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [aiSettings, setAiSettings] = useState<AISettings>(() => loadAISettings());
    const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());

    const hasApiKey = Boolean(aiSettings.apiKey.trim());

    const handleSaveSettings = (updated: AISettings) => {
        saveAISettings(updated);
        setAiSettings(updated);
        toast.success("AI settings saved locally.");
    };

    const handleClearSettings = () => {
        clearAISettings();
        setAiSettings(DEFAULT_SETTINGS);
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
            setHistory(saveToHistory(response));
            toast.dismiss(loadingToast);
            toast.success("Meeting minutes generated and saved to history.");
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error(error);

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

    const handleWarning = (message: string) => {
        toast(message, { icon: "⚠️" });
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
                onSelect={(item) => {
                    setMeeting(item.meeting);
                    toast.success(`Loaded "${item.meeting.meetingTitle}"`);
                }}
                onDelete={(id) => {
                    setHistory(deleteHistoryItem(id));
                    toast.success("Removed from history.");
                }}
                onClearAll={() => {
                    clearHistory();
                    setHistory([]);
                    toast.success("History cleared.");
                }}
            />
        </div>
    );
};

export default Home;
