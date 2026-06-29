import "./Home.css";

import { useState } from "react";
import toast from "react-hot-toast";

import Header from "../components/Header";
import TranscriptInput from "../components/TranscriptInput";
import MeetingSummary from "../components/MeetingSummary";
import AIProcessing from "../components/AIProcessing";

import { generateMOM } from "../services/api";
import type { GenerateResponse } from "../services/api";

const Home = () => {

    const [loading, setLoading] = useState(false);

    const [meeting, setMeeting] =
        useState<GenerateResponse | null>(null);

    const handleGenerate = async (
        file?: File,
        text?: string
    ) => {

        const loadingToast = toast.loading(
            "Generating meeting minutes..."
        );

        try {

            setLoading(true);

            const response = await generateMOM(
                file,
                text
            );

            setMeeting(response);

            toast.dismiss(loadingToast);

            toast.success(
                "Meeting minutes generated successfully."
            );

        }
        catch (error) {

            toast.dismiss(loadingToast);

            console.error(error);

            if (error instanceof Error) {

                if (
                    error.message.includes("RESOURCE_EXHAUSTED")
                ) {

                    toast.error(
                        "AI quota exceeded. Please try again later."
                    );

                }
                else if (
                    error.message.includes("Failed to fetch")
                ) {

                    toast.error(
                        "Unable to connect to the backend server."
                    );

                }
                else {

                    toast.error(error.message);

                }

            }
            else {

                toast.error(
                    "Failed to generate meeting minutes."
                );

            }

        }
        finally {

            setLoading(false);

        }

    };

    const handleWarning = (
        message: string
    ) => {

        toast(message, {

            icon: "⚠️"

        });

    };

    return (

        <div className="home">

            <Header />

            <div className="top-section">

                <div className="transcript-panel">

                    <TranscriptInput

                        loading={loading}

                        onGenerate={handleGenerate}

                        onWarning={handleWarning}

                    />

                </div>

                <div className="pipeline-panel">

                    <AIProcessing
                        loading={loading}
                        pipeline={meeting?.pipeline}
                    />

                </div>

            </div>

            {

                meeting && (

                    <div className="summary-panel">

                        <MeetingSummary
                            meeting={meeting}
                        />

                    </div>

                )

            }

        </div>

    );

};

export default Home;