import "./DecisionList.css";

import { Check } from "lucide-react";

const decisions = [
    "Use Ollama locally for AI inference",
    "Validate structured JSON responses",
    "Store prompts in a separate prompts folder",
    "Implement retry mechanism for invalid responses"
];

const DecisionList = () => {

    return (

        <section className="decision-list">

            <div className="section-header">

                <h3>Key Decisions</h3>

            </div>

            <div className="decision-container">

                {decisions.map((decision, index) => (

                    <div
                        className="decision-card"
                        key={index}
                    >

                        <Check size={18} />

                        <span>{decision}</span>

                    </div>

                ))}

            </div>

        </section>

    );

};

export default DecisionList;