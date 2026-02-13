import { db } from '../db';
import { SyncService } from './SyncService';

export const DataService = {
  // Get stats for dashboard
  getStats: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 1. Today's Mood
    const todaysMoods = await db.moods
      .where('occurred_at')
      .aboveOrEqual(today.toISOString())
      .toArray();
    
    const latestMood = todaysMoods.length > 0 
      ? todaysMoods.sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at))[0] 
      : null;

    // 2. Streak Calculation (Consecutive days with at least one mood entry)
    const allMoods = await db.moods.orderBy('occurred_at').reverse().toArray();
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    // Simple check: if last mood was today or yesterday, streak is active
    if (allMoods.length > 0) {
        const lastDate = new Date(allMoods[0].occurred_at);
        lastDate.setHours(0,0,0,0);
        
        const diffDays = (currentDate - lastDate) / (1000 * 60 * 60 * 24);
        
        if (diffDays <= 1) {
            streak = 1;
            let checkDate = new Date(lastDate);
            checkDate.setDate(checkDate.getDate() - 1);
            
            // Check previous days
            // Note: This is computationally expensive for large datasets, 
            // in prod we would store streak in `settings` and update incrementally.
            // For MVP, we iterate.
            const uniqueDates = new Set(allMoods.map(m => new Date(m.occurred_at).toDateString()));
            
            while (true) {
                if (uniqueDates.has(checkDate.toDateString())) {
                    streak++;
                    checkDate.setDate(checkDate.getDate() - 1);
                } else {
                    break;
                }
            }
        }
    }

    return { latestMood, streak };
  },

  // Get Weekly Summary
  getWeeklySummary: async () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);

    const moods = await db.moods
        .where('occurred_at')
        .between(start.toISOString(), end.toISOString())
        .toArray();
    
    const avgScore = moods.length 
        ? (moods.reduce((acc, m) => acc + m.score, 0) / moods.length).toFixed(1) 
        : 0;
    
    // Count tags
    const tagCounts = {};
    moods.forEach(m => {
        if (m.tags) {
            m.tags.forEach(t => tagCounts[t] = (tagCounts[t] || 0) + 1);
        }
    });
    const topTags = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(e => e[0]);

    return { avgScore, totalEntries: moods.length, topTags };
  },

  // Export Data to JSON
  exportData: async () => {
    const data = {
        version: 1,
        exported_at: new Date().toISOString(),
        moods: await db.moods.toArray(),
        notes: await db.notes.toArray(),
        meditations: await db.meditations.toArray()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `safespace-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Import Data from JSON (Merge strategy)
  importData: async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                await db.transaction('rw', db.moods, db.notes, db.meditations, async () => {
                    // Import Moods
                    if (data.moods) {
                        for (const item of data.moods) {
                            // Ensure sync_status is reset so it syncs to server if online
                            const exists = await db.moods.get(item.id);
                            if (!exists) {
                                await db.moods.put({ ...item, sync_status: 'created' });
                            }
                        }
                    }
                    // Import Notes
                    if (data.notes) {
                        for (const item of data.notes) {
                            const exists = await db.notes.get(item.id);
                            if (!exists) {
                                await db.notes.put({ ...item, sync_status: 'created' });
                            }
                        }
                    }
                    // Import Meditations
                    if (data.meditations) {
                        for (const item of data.meditations) {
                            const exists = await db.meditations.get(item.id);
                            if (!exists) {
                                await db.meditations.put({ ...item, sync_status: 'created' });
                            }
                        }
                    }
                });
                
                // Trigger sync to push imported data
                SyncService.push();
                resolve(true);
            } catch (err) {
                console.error("Import failed", err);
                reject(err);
            }
        };
        reader.readAsText(file);
    });
  }
};
