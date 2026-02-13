# Email SMTP Configuration Guide for Shared Hosting

If you are deploying **Safe Space** to a shared hosting environment (e.g., cPanel, Bluehost, HostGator), you need to configure the `.env` file to enable email features like "Forgot Password".

## 1. Locate your .env file
In your `backend` directory, find the `.env` file. If it doesn't exist, copy `.env.example` to `.env`.

## 2. Update Mail Configuration
Find the `MAIL_*` variables and update them with your hosting provider's details.

### Example for cPanel / Standard SMTP:
```ini
MAIL_MAILER=smtp
MAIL_HOST=mail.yourdomain.com
MAIL_PORT=465
MAIL_USERNAME=noreply@yourdomain.com
MAIL_PASSWORD=your_secure_password
MAIL_ENCRYPTION=ssl
MAIL_FROM_ADDRESS="noreply@yourdomain.com"
MAIL_FROM_NAME="Safe Space App"
```

### Common Ports:
- **SSL**: 465 (Recommended)
- **TLS**: 587
- **Non-secure**: 25 (Avoid if possible)

## 3. Clear Cache
After updating the `.env` file, run the following command via SSH or your hosting terminal:
```bash
php artisan config:cache
```

## 4. Testing
You can test email sending using `tinker`:
```bash
php artisan tinker
> Mail::raw('Test email content', function($msg) { $msg->to('your-email@example.com')->subject('Test Email'); });
```

## Troubleshooting
- **Connection Refused**: Check if your hosting provider blocks outgoing SMTP. You might need to use their specific relay server.
- **Authentication Failed**: Double-check your username (usually full email address) and password.
