import "./Home.css";

import Header from "../components/Header";
import TranscriptInput from "../components/TranscriptInput";
import MeetingSummary from "../components/MeetingSummary";
import AIPipeline from "../components/AIProcessing";

const Home = () => {

    return (

        <div className="home">

            <Header />

            <div className="top-section">

                <div className="transcript-panel">

                    <TranscriptInput />

                </div>

                <div className="pipeline-panel">

                    <AIPipeline />

                </div>

            </div>

            <div className="summary-panel">

                <MeetingSummary />

            </div>

        </div>

    );

};

export default Home;