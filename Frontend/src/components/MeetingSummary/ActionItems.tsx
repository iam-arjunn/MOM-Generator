import "./ActionItems.css";

import {
    Calendar,
    CircleUserRound
} from "lucide-react";

const tasks = [

    {
        owner:"Arjun",
        task:"Develop FastAPI Backend",
        due:"28 Jun"
    },

    {
        owner:"Rahul",
        task:"Complete Frontend UI",
        due:"29 Jun"
    }

];

const ActionItems = () => {

    return (

        <section className="action-items">

            <div className="section-header">

                <h3>Action Items</h3>

            </div>

            <div className="task-container">

                {tasks.map((task,index)=>(

                    <div
                        className="task-card"
                        key={index}
                    >

                        <div className="task-owner">

                            <CircleUserRound size={18}/>

                            <strong>{task.owner}</strong>

                        </div>

                        <p>{task.task}</p>

                        <div className="task-date">

                            <Calendar size={16}/>

                            {task.due}

                        </div>

                    </div>

                ))}

            </div>

        </section>

    );

};

export default ActionItems;