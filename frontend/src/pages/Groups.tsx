/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { useEffect, useState } from 'react';
import { client } from '../api/client';
import type { Group, LeaderboardEntry } from '../types';

export default function Groups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);
  const [newName, setNewName] = useState('');
  const [joinCode, setJoinCode] = useState('');

  function load() {
    client.listGroups().then(setGroups).catch(() => setGroups([]));
    client.leaderboard().then(setBoard).catch(() => setBoard([]));
  }

  useEffect(load, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await client.createGroup(newName.trim());
    setNewName('');
    load();
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      await client.joinGroup(joinCode.trim());
      setJoinCode('');
      load();
    } catch {
      alert('Group not found for that code.');
    }
  }

  return (
    <div>
      <h1>Groups &amp; Leaderboard</h1>

      <div className="row">
        <div className="card" style={{ flex: 1, minWidth: 260 }}>
          <h3 style={{ marginTop: 0 }}>Create a group</h3>
          <form onSubmit={create} className="row">
            <input placeholder="Group name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <button className="btn" type="submit">Create</button>
          </form>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 260 }}>
          <h3 style={{ marginTop: 0 }}>Join a group</h3>
          <form onSubmit={join} className="row">
            <input placeholder="Join code" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
            <button className="btn secondary" type="submit">Join</button>
          </form>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Leaderboard</h3>
        <table>
          <thead>
            <tr>
              <th className="habit-name">#</th>
              <th className="habit-name">Member</th>
              <th>Current streak</th>
              <th>Completed</th>
            </tr>
          </thead>
          <tbody>
            {board.map((e, i) => (
              <tr key={e.userId}>
                <td className="habit-name">{i + 1}</td>
                <td className="habit-name">
                  {e.avatarUrl && (
                    <img src={e.avatarUrl} width={22} height={22} style={{ borderRadius: '50%', marginRight: 8, verticalAlign: 'middle' }} alt="" />
                  )}
                  {e.name}
                </td>
                <td>{e.currentStreak} 🔥</td>
                <td>{e.completedCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {board.length === 0 && <div className="muted">No data yet.</div>}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Your groups</h3>
        {groups.length === 0 && <div className="muted">You're not in any group yet.</div>}
        {groups.map((g) => (
          <div key={g.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <strong>{g.name}</strong>{' '}
            <span className="badge">code: {g.joinCode}</span>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
              {g.members.map((m) => m.user.name ?? m.user.email).join(', ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
