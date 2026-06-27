import "./Home.css";
import Header from "../components/Header";

const Home = () => {
    return (
        <div className="home">

            <Header />

            <main className="content">

                <section className="left-panel">

                    Meeting Transcript

                </section>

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