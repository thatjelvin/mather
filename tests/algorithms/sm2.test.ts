import { calculateSM2, performanceToQuality, determineTopicStatus, getInitialSM2State } from '@/lib/algorithms/sm2';

describe('SM-2 Algorithm', () => {
  describe('performanceToQuality', () => {
    it('should return 5 for 95%+ performance', () => {
      expect(performanceToQuality(100)).toBe(5);
      expect(performanceToQuality(95)).toBe(5);
    });

    it('should return 4 for 85-94% performance', () => {
      expect(performanceToQuality(90)).toBe(4);
      expect(performanceToQuality(85)).toBe(4);
    });

    it('should return 3 for 70-84% performance', () => {
      expect(performanceToQuality(80)).toBe(3);
      expect(performanceToQuality(70)).toBe(3);
    });

    it('should return 2 for 50-69% performance', () => {
      expect(performanceToQuality(60)).toBe(2);
      expect(performanceToQuality(50)).toBe(2);
    });

    it('should return 1 for 30-49% performance', () => {
      expect(performanceToQuality(40)).toBe(1);
      expect(performanceToQuality(30)).toBe(1);
    });

    it('should return 0 for <30% performance', () => {
      expect(performanceToQuality(20)).toBe(0);
      expect(performanceToQuality(0)).toBe(0);
    });
  });

  describe('calculateSM2', () => {
    const initialState = getInitialSM2State();

    it('should set interval to 1 on first successful review', () => {
      const result = calculateSM2({
        state: initialState,
        performancePercent: 90,
      });
      expect(result.newState.interval).toBe(1);
      expect(result.newState.repetitionCount).toBe(1);
    });

    it('should set interval to 6 on second successful review', () => {
      const result = calculateSM2({
        state: { easinessFactor: 2.5, interval: 1, repetitionCount: 1 },
        performancePercent: 90,
      });
      expect(result.newState.interval).toBe(6);
      expect(result.newState.repetitionCount).toBe(2);
    });

    it('should multiply interval by EF on subsequent reviews', () => {
      const result = calculateSM2({
        state: { easinessFactor: 2.5, interval: 6, repetitionCount: 2 },
        performancePercent: 90,
      });
      expect(result.newState.interval).toBe(15); // 6 * 2.5 = 15
      expect(result.newState.repetitionCount).toBe(3);
    });

    it('should reset on poor performance (< 70%)', () => {
      const result = calculateSM2({
        state: { easinessFactor: 2.5, interval: 15, repetitionCount: 3 },
        performancePercent: 40,
      });
      expect(result.newState.interval).toBe(1);
      expect(result.newState.repetitionCount).toBe(0);
    });

    it('should decrease EF for lower quality responses', () => {
      const result = calculateSM2({
        state: { easinessFactor: 2.5, interval: 6, repetitionCount: 2 },
        performancePercent: 70,
      });
      expect(result.newState.easinessFactor).toBeLessThan(2.5);
    });

    it('should increase EF for high quality responses', () => {
      const result = calculateSM2({
        state: { easinessFactor: 2.5, interval: 6, repetitionCount: 2 },
        performancePercent: 100,
      });
      expect(result.newState.easinessFactor).toBeGreaterThan(2.5);
    });

    it('should not let EF drop below 1.3', () => {
      const result = calculateSM2({
        state: { easinessFactor: 1.3, interval: 1, repetitionCount: 0 },
        performancePercent: 30,
      });
      expect(result.newState.easinessFactor).toBeGreaterThanOrEqual(1.3);
    });

    it('should cap interval at 365 days', () => {
      const result = calculateSM2({
        state: { easinessFactor: 5.0, interval: 200, repetitionCount: 10 },
        performancePercent: 100,
      });
      expect(result.newState.interval).toBeLessThanOrEqual(365);
    });

    it('should set a future nextReviewDate', () => {
      const now = new Date();
      const result = calculateSM2({
        state: initialState,
        performancePercent: 90,
      });
      expect(result.nextReviewDate.getTime()).toBeGreaterThan(now.getTime());
    });
  });

  describe('determineTopicStatus', () => {
    it('should return NOT_STARTED for no reviews', () => {
      expect(determineTopicStatus(0, 0, 'NOT_STARTED')).toBe('NOT_STARTED');
    });

    it('should return LEARNING for low performance', () => {
      expect(determineTopicStatus(40, 3, 'NOT_STARTED')).toBe('LEARNING');
    });

    it('should return REVIEWING for moderate performance', () => {
      expect(determineTopicStatus(60, 3, 'NOT_STARTED')).toBe('REVIEWING');
    });

    it('should return READY_FOR_MASTERY after 5+ reviews with 70%+', () => {
      expect(determineTopicStatus(80, 6, 'REVIEWING')).toBe('READY_FOR_MASTERY');
    });

    it('should keep MASTERED status', () => {
      expect(determineTopicStatus(90, 10, 'MASTERED')).toBe('MASTERED');
    });
  });

  describe('getInitialSM2State', () => {
    it('should return default values', () => {
      const state = getInitialSM2State();
      expect(state.easinessFactor).toBe(2.5);
      expect(state.interval).toBe(0);
      expect(state.repetitionCount).toBe(0);
    });
  });
});
