import React, { useState, useEffect } from "react";
import {
    RefreshCw,
    ExternalLink,
    KeyRound,
    Cpu,
    Trash2,
    X,
    PlugZap,
    Database,
    Copy,
    Check,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import type { AISettings, HistoryStorageMode, ModelOption } from "../../types/mom.types";
import { testGeminiAPIConnection } from "../../services/api";
import {
    buildSupabaseSetupSql,
    setupSupabaseTable,
    testSupabaseTable,
} from "../../services/historyStorage";
import "./SettingsModal.css";

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: AISettings;
    onSave: (settings: AISettings) => void;
    onClear: () => void;
}

const FALLBACK_MODELS: ModelOption[] = [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Recommended)" },
    { id: "gemini-3.5-flash", label: "Gemini 3.5 Flash" },
    { id: "gemini-3-flash-preview", label: "Gemini 3 Flash Preview" },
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
    const [storageMode, setStorageMode] = useState<HistoryStorageMode>(
        settings.historyStorageMode
    );
    const [supabaseUrl, setSupabaseUrl] = useState(settings.supabaseUrl);
    const [supabaseAnonKey, setSupabaseAnonKey] = useState(settings.supabaseAnonKey);
    const [supabaseTable, setSupabaseTable] = useState(
        settings.supabaseTable || "mom_history"
    );
    // One-time PAT kept strictly in memory — never saved to localStorage
    const [supabasePat, setSupabasePat] = useState("");
    const [showKey, setShowKey] = useState(false);
    const [showAnonKey, setShowAnonKey] = useState(false);
    const [showPat, setShowPat] = useState(false);

    const [models, setModels] = useState<ModelOption[]>(FALLBACK_MODELS);
    const [loadingModels, setLoadingModels] = useState(false);
    const [modelStatus, setModelStatus] = useState<string>("");
    const [testingApi, setTestingApi] = useState(false);
    const [apiStatus, setApiStatus] = useState<{ ok: boolean; message: string } | null>(null);

    const [storageTesting, setStorageTesting] = useState(false);
    const [storageStatus, setStorageStatus] = useState<{ ok: boolean; message: string } | null>(
        null
    );
    const [copiedSql, setCopiedSql] = useState(false);

    useEffect(() => {
        setApiKey(settings.apiKey);
        setModel(settings.model);
        setStorageMode(settings.historyStorageMode);
        setSupabaseUrl(settings.supabaseUrl);
        setSupabaseAnonKey(settings.supabaseAnonKey);
        setSupabaseTable(settings.supabaseTable || "mom_history");
        setApiStatus(null);
        setStorageStatus(null);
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
            const data = (await res.json()) as {
                models?: Array<{
                    name: string;
                    displayName?: string;
                    supportedGenerationMethods?: string[];
                }>;
            };
            const liveModels: ModelOption[] = (data.models || [])
                .filter(
                    (m) =>
                        m.name.includes("gemini") &&
                        m.supportedGenerationMethods?.includes("generateContent")
                )
                .map((m) => {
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

    const handleSetupSupabase = async () => {
        if (!supabaseUrl.trim()) {
            setStorageStatus({ ok: false, message: "Enter your Supabase Project URL first." });
            return;
        }
        if (!supabasePat.trim()) {
            setStorageStatus({
                ok: false,
                message: "Enter your one-time Supabase Personal Access Token (sbp_...).",
            });
            return;
        }
        setStorageTesting(true);
        setStorageStatus(null);
        try {
            const res = await setupSupabaseTable({
                projectUrlOrRef: supabaseUrl,
                accessToken: supabasePat,
                tableName: supabaseTable || "mom_history",
            });
            setSupabasePat("");
            if (supabaseAnonKey.trim()) {
                await testSupabaseTable({
                    mode: "supabase",
                    supabaseUrl,
                    supabaseAnonKey,
                    supabaseTable: res.tableName,
                });
                setStorageStatus({
                    ok: true,
                    message: `Table 'public.${res.tableName}' created and verified. Token cleared from memory.`,
                });
            } else {
                setStorageStatus({
                    ok: true,
                    message: `Table 'public.${res.tableName}' created. Token cleared — add your Anon Key and save.`,
                });
            }
        } catch (err) {
            setStorageStatus({
                ok: false,
                message: err instanceof Error ? err.message : "Failed to set up Supabase table.",
            });
        } finally {
            setStorageTesting(false);
        }
    };

    const handleTestSupabaseAccess = async () => {
        setStorageTesting(true);
        setStorageStatus(null);
        try {
            await testSupabaseTable({
                mode: "supabase",
                supabaseUrl,
                supabaseAnonKey,
                supabaseTable: supabaseTable || "mom_history",
            });
            setStorageStatus({
                ok: true,
                message: "Read access verified. History will sync to your Supabase table.",
            });
        } catch (err) {
            setStorageStatus({
                ok: false,
                message: err instanceof Error ? err.message : "Supabase access check failed.",
            });
        } finally {
            setStorageTesting(false);
        }
    };

    const handleCopySql = async () => {
        try {
            await navigator.clipboard.writeText(
                buildSupabaseSetupSql(supabaseTable || "mom_history")
            );
            setCopiedSql(true);
            window.setTimeout(() => setCopiedSql(false), 2000);
        } catch {
            // Ignore clipboard failure
        }
    };

    if (!isOpen) return null;

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            apiKey: apiKey.trim(),
            model,
            historyStorageMode: storageMode,
            supabaseUrl: supabaseUrl.trim(),
            supabaseAnonKey: supabaseAnonKey.trim(),
            supabaseTable: supabaseTable.trim() || "mom_history",
        });
        onClose();
    };

    return (
        <div className="settings-backdrop" onClick={onClose}>
            <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
                <div className="settings-header">
                    <div className="settings-header-title">
                        <KeyRound size={15} />
                        <h2>Configuration</h2>
                    </div>
                    <button
                        type="button"
                        className="settings-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={16} />
                    </button>
                </div>

                <form onSubmit={handleSave} className="settings-body">
                    <div className="settings-section">
                        <span className="settings-eyebrow">API Credentials (BYOK)</span>
                        <p className="settings-note">
                            Your Gemini key is stored only in your browser&apos;s{" "}
                            <code>localStorage</code> and sent per request via{" "}
                            <code>X-Gemini-Api-Key</code>. Nothing is persisted on the server.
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
                                    placeholder="AIzaSy..."
                                    autoComplete="off"
                                    className="settings-input settings-input-mono"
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
                            <span>Get a key from Google AI Studio</span>
                            <ExternalLink size={12} />
                        </a>

                        <div className="settings-label">
                            <div className="settings-model-header">
                                <span className="settings-model-title">
                                    <Cpu size={13} />
                                    Model Selection
                                </span>
                                <button
                                    type="button"
                                    className="settings-refresh-btn"
                                    onClick={() => void fetchAvailableModels(apiKey)}
                                    disabled={loadingModels}
                                >
                                    <RefreshCw size={12} className={loadingModels ? "spin" : ""} />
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
                            {modelStatus && (
                                <small className="settings-status-text">{modelStatus}</small>
                            )}
                        </div>

                        <div className="settings-label">
                            <div className="settings-model-header">
                                <span className="settings-model-title">
                                    <PlugZap size={13} />
                                    Connection Check
                                </span>
                                <button
                                    type="button"
                                    className="settings-refresh-btn"
                                    onClick={() => void handleTestApiConnection()}
                                    disabled={testingApi}
                                >
                                    <RefreshCw size={12} className={testingApi ? "spin" : ""} />
                                    {testingApi ? "Testing..." : "Test API Key"}
                                </button>
                            </div>
                            {apiStatus && (
                                <div className={`byos-feedback ${apiStatus.ok ? "ok" : "err"}`}>
                                    {apiStatus.ok ? (
                                        <CheckCircle2 size={14} />
                                    ) : (
                                        <XCircle size={14} />
                                    )}
                                    <span>{apiStatus.message}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* BYOS History Storage */}
                    <div className="settings-section">
                        <span className="settings-eyebrow" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <Database size={12} />
                            Meeting History Storage (BYOS)
                        </span>

                        <div className="byos-grid">
                            <button
                                type="button"
                                className={`byos-option ${storageMode === "indexeddb" ? "active" : ""}`}
                                onClick={() => {
                                    setStorageMode("indexeddb");
                                    setStorageStatus(null);
                                }}
                            >
                                <strong>Browser IndexedDB</strong>
                                <span>Zero setup · Private local</span>
                            </button>
                            <button
                                type="button"
                                className={`byos-option ${storageMode === "supabase" ? "active" : ""}`}
                                onClick={() => {
                                    setStorageMode("supabase");
                                    setStorageStatus(null);
                                }}
                            >
                                <strong>My Supabase</strong>
                                <span>Auto-setup · Cloud sync</span>
                            </button>
                        </div>

                        {storageMode === "supabase" && (
                            <div className="byos-panel">
                                <label className="settings-label">
                                    <span>Supabase Project URL</span>
                                    <input
                                        type="text"
                                        value={supabaseUrl}
                                        onChange={(e) => setSupabaseUrl(e.target.value)}
                                        placeholder="https://abcdefghij.supabase.co"
                                        className="settings-input settings-input-mono"
                                    />
                                </label>

                                <div className="byos-row-2">
                                    <label className="settings-label">
                                        <span>Anon Key</span>
                                        <div className="settings-key-row">
                                            <input
                                                type={showAnonKey ? "text" : "password"}
                                                value={supabaseAnonKey}
                                                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                                                placeholder="eyJ..."
                                                className="settings-input settings-input-mono"
                                            />
                                            <button
                                                type="button"
                                                className="settings-toggle"
                                                onClick={() => setShowAnonKey((p) => !p)}
                                            >
                                                {showAnonKey ? "Hide" : "Show"}
                                            </button>
                                        </div>
                                    </label>
                                    <label className="settings-label">
                                        <span>Table Name</span>
                                        <input
                                            type="text"
                                            value={supabaseTable}
                                            onChange={(e) => setSupabaseTable(e.target.value)}
                                            placeholder="mom_history"
                                            className="settings-input settings-input-mono"
                                        />
                                    </label>
                                </div>

                                <label className="settings-label">
                                    <div className="settings-model-header">
                                        <span>One-Time Personal Access Token (sbp_…)</span>
                                        <a
                                            href="https://supabase.com/dashboard/account/tokens"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="settings-link"
                                        >
                                            <span>Create token</span>
                                            <ExternalLink size={11} />
                                        </a>
                                    </div>
                                    <div className="settings-key-row">
                                        <input
                                            type={showPat ? "text" : "password"}
                                            value={supabasePat}
                                            onChange={(e) => setSupabasePat(e.target.value)}
                                            placeholder="sbp_... (used once — never saved)"
                                            className="settings-input settings-input-mono"
                                        />
                                        <button
                                            type="button"
                                            className="settings-toggle"
                                            onClick={() => setShowPat((p) => !p)}
                                        >
                                            {showPat ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                    <small className="settings-status-text">
                                        Used strictly once to create the table &amp; RLS policy, then cleared immediately from memory.
                                    </small>
                                </label>

                                <div className="byos-actions">
                                    <button
                                        type="button"
                                        className="settings-btn-save"
                                        disabled={storageTesting}
                                        onClick={() => void handleSetupSupabase()}
                                    >
                                        {storageTesting && <RefreshCw size={12} className="spin" />}
                                        Setup Table &amp; Test
                                    </button>
                                    <button
                                        type="button"
                                        className="settings-btn-cancel"
                                        disabled={storageTesting}
                                        onClick={() => void handleTestSupabaseAccess()}
                                    >
                                        Test Access
                                    </button>
                                    <button
                                        type="button"
                                        className="settings-refresh-btn"
                                        onClick={() => void handleCopySql()}
                                    >
                                        {copiedSql ? <Check size={12} /> : <Copy size={12} />}
                                        {copiedSql ? "SQL Copied" : "Copy SQL"}
                                    </button>
                                </div>

                                {storageStatus && (
                                    <div className={`byos-feedback ${storageStatus.ok ? "ok" : "err"}`}>
                                        {storageStatus.ok ? (
                                            <CheckCircle2 size={14} />
                                        ) : (
                                            <XCircle size={14} />
                                        )}
                                        <span>{storageStatus.message}</span>
                                    </div>
                                )}
                            </div>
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
                            <Trash2 size={13} />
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
