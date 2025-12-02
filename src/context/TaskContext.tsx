import React, {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useState,
  useEffect,
} from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { v4 as uuidv4 } from "uuid";
import type { TaskItem } from "../types/calendar";

type TaskContextType = {
  tasks: TaskItem[];
  addTask: (t: Omit<TaskItem, "id">) => TaskItem;
  updateTask: (id: string, patch: Partial<Omit<TaskItem, "id">>) => void;
  removeTask: (id: string) => void;
  filteredTasks: TaskItem[];
  setFilteredTasks: (tasks: TaskItem[]) => void;
};

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTasksContext = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasksContext must be used within TaskProvider");
  return ctx;
};

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>("tasks", []);
  const [filteredTasks, setFilteredTasks] = useState<TaskItem[]>(tasks);

  useEffect(() => {
    setFilteredTasks(tasks);
  }, [tasks]);

  const addTask = useCallback(
    (t: Omit<TaskItem, "id">) => {
      const newTask: TaskItem = { ...t, id: uuidv4() };
      setTasks((prev) => [...prev, newTask]);
      return newTask;
    },
    [setTasks]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Omit<TaskItem, "id">>) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
      );
    },
    [setTasks]
  );

  const removeTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [setTasks]
  );

  const value = useMemo(
    () => ({
      tasks,
      addTask,
      updateTask,
      removeTask,
      filteredTasks,
      setFilteredTasks,
    }),
    [tasks, addTask, updateTask, removeTask, filteredTasks]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
