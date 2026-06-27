import "./Header.css";

import { Bot, Circle } from "lucide-react";

const Header = () => {
    return (
        <header className="header">

            <div className="header-left">

                <div className="logo">

                    <Bot size={30} />

                </div>

                <div>

                    <h1>MOM Generator</h1>

                </div>

            </div>

            <div className="status">

                <Circle
                    size={12}
                    fill="#22C55E"
                    color="#22C55E"
                />

                <span>Ollama Connected</span>

            </div>

        </header>
    );
};

export default Header;