# Quick Start Guide - Testing New Features

## 🚀 Start the App

### Terminal 1 - Backend
```bash
cd backend
php artisan serve
```
Server runs at: `http://localhost:8000`

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```
App runs at: `http://localhost:5173`

## ✅ Feature Testing Checklist

### 1. Dashboard Enhancements
- [ ] See daily affirmation at top
- [ ] View mood trends card
- [ ] View resources card
- [ ] Check if insights appear (after adding moods)
- [ ] See achievement notifications (after unlocking)

### 2. Mood Trends (`/mood-trends`)
- [ ] Navigate from dashboard
- [ ] Switch between 7/30/90 day views
- [ ] View mood distribution chart
- [ ] See top feelings tags
- [ ] Check weekly comparison
- [ ] View insights cards

**To Test**: Add several mood check-ins first

### 3. Achievements (`/achievements`)
- [ ] View all achievements
- [ ] See progress percentage
- [ ] Check stats cards (streak, check-ins, etc.)
- [ ] Unlock "First Step" by doing first check-in
- [ ] See locked vs unlocked states

**Quick Unlock**: Do a mood check-in to unlock "First Step"

### 4. Resources (`/resources`)
- [ ] View daily affirmation
- [ ] Search for "anxiety"
- [ ] Browse coping strategies tab
- [ ] Click a strategy to see steps
- [ ] Browse articles tab
- [ ] Check crisis resources tab
- [ ] Test crisis hotline links

**Try**: Search for "breathing" or "stress"

### 5. Meditation Timer (`/meditation/timer`)
- [ ] Select duration (5, 10, 15, 20, 30 min)
- [ ] Choose ambient sound
- [ ] Start timer
- [ ] Pause/resume
- [ ] Reset timer
- [ ] Complete a session
- [ ] Check if saved to history

**Quick Test**: Use 5-minute duration

### 6. Push Notifications
- [ ] Go to Settings
- [ ] Toggle "Push Notifications"
- [ ] Grant browser permission
- [ ] Set reminder time
- [ ] Wait for notification (or set to current time + 1 min)
- [ ] Check notification appears

**Note**: Requires HTTPS in production

### 7. Dark Mode
- [ ] Go to Settings
- [ ] Toggle "Dark Mode"
- [ ] Check all pages adapt
- [ ] Verify colors are readable
- [ ] Toggle back to light mode
- [ ] Refresh page (should persist)

### 8. Enhanced Meditation Hub
- [ ] View meditation statistics
- [ ] Check streak counter
- [ ] See total sessions
- [ ] View total minutes
- [ ] Check recent sessions list

**To Test**: Complete a meditation first

### 9. Mood Check-In with Achievements
- [ ] Do a mood check-in
- [ ] Watch for achievement notification
- [ ] Check if "First Step" unlocks
- [ ] Do check-ins on consecutive days for streak

### 10. Offline Functionality
- [ ] Open DevTools → Network tab
- [ ] Set to "Offline"
- [ ] Try mood check-in (should work)
- [ ] Try viewing trends (should work)
- [ ] Go back online
- [ ] Check if data syncs

## 🎯 Quick Test Scenarios

### Scenario 1: New User Journey (5 min)
1. Register/Login
2. See welcome dashboard
3. Do first mood check-in
4. Get "First Step" achievement
5. Explore resources
6. Try breathing exercise

### Scenario 2: Power User (10 min)
1. Do multiple mood check-ins (different days)
2. Check mood trends
3. View achievements progress
4. Complete meditation timer
5. Enable notifications
6. Toggle dark mode
7. Export data

### Scenario 3: Crisis Support (2 min)
1. Do mood check-in with low score
2. See crisis response
3. Go to Resources → Crisis tab
4. Check hotline numbers
5. View coping strategies

## 🐛 Common Issues & Fixes

### Issue: Notifications not working
**Fix**: 
- Check browser supports notifications
- Grant permission when prompted
- Use HTTPS (required for production)
- Check Settings → Notifications is ON

