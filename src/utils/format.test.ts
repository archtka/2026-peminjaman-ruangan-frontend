import {
  formatDateTime,
  getStatusBadgeClass,
  splitHistoryLines,
  toDateTimeLocalValue,
} from './format';

describe('format utilities', () => {
  it('formats valid dates and returns dash for empty or invalid input', () => {
    expect(formatDateTime(null)).toBe('-');
    expect(formatDateTime(undefined)).toBe('-');
    expect(formatDateTime('invalid-date')).toBe('-');
    expect(formatDateTime('2026-12-21T09:30:00')).toContain('2026');
  });

  it('converts ISO strings to datetime-local safely without crashing on null', () => {
    expect(toDateTimeLocalValue(null)).toBe('');
    expect(toDateTimeLocalValue(undefined)).toBe('');
    expect(toDateTimeLocalValue('2026-12-21T09:30:00')).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
    );
  });

  it('returns correct badge class names for booking statuses', () => {
    expect(getStatusBadgeClass('Approved')).toBe('badge-approved');
    expect(getStatusBadgeClass('Rejected')).toBe('badge-rejected');
    expect(getStatusBadgeClass('Pending')).toBe('badge-pending');
  });

  it('splits multiline statusHistory cleanly and ignores empty lines', () => {
    expect(splitHistoryLines(null)).toEqual([]);
    expect(splitHistoryLines('')).toEqual([]);
    expect(
      splitHistoryLines('[21/12/2026 09:00] Dibuat\n\n[21/12/2026 10:00] Approved')
    ).toEqual([
      '[21/12/2026 09:00] Dibuat',
      '[21/12/2026 10:00] Approved',
    ]);
  });
});
