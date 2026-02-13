# Deployment Guide for Shared Hosting

## Structure
This project is designed to be shared-hosting friendly.
The structure separates the **Laravel Backend** and the **React Frontend**, but builds them into a single monolithic deployable.

## Build Steps
1. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
   This compiles the React app into `backend/public`.

2. **Backend**:
   ```bash
   cd backend
   composer install
   php artisan migrate --force
   ```

## Shared Hosting Setup
1. Upload the `backend` folder to your server (e.g., one level above `public_html` or inside it but protected).
2. Move the contents of `backend/public` to your `public_html` (or your subdomain root).
3. Edit `public_html/index.php`:
   Change:
   ```php
   require __DIR__.'/../vendor/autoload.php';
   $app = require_once __DIR__.'/../bootstrap/app.php';
   ```
   To point to the correct location of your `backend` folder.
   E.g., if `backend` is next to `public_html`:
   ```php
   require __DIR__.'/../backend/vendor/autoload.php';
   $app = require_once __DIR__.'/../backend/bootstrap/app.php';
   ```

## Database
1. Create a MySQL database in cPanel.
2. Edit `backend/.env` with your database credentials.
3. Run migrations (or import a local SQL dump).

## PWA
Ensure `manifest.webmanifest` and `sw.js` are accessible in the root of your domain. The build process places them in `backend/public`, so moving that content to `public_html` works perfectly.
