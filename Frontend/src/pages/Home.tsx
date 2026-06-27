import "./Home.css";
import Header from "../components/Header";
import TranscriptInput from "../components/TranscriptInput";

const Home = () => {
    return (
        <div className="home">

            <Header />

            <main className="content">

                <TranscriptInput/>

                <section className="right-panel">

                    Generated MOM

                </section>

            </main>

            <footer className="bottom-panel">

                AI Processing Pipeline

            </footer>

        </div>
    );
};

export default Home;