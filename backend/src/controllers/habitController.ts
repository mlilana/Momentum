import { Request, Response } from 'express';
import * as habitService from '../services/habitService';

export async function list(req: Request, res: Response) {
  const habits = await habitService.listHabits(req.user!.sub);
  res.json(habits);
}

export async function create(req: Request, res: Response) {
  const { name, description, color } = req.body ?? {};
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'name is required' });
  }
  const habit = await habitService.createHabit(req.user!.sub, { name, description, color });
  res.status(201).json(habit);
}

export async function update(req: Request, res: Response) {
  const habit = await habitService.updateHabit(req.user!.sub, req.params.id, req.body ?? {});
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  res.json(habit);
}

export async function remove(req: Request, res: Response) {
  const ok = await habitService.deleteHabit(req.user!.sub, req.params.id);
  if (!ok) return res.status(404).json({ error: 'Habit not found' });
  res.status(204).send();
}
