import { format } from "date-fns";

type DayCellProps = {
  date: Date;
  inMonth: boolean;
  isToday: boolean;
  onMouseDown: (d: Date) => void;
  onMouseEnter: (d: Date) => void;
  onMouseUp: (d: Date) => void;
  onDayDragEnter?: (d: Date) => void;
};

export const DayCell: React.FC<DayCellProps> = ({
  date,
  inMonth,
  isToday,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  onDayDragEnter,
}) => {
  const dayLabel = format(date, "d");

  return (
    <div
      onMouseDown={() => onMouseDown(date)}
      onMouseEnter={() => {
        onMouseEnter(date);
        onDayDragEnter && onDayDragEnter(date);
      }}
      onMouseUp={() => onMouseUp(date)}
      className={`h-32 border relative select-none ${
        !inMonth ? "bg-gray-50 text-gray-400" : ""
      }`}
    >
      <p
        className={`w-7 h-7 rounded-full grid place-items-center font-medium text-sm ${
          isToday ? "bg-blue-600 text-white" : ""
        }`}
      >
        {dayLabel}
      </p>
    </div>
  );
};
