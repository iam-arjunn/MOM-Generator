import React, { useState, useEffect } from "react";
import { RefreshCw, ExternalLink, KeyRound, Cpu, Trash2, X, PlugZap } from "lucide-react";
import type { AISettings, ModelOption } from "../../types/mom.types";
import { testGeminiAPIConnection } from "../../services/api";
import "./SettingsModal.css";

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: AISettings;
    onSave: (settings: AISettings) => void;
    onClear: () => void;
}

const FALLBACK_MODELS: ModelOption[] = [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Default)" },
    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Higher Quality)" },
];

const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen,
    onClose,
    settings,
    onSave,
    onClear,
}) => {
    const [apiKey, setApiKey] = useState(settings.apiKey);
    const [model, setModel] = useState(settings.model);
    const [showKey, setShowKey] = useState(false);
    const [models, setModels] = useState<ModelOption[]>(FALLBACK_MODELS);
    const [loadingModels, setLoadingModels] = useState(false);
    const [modelStatus, setModelStatus] = useState<string>("");
    const [testingApi, setTestingApi] = useState(false);
    const [apiStatus, setApiStatus] = useState<{ ok: boolean; message: string } | null>(null);

    useEffect(() => {
        setApiKey(settings.apiKey);
        setModel(settings.model);
        setApiStatus(null);
        if (isOpen && settings.apiKey.trim()) {
            void fetchAvailableModels(settings.apiKey);
        }
    }, [settings, isOpen]);

    const handleTestApiConnection = async () => {
        setTestingApi(true);
        setApiStatus(null);
        const result = await testGeminiAPIConnection(apiKey, model);
        setApiStatus(result);
        setTestingApi(false);
    };

    const fetchAvailableModels = async (keyToUse: string) => {
        const trimmed = keyToUse.trim();
        if (!trimmed) {
            setModelStatus("Enter an API key first to fetch live models.");
            return;
        }
        setLoadingModels(true);
        setModelStatus("Fetching latest models...");
        try {
            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(trimmed)}`
            );
            if (!res.ok) {
                setModelStatus("Could not fetch models. Using default list.");
                return;
            }
            const data = await res.json();
            const liveModels: ModelOption[] = (data.models || [])
                .filter(
                    (m: { name: string; supportedGenerationMethods?: string[] }) =>
                        m.name.includes("gemini") &&
                        m.supportedGenerationMethods?.includes("generateContent")
                )
                .map((m: { name: string; displayName?: string }) => {
                    const id = m.name.replace("models/", "");
                    return { id, label: m.displayName ? `${m.displayName} (${id})` : id };
                });

            if (liveModels.length > 0) {
                setModels(liveModels);
                setModelStatus(`Loaded ${liveModels.length} live Gemini models.`);
            } else {
                setModelStatus("No compatible Gemini models returned.");
            }
        } catch {
            setModelStatus("Network error while fetching models.");
        } finally {
            setLoadingModels(false);
        }
    };

    if (!isOpen) return null;

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ apiKey: apiKey.trim(), model });
        onClose();
    };

    return (
        <div className="settings-backdrop" onClick={onClose}>
            <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
                <div className="settings-header">
                    <div className="settings-header-title">
                        <KeyRound size={18} />
                        <h2>AI Configuration</h2>
                    </div>
                    <button
                        type="button"
                        className="settings-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="settings-body">
                    <p className="settings-note">
                        Your API key is stored only in your browser&apos;s{" "}
                        <code>localStorage</code> and sent per request via{" "}
                        <code>X-Gemini-Api-Key</code> header. Nothing is hardcoded on the server.
                    </p>

                    <label className="settings-label">
                        <span>Google AI Studio (Gemini) API Key</span>
                        <div className="settings-key-row">
                            <input
                                type={showKey ? "text" : "password"}
                                value={apiKey}
                                onChange={(e) => {
                                    setApiKey(e.target.value);
                                    setApiStatus(null);
                                }}
                                placeholder="Paste your Gemini API key..."
                                autoComplete="off"
                                className="settings-input"
                            />
                            <button
                                type="button"
                                className="settings-toggle"
                                onClick={() => setShowKey((prev) => !prev)}
                            >
                                {showKey ? "Hide" : "Show"}
                            </button>
                        </div>
                    </label>

                    <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noreferrer"
                        className="settings-link"
                    >
                        <span>Get a free key from Google AI Studio</span>
                        <ExternalLink size={14} />
                    </a>

                    <div className="settings-label">
                        <div className="settings-model-header">
                            <span className="settings-model-title">
                                <Cpu size={14} />
                                Model Selection
                            </span>
                            <button
                                type="button"
                                className="settings-refresh-btn"
                                onClick={() => void fetchAvailableModels(apiKey)}
                                disabled={loadingModels}
                            >
                                <RefreshCw size={13} className={loadingModels ? "spin" : ""} />
                                {loadingModels ? "Refreshing..." : "Fetch Latest"}
                            </button>
                        </div>
                        <select
                            value={model}
                            onChange={(e) => {
                                setModel(e.target.value);
                                setApiStatus(null);
                            }}
                            className="settings-input"
                        >
                            {!models.some((m) => m.id === model) && model && (
                                <option value={model}>{model}</option>
                            )}
                            {models.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.label}
                                </option>
                            ))}
                        </select>
                        {modelStatus && <small className="settings-status-text">{modelStatus}</small>}
                    </div>

                    <div className="settings-label">
                        <div className="settings-model-header">
                            <span className="settings-model-title">
                                <PlugZap size={14} />
                                API Connection Test
                            </span>
                            <button
                                type="button"
                                className="settings-refresh-btn"
                                onClick={() => void handleTestApiConnection()}
                                disabled={testingApi}
                            >
                                <RefreshCw size={13} className={testingApi ? "spin" : ""} />
                                {testingApi ? "Testing..." : "Test API Key"}
                            </button>
                        </div>
                        {apiStatus && (
                            <small
                                className="settings-status-text"
                                style={{ color: apiStatus.ok ? "#22c55e" : "#f87171" }}
                            >
                                {apiStatus.message}
                            </small>
                        )}
                    </div>

                    <div className="settings-actions">
                        <button
                            type="button"
                            className="settings-btn-clear"
                            onClick={() => {
                                onClear();
                                setApiKey("");
                                setModels(FALLBACK_MODELS);
                                setModelStatus("");
                                setApiStatus(null);
                            }}
                        >
                            <Trash2 size={14} />
                            Clear Key
                        </button>
                        <div className="settings-actions-right">
                            <button
                                type="button"
                                className="settings-btn-cancel"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button type="submit" className="settings-btn-save">
                                Save Settings
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SettingsModal;
