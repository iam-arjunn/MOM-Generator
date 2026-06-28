import "./DecisionList.css";

import { Check } from "lucide-react";

import type { GenerateResponse } from "../../services/api";

interface DecisionListProps {
    meeting: GenerateResponse;
}

const DecisionList = ({
    meeting
}: DecisionListProps) => {

    return (

        <section className="decision-list">

            <div className="section-header">

                <h3>Key Decisions</h3>

            </div>

            <div className="decision-container">

                {

                    meeting.decisions.length === 0 ? (

                        <p>No key decisions were identified.</p>

                    ) : (

                        meeting.decisions.map((decision, index) => (

                            <div
                                className="decision-card"
                                key={index}
                            >

                                <Check size={18} />

                                <span>{decision}</span>

                            </div>

                        ))

                    )

                }

            </div>

        </section>

    );

};

export default DecisionList;