/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { useEffect, useState } from 'react';
import { client } from '../api/client';
import type { Quote, Habit, LeaderboardEntry } from '../types';

export default function Dashboard() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    client.quote().then(setQuote).catch(() => setQuote(null));
    client.listHabits().then(setHabits).catch(() => setHabits([]));
    client.leaderboard().then(setBoard).catch(() => setBoard([]));
  }, []);

  const myStreak = board[0]?.currentStreak ?? 0;

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
        <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
          Motivation of the Day
        </div>
        {quote ? (
          <>
            <div style={{ fontSize: 20, fontStyle: 'italic' }}>“{quote.content}”</div>
            <div className="muted" style={{ marginTop: 8 }}>
              — {quote.author} <span className="badge">{quote.source}</span>
            </div>
          </>
        ) : (
          <div className="muted">Loading…</div>
        )}
      </div>

      <div className="row">
        <div className="card" style={{ flex: 1, minWidth: 200 }}>
          <div className="muted">Active habits</div>
          <div className="stat">{habits.length}</div>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 200 }}>
          <div className="muted">Top streak (your group)</div>
          <div className="stat">{myStreak} 🔥</div>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 200 }}>
          <div className="muted">People tracked</div>
          <div className="stat">{board.length}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Your habits</h3>
        {habits.length === 0 && <div className="muted">No habits yet — add some on the Habits page.</div>}
        {habits.map((h) => (
          <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: h.color }} />
            <strong>{h.name}</strong>
            <span className="muted">{h.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
