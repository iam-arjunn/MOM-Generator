import "./TranscriptInput.css";

import { useState } from "react";

import {
    FileText,
    Upload,
    Trash2,
    Sparkles
} from "lucide-react";

interface TranscriptInputProps {

    loading: boolean;

    onGenerate: (
        file: File | undefined,
        text: string
    ) => void;

    onWarning: (
        message: string
    ) => void;

}

const TranscriptInput = ({
    loading,
    onGenerate,
    onWarning
}: TranscriptInputProps) => {

    const [mode, setMode] =
        useState<"upload" | "paste">("upload");

    const [file, setFile] =
        useState<File | null>(null);

    const [text, setText] =
        useState("");

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {

        if (!event.target.files?.length) return;

        setFile(event.target.files[0]);

    };

    const clearInput = () => {

        setFile(null);

        setText("");

    };

    const handleGenerate = () => {

        if (
            !file &&
            text.trim() === ""
        ) {

            onWarning(
                "Please upload a DOCX file or paste a meeting transcript."
            );

            return;

        }

        onGenerate(
            file ?? undefined,
            text
        );

    };

    return (

        <div className="transcript">

            <div className="transcript-header">

                <div className="transcript-title">

                    <FileText size={20} />

                    <span>
                        Meeting Transcript
                    </span>

                </div>

                <p>

                    Upload a document or paste your transcript.

                </p>

            </div>

            <div className="tab-container">

                <button

                    className={
                        mode === "upload"
                            ? "tab active"
                            : "tab"
                    }

                    onClick={() =>
                        setMode("upload")
                    }

                >

                    Upload File

                </button>

                <button

                    className={
                        mode === "paste"
                            ? "tab active"
                            : "tab"
                    }

                    onClick={() =>
                        setMode("paste")
                    }

                >

                    Paste Transcript

                </button>

            </div>

            {

                mode === "upload" && (

                    <>

                        {

                            !file && (

                                <>

                                    <input

                                        id="upload"

                                        type="file"

                                        accept=".doc,.docx"

                                        hidden

                                        onChange={
                                            handleFileChange
                                        }

                                    />

                                    <label

                                        htmlFor="upload"

                                        className="upload-area"

                                    >

                                        <Upload size={34} />

                                        <h3>

                                            Drop your DOCX file here

                                        </h3>

                                        <p>

                                            or click to browse

                                        </p>

                                        <span>

                                            .doc .docx

                                        </span>

                                    </label>

                                </>

                            )

                        }

                        {

                            file && (

                                <div className="file-card">

                                    <h3>

                                        {file.name}

                                    </h3>

                                    <p>

                                        {

                                            (
                                                file.size / 1024
                                            ).toFixed(1)

                                        }{" "}

                                        KB

                                    </p>

                                    <button

                                        className="remove-btn"

                                        onClick={() =>
                                            setFile(null)
                                        }

                                    >

                                        <Trash2 size={18} />

                                        Remove File

                                    </button>

                                </div>

                            )

                        }

                    </>

                )

            }

            {

                mode === "paste" && (

                    <textarea

                        className="transcript-textarea"

                        placeholder="Paste your meeting transcript here..."

                        value={text}

                        onChange={(e) =>
                            setText(e.target.value)
                        }

                    />

                )

            }

            <div className="transcript-footer">

                <button

                    className="clear-btn"

                    onClick={clearInput}

                >

                    <Trash2 size={18} />

                    Clear

                </button>

                <button

                    className="generate-btn"

                    disabled={loading}

                    onClick={handleGenerate}

                >

                    <Sparkles size={18} />

                    {

                        loading

                            ? "Generating..."

                            : "Generate MOM"

                    }

                </button>

            </div>

        </div>

    );

};

export default TranscriptInput;