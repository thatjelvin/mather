// SM-2 Spaced Repetition Algorithm
// Adapted for math learning as described in architecture.md

export interface SM2State {
  easinessFactor: number;  // EF (difficulty: 1.3 to 5.0)
  interval: number;        // I (days between reviews)
  repetitionCount: number; // N (number of successful reviews)
}

export interface SM2Input {
  state: SM2State;
  performancePercent: number; // 0-100
}

export interface SM2Result {
  newState: SM2State;
  nextReviewDate: Date;
}

const MAX_INTERVAL = 365;
const MIN_EF = 1.3;
const MAX_EF = 5.0;

/**
 * Convert performance percentage to SM-2 quality score (0-5)
 */
export function performanceToQuality(performancePercent: number): number {
  if (performancePercent >= 95) return 5;  // Perfect
  if (performancePercent >= 85) return 4;  // Good with minor errors
  if (performancePercent >= 70) return 3;  // Correct with difficulty
  if (performancePercent >= 50) return 2;  // Significant difficulty
  if (performancePercent >= 30) return 1;  // Mostly wrong
  return 0;                                 // Complete blackout
}

/**
 * Calculate new SM-2 state based on performance
 */
export function calculateSM2(input: SM2Input): SM2Result {
  const { state, performancePercent } = input;
  const quality = performanceToQuality(performancePercent);

  let { easinessFactor, interval, repetitionCount } = state;

  if (quality < 3) {
    // Failed: restart learning
    repetitionCount = 0;
    interval = 1;
  } else {
    // Passed: calculate new interval
    if (repetitionCount === 0) {
      interval = 1;
    } else if (repetitionCount === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easinessFactor);
    }
    repetitionCount += 1;
  }

  // Update easiness factor
  const newEF = easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easinessFactor = Math.max(MIN_EF, Math.min(MAX_EF, newEF));

  // Cap interval
  interval = Math.min(interval, MAX_INTERVAL);

  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    newState: {
      easinessFactor,
      interval,
      repetitionCount,
    },
    nextReviewDate,
  };
}

/**
 * Determine topic status based on performance and review history
 */
export function determineTopicStatus(
  averagePerformance: number,
  totalReviews: number,
  currentStatus: string
): string {
  if (currentStatus === 'MASTERED') return 'MASTERED';
  
  if (totalReviews >= 5 && averagePerformance >= 70) {
    return 'READY_FOR_MASTERY';
  }
  if (totalReviews > 0 && averagePerformance >= 50) {
    return 'REVIEWING';
  }
  if (totalReviews > 0) {
    return 'LEARNING';
  }
  return 'NOT_STARTED';
}

/**
 * Get default SM-2 initial state
 */
export function getInitialSM2State(): SM2State {
  return {
    easinessFactor: 2.5,
    interval: 0,
    repetitionCount: 0,
  };
}
