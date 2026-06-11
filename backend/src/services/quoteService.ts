import axios from 'axios';
import NodeCache from 'node-cache';
import { env } from '../lib/env';

export interface Quote {
  content: string;
  author: string;
  source: 'api' | 'fallback';
}

// Cache one quote per UTC day so the "quote of the day" is stable and we avoid
// hammering the external API.
const cache = new NodeCache();

const fallbackQuotes: Omit<Quote, 'source'>[] = [
  { content: 'Small daily improvements are the key to staggering long-term results.', author: 'Anonymous' },
  { content: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { content: 'Motivation is what gets you started. Habit is what keeps you going.', author: 'Jim Ryun' },
  { content: 'Success is the product of daily habits, not once-in-a-lifetime transformations.', author: 'James Clear' },
  { content: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { content: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { content: 'Do something today that your future self will thank you for.', author: 'Anonymous' },
];

function todayKey(): string {
  return 'quote:' + new Date().toISOString().slice(0, 10);
}

function pickFallback(): Quote {
  const index = new Date().getUTCDate() % fallbackQuotes.length;
  return { ...fallbackQuotes[index], source: 'fallback' };
}

export async function getQuoteOfTheDay(): Promise<Quote> {
  const key = todayKey();
  const cached = cache.get<Quote>(key);
  if (cached) return cached;

  try {
    const { data } = await axios.get(env.quotesApiUrl, { timeout: 4000 });
    // Support quotable.io shape; degrade gracefully otherwise.
    const quote: Quote = {
      content: data?.content ?? data?.[0]?.q ?? pickFallback().content,
      author: data?.author ?? data?.[0]?.a ?? 'Unknown',
      source: 'api',
    };
    // Cache until end of UTC day.
    const secondsLeft = 86400 - Math.floor((Date.now() / 1000) % 86400);
    cache.set(key, quote, secondsLeft);
    return quote;
  } catch {
    const fallback = pickFallback();
    cache.set(key, fallback, 3600);
    return fallback;
  }
}
