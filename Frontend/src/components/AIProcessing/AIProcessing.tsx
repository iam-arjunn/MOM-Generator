import "./AIProcessing.css";

import {
    Shield,
    FileCheck,
    FileJson,
    RefreshCcw,
    Bot,
    ScanSearch,
    Clock3
} from "lucide-react";

const steps = [

    {
        icon: FileCheck,
        title: "Document Validation",
        status: "Waiting"
    },

    {
        icon: Shield,
        title: "PII Detection",
        status: "Waiting"
    },

    {
        icon: ScanSearch,
        title: "Prompt Injection Check",
        status: "Waiting"
    },

    {
        icon: Bot,
        title: "Ollama Generation",
        status: "Waiting"
    },

    {
        icon: FileJson,
        title: "JSON Validation",
        status: "Waiting"
    },

    {
        icon: RefreshCcw,
        title: "Retry Logic",
        status: "Waiting"
    }

];

const AIProcessing = () => {

    return (

        <div className="pipeline">

            <div className="pipeline-header">

                <Clock3 size={20} />

                <div>

                    <h2>AI Pipeline</h2>

                    <p>Processing workflow</p>

                </div>

            </div>

            <div className="pipeline-list">

                {

                    steps.map((step, index) => {

                        const Icon = step.icon;

                        return (

                            <div
                                key={index}
                                className="pipeline-card"
                            >

                                <div className="pipeline-left">

                                    <Icon size={18} />

                                    <span>{step.title}</span>

                                </div>

                                <span className="waiting">

                                    {step.status}

                                </span>

                            </div>

                        );

                    })

                }

            </div>

        </div>

    );

};

export default AIProcessing;