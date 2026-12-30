import { STATUS_ORDER } from "../const/constants";
import type { Task, TaskStatus } from "../types/task";
import Column from "./Column";

const Board = ({ tasks }: { tasks: Task[] }) => {
  const groupedTasks = tasks.reduce<Record<TaskStatus, Task[]>>(
    (acc, task) => {
      const status = task.status;

      acc[status].push(task);
      return acc;
    },
    { TODO: [], IN_PROGRESS: [], DONE: [] },
  );

  return (
    <section className="flex justify-center gap-4">
      {STATUS_ORDER.map((status) => (
        <Column
          key={status.length}
          tasks={groupedTasks[status]}
          status={status}
        />
      ))}
    </section>
  );
};

export default Board;
