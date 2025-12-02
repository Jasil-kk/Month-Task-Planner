import React, { useRef } from "react";
import { format, isSameMonth, isToday, parseISO, addDays } from "date-fns";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";

import { TaskModal } from "../TaskModal";
import { TaskBarSegment } from "./TaskBarSegment";
import { DayCell } from "./DayCell";
import { useCalendar } from "../../hooks/useCalendar";
import { useTasksContext } from "../../context/TaskContext";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const DAY_CELL_HEIGHT_PX = 128;
const LABEL_OFFSET_PX = 28;
const BAR_HEIGHT_PX = 20;
const BAR_GAP_PX = 6;

export const Calendar: React.FC = () => {
  const {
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
    onDayMouseEnterDuringDrag,
  } = useCalendar();

  const { updateTask } = useTasksContext();

  // gridRef used to measure widths/heights for snapping
  const gridRef = useRef<HTMLDivElement | null>(null);

  // store info about drag start (task id + initial start index) if needed
  const draggingRef = useRef<{
    taskId: string | null;
    startIndex: number | null;
  }>({
    taskId: null,
    startIndex: null,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 2 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active?.data?.current;
    if (!data) return;
    const { taskId } = data;
    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const startIndex = days.findIndex(
      (d) => format(d, "yyyy-MM-dd") === task.start
    );

    draggingRef.current = { taskId, startIndex };
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const data = event.active?.data?.current;
    if (!data) {
      draggingRef.current = { taskId: null, startIndex: null };
      return;
    }
    const { taskId, type } = data as {
      taskId?: string;
      type?: "task" | "resize";
    };

    if (!taskId) {
      draggingRef.current = { taskId: null, startIndex: null };
      return;
    }

    // measure grid
    const gridNode = gridRef.current;
    const gridWidth = gridNode ? gridNode.clientWidth : 0;
    const gridHeight = gridNode ? gridNode.clientHeight : 0;
    const numWeeks = days.length / 7 || 1;
    const dayWidth = gridWidth ? gridWidth / 7 : 0;
    const weekHeight = gridHeight ? gridHeight / numWeeks : DAY_CELL_HEIGHT_PX;

    // event.delta contains total px moved from drag start
    const deltaX = event.delta?.x ?? 0;
    const deltaY = event.delta?.y ?? 0;

    // compute shifts
    const dayShiftFromX = dayWidth ? Math.round(deltaX / dayWidth) : 0;
    const weekShiftFromY = weekHeight ? Math.round(deltaY / weekHeight) : 0;
    const totalShiftDays = dayShiftFromX + weekShiftFromY * 7;

    // find task
    const task = tasks.find((t) => t.id === taskId);
    if (!task) {
      draggingRef.current = { taskId: null, startIndex: null };
      return;
    }

    if (type === "task") {
      // move start & end by totalShiftDays (preserve duration)
      if (totalShiftDays === 0) {
        draggingRef.current = { taskId: null, startIndex: null };
        return;
      }
      const newStart = format(
        addDays(parseISO(task.start), totalShiftDays),
        "yyyy-MM-dd"
      );
      const newEnd = format(
        addDays(parseISO(task.end), totalShiftDays),
        "yyyy-MM-dd"
      );
      updateTask(taskId, { start: newStart, end: newEnd });
    } else if (type === "resize") {
      // resizing should only consider horizontal movement (dayShiftFromX)
      if (dayShiftFromX === 0) {
        draggingRef.current = { taskId: null, startIndex: null };
        return;
      }
      const proposedEnd = addDays(parseISO(task.end), dayShiftFromX);
      const minEnd = parseISO(task.start);
      const finalEnd = proposedEnd >= minEnd ? proposedEnd : minEnd;
      const finalEndISO = format(finalEnd, "yyyy-MM-dd");
      updateTask(taskId, { end: finalEndISO });
    }

    draggingRef.current = { taskId: null, startIndex: null };
  };

  return (
    <div className="w-full max-w-5xl mx-auto border rounded-md overflow-hidden p-1">
      <div className="flex items-center justify-between p-3 border-b bg-gray-50">
        <div className="flex gap-2">
          <button onClick={prevMonth} className="px-3 py-1 border rounded">
            Prev
          </button>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="px-3 py-1 border rounded"
          >
            Today
          </button>
          <button onClick={nextMonth} className="px-3 py-1 border rounded">
            Next
          </button>
        </div>

        <p className="font-semibold text-lg">
          {format(currentMonth, "MMMM yyyy")}
        </p>

        <div />
      </div>

      <div className="grid grid-cols-7 bg-gray-100 text-center text-sm font-medium border-b">
        {weekDays.map((d) => (
          <div key={d} className="py-2">
            {d}
          </div>
        ))}
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="relative">
          <div ref={gridRef} className="grid grid-cols-7">
            {days.map((day) => {
              const iso = format(day, "yyyy-MM-dd");
              const inMonth = isSameMonth(day, monthStart);
              const today = isToday(day);

              return (
                <div
                  key={iso}
                  onMouseEnter={() => {
                    onDayMouseEnter(day);
                    onCellMouseEnterDuringResize(day);
                  }}
                  onMouseDown={() => onDayMouseDown(day)}
                  onMouseUp={() => onDayMouseUp(day)}
                >
                  <DayCell
                    date={day}
                    inMonth={inMonth}
                    isToday={today}
                    onMouseDown={onDayMouseDown}
                    onMouseEnter={onDayMouseEnter}
                    onMouseUp={onDayMouseUp}
                    onDayDragEnter={onDayMouseEnterDuringDrag}
                  />
                </div>
              );
            })}
          </div>

          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden
            style={{ top: 0, left: 0 }}
          >
            {taskSegments.map((seg) => {
              const weekTop = seg.weekIndex * DAY_CELL_HEIGHT_PX;
              const top =
                weekTop +
                LABEL_OFFSET_PX +
                seg.lane * (BAR_HEIGHT_PX + BAR_GAP_PX);

              const taskObj = tasksWithLanes.find((t) => t.id === seg.taskId);
              const isLastSegment = taskObj
                ? seg.segmentEndIndex === taskObj.endIndex
                : false;

              return (
                <TaskBarSegment
                  key={seg.id}
                  segmentId={seg.id}
                  taskId={seg.taskId}
                  leftPercent={seg.leftPercent}
                  widthPercent={seg.widthPercent}
                  topPx={top}
                  heightPx={BAR_HEIGHT_PX}
                  color={seg.color}
                  name={seg.name}
                  pointerEvents="auto"
                  onClick={() => {
                    const orig = tasks.find((x) => x.id === seg.taskId);
                    if (orig) onEditTask(orig);
                  }}
                  onRightHandleMouseDown={() => {
                    if (isLastSegment) onTaskRightHandleMouseDown(seg.taskId);
                  }}
                  showRightHandle={isLastSegment}
                />
              );
            })}
          </div>
        </div>
      </DndContext>

      <TaskModal
        open={modalOpen}
        initial={modalInitial}
        editId={editingId}
        onClose={() => {
          setModalOpen(false);
          setEditingId(null);
          setModalInitial(undefined);
        }}
        onSave={(payload, editId) => handleSave(payload, editId)}
      />
    </div>
  );
};

export default Calendar;
