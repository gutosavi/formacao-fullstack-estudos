import Column from "./components/Column";
import "./index.css";
import { tasks } from "./mocks/tasks";
import type { Task, TaskStatus } from "./types/task";

function App() {
  const groupedTasks = tasks.reduce<Record<TaskStatus, Task[]>>(
    (acc, task) => {
      const status = task.status;

      if (!acc[status]) {
        acc[status] = [];
      }

      acc[status].push(task);
      return acc;
    },
    { TODO: [], IN_PROGRESS: [], DONE: [] },
  );

  return (
    <main>
      <h1 className="text-2xl font-bold text-center my-4">Kanban Board</h1>
      <section className="flex justify-center gap-4">
        <Column tasks={groupedTasks.TODO} status="TODO" />
        <Column tasks={groupedTasks.IN_PROGRESS} status="IN_PROGRESS" />
        <Column tasks={groupedTasks.DONE} status="DONE" />
      </section>
    </main>
  );
}

export default App;
