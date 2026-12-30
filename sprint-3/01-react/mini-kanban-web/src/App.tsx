import Board from "./components/Board";
import "./index.css";
import { tasks } from "./mocks/tasks";

function App() {
  return (
    <main>
      <h1 className="text-2xl font-bold text-center my-4">Kanban Board</h1>
      <section className="flex justify-center gap-4">
        <Board tasks={tasks} />
      </section>
    </main>
  );
}

export default App;
