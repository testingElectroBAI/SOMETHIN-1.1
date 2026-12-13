import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

function open(mode: 'date' | 'time', current: number, onPick: (d: Date) => void) {
  DateTimePickerAndroid.open({
    value: new Date(current),
    mode,
    is24Hour: true,
    onChange: (e, d) => {
      if (e.type === 'set' && d) onPick(d);
    },
  });
}

export const pickDate = (current: number, onPick: (d: Date) => void) => open('date', current, onPick);
export const pickTime = (current: number, onPick: (d: Date) => void) => open('time', current, onPick);

export function withDate(ts: number, picked: Date): number {
  const d = new Date(ts);
  d.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  return d.getTime();
}

export function withTime(ts: number, picked: Date): number {
  const d = new Date(ts);
  d.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return d.getTime();
}
