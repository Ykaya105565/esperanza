import { format, formatDistanceToNow, isToday, isYesterday, startOfWeek, addDays } from 'date-fns';
import { tr } from 'date-fns/locale';

export function formatRelative(dateStr: string): string {
  const date = new Date(dateStr);
  if (isToday(date)) return 'Bugün ' + format(date, 'HH:mm');
  if (isYesterday(date)) return 'Dün ' + format(date, 'HH:mm');
  return formatDistanceToNow(date, { addSuffix: true, locale: tr });
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'd MMMM yyyy', { locale: tr });
}

export function getWeekStart(date = new Date()): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function getWeekDays(startDate: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(startDate, i));
}

export function minutesToHoursStr(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} dk`;
  if (m === 0) return `${h} saat`;
  return `${h}s ${m}dk`;
}

export function pctStr(current: number, total: number): string {
  if (total === 0) return '0%';
  return `%${Math.round((current / total) * 100)}`;
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}
