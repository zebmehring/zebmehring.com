import { formatDate } from './library.mjs';
import { byTitle } from './order.mjs';

const dateRange = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

export function festivalCalendar(goals, today = new Date().toISOString().slice(0, 10)) {
  const festivals = goals.filter(goal => goal.event).map(goal => {
    const { dates, next, month, day, window } = goal.event;
    const schedule = dates ?? (next ? [{ start: next }] : []);
    const upcoming = schedule.filter(({ start, end = start }) => end >= today.slice(0, end.length))
      .sort((a, b) => a.start.localeCompare(b.start));
    const start = upcoming[0]?.start;

    return {
      goal,
      month: Number(start?.slice(5, 7)) || month,
      day: (start ? Number(start.slice(8, 10)) : day) || 32,
      dateLabel: upcoming.length ? upcoming.map(({ start, end }) => end
        ? dateRange.formatRange(new Date(start), new Date(end))
        : formatDate(start)).join(' · ') : window,
    };
  });

  return festivals.sort((a, b) => (a.month || 13) - (b.month || 13)
    || a.day - b.day || byTitle(a.goal.event.name, b.goal.event.name));
}