### Issue: Dark mode not persisting
**Fix**:
- Check localStorage is enabled
- Clear browser cache
- Try different browser

### Issue: Achievements not unlocking
**Fix**:
- Ensure you're logged in (not guest)
- Complete the required action
- Check `/achievements` page
- Refresh the page

### Issue: Trends showing no data
**Fix**:
- Add mood check-ins first
- Select correct date range
- Check you're logged in
- Verify sync completed

### Issue: Timer not starting
**Fix**:
- Check browser console for errors
- Refresh the page
- Try different duration
- Clear browser cache

## 📊 Test Data Generation

### Quick Mood Data
```javascript
// Open browser console on /mood-checkin
// Run multiple times with different values
```

### Multiple Days
- Change system date (not recommended)
- Or wait and test over several days
- Or import test data via Settings

## 🔍 Debugging Tips

### Check Browser Console
```javascript
// View database
import { db } from './db';
await db.moods.toArray();
await db.achievements.toArray();
await db.meditations.toArray();
```

### Check Notifications
```javascript
// Test notification
Notification.requestPermission().then(permission => {
  if (permission === 'granted') {
    new Notification('Test', { body: 'It works!' });
  }
});
```

### Check Dark Mode
```javascript
// Check if dark mode is active
document.documentElement.classList.contains('dark');

// Toggle manually
document.documentElement.classList.toggle('dark');
```

### Check Local Storage
```javascript
// View settings
localStorage.getItem('darkMode');

// Clear all
localStorage.clear();
```

## 📱 Mobile Testing

### iOS Safari
1. Open in Safari
2. Tap Share → Add to Home Screen
3. Open as app
4. Test all features
5. Check notifications

### Android Chrome
1. Open in Chrome
2. Tap menu → Install app
3. Open as app
4. Test all features
5. Check notifications

## ⚡ Performance Testing

### Check Load Time
1. Open DevTools → Network
2. Refresh page
3. Check total load time
4. Should be < 2 seconds

### Check Bundle Size
```bash
cd frontend
npm run build
ls -lh dist/assets/
```

### Check Database Size
```javascript
// In browser console
navigator.storage.estimate().then(estimate => {
  console.log(`Using ${estimate.usage} of ${estimate.quota} bytes`);
});
```

## 🎨 Visual Testing

### Check Responsive Design
1. Open DevTools → Device Toolbar
2. Test on:
   - iPhone SE (375px)
   - iPhone 12 Pro (390px)
   - iPad (768px)
   - Desktop (1920px)

### Check Dark Mode Colors
- All text readable
- Proper contrast
- No white flashes
- Smooth transitions

### Check Animations
- Fade-ins smooth
- Transitions work
- No jank or lag
- Progress bars animate

## ✨ Feature Highlights to Show

1. **Mood Trends**: Beautiful charts and insights
2. **Achievements**: Gamification and motivation
3. **Resources**: Comprehensive help library
4. **Timer**: Professional meditation experience
5. **Notifications**: Smart reminders
6. **Dark Mode**: Eye-friendly design
7. **Offline**: Works without internet
8. **PWA**: Install as native app

## 🎉 Success Criteria

Your app is working perfectly if:
- ✅ All pages load without errors
- ✅ Mood check-ins save and sync
- ✅ Achievements unlock correctly
- ✅ Trends display with data
- ✅ Resources are searchable
- ✅ Timer completes sessions
- ✅ Notifications appear on time
- ✅ Dark mode toggles smoothly
- ✅ Offline mode works
- ✅ PWA installs successfully

## 📞 Need Help?

1. Check browser console for errors
2. Review `FEATURES.md` for documentation
3. Check `UPDATE_SUMMARY.md` for details
4. Verify all files are in place
5. Ensure dependencies installed

## 🚀 Ready to Deploy?

Once testing is complete:
1. Run `npm run build` in frontend
2. Upload to shared hosting
3. Test in production
4. Enable HTTPS for notifications
5. Share with users!

---

**Happy Testing!** 🎊

If everything works, you now have a professional-grade mental health app with 15+ features, all running on simple shared hosting!
