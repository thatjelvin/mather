// Interleaving Algorithm for Practice Problem Selection
// 60% from current topic, 40% from related topics

export interface InterleavingConfig {
  primaryRatio: number;    // 0.6 = 60% primary topic
  relatedRatio: number;    // 0.4 = 40% related topics
  totalProblems: number;
}

export interface InterleavingResult {
  primaryCount: number;
  relatedCount: number;
  relatedTopicIds: string[];
}

const DEFAULT_CONFIG: InterleavingConfig = {
  primaryRatio: 0.6,
  relatedRatio: 0.4,
  totalProblems: 10,
};

/**
 * Calculate how many problems should come from primary vs related topics
 */
export function calculateInterleaving(
  relatedTopicIds: string[],
  config: InterleavingConfig = DEFAULT_CONFIG
): InterleavingResult {
  const { primaryRatio, totalProblems } = config;

  if (relatedTopicIds.length === 0) {
    return {
      primaryCount: totalProblems,
      relatedCount: 0,
      relatedTopicIds: [],
    };
  }

  const primaryCount = Math.ceil(totalProblems * primaryRatio);
  const relatedCount = totalProblems - primaryCount;

  // Distribute related problems evenly among related topics
  const selectedTopics = relatedTopicIds.slice(0, Math.min(relatedTopicIds.length, relatedCount));

  return {
    primaryCount,
    relatedCount,
    relatedTopicIds: selectedTopics,
  };
}

/**
 * Shuffle array ensuring no two consecutive items have the same topic
 */
export function shuffleWithConstraint<T extends { topicId: string }>(items: T[]): T[] {
  if (items.length <= 1) return items;

  const shuffled = [...items];
  
  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Try to fix consecutive same-topic problems
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i].topicId === shuffled[i - 1].topicId) {
      // Find a swap candidate
      for (let j = i + 1; j < shuffled.length; j++) {
        if (shuffled[j].topicId !== shuffled[i - 1].topicId) {
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          break;
        }
      }
    }
  }

  return shuffled;
}
