import { db } from '../db';

// Client-side only notification system (no server dependency)
// Works on shared hosting by using browser APIs and local scheduling
export const NotificationService = {
  // Request notification permission
  requestPermission: async () => {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported');
      return false;
    }

    const permission = await Notification.requestPermission();
    await db.settings.put({ key: 'notifications_enabled', value: permission === 'granted' });
    
    if (permission === 'granted') {
      // Start checking for reminders
      NotificationService.startReminderCheck();
    }
    
    return permission === 'granted';
  },

  // Check if notifications are enabled
  isEnabled: async () => {
    const setting = await db.settings.get('notifications_enabled');
    return setting?.value === true && Notification.permission === 'granted';
  },

  // Set daily reminder time (stored locally)
  setDailyReminder: async (hour = 20, minute = 0) => {
    await db.settings.put({ 
      key: 'reminder_time', 
      value: { hour, minute, enabled: true } 
    });
    
    // Restart reminder check with new time
    NotificationService.startReminderCheck();
  },

  // Check if it's time to show reminder (client-side polling)
  checkAndShowReminder: async () => {
    const enabled = await NotificationService.isEnabled();
    if (!enabled) return;

    const reminderSettings = await db.settings.get('reminder_time');
    if (!reminderSettings?.value?.enabled) return;

    const { hour, minute } = reminderSettings.value;
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    // Check if current time matches reminder time (within 1 minute window)
    if (currentHour === hour && currentMinute === minute) {
      // Check if already reminded today
      const lastReminder = await db.settings.get('last_reminder_date');
      const today = now.toDateString();
      
      if (lastReminder?.value !== today) {
        await NotificationService.sendNotification(
          'Safe Space Reminder 💙',
          'Time for your daily mood check-in',
          { url: '/mood-checkin' }
        );
        
        // Mark as reminded today
        await db.settings.put({ key: 'last_reminder_date', value: today });
      }
    }
  },

  // Start periodic reminder check (runs in browser)
  startReminderCheck: () => {
    // Clear existing interval if any
    if (window.reminderInterval) {
      clearInterval(window.reminderInterval);
    }

    // Check every minute
    window.reminderInterval = setInterval(() => {
      NotificationService.checkAndShowReminder();
    }, 60000); // 60 seconds

    // Also check immediately
    NotificationService.checkAndShowReminder();
  },

  // Send immediate notification
  sendNotification: async (title, body, data = {}) => {
    const enabled = await NotificationService.isEnabled();
    if (!enabled) return;

    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(title, {
          body,
          icon: '/vite.svg',
          badge: '/vite.svg',
          data,
          requireInteraction: false,
          vibrate: [200, 100, 200]
        });
      } else {
        new Notification(title, { 
          body, 
          icon: '/vite.svg',
          data 
        });
      }
    } catch (error) {
      console.error('Notification failed:', error);
    }
  },

  // Get reminder settings
  getReminderSettings: async () => {
    const time = await db.settings.get('reminder_time');
    return time?.value || { hour: 20, minute: 0, enabled: false };
  },

  // Disable reminders
  disableReminders: async () => {
    const settings = await NotificationService.getReminderSettings();
    await db.settings.put({ 
      key: 'reminder_time', 
      value: { ...settings, enabled: false } 
    });
    
    if (window.reminderInterval) {
      clearInterval(window.reminderInterval);
    }
  }
};
