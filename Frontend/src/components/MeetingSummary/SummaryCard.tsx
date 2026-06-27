import "./SummaryCard.css";

import {
    CalendarDays,
    Clock3,
    Users,
    MapPin
} from "lucide-react";

const SummaryCard = () => {

    return (

        <div className="summary-card">

            <div className="meeting-title">

                Sprint Planning Meeting

            </div>

            <div className="meeting-description">

                Weekly sprint planning discussion for the MOM Generator
                project and upcoming AI feature implementation.

            </div>

            <div className="meeting-meta">

                <div className="meta-item">

                    <CalendarDays size={18} />

                    <span>26 Jun 2026</span>

                </div>

                <div className="meta-item">

                    <Clock3 size={18} />

                    <span>45 Minutes</span>

                </div>

                <div className="meta-item">

                    <Users size={18} />

                    <span>5 Participants</span>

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