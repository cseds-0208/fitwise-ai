import { getRequiredXpForLevel, getTitleForLevel, QUEST_DIFFICULTIES } from '../src/config/constants';
import { ProgressionService } from '../src/services/progression.service';

describe('Authoritative RPG Progression Engine', () => {
  describe('XP Formula: floor(100 * level^1.5)', () => {
    test('Calculates expected non-linear XP thresholds', () => {
      // Level 1: floor(100 * 1^1.5) = 100
      expect(getRequiredXpForLevel(1)).toBe(100);

      // Level 2: floor(100 * 2^1.5) = floor(100 * 2.8284) = 282
      expect(getRequiredXpForLevel(2)).toBe(282);

      // Level 3: floor(100 * 3^1.5) = floor(100 * 5.196) = 519
      expect(getRequiredXpForLevel(3)).toBe(519);

      // Level 4: floor(100 * 4^1.5) = floor(100 * 8) = 800
      expect(getRequiredXpForLevel(4)).toBe(800);
    });

    test('Progression is strictly non-linear and increases faster than linear Level * 100', () => {
      for (let lvl = 2; lvl <= 10; lvl++) {
        expect(getRequiredXpForLevel(lvl)).toBeGreaterThan(lvl * 100);
      }
    });
  });

  describe('Level-Up and XP Overflow Logic', () => {
    test('XP gain without level-up accumulates correctly', () => {
      // Starting Level 1, 20 XP, gaining 30 XP
      const result = ProgressionService.calculateXpGain(1, 20, 20, 30);
      expect(result.leveledUp).toBe(false);
      expect(result.newLevel).toBe(1);
      expect(result.currentXp).toBe(50);
      expect(result.requiredXp).toBe(100);
      expect(result.totalXp).toBe(50);
    });

    test('Level-up occurs when XP reaches or exceeds required threshold', () => {
      // Starting Level 1, 80 XP, gaining 50 XP (total 130 >= 100)
      const result = ProgressionService.calculateXpGain(1, 80, 80, 50);
      expect(result.leveledUp).toBe(true);
      expect(result.newLevel).toBe(2);
      expect(result.levelsGained).toBe(1);
      // Overflow: 130 - 100 = 30 XP into level 2
      expect(result.currentXp).toBe(30);
      expect(result.requiredXp).toBe(282);
    });

    test('Multi-level overflow works correctly with massive XP gain', () => {
      // Starting Level 1, 0 XP, gaining 450 XP
      // Level 1 requires 100 XP -> 350 leftover
      // Level 2 requires 282 XP -> 68 leftover
      // Reaches Level 3 with 68 XP
      const result = ProgressionService.calculateXpGain(1, 0, 0, 450);
      expect(result.leveledUp).toBe(true);
      expect(result.newLevel).toBe(3);
      expect(result.levelsGained).toBe(2);
      expect(result.currentXp).toBe(68);
      expect(result.requiredXp).toBe(519);
    });
  });

  describe('Attribute Bonuses and Difficulty Reward Mappings', () => {
    test('Difficulty gives server-controlled fixed rewards', () => {
      expect(QUEST_DIFFICULTIES.EASY.xp).toBe(25);
      expect(QUEST_DIFFICULTIES.MEDIUM.xp).toBe(50);
      expect(QUEST_DIFFICULTIES.HARD.xp).toBe(100);
      expect(QUEST_DIFFICULTIES.EPIC.xp).toBe(200);
    });

    test('Categories map to valid character attribute fields', () => {
      expect(ProgressionService.getAttributeField('INTELLECT')).toBe('intellect');
      expect(ProgressionService.getAttributeField('STRENGTH')).toBe('strength');
      expect(ProgressionService.getAttributeField('VITALITY')).toBe('vitality');
      expect(ProgressionService.getAttributeField('DISCIPLINE')).toBe('discipline');
      expect(ProgressionService.getAttributeField('CREATIVITY')).toBe('creativity');
    });
  });
});
