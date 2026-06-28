import React from "react";
import ReactDOM from "react-dom/client";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";

import { Toaster } from "react-hot-toast";

import "./index.css";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(

    <React.StrictMode>

        <App />

        <Toaster

            position="top-right"

            reverseOrder={false}

            toastOptions={{

                duration: 4000,

                style: {

                    background: "#1F2937",

                    color: "#fff",

                    borderRadius: "12px",

                    padding: "14px 18px",

                    fontSize: "14px"

                }

            }}

        />

    </React.StrictMode>

);