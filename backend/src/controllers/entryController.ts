import { Request, Response } from 'express';
import * as entryService from '../services/entryService';

export async function toggle(req: Request, res: Response) {
  const { habitId, date } = req.body ?? {};
  if (!habitId || !date) {
    return res.status(400).json({ error: 'habitId and date are required' });
  }
  const result = await entryService.toggleEntry(req.user!.sub, habitId, date);
  if (!result) return res.status(404).json({ error: 'Habit not found' });
  res.json(result);
}
