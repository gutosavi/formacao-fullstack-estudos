import { STATUS_CONFIG } from "../const/constants";
import type { Task } from "../types/task";
import TaskCard from "./TaskCard";

interface ColumnProps {
  tasks: Task[];
  status: Task["status"];
}

const Column = ({ tasks, status }: ColumnProps) => {
  return (
    <section className="flex flex-col w-80 shrink-0 rounded-xl bg-gray-100/80 border border-gray-200 p-4 shadow-sm min-h-96">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-center text-gray-700 pb-2 mb-2 border-b border-gray-200">
        {STATUS_CONFIG[status].label}
      </h2>
      <p className="text-xs font-medium text-center text-gray-500 mb-4">
        Quantidade: {tasks.length}
      </p>

      {tasks ? (
        <div className="flex flex-col gap-3 flex-1">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-center text-gray-400 mt-auto mb-auto py-8 border border-dashed border-gray-300 rounded-lg">
          No task available
        </p>
      )}
    </section>
  );
};

export default Column;
