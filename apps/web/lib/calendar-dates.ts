/**
 * Calendar date and timezone utilities
 * Handles UTC storage, timezone display, daylight saving, all-day events
 */

import {
  format,
  parse,
  addMinutes,
  differenceInMinutes,
  isToday,
  isSameDay,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
} from 'date-fns';
import { formatInTimeZone, toZonedTime, fromZonedTime } from 'date-fns-tz';

const DEFAULT_TIMEZONE = 'Asia/Dubai';

/**
 * Convert UTC timestamp to user's timezone for display
 * Example: 2026-07-23T14:30:00Z in Dubai → "23 July 2026, 18:30"
 */
export function toUserTimezone(utcDate: Date, userTimezone: string = DEFAULT_TIMEZONE): Date {
  return toZonedTime(utcDate, userTimezone);
}

/**
 * Convert local datetime string to UTC timestamp for storage
 * Example: User in Dubai enters "23 July 2026, 18:30" → stores as 2026-07-23T14:30:00Z
 */
export function toUTC(localDate: Date, userTimezone: string = DEFAULT_TIMEZONE): Date {
  return fromZonedTime(localDate, userTimezone);
}

/**
 * Format event start time for display
 * Example: "Wed, Jul 23 • 6:30 PM" (in Dubai timezone, 24h format)
 */
export function formatEventTime(
  utcDate: Date,
  userTimezone: string = DEFAULT_TIMEZONE,
  use24hFormat: boolean = true
): string {
  const pattern = use24hFormat ? 'eee, MMM d • HH:mm' : 'eee, MMM d • h:mm a';
  return formatInTimeZone(utcDate, userTimezone, pattern);
}

/**
 * Format date range for calendar header
 * Example: "July 2026" or "Jul 23 - Jul 30, 2026"
 */
export function formatDateRange(
  startDate: Date,
  endDate: Date,
  userTimezone: string = DEFAULT_TIMEZONE
): string {
  if (isSameDay(startDate, endDate)) {
    return formatInTimeZone(startDate, userTimezone, 'MMMM d, yyyy');
  }

  const sameMonth = startDate.getMonth() === endDate.getMonth();
  if (sameMonth && startDate.getFullYear() === endDate.getFullYear()) {
    return `${formatInTimeZone(startDate, userTimezone, 'MMM d')} - ${formatInTimeZone(
      endDate,
      userTimezone,
      'd, yyyy'
    )}`;
  }

  return `${formatInTimeZone(startDate, userTimezone, 'MMM d, yyyy')} - ${formatInTimeZone(
    endDate,
    userTimezone,
    'MMM d, yyyy'
  )}`;
}

/**
 * Get UTC offset for a timezone
 * Example: "Asia/Dubai" → 14400 (UTC+4 in seconds)
 */
export function getTimezoneOffset(userTimezone: string = DEFAULT_TIMEZONE): number {
  const now = new Date();
  const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(now.toLocaleString('en-US', { timeZone: userTimezone }));
  return (tzDate.getTime() - utcDate.getTime()) / 1000;
}

/**
 * Check if event spans midnight in user's timezone
 * Returns true if start and end are on different days
 */
export function isOvernightEvent(
  startsAtUTC: Date,
  endsAtUTC: Date,
  userTimezone: string = DEFAULT_TIMEZONE
): boolean {
  const startDay = formatInTimeZone(startsAtUTC, userTimezone, 'yyyy-MM-dd');
  const endDay = formatInTimeZone(endsAtUTC, userTimezone, 'yyyy-MM-dd');
  return startDay !== endDay;
}

/**
 * Check if event is an all-day event
 * For display purposes (UI treats all_day flag as truth)
 */
export function isAllDayEvent(
  startsAtUTC: Date,
  endsAtUTC: Date,
  allDayFlag: boolean
): boolean {
  return allDayFlag;
}

/**
 * Get start of day in user's timezone (in UTC)
 */
export function getStartOfDayUTC(date: Date, userTimezone: string = DEFAULT_TIMEZONE): Date {
  const zonedDate = toZonedTime(date, userTimezone);
  const dayStart = startOfDay(zonedDate);
  return toUTC(dayStart, userTimezone);
}

/**
 * Get end of day in user's timezone (in UTC)
 */
export function getEndOfDayUTC(date: Date, userTimezone: string = DEFAULT_TIMEZONE): Date {
  const zonedDate = toZonedTime(date, userTimezone);
  const dayEnd = endOfDay(zonedDate);
  return toUTC(dayEnd, userTimezone);
}

/**
 * Get start of month in user's timezone (in UTC)
 */
export function getStartOfMonthUTC(date: Date, userTimezone: string = DEFAULT_TIMEZONE): Date {
  const zonedDate = toZonedTime(date, userTimezone);
  const monthStart = startOfMonth(zonedDate);
  return toUTC(monthStart, userTimezone);
}

