# MathFlow - AI-Powered Math Learning Platform

MathFlow is a research-backed web application for math learning that uses AI-generated concept summaries, intelligent spaced repetition, interleaved practice, and adaptive scheduling.

## Features

- **Spaced Repetition**: SM-2 algorithm adapted for math learning ensures optimal review timing
- **Interleaved Practice**: Mix problems from related topics for deeper understanding
- **AI-Powered**: Personalized explanations, summaries, and practice problems
- **Progress Tracking**: Detailed analytics on strengths, weaknesses, and learning velocity
- **Smart Hints**: 4-level hint system from strategy hints to partial solutions
- **Mastery System**: Prove understanding with mastery assessments

## Tech Stack

- **Frontend**: Next.js 16 + React 19 + Tailwind CSS 4
- **Backend**: Next.js API Routes (TypeScript)
- **Database**: PostgreSQL + Prisma ORM
- **Math Rendering**: KaTeX
- **AI**: OpenRouter (Claude API compatible)
- **State Management**: React Query + Zustand
- **Validation**: Zod
- **Testing**: Jest

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+ (optional, for caching/queues)

### Installation

```bash
# Clone the repository
git clone https://github.com/thatjelvin/mather.git
cd mather

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your database credentials and API keys

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# Seed the database with sample topics
npx tsx prisma/seed.ts

# Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Using Docker

```bash
# Start all services (PostgreSQL, Redis, App)
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma db push

# Seed the database
docker-compose exec app npx tsx prisma/seed.ts
```

## Project Structure

```
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts             # Database seed data
├── src/
│   ├── app/                # Next.js App Router pages & API routes
│   │   ├── api/            # REST API endpoints
│   │   │   ├── auth/       # Authentication (signup, login, me)
│   │   │   ├── topics/     # Topic CRUD & search
│   │   │   ├── practice/   # Practice generation & submission
│   │   │   ├── progress/   # Learning progress & SM-2 updates
│   │   │   ├── dashboard/  # Dashboard data
│   │   │   ├── analytics/  # User & topic analytics
│   │   │   └── chat/       # AI chat Q&A
│   │   ├── (dashboard)/    # Authenticated pages layout
│   │   ├── login/          # Login page
│   │   └── signup/         # Signup page
│   ├── components/         # React components
│   │   ├── auth/           # Login/Signup forms
│   │   ├── common/         # Shared (Navbar, MathRenderer, etc.)
│   │   ├── dashboard/      # Dashboard view
│   │   ├── practice/       # Practice problem interface
│   │   ├── topics/         # Topic list & detail
│   │   └── analytics/      # Analytics & progress
│   ├── lib/                # Core libraries
│   │   ├── algorithms/     # SM-2, interleaving algorithms
│   │   ├── hooks/          # React hooks (useAuth, useDashboard, etc.)
│   │   ├── store/          # Zustand stores
│   │   └── utils/          # Utilities (format, constants, math-render)
│   ├── middleware/          # Auth middleware
│   └── services/           # Business logic services
│       ├── auth.service.ts
│       ├── topic.service.ts
│       ├── learning.service.ts
│       ├── practice.service.ts
│       ├── analytics.service.ts
│       ├── llm.service.ts
│       └── dashboard.service.ts
├── tests/                  # Test files
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login
- `DELETE /api/auth/login` - Logout
- `GET /api/auth/me` - Get current user

### Topics
- `GET /api/topics` - List topics (with filtering)
- `GET /api/topics/:id` - Get topic by ID
- `GET /api/topics/:id/summary` - Get topic summary
- `GET /api/topics/search?q=query` - Search topics

### Practice
- `POST /api/practice/generate` - Generate practice set
- `GET /api/practice/:setId` - Get practice set
- `POST /api/practice/:setId/submit` - Submit answer

### Progress
- `GET /api/progress/:userId` - Get all progress
- `GET /api/progress/:userId/due` - Get due topics
- `GET /api/progress/:userId/:topicId` - Get/update topic progress

### Dashboard & Analytics
- `GET /api/dashboard/:userId` - Dashboard data
- `GET /api/analytics/:userId` - User analytics
- `GET /api/analytics/:userId/topics?topicId=id` - Topic analytics

### Chat
- `POST /api/chat/:topicId` - Ask a question
- `GET /api/chat/:topicId/history` - Get chat history

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NEXTAUTH_SECRET` | JWT secret key | Yes |
| `NEXTAUTH_URL` | App URL | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key for AI | No |
| `REDIS_HOST` | Redis host | No |
| `REDIS_PORT` | Redis port | No |

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm test           # Run tests
npm run db:generate # Generate Prisma client
npm run db:push    # Push schema to database
npm run db:migrate # Run migrations
npm run db:studio  # Open Prisma Studio
npm run db:seed    # Seed database
```

## Architecture

See [architecture.md](./architecture.md) for detailed system architecture.

## Product Requirements

See [prd.md](./prd.md) for complete product requirements document.

## License

MIT License - see [LICENSE](./LICENSE) for details.
