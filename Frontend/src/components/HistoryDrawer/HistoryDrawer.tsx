import React, { useMemo, useRef, useState } from "react";
import { Trash2, X, FileText, Search, Download, Upload } from "lucide-react";
import type { HistoryItem } from "../../types/mom.types";
import "./HistoryDrawer.css";

interface HistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    history: HistoryItem[];
    storageLabel?: string;
    storageError?: string | null;
    onSelect: (item: HistoryItem) => void;
    onDelete: (id: string) => void;
    onClearAll: () => void;
    onImport?: (items: HistoryItem[]) => Promise<void>;
}

const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
    isOpen,
    onClose,
    history,
    storageLabel = "IndexedDB",
    storageError = null,
    onSelect,
    onDelete,
    onClearAll,
    onImport,
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [importNotice, setImportNotice] = useState<{ ok: boolean; text: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const filtered = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return history;
        return history.filter(
            (item) =>
                item.meeting.meetingTitle.toLowerCase().includes(q) ||
                item.meeting.meetingSummary.toLowerCase().includes(q) ||
                item.meeting.fileName.toLowerCase().includes(q)
        );
    }, [history, searchQuery]);

    const handleExportJson = () => {
        const blob = new Blob([JSON.stringify(history, null, 2)], {
            type: "application/json;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mom-generator-archive-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file || !onImport) return;
        setImportNotice(null);
        try {
            const parsed: unknown = JSON.parse(await file.text());
            if (!Array.isArray(parsed)) {
                throw new Error("Expected a JSON array of meeting records.");
            }
            await onImport(parsed as HistoryItem[]);
            setImportNotice({ ok: true, text: `Imported ${String(parsed.length)} meeting(s).` });
            window.setTimeout(() => setImportNotice(null), 3000);
        } catch (err) {
            setImportNotice({
                ok: false,
                text: err instanceof Error ? err.message : "Import failed.",
            });
        }
    };

    if (!isOpen) return null;

    return (
        <div className="history-backdrop" onClick={onClose}>
            <aside className="history-drawer" onClick={(e) => e.stopPropagation()}>
                <div className="history-header">
                    <div className="history-header-left">
                        <h2>Archive</h2>
                        <span className="history-count">{history.length}</span>
                        <span className="history-store-badge">{storageLabel}</span>
                    </div>
                    <div className="history-header-actions">
                        {onImport && (
                            <>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="application/json"
                                    onChange={(e) => void handleImportFile(e)}
                                    style={{ display: "none" }}
                                />
                                <button
                                    type="button"
                                    className="history-icon-btn"
                                    onClick={() => fileInputRef.current?.click()}
                                    title="Import JSON archive"
                                >
                                    <Upload size={14} />
                                </button>
                            </>
                        )}
                        {history.length > 0 && (
                            <button
                                type="button"
                                className="history-icon-btn"
                                onClick={handleExportJson}
                                title="Export JSON archive"
                            >
                                <Download size={14} />
                            </button>
                        )}
                        <button type="button" className="history-close" onClick={onClose}>
                            <X size={16} />
                        </button>
                    </div>
                </div>

                {(storageError || importNotice) && (
                    <div
                        className={`history-notice ${
                            storageError ? "err" : importNotice?.ok ? "ok" : "err"
                        }`}
                    >
                        {storageError ?? importNotice?.text}
                    </div>
                )}

                {history.length > 0 && (
                    <div className="history-controls">
                        <div className="history-search-wrap">
                            <Search size={13} className="history-search-icon" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search meetings..."
                                className="history-search-input"
                            />
                        </div>
                    </div>
                )}

                <div className="history-list">
                    {history.length === 0 ? (
                        <div className="history-empty">
                            <FileText size={26} />
                            <p>No archived meetings</p>
                            <span>
                                Generated minutes are saved automatically to {storageLabel}.
                            </span>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="history-empty">
                            <span>No matching meetings found.</span>
                        </div>
                    ) : (
                        filtered.map((item) => (
                            <div key={item.id} className="history-card">
                                <button
                                    type="button"
                                    className="history-card-main"
                                    onClick={() => {
                                        onSelect(item);
                                        onClose();
                                    }}
                                >
                                    <h3>{item.meeting.meetingTitle}</h3>
                                    <div className="history-meta">
                                        <span>{item.savedAt}</span>
                                        <span>{item.meeting.actionItems.length} actions</span>
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    className="history-del-btn"
                                    onClick={() => onDelete(item.id)}
                                    title="Remove from archive"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {history.length > 0 && (
                    <div className="history-footer">
                        <button type="button" className="history-clear-btn" onClick={onClearAll}>
                            <Trash2 size={13} />
                            Clear Archive
                        </button>
                    </div>
                )}
            </aside>
        </div>
    );
};

export default HistoryDrawer;
