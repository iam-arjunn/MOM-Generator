import "./SummaryHeader.css";

import {
    Bot,
    Clock3,
    Cpu,
    GitBranch
} from "lucide-react";

const SummaryHeader = () => {

    return (

        <div className="summary-header">

            <div className="summary-header-top">

                <div className="summary-ai">

                    <Bot size={22} />

                    <div>

                        <h2>AI Generated Meeting Minutes</h2>

                        <p>Generated using Local Ollama</p>

                    </div>

                </div>

            </div>

            <div className="summary-stats">

                <div className="stat">

                    <Cpu size={16} />

                    <div>

                        <span>Model</span>

                        <strong>llama3.2</strong>

                    </div>

                </div>

                <div className="stat">

                    <Clock3 size={16} />

                    <div>

                        <span>Time</span>

                        <strong>2.1 s</strong>

                    </div>

                </div>

                <div className="stat">

                    <GitBranch size={16} />

                    <div>

                        <span>Prompt</span>

                        <strong>v1</strong>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default SummaryHeader;