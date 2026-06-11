/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { useEffect, useState, useCallback } from 'react';
import { client } from '../api/client';
import type { ProgressGrid } from '../types';
import CircularProgress from '../components/CircularProgress';
import GridProgress from '../components/GridProgress';

type View = 'circular' | 'grid';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Progress() {
  const now = new Date();
  const [year] = useState(now.getUTCFullYear());
  const [month] = useState(now.getUTCMonth() + 1);
  const [view, setView] = useState<View>('circular');
  const [data, setData] = useState<ProgressGrid | null>(null);

  const load = useCallback(() => {
    client.progress(year, month).then(setData).catch(() => setData(null));
  }, [year, month]);

  useEffect(load, [load]);

  async function toggle(habitId: string, dateIso: string) {
    await client.toggleEntry(habitId, dateIso);
    load();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>
          Progress — {MONTHS[month - 1]} {year}
        </h1>
        <div className="toggle-group">
          <button className={view === 'circular' ? 'active' : ''} onClick={() => setView('circular')}>
            Circular
          </button>
          <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}>
            Grid
          </button>
        </div>
      </div>

      <div className="card">
        {!data && <div className="muted">Loading…</div>}
        {data && view === 'circular' && (
          <CircularProgress habits={data.habits} daysInMonth={data.daysInMonth} onToggle={toggle} />
        )}
        {data && view === 'grid' && (
          <GridProgress habits={data.habits} daysInMonth={data.daysInMonth} onToggle={toggle} />
        )}
        {data && data.habits.length === 0 && (
          <div className="muted">Add habits first to track progress.</div>
        )}
      </div>
    </div>
  );
}
