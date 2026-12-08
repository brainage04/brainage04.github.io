import { describe, expect, it } from 'vitest';
import { formatBlogDate } from './formatDate';

describe('formatBlogDate', () => {
  it('formats the calendar date and time in Brisbane rather than UTC', () => {
    expect(formatBlogDate(new Date('2026-01-01T15:30:00Z'))).toBe('02 Jan 2026, 01:30 AEST');
  });

  it('writes Brisbane midnight as 00:00, not 24:00', () => {
    expect(formatBlogDate(new Date('2026-01-01T14:00:00Z'))).toBe('02 Jan 2026, 00:00 AEST');
  });

  it('keeps the previous Brisbane day one minute before midnight', () => {
    expect(formatBlogDate(new Date('2026-01-01T13:59:00Z'))).toBe('01 Jan 2026, 23:59 AEST');
  });
});
