/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import axios from 'axios';
import type {
  Habit,
  Quote,
  ProgressGrid,
  Group,
  LeaderboardEntry,
  User,
} from '../types';

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

const TOKEN_KEY = 'momentum_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({ baseURL });

// Attach the JWT to every request when present.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear the token so the app routes back to login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      tokenStore.clear();
    }
    return Promise.reject(error);
  }
);

export const apiUrls = {
  googleLogin: `${baseURL}/auth/google`,
  microsoftLogin: `${baseURL}/auth/microsoft`,
  authConfig: `${baseURL}/auth/config`,
};

export const client = {
  // Auth / user
  me: () => api.get<User>('/api/me').then((r) => r.data),

  // Public
  quote: () => api.get<Quote>('/api/quotes').then((r) => r.data),

  // Habits
  listHabits: () => api.get<Habit[]>('/api/habits').then((r) => r.data),
  createHabit: (data: { name: string; description?: string; color?: string }) =>
    api.post<Habit>('/api/habits', data).then((r) => r.data),
  updateHabit: (id: string, data: Partial<Habit>) =>
    api.put<Habit>(`/api/habits/${id}`, data).then((r) => r.data),
  deleteHabit: (id: string) => api.delete(`/api/habits/${id}`),

  // Entries
  toggleEntry: (habitId: string, date: string) =>
    api.post('/api/entries/toggle', { habitId, date }).then((r) => r.data),

  // Progress
  progress: (year?: number, month?: number) =>
    api
      .get<ProgressGrid>('/api/progress', { params: { year, month } })
      .then((r) => r.data),

  // Groups
  listGroups: () => api.get<Group[]>('/api/groups').then((r) => r.data),
  createGroup: (name: string) => api.post<Group>('/api/groups', { name }).then((r) => r.data),
  joinGroup: (joinCode: string) =>
    api.post<Group>('/api/groups/join', { joinCode }).then((r) => r.data),

  // Leaderboard
  leaderboard: () => api.get<LeaderboardEntry[]>('/api/leaderboard').then((r) => r.data),
};
