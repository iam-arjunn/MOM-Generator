import "./SummaryToolbar.css";
import toast from "react-hot-toast";
import { Copy, Download, FileCode2, Printer } from "lucide-react";
import type { GenerateResponse } from "../../types/mom.types";
import { meetingToMarkdown, downloadTextFile } from "../../utils/helpers";

interface SummaryToolbarProps {
    meeting: GenerateResponse;
}

const SummaryToolbar = ({ meeting }: SummaryToolbarProps) => {
    const safeName = meeting.meetingTitle.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "meeting-minutes";

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(meetingToMarkdown(meeting));
            toast.success("Meeting minutes copied as Markdown!");
        } catch {
            toast.error("Could not copy to clipboard.");
        }
    };

    const handleMarkdown = () => {
        downloadTextFile(`${safeName}.md`, meetingToMarkdown(meeting), "text/markdown;charset=utf-8");
        toast.success("Downloaded Markdown file.");
    };

    const handleJson = () => {
        downloadTextFile(`${safeName}.json`, JSON.stringify(meeting, null, 2), "application/json");
        toast.success("Downloaded JSON file.");
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="summary-toolbar no-print">
            <button type="button" onClick={() => void handleCopy()}>
                <Copy size={16} />
                Copy Markdown
            </button>

            <button type="button" onClick={handleMarkdown}>
                <Download size={16} />
                Export .md
            </button>

            <button type="button" onClick={handleJson}>
                <FileCode2 size={16} />
                Export .json
            </button>

            <button type="button" onClick={handlePrint}>
                <Printer size={16} />
                Print / PDF
            </button>
        </div>
    );
};

export default SummaryToolbar;
