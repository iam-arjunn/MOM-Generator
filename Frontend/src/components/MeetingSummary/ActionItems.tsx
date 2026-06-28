import "./ActionItems.css";

import {
    Calendar,
    CircleUserRound
} from "lucide-react";

import type { GenerateResponse } from "../../services/api";

interface ActionItemsProps {
    meeting: GenerateResponse;
}

const ActionItems = ({
    meeting
}: ActionItemsProps) => {

    return (

        <section className="action-items">

            <div className="section-header">

                <h3>Action Items</h3>

            </div>

            <div className="task-container">

                {

                    meeting.actionItems.length === 0 ? (

                        <p>No action items identified.</p>

                    ) : (

                        meeting.actionItems.map((item, index) => (

                            <div
                                className="task-card"
                                key={index}
                            >

                                <div className="task-owner">

                                    <CircleUserRound size={18} />

                                    <strong>

                                        {item.owner}

                                    </strong>

                                </div>

                                <p>

                                    {item.task}

                                </p>

                                <div className="task-date">

                                    <Calendar size={16} />

                                    {

                                        item.due_date ??

                                        "No Due Date"

                                    }

                                </div>

                            </div>

                        ))

                    )

                }

            </div>

        </section>

    );

};

export default ActionItems;