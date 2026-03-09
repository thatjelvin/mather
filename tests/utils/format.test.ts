import { formatPerformance, formatTimeSpent, slugify } from '@/lib/utils/format';

describe('Format Utilities', () => {
  describe('formatPerformance', () => {
    it('should format percentage correctly', () => {
      expect(formatPerformance(85.7)).toBe('86%');
      expect(formatPerformance(100)).toBe('100%');
      expect(formatPerformance(0)).toBe('0%');
    });
  });

  describe('formatTimeSpent', () => {
    it('should format seconds', () => {
      expect(formatTimeSpent(30)).toBe('30s');
    });

    it('should format minutes and seconds', () => {
      expect(formatTimeSpent(90)).toBe('1m 30s');
    });

    it('should format hours and minutes', () => {
      expect(formatTimeSpent(3720)).toBe('1h 2m');
    });
  });

  describe('slugify', () => {
    it('should create URL-friendly slugs', () => {
      expect(slugify('Hello World')).toBe('hello-world');
      expect(slugify('Linear Algebra 101')).toBe('linear-algebra-101');
      expect(slugify('Quadratic Equations!')).toBe('quadratic-equations');
    });
  });
});
