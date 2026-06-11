/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import type { HabitProgress } from '../types';

interface Props {
  habits: HabitProgress[];
  daysInMonth: number;
  onToggle: (habitId: string, dateIso: string) => void;
}

// Grid view: rows = habits, columns = days 1..daysInMonth. Click a cell to toggle.
export default function GridProgress({ habits, daysInMonth, onToggle }: Props) {
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th className="habit-name">Habit</th>
            {days.map((d) => (
              <th key={d}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {habits.map((h) => (
            <tr key={h.habitId}>
              <td className="habit-name">
                <span
                  style={{
                    display: 'inline-block',
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: h.color,
                    marginRight: 6,
                  }}
                />
                {h.name}
              </td>
              {h.days.map((d) => (
                <td key={d.day}>
                  <div
                    className="cell"
                    title={`${h.name} — day ${d.day}`}
                    style={{ background: d.completed ? h.color : undefined }}
                    onClick={() => onToggle(h.habitId, d.date)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {habits.length === 0 && <div className="muted" style={{ padding: 12 }}>No habits to show.</div>}
    </div>
  );
}
