import "./ExecutiveSummary.css";

import { FileText } from "lucide-react";

import type { GenerateResponse } from "../../services/api";

interface ExecutiveSummaryProps {
    meeting: GenerateResponse;
}

const ExecutiveSummary = ({
    meeting
}: ExecutiveSummaryProps) => {

    return (

        <section className="executive-summary">

            <div className="section-header">

                <FileText size={20} />

                <h3>Executive Summary</h3>

            </div>

            <div className="summary-content">

                <p>

                    {meeting.meetingSummary}

                </p>

            </div>

        </section>

    );

};

export default ExecutiveSummary;