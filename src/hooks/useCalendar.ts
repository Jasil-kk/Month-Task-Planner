import { useEffect, useMemo, useRef, useState } from "react";
import { useTasksContext } from "../context/TaskContext";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  parseISO,
  compareAsc,
} from "date-fns";
import type { TaskItem } from "../types/calendar";

const COLS = 7;
const MAX_LANES = 6;

export const useCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const { tasks, addTask, updateTask, filteredTasks } = useTasksContext();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days: Date[] = [];
  let d = gridStart;
  while (compareAsc(d, gridEnd) <= 0) {
    days.push(d);
    d = addDays(d, 1);
  }

  const mouseDownRef = useRef(false);
  const [selectStart, setSelectStart] = useState<string | null>(null); // ISO
  const [selectEnd, setSelectEnd] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitial, setModalInitial] = useState<
    Partial<TaskItem> | undefined
  >(undefined);
  const [editingId, setEditingId] = useState<string | null>(null);

  // DRAG & DROP
  const draggingTaskIdRef = useRef<string | null>(null);
  const dragOriginIndexRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const getIndexFromISO = (iso: string) =>
    days.findIndex((d) => format(d, "yyyy-MM-dd") === iso);

  const resizingTaskIdRef = useRef<string | null>(null);
  const setResizingTask = (taskId: string | null) => {
    resizingTaskIdRef.current = taskId;
  };

  const toISO = (dt: Date) => format(dt, "yyyy-MM-dd");

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const tasksWithIndices = useMemo(() => {
    const list = filteredTasks.map((t) => {
      const startDate = parseISO(t.start);
      const endDate = parseISO(t.end);

      const clampedStart = startDate < gridStart ? gridStart : startDate;
      const clampedEnd = endDate > gridEnd ? gridEnd : endDate;

      const isoStart = format(clampedStart, "yyyy-MM-dd");
      const isoEnd = format(clampedEnd, "yyyy-MM-dd");

      const startIndex = days.findIndex(
        (d) => format(d, "yyyy-MM-dd") === isoStart
      );
      const endIndex = days.findIndex(
        (d) => format(d, "yyyy-MM-dd") === isoEnd
      );

      if (startIndex === -1 || endIndex === -1) return null;

      return {
        ...t,
        startIndex,
        endIndex,
      };
    });

    return list.filter(Boolean) as Array<
      TaskItem & { startIndex: number; endIndex: number }
    >;
  }, [filteredTasks, days, gridStart, gridEnd]);

  const tasksWithLanes = useMemo(() => {
    const tasksSorted = [...tasksWithIndices].sort((a, b) =>
      a.startIndex === b.startIndex
        ? a.endIndex - b.endIndex
        : a.startIndex - b.startIndex
    );

    const lanes: { start: number; end: number; taskId: string }[][] = [];

    const result: Array<(typeof tasksSorted)[0] & { lane: number }> = [];

    for (const t of tasksSorted) {
      let placedLane = -1;
      for (let li = 0; li < lanes.length; li++) {
        const lane = lanes[li];
        const conflict = lane.some(
          (iv) => !(t.endIndex < iv.start || t.startIndex > iv.end)
        );
        if (!conflict) {
          placedLane = li;
          lane.push({ start: t.startIndex, end: t.endIndex, taskId: t.id });
          break;
        }
      }

      if (placedLane === -1) {
        if (lanes.length >= MAX_LANES) {
          placedLane = lanes.length - 1;
          lanes[placedLane].push({
            start: t.startIndex,
            end: t.endIndex,
            taskId: t.id,
          });
        } else {
          lanes.push([{ start: t.startIndex, end: t.endIndex, taskId: t.id }]);
          placedLane = lanes.length - 1;
        }
      }

      result.push({ ...t, lane: placedLane });
    }

    return result;
  }, [tasksWithIndices]);

  const onDayMouseDown = (date: Date) => {
    mouseDownRef.current = true;
    const iso = toISO(date);
    setSelectStart(iso);
    setSelectEnd(iso);
  };

  const onDayMouseEnter = (date: Date) => {
    if (!mouseDownRef.current || !selectStart) return;
    const iso = toISO(date);
    setSelectEnd(iso);
  };

  const onDayMouseUp = (_date: Date) => {
    if (!selectStart || !selectEnd) {
      mouseDownRef.current = false;
      setSelectStart(null);
      setSelectEnd(null);
      return;
    }
    const s = selectStart <= selectEnd ? selectStart : selectEnd;
    const e = selectStart <= selectEnd ? selectEnd : selectStart;

    setModalInitial({ start: s, end: e });
    setModalOpen(true);

    mouseDownRef.current = false;
    setSelectStart(null);
    setSelectEnd(null);
  };

  const handleSave = (payload: Omit<TaskItem, "id">, editId?: string) => {
    if (editId) {
      updateTask(editId, payload);
    } else {
      addTask(payload);
    }
  };

  const onEditTask = (t: TaskItem) => {
    setModalInitial(t);
    setEditingId(t.id);
    setModalOpen(true);
  };

  const onTaskRightHandleMouseDown = (taskId: string) => {
    setResizingTask(taskId);
    mouseDownRef.current = true;
  };

  useEffect(() => {
    const onUp = () => {
      mouseDownRef.current = false;
      setResizingTask(null);
    };
    window.addEventListener("mouseup", onUp);
    return () => window.removeEventListener("mouseup", onUp);
  }, []);

  const onCellMouseEnterDuringResize = (date: Date) => {
    if (!mouseDownRef.current || !resizingTaskIdRef.current) return;
    const newEnd = toISO(date);
    const tid = resizingTaskIdRef.current;
    const task = filteredTasks.find((t) => t.id === tid);
    if (!task) return;
    const start = task.start;
    const endISO = newEnd >= start ? newEnd : start;
    updateTask(tid, { end: endISO });
  };

  const taskSegments = useMemo(() => {
    const segments: Array<{
      id: string;
      taskId: string;
      leftPercent: number;
      widthPercent: number;
      weekIndex: number;
      lane: number;
      color?: string;
      name?: string;
      segmentStartIndex: number;
      segmentEndIndex: number;
    }> = [];

    const dayWidthPercent = 100 / COLS;

    for (const t of tasksWithLanes) {
      const fullStart = Math.max(0, t.startIndex);
      const fullEnd = Math.min(days.length - 1, t.endIndex);
      const startWeek = Math.floor(fullStart / COLS);
      const endWeek = Math.floor(fullEnd / COLS);

      for (let w = startWeek; w <= endWeek; w++) {
        const weekStart = w * COLS;
        const weekEnd = w * COLS + (COLS - 1);
        const segStart = Math.max(fullStart, weekStart);
        const segEnd = Math.min(fullEnd, weekEnd);
        if (segStart <= segEnd) {
          const leftCol = segStart % COLS;
          const widthCols = segEnd - segStart + 1;
          segments.push({
            id: `${t.id}-w${w}`,
            taskId: t.id,
            leftPercent: leftCol * dayWidthPercent,
            widthPercent: widthCols * dayWidthPercent,
            weekIndex: w,
            lane: t.lane,
            color: t.color,
            name: t.name,
            segmentStartIndex: segStart,
            segmentEndIndex: segEnd,
          });
        }
      }
    }

    return segments;
  }, [tasksWithLanes, days.length]);

  const onTaskMouseDown = (taskId: string, originDateISO: string) => {
    const idx = getIndexFromISO(originDateISO);
    if (idx === -1) return;

    draggingTaskIdRef.current = taskId;
    dragOriginIndexRef.current = idx;
    mouseDownRef.current = true;
    setIsDragging(true);
  };

  const onDayMouseEnterDuringDrag = (date: Date) => {
    if (!isDragging || !mouseDownRef.current || !draggingTaskIdRef.current)
      return;

    const hoveredISO = toISO(date);
    const hoveredIndex = getIndexFromISO(hoveredISO);

    if (hoveredIndex === -1) return;

    const originIndex = dragOriginIndexRef.current!;
    const shiftBy = hoveredIndex - originIndex;

    const taskId = draggingTaskIdRef.current;
    const task = filteredTasks.find((t) => t.id === taskId);
    if (!task) return;

    const newStart = format(
      addDays(parseISO(task.start), shiftBy),
      "yyyy-MM-dd"
    );
    const newEnd = format(addDays(parseISO(task.end), shiftBy), "yyyy-MM-dd");

    updateTask(taskId, { start: newStart, end: newEnd });

    dragOriginIndexRef.current = hoveredIndex;
  };

  useEffect(() => {
    const onUp = () => {
      mouseDownRef.current = false;

      setResizingTask(null);

      draggingTaskIdRef.current = null;
      dragOriginIndexRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("mouseup", onUp);
    return () => window.removeEventListener("mouseup", onUp);
  }, []);

  return {
    currentMonth,
    setCurrentMonth,
    prevMonth,
    nextMonth,
    days,
    monthStart,
    onDayMouseEnter,
    onCellMouseEnterDuringResize,
    onDayMouseDown,
    onDayMouseUp,
    taskSegments,
    tasksWithLanes,
    tasks,
    onEditTask,
    onTaskRightHandleMouseDown,
    modalOpen,
    modalInitial,
    editingId,
    setModalOpen,
    setEditingId,
    setModalInitial,
    handleSave,
    onTaskMouseDown,
    onDayMouseEnterDuringDrag,
    isDragging,
    filteredTasks,
  };
};
