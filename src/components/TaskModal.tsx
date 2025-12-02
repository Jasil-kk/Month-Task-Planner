import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import type { Category, TaskItem } from "../types/calendar";
import { useTasksContext } from "../context/TaskContext";

type Props = {
  open: boolean;
  initial?: Partial<TaskItem>;
  onClose: () => void;
  onSave: (payload: Omit<TaskItem, "id">, editId?: string) => void;
  editId?: string | null;
};

const categories: Category[] = ["To Do", "In Progress", "Review", "Completed"];

export const TaskModal: React.FC<Props> = ({
  open,
  initial,
  onClose,
  onSave,
  editId,
}) => {
  const { removeTask } = useTasksContext();
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<Category>(
    initial?.category ?? "To Do"
  );
  const [start, setStart] = useState(
    initial?.start ?? format(new Date(), "yyyy-MM-dd")
  );
  const [end, setEnd] = useState(
    initial?.end ?? format(new Date(), "yyyy-MM-dd")
  );
  const [color, setColor] = useState(initial?.color ?? "#7C3AED");

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? "");
      setCategory(initial?.category ?? "To Do");
      setStart(initial?.start ?? format(new Date(), "yyyy-MM-dd"));
      setEnd(initial?.end ?? format(new Date(), "yyyy-MM-dd"));
      setColor(initial?.color ?? "#7C3AED");
    }
  }, [open, initial]);

  if (!open) return null;

  const handleSave = () => {
    if (!name.trim()) return alert("Provide task name");
    if (start > end) {
      // swap
      const s = start;
      setStart(end);
      setEnd(s);
    }
    onSave(
      { name: name.trim(), category, start, end, color },
      editId ?? undefined
    );
    onClose();
  };

  const handleDelete = () => {
    if (!editId) return;
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );
    if (confirmDelete) {
      removeTask(editId);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-md w-full max-w-md p-4 shadow-lg">
        <h3 className="text-lg font-semibold mb-3">
          {editId ? "Edit Task" : "Add Task"}
        </h3>

        <label className="block mb-2 text-sm">
          Task name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded mt-1"
          />
        </label>

        <label className="block mb-2 text-sm">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full border p-2 rounded mt-1"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">
            Start
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full border p-2 rounded mt-1"
            />
          </label>
          <label className="text-sm">
            End
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="w-full border p-2 rounded mt-1"
            />
          </label>
        </div>

        <label className="block mt-3 text-sm">
          Color
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-full h-10 p-0 border rounded mt-1"
          />
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1 border rounded">
            Cancel
          </button>
          {editId && (
            <button
              onClick={handleDelete}
              className="px-3 py-1 rounded bg-red-600 text-white"
            >
              Delete
            </button>
          )}
          <button
            onClick={handleSave}
            className="px-3 py-1 rounded bg-blue-600 text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
