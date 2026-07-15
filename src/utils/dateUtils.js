import {
  startOfMonth,
  endOfMonth,
  addDays,
  getDay,
  isAfter,
  isBefore,
  isSameDay
} from 'date-fns';

/**
 * Calculates the custom weeks for a given month and year based on the business rules:
 * - Entradas: Week 1 from 1st to 1st Sunday. Subsequent weeks: Tuesday to Sunday.
 * - Saidas: Week 1 from 1st to 1st Sunday. Subsequent weeks: Monday to Sunday.
 * 
 * @param {number} year - e.g., 2026
 * @param {number} month - 0-indexed (0 = Jan, 6 = Jul)
 * @param {'entradas'|'saidas'} type - type of financial record
 * @returns {Array<{semana: number, start: Date, end: Date}>}
 */
export const getCustomWeeks = (year, month, type) => {
  const monthStart = startOfMonth(new Date(year, month));
  const monthEnd = endOfMonth(new Date(year, month));

  const weeks = [];
  let currentStart = monthStart;
  let weekNumber = 1;

  while (isBefore(currentStart, monthEnd) || isSameDay(currentStart, monthEnd)) {
    // Find the next Sunday
    let currentEnd = currentStart;
    while (getDay(currentEnd) !== 0 && isBefore(currentEnd, monthEnd)) {
      currentEnd = addDays(currentEnd, 1);
    }

    if (isAfter(currentEnd, monthEnd)) {
      currentEnd = monthEnd;
    }

    weeks.push({
      semana: weekNumber,
      start: currentStart,
      end: currentEnd
    });

    // Determine the start of the NEXT week
    let nextStart = addDays(currentEnd, 1);

    // Apply custom rules for subsequent weeks
    if (type === 'entradas') {
      // Entradas skip Monday, start on Tuesday
      if (getDay(nextStart) === 1) { // If next day is Monday
        nextStart = addDays(nextStart, 1); // Skip to Tuesday
      }
    }

    currentStart = nextStart;
    weekNumber++;
  }

  return weeks;
};

/**
 * Helper to check if a date string 'YYYY-MM-DD' falls within a date range
 */
export const isWithinIntervalStr = (dateStr, start, end) => {
  if (!dateStr) return false;
  // Parse date string at local midnight
  const [year, month, day] = dateStr.split('-');
  const date = new Date(year, month - 1, day);

  // Set start to 00:00:00 and end to 23:59:59 for safe comparison
  const safeStart = new Date(start);
  safeStart.setHours(0, 0, 0, 0);

  const safeEnd = new Date(end);
  safeEnd.setHours(23, 59, 59, 999);

  return date >= safeStart && date <= safeEnd;
};
