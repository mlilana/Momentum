/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GridProgress from './GridProgress';
import type { HabitProgress } from '../types';

function makeHabit(overrides: Partial<HabitProgress> = {}): HabitProgress {
  return {
    habitId: 'h1',
    name: 'Read',
    color: '#4f46e5',
    days: [
      { day: 1, date: '2026-06-01T00:00:00.000Z', completed: false },
      { day: 2, date: '2026-06-02T00:00:00.000Z', completed: true },
      { day: 3, date: '2026-06-03T00:00:00.000Z', completed: false },
    ],
    ...overrides,
  };
}

describe('components/GridProgress', () => {
  it('renders a column header for every day of the month', () => {
    render(<GridProgress habits={[makeHabit()]} daysInMonth={3} onToggle={vi.fn()} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders a row per habit with its name', () => {
    const habits = [
      makeHabit({ habitId: 'h1', name: 'Read' }),
      makeHabit({ habitId: 'h2', name: 'Run' }),
    ];
    render(<GridProgress habits={habits} daysInMonth={3} onToggle={vi.fn()} />);

    expect(screen.getByText('Read')).toBeInTheDocument();
    expect(screen.getByText('Run')).toBeInTheDocument();
  });

  it('shows an empty-state message when there are no habits', () => {
    render(<GridProgress habits={[]} daysInMonth={30} onToggle={vi.fn()} />);
    expect(screen.getByText('No habits to show.')).toBeInTheDocument();
  });

  it('calls onToggle with the habit id and date when a cell is clicked', () => {
    const onToggle = vi.fn();
    const { container } = render(
      <GridProgress habits={[makeHabit()]} daysInMonth={3} onToggle={onToggle} />
    );

    const cells = container.querySelectorAll('.cell');
    expect(cells).toHaveLength(3);

    fireEvent.click(cells[1]);

    expect(onToggle).toHaveBeenCalledWith('h1', '2026-06-02T00:00:00.000Z');
  });
});
