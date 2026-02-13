import { db } from '../db';

// Client-side analytics for mood trends and insights
export const AnalyticsService = {
  // Get mood trends for a date range
  getMoodTrends: async (userId, days = 30) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);

    const moods = await db.moods
      .where('user_id').equals(userId)
      .and(m => new Date(m.occurred_at) >= start && new Date(m.occurred_at) <= end)
      .toArray();

    // Group by date
    const trendsByDate = {};
    moods.forEach(mood => {
      const date = new Date(mood.occurred_at).toDateString();
      if (!trendsByDate[date]) {
        trendsByDate[date] = [];
      }
      trendsByDate[date].push(mood);
    });

    // Calculate daily averages
    const trends = Object.entries(trendsByDate).map(([date, dayMoods]) => ({
      date,
      avgScore: dayMoods.reduce((sum, m) => sum + m.score, 0) / dayMoods.length,
      count: dayMoods.length,
      moods: dayMoods
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    return trends;
  },

  // Get mood distribution
  getMoodDistribution: async (userId, days = 30) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);

    const moods = await db.moods
      .where('user_id').equals(userId)
      .and(m => new Date(m.occurred_at) >= start)
      .toArray();

    const distribution = {};
    moods.forEach(mood => {
      distribution[mood.emoji] = (distribution[mood.emoji] || 0) + 1;
    });

    return Object.entries(distribution).map(([emoji, count]) => ({
      emoji,
      count,
      percentage: ((count / moods.length) * 100).toFixed(1)
    })).sort((a, b) => b.count - a.count);
  },

  // Get tag frequency
  getTagFrequency: async (userId, days = 30) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);

    const moods = await db.moods
      .where('user_id').equals(userId)
      .and(m => new Date(m.occurred_at) >= start)
      .toArray();

    const tagCounts = {};
    moods.forEach(mood => {
      if (mood.tags && Array.isArray(mood.tags)) {
        mood.tags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });

    return Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  },

  // Get meditation statistics
  getMeditationStats: async (userId) => {
    const meditations = await db.meditations.where('user_id').equals(userId).toArray();
    
    const totalSessions = meditations.length;
    const totalMinutes = meditations.reduce((sum, m) => sum + (m.duration || 0), 0);
    
    // Group by type
    const byType = {};
    meditations.forEach(m => {
      byType[m.type] = (byType[m.type] || 0) + 1;
    });

    // Calculate streak
    let streak = 0;
    if (meditations.length > 0) {
      const sortedMeditations = meditations.sort((a, b) => 
        new Date(b.completed_at) - new Date(a.completed_at)
      );
      const uniqueDates = new Set(sortedMeditations.map(m => 
        new Date(m.completed_at).toDateString()
      ));
      
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      
      while (uniqueDates.has(currentDate.toDateString())) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      }
    }

    return {
      totalSessions,
      totalMinutes,
      byType,
      streak,
      avgDuration: totalSessions > 0 ? (totalMinutes / totalSessions).toFixed(1) : 0
    };
  },

  // Get insights based on patterns
  getInsights: async (userId) => {
    const moods = await db.moods.where('user_id').equals(userId).toArray();
    const insights = [];

    if (moods.length === 0) {
      return insights;
    }

    // Recent mood trend
    const recentMoods = moods
      .sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at))
      .slice(0, 7);
    
    const avgRecent = recentMoods.reduce((sum, m) => sum + m.score, 0) / recentMoods.length;
    
    if (avgRecent >= 4) {
      insights.push({
        type: 'positive',
        icon: '🌟',
        title: 'Great Week!',
        message: 'Your mood has been consistently positive lately. Keep it up!'
      });
    } else if (avgRecent <= 2) {
      insights.push({
        type: 'concern',
        icon: '💙',
        title: 'Tough Times',
        message: 'It looks like you\'ve been struggling. Consider reaching out to someone you trust.'
      });
    }

    // Check for improvement
    const olderMoods = moods
      .sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at))
      .slice(7, 14);
    
    if (olderMoods.length > 0) {
      const avgOlder = olderMoods.reduce((sum, m) => sum + m.score, 0) / olderMoods.length;
      if (avgRecent > avgOlder + 0.5) {
        insights.push({
          type: 'improvement',
          icon: '📈',
          title: 'Improving Trend',
          message: 'Your mood has been improving compared to last week!'
        });
      }
    }

    // Most common feeling
    const tagFreq = await AnalyticsService.getTagFrequency(userId, 7);
    if (tagFreq.length > 0) {
      insights.push({
        type: 'pattern',
        icon: '🔍',
        title: 'Common Feeling',
        message: `You've been feeling "${tagFreq[0].tag}" often this week.`
      });
    }

    return insights;
  },

  // Get weekly comparison
  getWeeklyComparison: async (userId) => {
    const now = new Date();
    
    // This week
    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(now.getDate() - now.getDay());
    thisWeekStart.setHours(0, 0, 0, 0);
    
    // Last week
    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(thisWeekStart);

    const thisWeekMoods = await db.moods
      .where('user_id').equals(userId)
      .and(m => new Date(m.occurred_at) >= thisWeekStart)
      .toArray();

    const lastWeekMoods = await db.moods
      .where('user_id').equals(userId)
      .and(m => new Date(m.occurred_at) >= lastWeekStart && new Date(m.occurred_at) < lastWeekEnd)
      .toArray();

    const thisWeekAvg = thisWeekMoods.length > 0
      ? thisWeekMoods.reduce((sum, m) => sum + m.score, 0) / thisWeekMoods.length
      : 0;

    const lastWeekAvg = lastWeekMoods.length > 0
      ? lastWeekMoods.reduce((sum, m) => sum + m.score, 0) / lastWeekMoods.length
      : 0;

    return {
      thisWeek: {
        avg: thisWeekAvg.toFixed(1),
        count: thisWeekMoods.length
      },
      lastWeek: {
        avg: lastWeekAvg.toFixed(1),
        count: lastWeekMoods.length
      },
      change: thisWeekAvg - lastWeekAvg
    };
  }
};
