# Troubleshooting Guide

## Common Issues and Solutions

### 1. CORS Errors

**Symptom**: 
```
Access to XMLHttpRequest has been blocked by CORS policy
```

**Solution**:
1. Check `backend/config/cors.php` includes your frontend URL
2. Check `backend/config/sanctum.php` includes your domain in stateful domains
3. Update `backend/.env`:
   ```env
   SANCTUM_STATEFUL_DOMAINS=localhost:8003,127.0.0.1:8003,localhost:5173
   ```
4. Clear config:
   ```bash
   cd backend
   php artisan config:clear
   php artisan cache:clear
   ```
5. Restart backend server

### 2. CSRF Token Mismatch (419 Error)

**Symptom**:
```
POST http://localhost:8003/api/guest 419 (unknown status)
```

**Solution**:
1. Set `SESSION_DOMAIN=null` in `backend/.env` for localhost
2. Ensure `SESSION_SAME_SITE=lax` in config
3. Clear config and cache:
   ```bash
   cd backend
   php artisan config:clear
   php artisan cache:clear
   ```
4. **Restart backend server** (important!)
5. **Hard refresh browser** (Ctrl+Shift+R or Cmd+Shift+R)
6. Clear browser cookies for localhost

### 3. 401 Unauthorized on /api/user

**Symptom**:
```
GET http://localhost:8003/api/user 401 (Unauthorized)
```

**This is NORMAL** if you're not logged in yet. The app checks auth status on load.

**Only a problem if**:
- You ARE logged in but still get 401
- Login succeeds but immediately logs out

**Solution**:
- Check SESSION_DOMAIN is `null` for localhost
- Verify cookies are being set (check browser DevTools → Application → Cookies)
- Ensure `withCredentials: true` in axios config

### 4. Frontend Can't Connect to Backend

**Symptom**:
```
net::ERR_CONNECTION_REFUSED
```

**Solution**:
1. Ensure backend is running:
   ```bash
   cd backend
   php artisan serve --port=8003
   ```
2. Check `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:8003
   ```
3. Restart frontend dev server

### 5. Database Errors

**Symptom**:
```
SQLSTATE[HY000]: General error: 1 no such table
```

**Solution**:
```bash
cd backend
php artisan migrate:fresh
```

### 6. Build Errors

**Symptom**:
```
Module not found
```

**Solution**:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 7. Notifications Not Working

**Symptom**: No notifications appear

**Solution**:
1. Check browser supports notifications
2. Grant permission when prompted
3. Check Settings → Notifications is enabled
4. **HTTPS required in production** (localhost works)
5. Check browser console for errors

### 8. Dark Mode Not Persisting

**Symptom**: Dark mode resets on refresh

**Solution**:
1. Check localStorage is enabled
2. Clear browser cache
3. Try incognito mode to test
4. Check browser console for errors

### 9. Achievements Not Unlocking

**Symptom**: Completed actions but no achievement

**Solution**:
1. Ensure you're logged in (not guest)
2. Check browser console for errors
3. Verify database has achievements table:
   ```bash
   cd backend
   php artisan migrate
   ```
4. Check IndexedDB in browser DevTools

### 10. Offline Sync Issues

**Symptom**: Data not syncing when back online

**Solution**:
1. Check browser console for sync errors
2. Verify backend is accessible
3. Check IndexedDB has pending changes
4. Manually trigger sync by refreshing

## Development Setup Checklist

### Backend
- [ ] PHP 8.2+ installed
- [ ] Composer installed
- [ ] Dependencies installed (`composer install`)
- [ ] `.env` file configured
- [ ] Database migrated (`php artisan migrate`)
- [ ] Server running (`php artisan serve --port=8003`)

### Frontend
- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured
- [ ] Dev server running (`npm run dev`)

### Configuration
- [ ] CORS configured in `backend/config/cors.php`
- [ ] Sanctum configured in `backend/config/sanctum.php`
- [ ] SESSION_DOMAIN set to `null` in `backend/.env`
- [ ] SANCTUM_STATEFUL_DOMAINS includes your ports
- [ ] Frontend VITE_API_URL matches backend URL

## Quick Fixes

### Reset Everything
```bash
# Backend
cd backend
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan migrate:fresh

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install

# Browser
# Clear all cookies and cache for localhost
# Hard refresh (Ctrl+Shift+R)
```

### Check Backend is Working
```bash
curl http://localhost:8003/api/user
# Should return 401 or user data
```

### Check Frontend Environment
```bash
cd frontend
cat .env
# Should show VITE_API_URL=http://localhost:8003
```

### View Laravel Logs
```bash
cd backend
tail -f storage/logs/laravel.log
```

### View Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors (red text)
4. Check Network tab for failed requests

## Production Issues

### HTTPS Required
- Notifications require HTTPS
- Service Workers require HTTPS
- Use Let's Encrypt for free SSL

### Shared Hosting
- Ensure PHP 8.2+ available
- Check `.htaccess` is uploaded
- Verify `public` folder is web root
- Check file permissions (755 for folders, 644 for files)

### Database Connection
- Verify credentials in `.env`
- Check database exists
- Run migrations
- Check user permissions

## Getting Help

1. **Check browser console** for JavaScript errors
2. **Check Laravel logs** at `backend/storage/logs/laravel.log`
3. **Check network tab** in DevTools for failed requests
4. **Verify configuration** files are correct
5. **Try incognito mode** to rule out cache issues

## Common Configuration

### Correct backend/.env for localhost
```env
APP_URL=http://localhost:8003
FRONTEND_URL=http://localhost:8003
SANCTUM_STATEFUL_DOMAINS=localhost:8003,127.0.0.1:8003,localhost:5173
SESSION_DOMAIN=null
SESSION_DRIVER=database
```

### Correct frontend/.env
```env
VITE_API_URL=http://localhost:8003
```

### Correct backend/config/cors.php
```php
'allowed_origins' => [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:8003',
    'http://127.0.0.1:8003'
],
'supports_credentials' => true,
```

## Still Having Issues?

1. Restart both servers
2. Clear all caches (Laravel + browser)
3. Check all configuration files
4. Try a different browser
5. Check firewall/antivirus settings
6. Verify ports are not in use by other apps

---

**Most issues are solved by**:
1. Restarting the backend server
2. Hard refreshing the browser
3. Clearing Laravel config cache
4. Setting SESSION_DOMAIN=null for localhost
