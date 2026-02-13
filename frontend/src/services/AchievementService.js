import { db } from '../db';
import { NotificationService } from './NotificationService';
import { v4 as uuidv4 } from 'uuid';

const ACHIEVEMENTS = [
  { id: 'first_checkin', title: 'First Step', description: 'Complete your first mood check-in', icon: '🌟', condition: (stats) => stats.totalMoods >= 1 },
  { id: 'streak_3', title: '3-Day Streak', description: 'Check in for 3 days in a row', icon: '🔥', condition: (stats) => stats.streak >= 3 },
  { id: 'streak_7', title: 'Week Warrior', description: 'Check in for 7 days in a row', icon: '💪', condition: (stats) => stats.streak >= 7 },
  { id: 'streak_30', title: 'Monthly Master', description: 'Check in for 30 days in a row', icon: '👑', condition: (stats) => stats.streak >= 30 },
  { id: 'first_meditation', title: 'Inner Peace', description: 'Complete your first meditation', icon: '🧘', condition: (stats) => stats.totalMeditations >= 1 },
  { id: 'meditation_10', title: 'Zen Master', description: 'Complete 10 meditation sessions', icon: '☮️', condition: (stats) => stats.totalMeditations >= 10 },
  { id: 'first_note', title: 'Journaler', description: 'Write your first journal entry', icon: '📝', condition: (stats) => stats.totalNotes >= 1 },
  { id: 'notes_50', title: 'Prolific Writer', description: 'Write 50 journal entries', icon: '📚', condition: (stats) => stats.totalNotes >= 50 },
  { id: 'mood_variety', title: 'Emotional Explorer', description: 'Log all 5 different moods', icon: '🎭', condition: (stats) => stats.uniqueMoods >= 5 },
  { id: 'week_complete', title: 'Full Week', description: 'Check in every day this week', icon: '📅', condition: (stats) => stats.weekComplete === true }
];

export const AchievementService = {
  // Check and unlock achievements
  checkAchievements: async (userId) => {
    const stats = await AchievementService.getUserStats(userId);
    const unlocked = await db.achievements.where('user_id').equals(userId).toArray();
    const unlockedIds = new Set(unlocked.map(a => a.achievement_id));

    const newAchievements = [];

    for (const achievement of ACHIEVEMENTS) {
      if (!unlockedIds.has(achievement.id) && achievement.condition(stats)) {
        const newAchievement = {
          id: uuidv4(),
          user_id: userId,
          achievement_id: achievement.id,
          unlocked_at: new Date().toISOString()
        };
        
        await db.achievements.add(newAchievement);
        newAchievements.push({ ...achievement, ...newAchievement });

        // Send notification
        await NotificationService.sendNotification(
          `Achievement Unlocked! ${achievement.icon}`,
          achievement.title,
          { url: '/achievements' }
        );
      }
    }

    return newAchievements;
  },

  // Get user statistics for achievement checking
  getUserStats: async (userId) => {
    const moods = await db.moods.where('user_id').equals(userId).toArray();
    const meditations = await db.meditations.where('user_id').equals(userId).toArray();
    const notes = await db.notes.where('user_id').equals(userId).toArray();

    // Calculate streak
    let streak = 0;
    if (moods.length > 0) {
      const sortedMoods = moods.sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at));
      const uniqueDates = new Set(sortedMoods.map(m => new Date(m.occurred_at).toDateString()));
      
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      
      while (uniqueDates.has(currentDate.toDateString())) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      }
    }

    // Check week complete
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const thisWeekMoods = moods.filter(m => new Date(m.occurred_at) >= weekStart);
    const daysThisWeek = new Set(thisWeekMoods.map(m => new Date(m.occurred_at).getDay()));
    const weekComplete = daysThisWeek.size === 7;

    // Unique moods
    const uniqueMoods = new Set(moods.map(m => m.emoji)).size;

    return {
      totalMoods: moods.length,
      totalMeditations: meditations.length,
      totalNotes: notes.length,
      streak,
      uniqueMoods,
      weekComplete
    };
  },

  // Get all achievements with unlock status
  getAllAchievements: async (userId) => {
    const unlocked = await db.achievements.where('user_id').equals(userId).toArray();
    const unlockedMap = new Map(unlocked.map(a => [a.achievement_id, a]));

    return ACHIEVEMENTS.map(achievement => ({
      ...achievement,
      unlocked: unlockedMap.has(achievement.id),
      unlockedAt: unlockedMap.get(achievement.id)?.unlocked_at
    }));
  },

  // Get recently unlocked achievements
  getRecentAchievements: async (userId, days = 7) => {
    const since = new Date();
    since.setDate(since.getDate() - days);
    
    const recent = await db.achievements
      .where('user_id').equals(userId)
      .and(a => new Date(a.unlocked_at) >= since)
      .toArray();

    return recent.map(a => {
      const achievement = ACHIEVEMENTS.find(ach => ach.id === a.achievement_id);
      return { ...achievement, ...a };
    });
  }
};
