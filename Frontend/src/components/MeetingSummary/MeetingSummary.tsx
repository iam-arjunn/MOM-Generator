import "./MeetingSummary.css";
import type { GenerateResponse } from "../../types/mom.types";
import SummaryHeader from "./SummaryHeader";
import SummaryCard from "./SummaryCard";
import ExecutiveSummary from "./ExecutiveSummary";
import DecisionList from "./DecisionList";
import ActionItems from "./ActionItems";
import SummaryToolbar from "./SummaryToolbar";

interface MeetingSummaryProps {
    meeting: GenerateResponse;
}

const MeetingSummary = ({ meeting }: MeetingSummaryProps) => {
    return (
        <div className="meeting-summary">
            <SummaryHeader meeting={meeting} />
            <SummaryCard meeting={meeting} />
            <ExecutiveSummary meeting={meeting} />
            <DecisionList meeting={meeting} />
            <ActionItems meeting={meeting} />
            <SummaryToolbar meeting={meeting} />
        </div>
    );
};

export default MeetingSummary;
