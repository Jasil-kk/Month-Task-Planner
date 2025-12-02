import { Calendar } from "./components/calendar/Calendar";
import { TaskProvider } from "./context/TaskContext";

function App() {
  return (
    <TaskProvider>
      <div className="w-full h-auto p-5">
        <h1 className="text-black font-bold text-3xl text-center">
          Month Task Planner
        </h1>

        <div className="mt-5 w-full flex">
          <Calendar />
        </div>
      </div>
    </TaskProvider>
  );
}

export default App;
