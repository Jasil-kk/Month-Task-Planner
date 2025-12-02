import {
  format as dfFormat,
  parseISO,
  differenceInCalendarDays,
} from "date-fns";

export const toISO = (d: Date) => dfFormat(d, "yyyy-MM-dd");

export const fromISO = (s: string) => parseISO(s);

export const daysBetweenInclusive = (aISO: string, bISO: string) =>
  Math.abs(differenceInCalendarDays(parseISO(bISO), parseISO(aISO))) + 1;
