export interface Task {
  id: string;
  title: string;
}

export interface TaskListProps {
  tasks: Task[];
}

const TaskList = ({ tasks }: TaskListProps) => {
  return tasks.length > 0 ? (
    <ul
      className="card"
      style={{ padding: "1rem", marginTop: "1rem", listStyle: "none" }}
    >
      {tasks.map((task) => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  ) : (
    <p style={{ marginTop: "1rem" }}>Nenhuma tarefa encontrada.</p>
  );
};

export default TaskList;
