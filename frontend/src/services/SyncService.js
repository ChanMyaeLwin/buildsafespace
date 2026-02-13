import { db } from '../db';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { EncryptionService, usePasscodeStore } from './EncryptionService';

export const SyncService = {
  // Pull latest data from server
  pull: async () => {
    try {
      const lastPulled = await db.sync_meta.get('last_pulled_at');
      const { data } = await axios.post('/api/sync/pull', {
        last_pulled_at: lastPulled?.value
      });

      const { passcode, isUnlocked } = usePasscodeStore.getState();

      await db.transaction('rw', db.moods, db.notes, db.meditations, db.sync_meta, async () => {
        // Process Moods
        for (const mood of data.moods) {
          const existing = await db.moods.get(mood.id);
          if (!existing || existing.sync_status === 'synced') {
            await db.moods.put({ ...mood, sync_status: 'synced' });
          }
        }
        
        // Process Meditations
        for (const session of data.meditations) {
          const existing = await db.meditations.get(session.id);
          if (!existing || existing.sync_status === 'synced') {
            await db.meditations.put({ ...session, sync_status: 'synced' });
          }
        }
        
        // Process Notes (Decrypt if needed)
        for (const note of data.notes) {
          const existing = await db.notes.get(note.id);
          // Only overwrite if we haven't modified it locally or if server is newer
          if (!existing || existing.sync_status === 'synced') {
            let content = note.content;
            
            // Decrypt if encrypted and we have the passcode
            if (note.is_encrypted) {
                if (isUnlocked && passcode) {
                    const decrypted = EncryptionService.decrypt(note.content, passcode);
                    if (decrypted !== null) {
                        content = decrypted; // Store plaintext locally
                    } else {
                        // Decryption failed (wrong passcode or corruption), keep encrypted blob
                        // But UI should handle showing "Encrypted Content"
                    }
                } else {
                    // Cannot decrypt, store as is (encrypted blob)
                    // The UI must detect note.is_encrypted && check if content looks like ciphertext
                }
            }

            await db.notes.put({ ...note, content, sync_status: 'synced' });
          }
        }

        await db.sync_meta.put({ key: 'last_pulled_at', value: data.timestamp });
      });
      
      console.log('Pull complete', data);
    } catch (e) {
      console.error('Pull failed', e);
    }
  },

  // Push local changes to server
  push: async () => {
    try {
      const moodsCreated = await db.moods.where('sync_status').equals('created').toArray();
      const moodsUpdated = await db.moods.where('sync_status').equals('updated').toArray();
      const moodsDeleted = await db.moods.where('sync_status').equals('deleted').toArray();

      const meditationsCreated = await db.meditations.where('sync_status').equals('created').toArray();
      const meditationsUpdated = await db.meditations.where('sync_status').equals('updated').toArray();
      const meditationsDeleted = await db.meditations.where('sync_status').equals('deleted').toArray();

      const notesCreated = await db.notes.where('sync_status').equals('created').toArray();
      const notesUpdated = await db.notes.where('sync_status').equals('updated').toArray();
      const notesDeleted = await db.notes.where('sync_status').equals('deleted').toArray();

      if (
        moodsCreated.length === 0 && moodsUpdated.length === 0 && moodsDeleted.length === 0 &&
        meditationsCreated.length === 0 && meditationsUpdated.length === 0 && meditationsDeleted.length === 0 &&
        notesCreated.length === 0 && notesUpdated.length === 0 && notesDeleted.length === 0
      ) {
        return; // Nothing to sync
      }

      // Encrypt Notes before sending
      const { passcode, isUnlocked } = usePasscodeStore.getState();
      
      const processNotes = (notes) => {
          return notes.map(note => {
              if (note.is_encrypted && isUnlocked && passcode) {
                  return {
                      ...note,
                      content: EncryptionService.encrypt(note.content, passcode)
                  };
              }
              return note;
          });
      };

      const payload = {
        changes: {
          moods: {
            created: moodsCreated,
            updated: moodsUpdated,
            deleted: moodsDeleted.map(m => m.id)
          },
          meditations: {
            created: meditationsCreated,
            updated: meditationsUpdated,
            deleted: meditationsDeleted.map(m => m.id)
          },
          notes: {
            created: processNotes(notesCreated),
            updated: processNotes(notesUpdated),
            deleted: notesDeleted.map(n => n.id)
          }
        }
      };

      await axios.post('/api/sync/push', payload);

      // Mark as synced
      await db.transaction('rw', db.moods, db.notes, db.meditations, async () => {
        const markSynced = async (table, items) => {
          for (const item of items) {
             // Ensure we don't overwrite local plaintext with the encrypted payload content if we were to re-fetch
             // Just updating sync_status is enough, we keep local data as is.
             await table.update(item.id, { sync_status: 'synced' });
          }
        };
        const deletePermanently = async (table, items) => {
          for (const item of items) {
             await table.delete(item.id);
          }
        };

        await markSynced(db.moods, moodsCreated);
        await markSynced(db.moods, moodsUpdated);
        await deletePermanently(db.moods, moodsDeleted);

        await markSynced(db.meditations, meditationsCreated);
        await markSynced(db.meditations, meditationsUpdated);
        await deletePermanently(db.meditations, meditationsDeleted);

        await markSynced(db.notes, notesCreated);
        await markSynced(db.notes, notesUpdated);
        await deletePermanently(db.notes, notesDeleted);
      });

      console.log('Push complete');
    } catch (e) {
      console.error('Push failed', e);
    }
  },
  
  // Helper to create item
  createItem: async (table, data) => {
    const item = {
      id: uuidv4(),
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      sync_status: 'created'
    };
    await table.add(item);
    return item;
  },

  // Helper to update item
  updateItem: async (table, id, data) => {
    const item = await table.get(id);
    if (!item) return;

    const updates = {
      ...data,
      updated_at: new Date().toISOString(),
      sync_status: item.sync_status === 'created' ? 'created' : 'updated'
    };
    await table.update(id, updates);
  },

  // Helper to delete item
  deleteItem: async (table, id) => {
    const item = await table.get(id);
    if (!item) return;

    if (item.sync_status === 'created') {
      await table.delete(id); // Was never on server
    } else {
      await table.update(id, { sync_status: 'deleted' }); // Mark for deletion on server
    }
  }
};
