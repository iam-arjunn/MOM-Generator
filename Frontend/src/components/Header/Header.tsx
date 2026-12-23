import "./Header.css";
import { FileText, Settings, History } from "lucide-react";

interface HeaderProps {
    hasApiKey: boolean;
    activeModel: string;
    historyCount: number;
    onOpenSettings: () => void;
    onOpenHistory: () => void;
}

const Header = ({
    hasApiKey,
    activeModel,
    historyCount,
    onOpenSettings,
    onOpenHistory,
}: HeaderProps) => {
    return (
        <header className="header">
            <div className="header-left">
                <div className="logo">
                    <FileText size={16} strokeWidth={1.8} />
                </div>
                <div className="header-brand">
                    <h1>AI MOM Generator</h1>
                    <span className="header-divider" aria-hidden="true" />
                    <p className="header-subtitle">Executive Meeting Minutes</p>
                </div>
            </div>

            <div className="header-right">
                <div
                    className={`status ${hasApiKey ? "status-ready" : "status-missing"}`}
                    title={`Active model: ${activeModel}`}
                >
                    <span className="status-dot" aria-hidden="true" />
                    <span>{hasApiKey ? activeModel : "API Key Required"}</span>
                </div>

                <button
                    type="button"
                    className="header-action-btn"
                    onClick={onOpenHistory}
                    aria-label="Open Meeting History"
                >
                    <History size={14} strokeWidth={1.75} />
                    <span>History</span>
                    {historyCount > 0 && <span className="header-badge">{historyCount}</span>}
                </button>

                <button
                    type="button"
                    className="settings-btn"
                    onClick={onOpenSettings}
                    aria-label="Open AI Settings"
                >
                    <Settings size={14} strokeWidth={1.75} />
                    <span>Settings</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
