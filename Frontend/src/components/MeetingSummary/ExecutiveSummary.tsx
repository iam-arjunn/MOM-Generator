import "./ExecutiveSummary.css";

import { FileText } from "lucide-react";

const ExecutiveSummary = () => {

    return (

        <section className="executive-summary">

            <div className="section-header">

                <FileText size={20} />

                <h3>Executive Summary</h3>

            </div>

            <div className="summary-content">

                <p>

                    The meeting focused on planning the next sprint for the
                    MOM Generator application. The team discussed frontend
                    architecture, backend integration using FastAPI,
                    prompt engineering with Ollama, and project timelines.

                </p>

                <p>

                    Responsibilities were assigned to team members, technical
                    decisions were finalized, and upcoming milestones were
                    agreed upon to ensure timely delivery.

                </p>

            </div>

        </section>

    );

};

export default ExecutiveSummary;