import { calculateInterleaving, shuffleWithConstraint } from '@/lib/algorithms/interleaving';

describe('Interleaving Algorithm', () => {
  describe('calculateInterleaving', () => {
    it('should return all primary when no related topics', () => {
      const result = calculateInterleaving([]);
      expect(result.primaryCount).toBe(10);
      expect(result.relatedCount).toBe(0);
      expect(result.relatedTopicIds).toEqual([]);
    });

    it('should split 60/40 with related topics', () => {
      const result = calculateInterleaving(['topic-1', 'topic-2', 'topic-3']);
      expect(result.primaryCount).toBe(6);
      expect(result.relatedCount).toBe(4);
    });

    it('should respect custom config', () => {
      const result = calculateInterleaving(['topic-1'], {
        primaryRatio: 0.8,
        relatedRatio: 0.2,
        totalProblems: 5,
      });
      expect(result.primaryCount).toBe(4);
      expect(result.relatedCount).toBe(1);
    });

    it('should limit related topics to available count', () => {
      const result = calculateInterleaving(['topic-1'], {
        primaryRatio: 0.5,
        relatedRatio: 0.5,
        totalProblems: 10,
      });
      expect(result.relatedTopicIds.length).toBeLessThanOrEqual(1);
    });
  });

  describe('shuffleWithConstraint', () => {
    it('should return empty array for empty input', () => {
      expect(shuffleWithConstraint([])).toEqual([]);
    });

    it('should return single item for single input', () => {
      const items = [{ topicId: 'a', value: 1 }];
      expect(shuffleWithConstraint(items)).toEqual(items);
    });

    it('should contain all original items', () => {
      const items = [
        { topicId: 'a', value: 1 },
        { topicId: 'b', value: 2 },
        { topicId: 'a', value: 3 },
        { topicId: 'b', value: 4 },
      ];
      const shuffled = shuffleWithConstraint(items);
      expect(shuffled).toHaveLength(4);
      expect(shuffled.map((i) => i.value).sort()).toEqual([1, 2, 3, 4]);
    });

    it('should try to avoid consecutive same-topic items', () => {
      const items = Array.from({ length: 20 }, (_, i) => ({
        topicId: i < 10 ? 'a' : 'b',
        value: i,
      }));
      
      // Run multiple times to check constraint is usually satisfied
      let consecutiveCount = 0;
      for (let run = 0; run < 10; run++) {
        const shuffled = shuffleWithConstraint([...items]);
        for (let i = 1; i < shuffled.length; i++) {
          if (shuffled[i].topicId === shuffled[i - 1].topicId) {
            consecutiveCount++;
          }
        }
      }
      // Should have very few consecutive same-topic items across all runs
      expect(consecutiveCount).toBeLessThan(50); // Generous threshold
    });
  });
});
