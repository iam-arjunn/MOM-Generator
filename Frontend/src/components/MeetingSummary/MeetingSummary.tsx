import "./MeetingSummary.css";

import SummaryHeader from "./SummaryHeader";
import SummaryCard from "./SummaryCard";
import ExecutiveSummary from "./ExecutiveSummary";
import DecisionList from "./DecisionList";
import ActionItems from "./ActionItems";
import SummaryToolbar from "./SummaryToolbar";

const generated = true;

const MeetingSummary = () => {

    if (!generated) {

        return (

            <div className="meeting-summary-empty">

                <div className="empty-icon">
                    🤖
                </div>

                <h2>
                    Ready to Generate
                </h2>

                <p>
                    Upload a DOCX file or paste your meeting transcript.
                    Your AI-generated meeting summary, decisions,
                    and action items will appear here.
                </p>

            </div>

        );

    }

    return (

        <div className="meeting-summary">

            <SummaryHeader />

            <SummaryCard />

            <ExecutiveSummary />

            <DecisionList />

            <ActionItems />

            <SummaryToolbar />

        </div>

    );

};

export default MeetingSummary;