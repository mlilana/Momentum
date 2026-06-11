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

// Renders each habit as an angular segment (ring). Within a segment, days are
// laid out as radial cells from inner to outer radius. Filled = completed.
export default function CircularProgress({ habits, daysInMonth, onToggle }: Props) {
  const size = 460;
  const center = size / 2;
  const innerRadius = 60;
  const outerRadius = 210;
  const ringCount = Math.max(habits.length, 1);
  const ringThickness = (outerRadius - innerRadius) / ringCount;
  const anglePer = (2 * Math.PI) / daysInMonth;

  // Convert polar to cartesian.
  const polar = (r: number, angle: number) => ({
    x: center + r * Math.cos(angle - Math.PI / 2),
    y: center + r * Math.sin(angle - Math.PI / 2),
  });

  // SVG path for an annular sector (a single day cell within a habit ring).
  function cellPath(rInner: number, rOuter: number, a0: number, a1: number): string {
    const p1 = polar(rInner, a0);
    const p2 = polar(rOuter, a0);
    const p3 = polar(rOuter, a1);
    const p4 = polar(rInner, a1);
    const largeArc = a1 - a0 > Math.PI ? 1 : 0;
    return [
      `M ${p1.x} ${p1.y}`,
      `L ${p2.x} ${p2.y}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p3.x} ${p3.y}`,
      `L ${p4.x} ${p4.y}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p1.x} ${p1.y}`,
      'Z',
    ].join(' ');
  }

  return (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
      <svg width={size} height={size}>
        {habits.map((habit, ringIndex) => {
          const rInner = innerRadius + ringIndex * ringThickness + 2;
          const rOuter = innerRadius + (ringIndex + 1) * ringThickness - 2;
          return habit.days.map((d) => {
            const a0 = (d.day - 1) * anglePer;
            const a1 = d.day * anglePer;
            return (
              <path
                key={`${habit.habitId}-${d.day}`}
                d={cellPath(rInner, rOuter, a0, a1)}
                fill={d.completed ? habit.color : 'rgba(255,255,255,0.05)'}
                stroke="#0f172a"
                strokeWidth={1}
                style={{ cursor: 'pointer' }}
                onClick={() => onToggle(habit.habitId, d.date)}
              >
                <title>{`${habit.name} — day ${d.day}`}</title>
              </path>
            );
          });
        })}
        <circle cx={center} cy={center} r={innerRadius - 4} fill="var(--panel)" stroke="var(--border)" />
        <text x={center} y={center - 4} textAnchor="middle" fill="var(--text)" fontSize={14} fontWeight={700}>
          {habits.length}
        </text>
        <text x={center} y={center + 14} textAnchor="middle" fill="var(--muted)" fontSize={11}>
          habits
        </text>
      </svg>

      <div>
        <h4 style={{ marginTop: 0 }}>Legend</h4>
        {habits.map((h) => (
          <div key={h.habitId} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
            <span style={{ width: 14, height: 14, borderRadius: 4, background: h.color }} />
            {h.name}
          </div>
        ))}
        <p className="muted" style={{ fontSize: 12, maxWidth: 220 }}>
          Each ring is a habit; each wedge is a day of the month. Click a wedge to
          toggle completion.
        </p>
      </div>
    </div>
  );
}
