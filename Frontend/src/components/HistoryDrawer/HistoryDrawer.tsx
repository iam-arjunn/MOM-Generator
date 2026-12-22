import React from "react";
import { Clock, Trash2, X, FileText } from "lucide-react";
import type { HistoryItem } from "../../types/mom.types";
import "./HistoryDrawer.css";

interface HistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    history: HistoryItem[];
    onSelect: (item: HistoryItem) => void;
    onDelete: (id: string) => void;
    onClearAll: () => void;
}

const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
    isOpen,
    onClose,
    history,
    onSelect,
    onDelete,
    onClearAll,
}) => {
    if (!isOpen) return null;

    return (
        <div className="history-backdrop" onClick={onClose}>
            <aside className="history-drawer" onClick={(e) => e.stopPropagation()}>
                <div className="history-header">
                    <div className="history-header-left">
                        <Clock size={18} />
                        <h2>Meeting History</h2>
                    </div>
                    <button type="button" className="history-close" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="history-list">
                    {history.length === 0 ? (
                        <div className="history-empty">
                            <FileText size={32} />
                            <p>No saved meetings yet.</p>
                            <span>Generated meeting minutes are saved locally in your browser.</span>
                        </div>
                    ) : (
                        history.map((item) => (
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
                                    title="Remove from history"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {history.length > 0 && (
                    <div className="history-footer">
                        <button type="button" className="history-clear-btn" onClick={onClearAll}>
                            <Trash2 size={14} />
                            Clear All History
                        </button>
                    </div>
                )}
            </aside>
        </div>
    );
};

export default HistoryDrawer;
