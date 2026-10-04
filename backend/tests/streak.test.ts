import { StreakService } from '../src/services/streak.service';

describe('Authoritative Streak Calculator', () => {
  test('First quest completion ever starts streak at 1', () => {
    const result = StreakService.calculateNewStreak(0, 0, null, new Date());
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(1);
    expect(result.isNewDayCompletion).toBe(true);
  });

  test('Same-day subsequent quest completion preserves streak without double counting', () => {
    const now = new Date();
    const result = StreakService.calculateNewStreak(3, 5, now, now);
    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(5);
    expect(result.isNewDayCompletion).toBe(false);
  });

  test('Consecutive day completion increments streak', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const today = new Date();
    const result = StreakService.calculateNewStreak(6, 6, yesterday, today);
    expect(result.currentStreak).toBe(7);
    expect(result.longestStreak).toBe(7);
    expect(result.isNewDayCompletion).toBe(true);
    // 7-day milestone bonus
    expect(result.milestoneBonusGold).toBe(100);
    expect(result.milestoneMessage).toContain('7-Day Streak');
  });

  test('Broken streak (>1 calendar day gap) resets to 1', () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const today = new Date();
    const result = StreakService.calculateNewStreak(15, 15, threeDaysAgo, today);
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(15); // Longest streak preserved!
    expect(result.isNewDayCompletion).toBe(true);
  });
});
