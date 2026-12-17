import { format, parseISO, differenceInCalendarDays, getISOWeek, startOfISOWeek, addDays } from 'date-fns';
import { zhTW } from 'date-fns/locale';

export const dayKey = (d = new Date()) => format(d, 'yyyy-MM-dd');
export const fromKey = (k) => parseISO(k);
export const fmt = (d, f) => format(typeof d === 'string' ? parseISO(d) : d, f, { locale: zhTW });
export const weekKey = (d = new Date()) => `${format(d, 'RRRR')}-W${String(getISOWeek(d)).padStart(2, '0')}`;
export const weekDays = (d = new Date()) => {
  const s = startOfISOWeek(d);
  return Array.from({ length: 7 }, (_, i) => addDays(s, i));
};
export const dayOfYear = (d = new Date()) =>
  differenceInCalendarDays(d, new Date(d.getFullYear(), 0, 0));

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];
export const weekdayZh = (d) => `星期${WEEKDAY[(typeof d === 'string' ? parseISO(d) : d).getDay()]}`;
