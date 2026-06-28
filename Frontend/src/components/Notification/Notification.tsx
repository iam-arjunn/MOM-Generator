import "./Notification.css";

import {
    AlertTriangle,
    CircleX
} from "lucide-react";

interface NotificationProps {

    type: "warning" | "error";

    message: string;

    onClose: () => void;

}

const Notification = ({
    type,
    message,
    onClose
}: NotificationProps) => {

    return (

        <div className={`notification ${type}`}>

            <div className="notification-left">

                <AlertTriangle size={20} />

                <span>{message}</span>

            </div>

            <button
                onClick={onClose}
                className="close-btn"
            >

                <CircleX size={18} />

            </button>

        </div>

    );

};

export default Notification;