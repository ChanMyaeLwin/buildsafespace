# 🌸 Safe Space - Mental Health & Wellness PWA

A compassionate, offline-first Progressive Web App for mental health support, mood tracking, and mindfulness practices. Built with care for everyone who needs a safe space.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

## ✨ Features

### Core Features
- 🎭 **Mood Check-In** - Track your emotions with emoji, intensity levels, tags, and notes
- 🌬️ **Breathing Exercises** - 3 guided breathing patterns with smooth animations
- 🧘 **Meditation Timer** - Customizable meditation sessions with ambient sounds
- 🌳 **5-4-3-2-1 Grounding** - Anxiety relief technique
- 📝 **Secure Notes** - Encrypted journaling with passcode protection
- 📊 **Mood Trends** - Visual analytics and insights
- 🏆 **Achievements** - 10 unlockable achievements to encourage consistency
- 📚 **Resources Library** - Coping strategies, articles, and crisis hotlines
- 🌙 **Dark Mode** - Easy on the eyes
- 🔔 **Push Notifications** - Daily reminders (browser-based)
- 🌐 **Bilingual** - Full English and Myanmar (ဗမာစာ) support

### Technical Features
- 📱 **PWA** - Install on any device, works like a native app
- 💾 **Offline-First** - Full functionality without internet
- 🔄 **Auto-Sync** - Data syncs across devices when online
- 👤 **Guest Mode** - Use without account, link email later
- 🔐 **Secure** - End-to-end encryption for sensitive data
- 🚀 **Fast** - Optimized performance with service workers

## 🌍 Live Demo

**Production**: [https://safespace.kyaomhar.com](https://safespace.kyaomhar.com)

## 📸 Screenshots

> Coming soon! Feel free to contribute screenshots.

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Dexie.js** - IndexedDB wrapper for offline storage
- **i18next** - Internationalization
- **Workbox** - Service worker & PWA

### Backend
- **Laravel 11** - PHP framework
- **SQLite/MySQL** - Database
- **Laravel Sanctum** - API authentication
- **RESTful API** - For sync and user management

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **PHP** 8.2+
- **Composer**
- **SQLite** (or MySQL)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/ChanMyaeLwin/buildsafespace.git
cd buildsafespace
```

2. **Backend Setup**
```bash
cd backend

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Create database (SQLite)
touch database/database.sqlite

# Run migrations
php artisan migrate

# Start backend server
php artisan serve --port=8003
```

3. **Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

4. **Build for Production**
```bash
cd frontend
npm run build
# Files will be built into backend/public/
```

5. **Access the app**
- Development: http://localhost:5173
- Production: http://localhost:8003

## 📝 Environment Configuration

### Backend (.env)
```env
APP_NAME="Safe Space"
APP_URL=http://localhost:8003
DB_CONNECTION=sqlite
SESSION_DRIVER=database
```

See `backend/.env.example` for full configuration options.

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8003
```

## 🌐 Deployment

### Option 1: Shared Hosting (Recommended)
Perfect for `safespace.kyaomhar.com`:

1. Build the frontend: `npm run build`
2. Upload entire `backend/` folder to hosting
3. Set document root to `public/` folder
4. Configure `.env` for production
5. Run migrations via SSH or cPanel

See [DEPLOY.md](DEPLOY.md) for detailed instructions.

### Option 2: VPS/Cloud
- DigitalOcean, Linode, AWS, etc.
- Use Docker or traditional LAMP stack
- Configure Nginx/Apache for Laravel

## 🗂️ Project Structure

```
buildsafespace/
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # Business logic
│   │   ├── db.js         # Dexie database
│   │   └── i18n.js       # Translations
│   └── package.json
├── backend/              # Laravel backend
│   ├── app/
│   │   ├── Http/Controllers/
│   │   └── Models/
│   ├── database/
│   │   └── migrations/
│   ├── routes/
│   │   └── api.php
│   └── composer.json
├── .gitignore
├── LICENSE
└── README.md
```

## 🔒 Security

- ✅ HTTPS enforced in production
- ✅ CSRF protection
- ✅ XSS protection
- ✅ SQL injection protection (Eloquent ORM)
- ✅ Rate limiting on API endpoints
- ✅ Secure session cookies
- ✅ Client-side encryption for sensitive notes

**Important**: Never commit `.env` files or expose API keys!

## 🌏 Internationalization

Currently supported languages:
- 🇬🇧 English
- 🇲🇲 Myanmar (ဗမာစာ)

Want to add your language? See [CONTRIBUTING.md](CONTRIBUTING.md)

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Code of Conduct
- How to submit issues
- Pull request process
- Development guidelines

## 📋 Roadmap

- [ ] More languages (Thai, Vietnamese, etc.)
- [ ] Voice journaling
- [ ] Community support groups
- [ ] Therapist directory
- [ ] Export data to PDF
- [ ] Integration with wearables
- [ ] AI-powered insights

## 🐛 Known Issues

- Service worker may need manual refresh after updates
- iOS Safari has limited PWA support
- Myanmar font rendering varies by device

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 💖 Support

If this app helps you, consider:
- ⭐ Starring the repository
- 🐛 Reporting bugs
- 💡 Suggesting features
- ☕ [Buy me a coffee](https://buymeacoffee.com/chanmyaelwin)

## 🙏 Acknowledgments

- Crisis resources from 988 Lifeline, RAINN, Crisis Text Line, Trevor Project
- Inspired by the need for accessible mental health tools
- Built with love for the Myanmar community and beyond

## 📞 Crisis Resources

If you're in crisis, please reach out:
- **988 Suicide & Crisis Lifeline**: Call/Text 988 (US)
- **Crisis Text Line**: Text CONVO to 741741 (US)
- **International**: [Find help in your country](https://www.iasp.info/resources/Crisis_Centres/)

## 👨‍💻 Author

**Chan Myae Lwin**
- GitHub: [@ChanMyaeLwin](https://github.com/ChanMyaeLwin)
- Website: [kyaomhar.com](https://kyaomhar.com)
- Email: lwin.chanmyae4@gmail.com
- Phone: +959798392286

## ⚠️ Disclaimer

This app is not a substitute for professional mental health care. If you're experiencing a mental health crisis, please contact emergency services or a mental health professional immediately.

---

Made with 💙 for mental health awareness
