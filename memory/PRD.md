# LearnZero - EdTech Platform PRD

## Original Problem Statement
Ed tech startup which helps you learn anything from 0

## User Choices (Confirmed)
- **Core Feature**: AI-powered personalized learning paths
- **User Types**: Learners + Instructors
- **Features**: Progress tracking & certificates, Quizzes & assessments, Discussion forums/community, Gamification
- **Auth**: Google social login (Emergent Auth)
- **AI**: OpenAI GPT-5.2 + Claude Sonnet 4.5 (via EMERGENT_LLM_KEY)

## Architecture
- **Frontend**: React + Tailwind CSS + shadcn/ui, Neo-Brutalist design (Outfit + DM Sans fonts)
- **Backend**: FastAPI + MongoDB (motor async)
- **Auth**: Emergent Google OAuth with session tokens (7-day expiry)
- **AI**: emergentintegrations library with GPT-5.2

## Implemented Features (Feb 2026)

### Authentication
- Google OAuth via Emergent Auth
- Session cookies (httpOnly, secure, samesite=none)
- Protected routes with race-condition handling

### Learner Features
- Dashboard with XP, level, streak, badges
- Course catalog with search/filter (category, difficulty)
- Course enrollment & progress tracking
- Lesson player (video/text/quiz types)
- Quiz submission with XP rewards
- AI Learning Path Generator (GPT-5.2)
- Certificates on course completion
- Leaderboard (top 20 users by XP)
- Discussion forums per course
- Profile page with badges & history

### Instructor Features
- Become Instructor (one-click role upgrade)
- Instructor Dashboard with stats
- Create courses with lessons (text/video/quiz)
- View enrolled students count

### Gamification
- XP system (20 XP per lesson, quiz bonuses)
- Level progression (1 level per 100 XP)
- Streak tracking with daily rewards
- Badges: newcomer, week_warrior, month_master, perfect_score, first_certificate

## Backend API Endpoints
- `/api/auth/session` - Exchange OAuth session_id
- `/api/auth/me` - Get current user
- `/api/auth/logout` - Logout
- `/api/auth/become-instructor` - Upgrade to instructor
- `/api/courses` - List/create courses
- `/api/courses/{id}` - Course detail
- `/api/courses/enroll` - Enroll in course
- `/api/courses/enrolled/me` - My enrolled courses
- `/api/courses/instructor/me` - Instructor's courses
- `/api/progress/lesson` - Mark lesson complete
- `/api/progress/{course_id}` - Get progress
- `/api/quiz/submit` - Submit quiz answers
- `/api/ai/learning-path` - Generate AI learning path
- `/api/ai/learning-paths` - My AI paths
- `/api/discussions/{course_id}` - Course discussions
- `/api/discussions` - Create discussion
- `/api/comments` - Add comment
- `/api/users/leaderboard` - Top learners
- `/api/users/update-streak` - Update daily streak
- `/api/certificate/{course_id}` - Get/generate certificate
- `/api/certificates/me` - My certificates
- `/api/seed` - Seed sample data

## Seed Data
4 sample courses: Python from Zero to Hero, Web Development Fundamentals, Data Science Essentials, UI/UX Design Principles

## Deployment Status
- Frontend: static SPA → Netlify (see `netlify.toml`)
- Backend: Docker container → any container host (Fly.io / Render / Railway / Cloud Run)
- No hardcoded secrets; env vars externalised
- CORS configured via `CORS_ORIGINS` allowlist
- Auth uses `window.location.origin` (no hardcoded redirect URLs)

## Backlog (Next Phases)

### P0 (High Priority)
- [ ] Video hosting for course videos (object storage integration)
- [ ] Email notifications (course updates, achievements)
- [ ] Search functionality across courses

### P1 (Medium Priority)
- [ ] Rate/review courses
- [ ] Course prerequisites
- [ ] Course categories page
- [ ] Advanced analytics for instructors
- [ ] Downloadable certificates (PDF)
- [ ] Mobile app (React Native)

### P2 (Nice to Have)
- [ ] Live classes / webinars
- [ ] Peer-to-peer mentoring
- [ ] Course bundles
- [ ] Payment integration (Stripe) for premium courses
- [ ] AI chat tutor for each course
- [ ] Code playground for programming courses

## User Personas
1. **Self-learner Sam**: Wants to learn skills from scratch, needs guidance
2. **Career-switcher Carol**: Transitioning careers, needs certificates
3. **Instructor Ian**: Subject matter expert, wants to share knowledge
4. **Hobbyist Hanna**: Learns for fun, motivated by gamification
