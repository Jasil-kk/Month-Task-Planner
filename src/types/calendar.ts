export type Category = "To Do" | "In Progress" | "Review" | "Completed";

export interface TaskItem {
  id: string;
  name: string;
  category: Category;
  start: string;
  end: string;
  color?: string;
}

export type TaskBarSegment = {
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
  taskId: number;
};
