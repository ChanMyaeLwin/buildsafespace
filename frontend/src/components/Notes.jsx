import { useState, useEffect } from 'react';
import { db } from '../db';
import { SyncService } from '../services/SyncService';
import { EncryptionService, usePasscodeStore } from '../services/EncryptionService';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PasscodeSetup from './PasscodeSetup';
import PasscodeLock from './PasscodeLock';

export default function Notes() {
  const { t } = useTranslation();
  const [notes, setNotes] = useState([]);
  const [view, setView] = useState('list'); // list, edit
  const [currentNote, setCurrentNote] = useState(null);
  const [hasPasscode, setHasPasscode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [setupMode, setSetupMode] = useState(false);
  
  const { isUnlocked } = usePasscodeStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  // Load Notes & Check Passcode Status
  useEffect(() => {
    checkPasscode();
  }, []);

  useEffect(() => {
    if (isUnlocked) {
      loadNotes();
    }
  }, [isUnlocked]);

  const checkPasscode = async () => {
    const exists = await EncryptionService.hasPasscode();
    setHasPasscode(exists);
    setLoading(false);
  };

  const loadNotes = async () => {
    const all = await db.notes.where('sync_status').notEqual('deleted').reverse().sortBy('updated_at');
    setNotes(all);
  };

  const handleSave = async (note) => {
    try {
      if (note.id) {
        await SyncService.updateItem(db.notes, note.id, {
          title: note.title,
          content: note.content,
          category: note.category,
          is_favorite: note.is_favorite,
          is_encrypted: true // Always mark as encryptable
        });
      } else {
        await SyncService.createItem(db.notes, {
          user_id: user?.id,
          title: note.title,
          content: note.content,
          category: note.category || 'General',
          is_favorite: false,
          is_encrypted: true
        });
      }
      setView('list');
      loadNotes();
    } catch (e) {
      console.error(e);
      alert("Failed to save note");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this note?")) {
      await SyncService.deleteItem(db.notes, id);
      loadNotes();
    }
  };

  const toggleFavorite = async (e, note) => {
    e.stopPropagation();
    await SyncService.updateItem(db.notes, note.id, { is_favorite: !note.is_favorite });
    loadNotes();
  };

  if (loading) return <div className="p-4">{t('loading')}</div>;

  if (!hasPasscode && !setupMode) {
    return (
      <div className="p-8 text-center">
        <div className="text-6xl mb-4">🔐</div>
        <h2 className="text-2xl font-bold mb-2">{t('secure_notes')}</h2>
        <p className="text-gray-600 mb-6">{t('setup_passcode_desc')}</p>
        <button 
          onClick={() => setSetupMode(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold"
        >
          {t('setup_passcode')}
        </button>
      </div>
    );
  }

  if (setupMode) {
    return <PasscodeSetup onComplete={() => { setSetupMode(false); checkPasscode(); }} />;
  }

  if (!isUnlocked) {
    return <PasscodeLock onSuccess={() => loadNotes()} />;
  }

  // --- Main UI ---

  if (view === 'edit') {
    return (
      <NoteEditor 
        initialNote={currentNote} 
        onSave={handleSave} 
        onCancel={() => setView('list')} 
      />
    );
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{t('my_notes')}</h2>
        <button 
          onClick={() => { setCurrentNote(null); setView('edit'); }}
          className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center text-2xl shadow-lg"
        >
          +
        </button>
      </div>

      <div className="space-y-3">
        {notes.length === 0 && (
          <p className="text-center text-gray-500 mt-10">{t('no_notes')}</p>
        )}
        {notes.map(note => (
          <div 
            key={note.id}
            onClick={() => { setCurrentNote(note); setView('edit'); }}
            className="bg-white p-4 rounded-lg shadow border border-gray-100 cursor-pointer hover:shadow-md transition relative"
          >
            <div className="flex justify-between items-start mb-1">
               <h3 className="font-bold text-lg">{note.title || t('untitled')}</h3>
               <button onClick={(e) => toggleFavorite(e, note)} className="text-xl">
                 {note.is_favorite ? '⭐' : '☆'}
               </button>
            </div>
            <p className="text-gray-600 line-clamp-2 text-sm">{note.content}</p>
            <div className="flex justify-between items-center mt-3">
               <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{note.category}</span>
               <button 
                 onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }}
                 className="text-red-400 text-sm hover:text-red-600"
               >
                 {t('delete')}
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NoteEditor({ initialNote, onSave, onCancel }) {
  const { t } = useTranslation();
  const [note, setNote] = useState(initialNote || { title: '', content: '', category: 'General' });

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      <div className="p-4 border-b flex justify-between items-center bg-gray-50">
        <button onClick={onCancel} className="text-gray-600">{t('cancel')}</button>
        <h3 className="font-bold">{initialNote ? t('edit_note') : t('new_note')}</h3>
        <button 
          onClick={() => onSave(note)}
          className="text-blue-600 font-bold"
          disabled={!note.content}
        >
          {t('save')}
        </button>
      </div>
      
      <div className="p-4 flex-grow flex flex-col gap-4">
        <input 
          type="text" 
          placeholder={t('title')} 
          className="text-2xl font-bold outline-none w-full"
          value={note.title}
          onChange={e => setNote({...note, title: e.target.value})}
        />
        
        <div className="flex gap-2 overflow-x-auto py-2">
          {['General', 'Personal', 'Work', 'Ideas'].map(cat => (
             <button
               key={cat}
               onClick={() => setNote({...note, category: cat})}
               className={`px-3 py-1 rounded-full text-sm border whitespace-nowrap ${note.category === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600'}`}
             >
               {t(cat.toLowerCase())}
             </button>
          ))}
        </div>

        <textarea 
          placeholder={t('start_typing')} 
          className="flex-grow outline-none resize-none text-lg leading-relaxed"
          value={note.content}
          onChange={e => setNote({...note, content: e.target.value})}
        />
      </div>
    </div>
  );
}
