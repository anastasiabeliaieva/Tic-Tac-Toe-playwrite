import { randomUUID } from 'node:crypto';

export function uniquePlayerName(prefix = 'Player'): string {
  return `${prefix} ${randomUUID().slice(0, 8)}`;
}
