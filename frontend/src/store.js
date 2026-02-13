import { create } from 'zustand';
import axios from 'axios';
import { SyncService } from './services/SyncService';

// Set default axios config
axios.defaults.withCredentials = true;
// In development, use relative URLs to go through Vite proxy
// In production (shared hosting), use relative URLs (same domain)
// Only use VITE_API_URL if explicitly set for production
if (import.meta.env.PROD && import.meta.env.VITE_API_URL) {
  axios.defaults.baseURL = import.meta.env.VITE_API_URL;
}
// In dev mode, don't set baseURL - use Vite proxy with relative URLs

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  checkAuth: async () => {
    try {
      const { data } = await axios.get('/api/user');
      set({ user: data, isAuthenticated: true });
      // Trigger sync on auth success
      useAppStore.getState().sync();
    } catch (e) {
      set({ user: null, isAuthenticated: false });
    }
  },
  login: async (email, password) => {
    await axios.get('/sanctum/csrf-cookie');
    await axios.post('/api/login', { email, password });
    await useAuthStore.getState().checkAuth();
  },
  guestLogin: async () => {
    await axios.get('/sanctum/csrf-cookie');
    await axios.post('/api/guest');
    await useAuthStore.getState().checkAuth();
  },
  register: async (name, email, password, password_confirmation) => {
    await axios.get('/sanctum/csrf-cookie');
    await axios.post('/api/register', { name, email, password, password_confirmation });
    await useAuthStore.getState().checkAuth();
  },
  linkEmail: async (name, email, password, password_confirmation) => {
    await axios.post('/api/link-email', { name, email, password, password_confirmation });
    await useAuthStore.getState().checkAuth();
  },
  logout: async () => {
    await axios.post('/api/logout');
    set({ user: null, isAuthenticated: false });
  }
}));

export const useAppStore = create((set, get) => ({
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),
  
  remindersEnabled: false,
  toggleReminders: (status) => set({ remindersEnabled: status }),
  
  isOnline: navigator.onLine,
  setOnline: (status) => {
    set({ isOnline: status });
    if (status) {
        get().sync();
    }
  },
  isSyncing: false,
  sync: async () => {
    const { isOnline, isSyncing } = get();
    if (!isOnline || isSyncing) return;

    set({ isSyncing: true });
    try {
        await SyncService.push();
        await SyncService.pull();
    } finally {
        set({ isSyncing: false });
    }
  }
}));

window.addEventListener('online', () => useAppStore.getState().setOnline(true));
window.addEventListener('offline', () => useAppStore.getState().setOnline(false));

// Auto sync interval
setInterval(() => {
    useAppStore.getState().sync();
}, 60000); // Sync every minute

