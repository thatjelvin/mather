// Application-wide constants

export const APP_NAME = 'MathFlow';

// Spaced Repetition
export const SM2_DEFAULTS = {
  INITIAL_EF: 2.5,
  MIN_EF: 1.3,
  MAX_EF: 5.0,
  MAX_INTERVAL: 365,
};

// Practice
export const PRACTICE_DEFAULTS = {
  PROBLEMS_PER_SESSION: 10,
  PRIMARY_RATIO: 0.6,
  RELATED_RATIO: 0.4,
  MAX_HINTS: 4,
  MAX_ATTEMPTS: 3,
};

// Mastery Assessment
export const MASTERY_DEFAULTS = {
  MIN_REVIEWS_FOR_MASTERY: 5,
  MIN_PERFORMANCE_FOR_MASTERY: 70,
  MASTERY_TEST_PROBLEMS: 10,
  MASTERY_PASS_THRESHOLD: 80,
  MASTERED_REVIEW_INTERVAL: 30,
  FAILED_MASTERY_REVIEW_INTERVAL: 3,
};

// Difficulty levels
export const DIFFICULTY_LEVELS = {
  1: 'Scaffolded',
  2: 'Standard',
  3: 'Challenge',
} as const;

// Free tier limits
export const FREE_TIER = {
  MAX_TOPICS: 50,
  MAX_PROBLEMS_PER_DAY: 10,
};

// Chat limits
export const CHAT_LIMITS = {
  MAX_FOLLOWUPS_PER_SESSION: 10,
};

// LLM
export const LLM_DEFAULTS = {
  MAX_SUMMARY_TOKENS: 2000,
  MAX_PROBLEM_TOKENS: 1500,
  MAX_GRADE_TOKENS: 500,
  MAX_CHAT_TOKENS: 800,
  MIN_REQUEST_INTERVAL_MS: 100,
  MAX_CONCURRENT_REQUESTS: 5,
};

// Grade level display names
export const GRADE_LEVEL_NAMES: Record<string, string> = {
  GRADE_6: '6th Grade',
  GRADE_7: '7th Grade',
  GRADE_8: '8th Grade',
  GRADE_9: '9th Grade',
  GRADE_10: '10th Grade',
  GRADE_11: '11th Grade',
  GRADE_12: '12th Grade',
  COLLEGE: 'College',
  ADULT: 'Adult',
};

// Status display names & colors
export const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  NOT_STARTED: { label: 'Not Started', color: 'gray' },
  LEARNING: { label: 'Learning', color: 'blue' },
  REVIEWING: { label: 'Reviewing', color: 'yellow' },
  READY_FOR_MASTERY: { label: 'Ready for Mastery', color: 'orange' },
  MASTERED: { label: 'Mastered', color: 'green' },
};
