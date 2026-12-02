export const IST_OFFSET_MINUTES = 330;

export const TIME_BANDS = {
  MORNING: 'morning',
  DAY: 'day',
  EVENING: 'evening',
  NIGHT: 'night',
  WEEKEND: 'weekend',
};

export function getIstDateParts(date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MINUTES * 60 * 1000);

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    weekday: shifted.getUTCDay(),
  };
}

export function getTimeBand(date) {
  const { hour, weekday } = getIstDateParts(date);

  if (weekday === 0 || weekday === 6) return TIME_BANDS.WEEKEND;
  if (hour >= 6 && hour < 11) return TIME_BANDS.MORNING;
  if (hour >= 11 && hour < 17) return TIME_BANDS.DAY;
  if (hour >= 17 && hour < 20) return TIME_BANDS.EVENING;
  return TIME_BANDS.NIGHT;
}
