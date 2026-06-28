import "./SummaryCard.css";

import {
    Clock3,
    MapPin
} from "lucide-react";

import type { GenerateResponse } from "../../services/api";

interface SummaryCardProps {
    meeting: GenerateResponse;
}

const SummaryCard = ({
    meeting
}: SummaryCardProps) => {

    return (

        <div className="summary-card">

            <div className="meeting-title">

                {meeting.meetingTitle}

            </div>

            <div className="meeting-meta">

                <div className="meta-item">

                    <Clock3 size={18} />

                    <span>

                        {meeting.totalDuration ?? "Unknown"}

                    </span>

                </div>

                <div className="meta-item">

                    <MapPin size={18} />

                    <span>Microsoft Teams</span>

                </div>

            </div>

        </div>

    );

};

export default SummaryCard;