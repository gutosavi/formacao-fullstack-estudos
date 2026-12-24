import { PRIORITY_CONFIG, STATUS_CONFIG } from "../const/constants";
import type { Task } from "../types/task";
import Card from "./ui/Card";

interface TaskCardProps {
  task: Task;
}

const TaskCard = ({ task }: TaskCardProps) => {
  const { title, description, status, priority, participants } = task;

  return (
    <Card>
      <h3 className="text-sm font-semibold text-gray-800 leading-snug">
        {title}
      </h3>

      <div className="mt-2.5 space-y-1.5 text-xs text-gray-600">
        <p className="line-clamp-2">
          <strong className="font-medium text-gray-700">Descrição:</strong>{" "}
          {description || "Sem descrição"}
        </p>
        <p>
          <strong className="font-medium text-gray-700">Status:</strong>{" "}
          {STATUS_CONFIG[status].label}
        </p>
        <p>
          <strong className="font-medium text-gray-700">Prioridade:</strong>{" "}
          {PRIORITY_CONFIG[priority].label}
        </p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-gray-100">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5">
          Participantes
        </h4>
        {participants.length === 0 ? (
          <p className="text-xs text-gray-400 italic">
            Nenhum participante associado
          </p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {participants.map((participant) => (
              <li
                key={participant.id}
                className="text-xs font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-full px-2.5 py-0.5"
              >
                {participant.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
export default TaskCard;