/**
 * Get end of month in user's timezone (in UTC)
 */
export function getEndOfMonthUTC(date: Date, userTimezone: string = DEFAULT_TIMEZONE): Date {
  const zonedDate = toZonedTime(date, userTimezone);
  const monthEnd = endOfMonth(zonedDate);
  return toUTC(monthEnd, userTimezone);
}

/**
 * Check if date is today in user's timezone
 */
export function isTodayInTimezone(date: Date, userTimezone: string = DEFAULT_TIMEZONE): boolean {
  const zonedDate = toZonedTime(date, userTimezone);
  return isToday(zonedDate);
}

/**
 * Get day of week name in user's locale
 * Example: "Monday", "Tuesday", etc.
 */
export function getDayOfWeekName(date: Date, userTimezone: string = DEFAULT_TIMEZONE): string {
  const zonedDate = toZonedTime(date, userTimezone);
  return format(zonedDate, 'EEEE');
}

/**
 * Get short day of week name
 * Example: "Mon", "Tue", etc.
 */
export function getShortDayOfWeekName(
  date: Date,
  userTimezone: string = DEFAULT_TIMEZONE
): string {
  const zonedDate = toZonedTime(date, userTimezone);
  return format(zonedDate, 'EEE');
}

/**
 * Check if two events overlap in time
 * Returns true if event1.end > event2.start AND event1.start < event2.end
 */
export function eventsOverlap(
  event1Start: Date,
  event1End: Date,
  event2Start: Date,
  event2End: Date
): boolean {
  return event1End > event2Start && event1Start < event2End;
}

/**
 * Get duration in minutes between two times
 */
export function getDurationMinutes(startTime: Date, endTime: Date): number {
  return differenceInMinutes(endTime, startTime);
}

/**
 * Format duration as human-readable string
 * Example: 90 minutes → "1h 30m"
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Get week boundaries (Monday-Sunday by default)
 * Returns { weekStart, weekEnd } in UTC
 */
export function getWeekBoundariesUTC(
  date: Date,
  userTimezone: string = DEFAULT_TIMEZONE,
  weekStartsOnMonday: boolean = true
): { weekStart: Date; weekEnd: Date } {
  const zonedDate = toZonedTime(date, userTimezone);
  const weekStart = startOfWeek(zonedDate, { weekStartsOn: weekStartsOnMonday ? 1 : 0 });
  const weekEnd = endOfWeek(zonedDate, { weekStartsOn: weekStartsOnMonday ? 1 : 0 });

  return {
    weekStart: toUTC(weekStart, userTimezone),
    weekEnd: toUTC(weekEnd, userTimezone),
  };
}

/**
 * Check if time is in the future
 */
export function isInFuture(date: Date): boolean {
  return date > new Date();
}

/**
 * Check if time is in the past
 */
export function isInPast(date: Date): boolean {
  return date < new Date();
}

/**
 * Format relative time
 * Example: "in 2 hours", "3 days ago"
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMinutes = differenceInMinutes(date, now);

  if (Math.abs(diffMinutes) < 1) {
    return 'now';
  }

  if (Math.abs(diffMinutes) < 60) {
    const direction = diffMinutes > 0 ? 'in' : 'ago';
    return `${direction} ${Math.abs(diffMinutes)}m`;
  }

  const diffHours = Math.floor(Math.abs(diffMinutes) / 60);
  if (diffHours < 24) {
    const direction = diffMinutes > 0 ? 'in' : 'ago';
    return `${direction} ${diffHours}h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    const direction = diffMinutes > 0 ? 'in' : 'ago';
    return `${direction} ${diffDays}d`;
  }

  return formatInTimeZone(date, DEFAULT_TIMEZONE, 'MMM d, yyyy');
}

/**
 * Add minutes to a time, respecting timezone
 * Useful for calculating end time when user enters duration
 */
export function addMinutesInTimezone(
  startUTC: Date,
  minutes: number,
  userTimezone: string = DEFAULT_TIMEZONE
): Date {
  const zonedDate = toZonedTime(startUTC, userTimezone);
  const endZonedDate = addMinutes(zonedDate, minutes);
  return toUTC(endZonedDate, userTimezone);
}

/**
 * Get list of hours in a day for calendar view
 * Example: [0, 1, 2, ..., 23] or [12 AM, 1 AM, ..., 11 PM]
 */
export function getHoursForDay(use24hFormat: boolean = true): string[] {
  const hours: string[] = [];

  for (let i = 0; i < 24; i++) {
    if (use24hFormat) {
      hours.push(`${String(i).padStart(2, '0')}:00`);
    } else {
      const hour = i === 0 ? 12 : i > 12 ? i - 12 : i;
      const period = i < 12 ? 'AM' : 'PM';
      hours.push(`${hour}:00 ${period}`);
    }
  }

  return hours;
}
