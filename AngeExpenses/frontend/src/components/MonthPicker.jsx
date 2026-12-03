import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonth } from '../format.js';

function shiftMonth(value, difference) {
  const date = new Date(`${value}-01T12:00:00`);
  date.setMonth(date.getMonth() + difference);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export default function MonthPicker({ month, onChange }) {
  return (
    <div className="month-picker">
      <button className="month-arrow" aria-label="Previous month" onClick={() => onChange(shiftMonth(month, -1))}><ChevronLeft size={17} /></button>
      <label className="month-picker-label">
        <span>{formatMonth(month)}</span>
        <input className="month-picker-input" type="month" value={month} onChange={(event) => event.target.value && onChange(event.target.value)} aria-label="Choose month" />
      </label>
      <button className="month-arrow" aria-label="Next month" onClick={() => onChange(shiftMonth(month, 1))}><ChevronRight size={17} /></button>
    </div>
  );
}
