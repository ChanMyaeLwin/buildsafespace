import Dexie from 'dexie';

export const db = new Dexie('SafeSpaceDB');

db.version(7).stores({
  moods: 'id, user_id, occurred_at, updated_at, sync_status', 
  notes: 'id, user_id, updated_at, sync_status, category, is_favorite', 
  meditations: 'id, user_id, completed_at, updated_at, sync_status', 
  sessions: 'id, user_id, updated_at', 
  sync_meta: 'key, value',
  settings: 'key, value',
  achievements: 'id, user_id, unlocked_at',
  resources: 'id, category, title',
  notifications: 'id, scheduled_at, sent'
});

