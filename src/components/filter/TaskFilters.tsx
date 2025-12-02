import { useEffect, useState } from "react";
import { useTasksContext } from "../../context/TaskContext";
import type { Category } from "../../types/calendar";

const CATEGORIES: Category[] = ["To Do", "In Progress", "Review", "Completed"];
const TIME_FILTERS = [
  { label: "All Tasks", value: 0 },
  { label: "Tasks within 1 week", value: 7 },
  { label: "Tasks within 2 weeks", value: 14 },
  { label: "Tasks within 3 weeks", value: 21 },
];

export const TaskFilters: React.FC = () => {
  const { tasks, setFilteredTasks } = useTasksContext();

  const [selectedCategories, setSelectedCategories] = useState<Category[]>([
    ...CATEGORIES,
  ]);
  const [selectedTime, setSelectedTime] = useState<number>(0); // 0 = All Tasks
  const [search, setSearch] = useState("");

  useEffect(() => {
    let filtered = [...tasks];

    if (
      selectedCategories.length > 0 &&
      selectedCategories.length !== CATEGORIES.length
    ) {
      filtered = filtered.filter((t) =>
        selectedCategories.includes(t.category)
      );
    }

    // Time filter
    if (selectedTime > 0) {
      const today = new Date();
      const maxDate = new Date(
        today.getTime() + selectedTime * 24 * 60 * 60 * 1000
      );
      filtered = filtered.filter((t) => new Date(t.start) <= maxDate);
    }

    // Search filter
    if (search.trim()) {
      filtered = filtered.filter((t) =>
        t.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredTasks(filtered);
  }, [tasks, selectedCategories, selectedTime, search, setFilteredTasks]);

  const toggleCategory = (cat: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <div className="w-full md:max-w-[280px] border p-4 rounded-md space-y-4 shadow-sm bg-white">
      {/* Search */}
      <input
        type="text"
        placeholder="Search by task name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border p-2 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none"
      />

      {/* Category Filters */}
      <div className="flex flex-col gap-2">
        <p className="font-semibold text-sm">Categories</p>
        {CATEGORIES.map((cat) => (
          <label key={cat} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selectedCategories.includes(cat)}
              onChange={() => toggleCategory(cat)}
              className="w-4 h-4"
            />
            {cat}
          </label>
        ))}
      </div>

      {/* Time Filters */}
      <div className="flex flex-col gap-2">
        <p className="font-semibold text-sm">Time Filter</p>
        {TIME_FILTERS.map((t) => (
          <label key={t.value} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="timeFilter"
              checked={selectedTime === t.value}
              onChange={() => setSelectedTime(t.value)}
              className="w-4 h-4"
            />
            {t.label}
          </label>
        ))}
      </div>
    </div>
  );
};
