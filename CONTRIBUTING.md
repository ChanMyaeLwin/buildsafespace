# Contributing to Safe Space

Thank you for considering contributing to Safe Space! This document provides guidelines for contributing to this mental health wellness app.

## 🌟 Code of Conduct

### Our Pledge
We are committed to providing a welcoming and inclusive environment for everyone, regardless of:
- Age, body size, disability, ethnicity, gender identity
- Level of experience, nationality, personal appearance
- Race, religion, or sexual identity and orientation

### Our Standards
**Positive behavior includes:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what's best for the community
- Showing empathy towards others

**Unacceptable behavior includes:**
- Harassment, trolling, or insulting comments
- Publishing others' private information
- Any conduct inappropriate in a professional setting

## 🐛 Reporting Bugs

Before submitting a bug report:
1. Check existing issues to avoid duplicates
2. Update to the latest version
3. Test in different browsers/devices if possible

### Bug Report Template
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
- Device: [e.g. iPhone 12, Desktop]
- OS: [e.g. iOS 15, Windows 11]
- Browser: [e.g. Chrome 120, Safari 17]
- Version: [e.g. 1.0.0]

**Additional context**
Any other relevant information.
```

## 💡 Suggesting Features

We love new ideas! Before suggesting:
1. Check if it's already been suggested
2. Consider if it aligns with the app's mission
3. Think about implementation complexity

### Feature Request Template
```markdown
**Is your feature request related to a problem?**
A clear description of the problem.

**Describe the solution you'd like**
What you want to happen.

**Describe alternatives you've considered**
Other solutions you've thought about.

**Additional context**
Mockups, examples, or references.
```

## 🔧 Development Setup

### Prerequisites
- Node.js 18+
- PHP 8.2+
- Composer
- Git

### Setup Steps
```bash
# Clone your fork
git clone https://github.com/ChanMyaeLwin/buildsafespace.git
cd buildsafespace

# Backend setup
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve --port=8003

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Development Workflow
1. Create a new branch: `git checkout -b feature/your-feature-name`
2. Make your changes
3. Test thoroughly
4. Commit with clear messages
5. Push and create a Pull Request

## 📝 Coding Standards

### Frontend (React)
- Use functional components with hooks
- Follow existing component structure
- Use Tailwind CSS for styling
- Keep components small and focused
- Add PropTypes or TypeScript types
- Use meaningful variable names

**Example:**
```javascript
// Good
function MoodCheckIn({ onSubmit, initialMood }) {
  const [mood, setMood] = useState(initialMood);
  // ...
}

// Avoid
function MC({ os, im }) {
  const [m, setM] = useState(im);
  // ...
}
```

### Backend (Laravel)
- Follow PSR-12 coding standards
- Use Eloquent ORM (no raw queries)
- Validate all inputs
- Use resource controllers
- Add comments for complex logic
- Write descriptive method names

**Example:**
```php
// Good
public function storeMoodEntry(Request $request)
{
    $validated = $request->validate([
        'emoji' => 'required|string',
        'score' => 'required|integer|between:1,5',
    ]);
    // ...
}

// Avoid
public function store(Request $r)
{
    $m = $r->all();
    // ...
}
```

### Commit Messages
Follow conventional commits:
```
feat: add meditation timer feature
fix: resolve mood sync issue
docs: update installation guide
style: format code with prettier
refactor: simplify authentication logic
test: add mood tracking tests
chore: update dependencies
```

## 🌐 Adding Translations

We welcome translations to new languages!

### Steps:
1. Open `frontend/src/i18n.js`
2. Add your language code (e.g., `th` for Thai)
3. Translate all keys from English
4. Test language switching
5. Submit PR with screenshots

**Example:**
```javascript
const resources = {
  en: { translation: { ... } },
  my: { translation: { ... } },
  th: { // Your new language
    translation: {
      "welcome": "ยินดีต้อนรับ",
      // ... all other keys
    }
  }
};
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Guest login works
- [ ] User registration works
- [ ] Mood check-in saves correctly
- [ ] Offline mode works
- [ ] Data syncs when online
- [ ] PWA installs on mobile
- [ ] All features work in both languages
- [ ] Dark mode toggles correctly
- [ ] Responsive on mobile/tablet/desktop

### Automated Tests
```bash
# Backend tests
cd backend
php artisan test

# Frontend tests (if available)
cd frontend
npm test
```

## 📤 Pull Request Process

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Write clean, documented code
   - Follow coding standards
   - Test thoroughly

4. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **Open a Pull Request**
   - Use a clear title
   - Describe what changed and why
   - Reference related issues
   - Add screenshots if UI changed

### PR Template
```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How you tested the changes.

## Screenshots
If applicable.

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed code
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No new warnings
- [ ] Added tests (if applicable)
- [ ] All tests pass
```

## 🎨 Design Guidelines

### UI/UX Principles
- **Accessibility First**: WCAG 2.1 AA compliance
- **Mobile-First**: Design for small screens first
- **Compassionate Design**: Calming colors, gentle animations
- **Clear Hierarchy**: Important actions are obvious
- **Consistent**: Follow existing patterns

### Color Palette
- Primary: Blue (#2563EB)
- Success: Green (#10B981)
- Warning: Yellow (#F59E0B)
- Danger: Red (#EF4444)
- Neutral: Gray (#6B7280)

### Accessibility
- Minimum contrast ratio: 4.5:1
- Touch targets: 44x44px minimum
- Keyboard navigation support
- Screen reader friendly
- No flashing animations

## 📚 Resources

### Mental Health Resources
When adding content:
- Verify accuracy with credible sources
- Be culturally sensitive
- Avoid medical advice
- Include crisis resources
- Use inclusive language

### Helpful Links
- [React Documentation](https://react.dev)
- [Laravel Documentation](https://laravel.com/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [PWA Guidelines](https://web.dev/progressive-web-apps/)

## 🏆 Recognition

Contributors will be:
- Listed in README.md
- Credited in release notes
- Appreciated in our community

## ❓ Questions?

- Open an issue with the `question` label
- Email: lwin.chanmyae4@gmail.com
- Join discussions in Issues tab

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for making Safe Space better for everyone! 💙
