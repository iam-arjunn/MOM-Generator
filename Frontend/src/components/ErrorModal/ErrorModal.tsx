import React from "react";
import { AlertTriangle, X, Copy, Check } from "lucide-react";
import "./ErrorModal.css";

interface ErrorModalProps {
    isOpen: boolean;
    title?: string;
    message: string;
    onClose: () => void;
}

const ErrorModal: React.FC<ErrorModalProps> = ({
    isOpen,
    title = "Something Went Wrong",
    message,
    onClose,
}) => {
    const [copied, setCopied] = React.useState(false);

    if (!isOpen) return null;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Ignore clipboard errors
        }
    };

    return (
        <div className="error-modal-backdrop" onClick={onClose}>
            <div
                className="error-modal"
                role="alertdialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="error-modal-header">
                    <div className="error-modal-title">
                        <AlertTriangle size={20} />
                        <h3>{title}</h3>
                    </div>
                    <button
                        type="button"
                        className="error-modal-close"
                        onClick={onClose}
                        aria-label="Close error popup"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="error-modal-body">
                    <p className="error-modal-message">{message}</p>
                </div>

                <div className="error-modal-actions">
                    <button
                        type="button"
                        className="error-btn-copy"
                        onClick={() => void handleCopy()}
                    >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? "Copied" : "Copy Error"}
                    </button>
                    <button type="button" className="error-btn-ok" onClick={onClose}>
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ErrorModal;