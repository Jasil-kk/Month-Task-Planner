import React from "react";
import { useDraggable } from "@dnd-kit/core";

type TaskBarSegmentProps = {
  segmentId: string;
  taskId: string;
  leftPercent: number;
  widthPercent: number;
  topPx: number;
  heightPx: number;
  color?: string;
  name?: string;
  pointerEvents?: "auto" | "none";
  onClick?: () => void;
  onRightHandleMouseDown?: () => void;
  showRightHandle?: boolean;
};

export const TaskBarSegment: React.FC<TaskBarSegmentProps> = ({
  segmentId,
  taskId,
  leftPercent,
  widthPercent,
  topPx,
  heightPx,
  color,
  name,
  pointerEvents = "auto",
  onClick,
  onRightHandleMouseDown,
  showRightHandle = false,
}) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `${segmentId}`,
    data: { type: "task", taskId },
  });

  const {
    attributes: resizeAttributes,
    listeners: resizeListeners,
    setNodeRef: setResizeRef,
  } = useDraggable({
    id: `resize-${taskId}-${segmentId}`,
    data: { type: "resize", taskId },
  });

  const translateX = transform?.x ?? 0;
  const translateY = transform?.y ?? 0;
  const transformStyle =
    translateX !== 0 || translateY !== 0
      ? `translate(${translateX}px, ${translateY}px)`
      : undefined;

  return (
    <div
      ref={setNodeRef}
      className="absolute flex items-center rounded text-white text-xs overflow-hidden cursor-grab"
      style={{
        left: `${leftPercent}%`,
        width: `${widthPercent}%`,
        top: `${topPx}px`,
        height: `${heightPx}px`,
        backgroundColor: color ?? "#22c55e",
        pointerEvents,
        transform: transformStyle,
        zIndex: 50,
      }}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        onClick && onClick();
      }}
      title={name}
    >
      <div className="px-2 truncate" style={{ lineHeight: `${heightPx}px` }}>
        {name}
      </div>

      {showRightHandle && (
        <div
          ref={setResizeRef}
          {...resizeAttributes}
          {...resizeListeners}
          onMouseDown={(e) => {
            e.stopPropagation();
            onRightHandleMouseDown && onRightHandleMouseDown();
          }}
          className="ml-auto h-full w-3 cursor-ew-resize"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06))",
            pointerEvents: "auto",
          }}
          title="Drag to resize"
        />
      )}
    </div>
  );
};

export default TaskBarSegment;
