/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { useEffect, useState } from 'react';
import { client } from '../api/client';
import type { Habit } from '../types';

const COLORS = ['#4f46e5', '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#a855f7'];

export default function Habits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  function load() {
    client.listHabits().then(setHabits).catch(() => setHabits([]));
  }

  useEffect(load, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await client.createHabit({ name: name.trim(), description: description.trim(), color });
    setName('');
    setDescription('');
    load();
  }

  async function remove(id: string) {
    await client.deleteHabit(id);
    load();
  }

  return (
    <div>
      <h1>Habits</h1>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Add a habit</h3>
        <form onSubmit={add} className="row" style={{ alignItems: 'center' }}>
          <input placeholder="Habit name" value={name} onChange={(e) => setName(e.target.value)} />
          <input
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <select value={color} onChange={(e) => setColor(e.target.value)}>
            {COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Your habits</h3>
        {habits.length === 0 && <div className="muted">No habits yet.</div>}
        {habits.map((h) => (
          <div
            key={h.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 0',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: h.color }} />
              <strong>{h.name}</strong>
              <span className="muted">{h.description}</span>
            </div>
            <button className="btn danger" onClick={() => remove(h.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
