import { Calendar } from "./components/calendar/Calendar";
import { TaskProvider } from "./context/TaskContext";
import { TaskFilters } from "./components/filter/TaskFilters";

function App() {
  return (
    <TaskProvider>
      <div className="w-full h-auto p-5">
        <h1 className="text-black font-bold text-3xl text-center">
          Month Task Planner
        </h1>

        <div className="mt-5 w-full flex flex-col md:flex-row gap-2">
          <TaskFilters />
          <div className="flex-1 overflow-auto">
          <Calendar />
          </div>
        </div>
      </div>
    </TaskProvider>
  );
}

export default App;
