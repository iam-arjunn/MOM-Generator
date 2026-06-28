import "./Home.css";

import { useEffect, useState } from "react";

import Header from "../components/Header";
import TranscriptInput from "../components/TranscriptInput";
import MeetingSummary from "../components/MeetingSummary";
import AIPipeline from "../components/AIProcessing";
import Notification from "../components/Notification";

import { generateMOM } from "../services/api";
import type { GenerateResponse } from "../services/api";

const Home = () => {

    const [loading, setLoading] = useState(false);

    const [meeting, setMeeting] =
        useState<GenerateResponse | null>(null);

    const [notification, setNotification] = useState<{
        type: "warning" | "error";
        message: string;
    } | null>(null);

    useEffect(() => {

        if (!notification) return;

        const timer = setTimeout(() => {
            setNotification(null);
        }, 5000);

        return () => clearTimeout(timer);

    }, [notification]);

    const handleGenerate = async (
        file?: File,
        text?: string
    ) => {

        setNotification(null);

        try {

            setLoading(true);

            const response = await generateMOM(
                file,
                text
            );

            setMeeting(response);

        }
        catch (error) {

            console.error(error);

            let message = "Failed to generate meeting minutes.";

            if (error instanceof Error) {

                if (error.message.includes("RESOURCE_EXHAUSTED")) {

                    message =
                        "AI quota exceeded. Please try again later.";

                }
                else if (
                    error.message.includes("Failed to fetch")
                ) {

                    message =
                        "Unable to connect to the backend server.";

                }
                else {

                    message = error.message;

                }

            }

            setNotification({
                type: "error",
                message
            });

        }
        finally {

            setLoading(false);

        }

    };

    return (

        <div className="home">

            <Header />

            {

                notification && (

                    <Notification

                        type={notification.type}

                        message={notification.message}

                        onClose={() => setNotification(null)}

                    />

                )

            }

            <div className="top-section">

                <div className="transcript-panel">

                    <TranscriptInput

                        loading={loading}

                        onGenerate={handleGenerate}

                        onWarning={(message) =>
                            setNotification({
                                type: "warning",
                                message
                            })
                        }

                    />

                </div>

                <div className="pipeline-panel">

                    <AIPipeline />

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