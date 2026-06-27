import "./SummaryToolbar.css";

import {
    Copy,
    Download,
    FileText
} from "lucide-react";

const SummaryToolbar = () => {

    return (

        <div className="summary-toolbar">

            <button>

                <Copy size={18}/>

                Copy

            </button>

            <button>

                <FileText size={18}/>

                Markdown

            </button>

            <button>

                <Download size={18}/>

                PDF

            </button>

        </div>

    );

};

export default SummaryToolbar;