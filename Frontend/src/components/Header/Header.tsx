import "./Header.css";
import { Bot, Circle, Settings, History } from "lucide-react";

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
                    <Bot size={28} />
                </div>
                <div>
                    <h1>AI MOM Generator</h1>
                    <p className="header-subtitle">Structured meeting minutes powered by Gemini</p>
                </div>
            </div>

            <div className="header-right">
                <div className="status" title={`Active model: ${activeModel}`}>
                    <Circle
                        size={10}
                        fill={hasApiKey ? "#22C55E" : "#F59E0B"}
                        color={hasApiKey ? "#22C55E" : "#F59E0B"}
                    />
                    <span>{hasApiKey ? activeModel : "API Key Required"}</span>
                </div>

                <button
                    type="button"
                    className="header-action-btn"
                    onClick={onOpenHistory}
                    aria-label="Open Meeting History"
                >
                    <History size={17} />
                    <span>History</span>
                    {historyCount > 0 && <span className="header-badge">{historyCount}</span>}
                </button>

                <button
                    type="button"
                    className="settings-btn"
                    onClick={onOpenSettings}
                    aria-label="Open AI Settings"
                >
                    <Settings size={17} />
                    <span>Settings</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
