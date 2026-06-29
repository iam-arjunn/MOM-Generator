import "./AIProcessing.css";

import {
    Shield,
    FileCheck,
    Bot,
    ScanSearch,
    Clock3
} from "lucide-react";

import type { PipelineStep } from "../../services/api";

interface AIProcessingProps {

    loading: boolean;

    pipeline?: PipelineStep[];

}

const defaultSteps = [

    {
        name: "Text Cleaning",
        icon: FileCheck
    },

    {
        name: "Input Validation",
        icon: FileCheck
    },

    {
        name: "Prompt Injection Detection",
        icon: ScanSearch
    },

    {
        name: "PII Masking",
        icon: Shield
    },

    {
        name: "Meeting Minutes Generation",
        icon: Bot
    }

];

const AIProcessing = ({
    loading,
    pipeline
}: AIProcessingProps) => {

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

                    defaultSteps.map((step, index) => {

                        const Icon = step.icon;

                        const backendStep =
                            pipeline?.find(
                                p => p.name === step.name
                            );

                        let status = "Waiting";

                        if (loading) {

                            status = "Running";

                        }

                        if (backendStep) {

                            status = backendStep.status;

                        }

                        return (

                            <div
                                key={index}
                                className="pipeline-card"
                            >

                                <div className="pipeline-left">

                                    <Icon size={18} />

                                    <span>

                                        {step.name}

                                    </span>

                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "flex-end"
                                    }}
                                >

                                    <span
                                        className={
                                            status === "Completed"
                                                ? "completed"
                                                : status === "Running"
                                                ? "running"
                                                : "waiting"
                                        }
                                    >

                                        {status}

                                    </span>

                                    {

                                        backendStep?.duration_ms !==
                                            undefined && (

                                            <small>

                                                {

                                                    backendStep.duration_ms >=
                                                    1000

                                                        ? `${(
                                                              backendStep.duration_ms /
                                                              1000
                                                          ).toFixed(2)} s`

                                                        : `${backendStep.duration_ms} ms`

                                                }

                                            </small>

                                        )

                                    }

                                </div>

                            </div>

                        );

                    })

                }

            </div>

        </div>

    );

};

export default AIProcessing;