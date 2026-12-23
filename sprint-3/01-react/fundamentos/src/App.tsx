import CalculoPesado from "./components/CalculoPesado";
import Counter from "./components/Counter";
import TaskList, { type Task } from "./components/TaskList";
import UserInfo from "./components/UserInfo";
import Welcome from "./components/Welcome";
import "./index.css";

function App() {
  const tasks: Task[] = [
    { id: "1", title: "Tarefa 1" },
    { id: "2", title: "Tarefa 2" },
    { id: "3", title: "Tarefa 3" },
  ];

  return (
    <>
      <Welcome name="Gustavo" />
      <Counter />
      <TaskList tasks={tasks} />
      <UserInfo name="Gustavo" age={39} job="Dev" />
      <CalculoPesado number={10} />
    </>
  );
}

export default App;
