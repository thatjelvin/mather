# MATHFLOW: System Architecture & Implementation Guide
## For Claude Code Development

---

## TABLE OF CONTENTS

1. [System Architecture](#1-system-architecture)
2. [Tech Stack Decision Matrix](#2-tech-stack-decision-matrix)
3. [Database Design](#3-database-design)
4. [API Specification](#4-api-specification)
5. [Core Algorithms](#5-core-algorithms)
6. [Frontend Architecture](#6-frontend-architecture)
7. [LLM Integration](#7-llm-integration)
8. [Spaced Repetition Engine](#8-spaced-repetition-engine)
9. [Problem Generation Pipeline](#9-problem-generation-pipeline)
10. [Deployment & Infrastructure](#10-deployment--infrastructure)
11. [Development Priorities](#11-development-priorities)
12. [File Structure](#12-file-structure)

---

## 1. SYSTEM ARCHITECTURE

### 1.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                       │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │  Auth Pages      │  │  Dashboard       │  │  Practice    │   │
│  │  (Sign up/Login) │  │  (Review Queue)  │  │  Engine UI   │   │
│  └──────────────────┘  └──────────────────┘  └──────────────┘   │
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │  Topic Library   │  │  Analytics       │  │  Chat/QA     │   │
│  │  Browser         │  │  Dashboards      │  │  Interface   │   │
│  └──────────────────┘  └──────────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↕ (REST API)
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js + Express)                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │  Auth Service    │  │  Topic Service   │  │  Practice    │   │
│  │  (JWT, OAuth2)   │  │  (CRUD, Search)  │  │  Service     │   │
│  └──────────────────┘  └──────────────────┘  └──────────────┘   │
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │  Spaced Rep.     │  │  Analytics       │  │  LLM         │   │
│  │  Engine          │  │  Service         │  │  Integration │   │
│  └──────────────────┘  └──────────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────┘
     ↕ (Queries/Writes)           ↕ (API Calls)        ↕ (API)
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  PostgreSQL      │  │  Redis Cache     │  │  Claude API      │
│  (Primary Data)  │  │  (Sessions, QA)  │  │  (Content Gen)   │
└──────────────────┘  └──────────────────┘  └──────────────────┘
     ↕ (Schema)
┌──────────────────┐
│  Queue Service   │
│  (Bull/Redis)    │
│  - Problem Gen   │
│  - Notifications │
│  - Reminders     │
└──────────────────┘
```

### 1.2 Service-Oriented Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CORE SERVICES                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. USER SERVICE                                                │
│     - Registration, login, password reset                       │
│     - User profile, curriculum selection                        │
│                                                                   │
│  2. TOPIC SERVICE                                               │
│     - Store/retrieve concept summaries                          │
│     - Topic relationships (prerequisites, related)              │
│     - Full-text search for topics                               │
│     - Version management for summaries                          │
│                                                                   │
│  3. LEARNING SERVICE                                            │
│     - Track user→topic progress (UserTopicProgress)            │
│     - Spaced repetition scheduling                              │
│     - Calculate next review dates                               │
│     - Difficulty tracking (ELO-style)                           │
│                                                                   │
│  4. PRACTICE SERVICE                                            │
│     - Generate practice problems                                │
│     - Create interleaved practice sets                          │
│     - Grade/score responses                                     │
│     - Provide hints and explanations                            │
│     - Track attempts and performance                            │
│                                                                   │
│  5. ANALYTICS SERVICE                                           │
│     - Aggregate user performance data                           │
│     - Calculate mastery %s, streaks                             │
│     - Generate progress visualizations                          │
│                                                                   │
│  6. LLM SERVICE                                                 │
│     - Generate summaries (from topic descriptions)              │
│     - Generate practice problems (from templates)               │
│     - Grade open-ended responses                                │
│     - Answer user questions (Q&A chat)                          │
│                                                                   │
│  7. NOTIFICATION SERVICE                                        │
│     - Send review reminders                                     │
│     - Send achievement notifications                            │
│     - Email/push integration                                    │
│                                                                   │
│  8. QUEUE SERVICE                                               │
│     - Async problem generation                                  │
│     - Background jobs                                           │
│     - Rate limiting for LLM calls                               │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 1.3 Data Flow Examples

#### Flow 1: Learning a New Topic
```
1. User selects topic → TopicService.getTopic(topic_id)
2. Return: summary, prerequisites, related topics
3. User asks clarifying Q → LLMService.answer(question, context=topic)
4. LLM returns answer, cached in Redis
5. User clicks "Start Practice" → PracticeService.generateSet()
   - SelectTopic: current topic
   - SelectRelated: 2-3 topics user has learned
   - Generate problems, interleave
6. Store practice_set in DB
7. Return problem #1 to frontend
```

#### Flow 2: Daily Review Reminder
```
1. Cron job (daily, 8 AM) → LearningService.getDueTopics(user_id)
2. Query: UserTopicProgress where next_review_date <= TODAY
3. Return: [Topic A, Topic B, Topic C]
4. NotificationService.sendReminder(user_id, topics)
5. Send push notification: "3 topics due for review today"
6. User logs in → Dashboard shows due topics in priority order
```

#### Flow 3: Spaced Repetition Update
```
1. User completes practice set → PracticeService.submitSet()
2. Calculate performance: 7/10 correct = 70%
3. LearningService.updateProgress():
   - Calculate new easiness_factor (SM-2)
   - Calculate new interval
   - Update next_review_date
   - Increment repetition_count
4. If performance >= 80%: mark as "Ready for Mastery Quiz"
5. If performance < 60%: reduce interval (review sooner)
6. Return: "Great work! Review this again in 4 days"
```

---

## 2. TECH STACK DECISION MATRIX

### 2.1 Backend Stack Selection

| Component | Choice | Why | Alternatives |
|-----------|--------|-----|--------------|
| **Runtime** | Node.js (TypeScript) | Fast, async, good for I/O. Matches frontend language. | Python (slower for this use case), Go (overkill) |
| **Framework** | Express + custom routing | Lightweight, well-known. Can add routing middleware easily. | Next.js API routes (too opinionated for backend), Fastify (premature optimization) |
| **Database** | PostgreSQL | ACID compliance, JSON support, full-text search. Good for relational data. | MongoDB (wrong paradigm for structured education data), MySQL (less feature-rich) |
| **Cache** | Redis | Ultra-fast KV store for sessions, Q&A cache, rate limiting. | Memcached (no persistence), DynamoDB (AWS lock-in) |
| **Queue** | Bull (Redis-backed) | Simple, no infra. Works with our Redis. Good for async problem generation. | RabbitMQ (overkill), Kafka (overkill) |
| **LLM Provider** | Claude API via OpenRouter | Cost optimization, model routing. Supports fallback models. | Direct Claude API (no cost controls), OpenAI (less reasoning) |
| **Auth** | NextAuth.js + JWT | Simple, standardized. JWT for stateless API calls. | Auth0 (costs $), Cognito (AWS lock-in) |

### 2.2 Frontend Stack Selection

| Component | Choice | Why |
|-----------|--------|-----|
| **Framework** | Next.js (React 18) | Server-side rendering, API routes, excellent DX. |
| **Styling** | Tailwind CSS | Utility-first, fast to prototype, mobile-responsive by default. |
| **State Management** | React Query + Zustand | Query: server state. Zustand: client state. Both lightweight. |
| **Math Rendering** | KaTeX | Fast, doesn't require MathJax overhead. Perfect for real-time rendering. |
| **Charts** | Recharts | React-friendly, good enough for education dashboard. |
| **Forms** | React Hook Form + Zod | Type-safe, minimal re-renders, great validation. |

---

## 3. DATABASE DESIGN

### 3.1 Prisma Schema

```prisma
// prisma/schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ============ USER MODELS ============

model User {
  id        String    @id @default(cuid())
  email     String    @unique
  password  String?   // Nullable for OAuth users
  name      String?
  gradeLevel String   // e.g., "9-10", "college", "adult"
  curriculum String   // e.g., "common_core", "ap", "ib"
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  // Relations
  topicProgress    UserTopicProgress[]
  attempts         UserAttempt[]
  reviewSessions   ReviewSession[]
  mastery          MasteryAssessment[]
  preferences      UserPreference?

  @@index([email])
}

model UserPreference {
  id            String   @id @default(cuid())
  userId        String   @unique
  notificationsEnabled Boolean @default(true)
  dailyGoal     Int      @default(30) // minutes
  timezone      String   @default("America/New_York")
  theme         String   @default("light")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// ============ TOPIC MODELS ============

model Topic {
  id          String    @id @default(cuid())
  title       String
  slug        String    @unique
  description String
  contentMarkdown String? // Full concept summary in markdown
  gradeLevel  String    // "6-8", "9-10", "11-12", "college"
  curriculum  String    // "common_core", "ap", "ib"
  order       Int       // Display order within curriculum

  // Relations
  prerequisites     Topic[]   @relation("PrerequisiteOf")
  requiredBy        Topic[]   @relation("PrerequisiteOf")
  relatedTopics     Topic[]   @relation("RelatedTo")
  relatedTopics_   Topic[]   @relation("RelatedTo")
  problems          PracticeProblem[]
  userProgress      UserTopicProgress[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([curriculum])
  @@index([gradeLevel])
}

// ============ LEARNING PROGRESS MODELS ============

model UserTopicProgress {
  id            String   @id @default(cuid())
  userId        String
  topicId       String
  
  status        String   @default("not_started") // not_started | learning | mastered
  
  // SM-2 Algorithm state
  easinessFactor Float  @default(2.5)
  interval      Int    @default(1)     // Days
  repetitionCount Int  @default(0)
  lastReviewDate DateTime?
  nextReviewDate DateTime?
  
  // Performance tracking
  totalAttempts Int    @default(0)
  correctAttempts Int  @default(0)
  avgPercentage Float @default(0.0)
  lastPercentage Float?
  
  // Metadata
  firstLearned  DateTime?
  masteredAt    DateTime?
  
  user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  topic Topic  @relation(fields: [topicId], references: [id], onDelete: Cascade)
  
  @@unique([userId, topicId])
  @@index([userId, nextReviewDate])
  @@index([userId, status])
}

// ============ PRACTICE PROBLEM MODELS ============

model PracticeProblem {
  id            String   @id @default(cuid())
  topicId       String
  difficulty    Int      @default(2)      // 1 (easy) | 2 (medium) | 3 (hard)
  
  problemText   String                     // Markdown + LaTeX
  problemType   String   @default("computational") // computational | conceptual | word_problem
  
  // Generation metadata
  templateId    String?  // Reference to template if generated from template
  generatedBy   String   @default("human") // human | ai
  
  // Solution & hints
  solutionText  String
  hintLevel1    String?
  hintLevel2    String?
  hintLevel3    String?
  hintLevel4    String?
  
  // Statistics
  attemptCount  Int      @default(0)
  correctCount  Int      @default(0)
  avgDifficulty Float   @default(2.0) // ELO-style difficulty rating
  
  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  topic Topic @relation(fields: [topicId], references: [id], onDelete: Cascade)
  attempts UserAttempt[]
  
  @@index([topicId])
  @@index([difficulty])
}

model UserAttempt {
  id            String   @id @default(cuid())
  userId        String
  problemId     String
  
  response      String   // User's submitted answer
  isCorrect     Boolean
  attemptNumber Int
  
  // Engagement tracking
  timeSpentSeconds Int
  hintsUsed     Int      @default(0)
  
  createdAt     DateTime @default(now())
  
  user    User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  problem PracticeProblem @relation(fields: [problemId], references: [id], onDelete: Cascade)
  
  @@index([userId, problemId])
  @@index([createdAt])
}

// ============ REVIEW SESSION MODELS ============

model ReviewSession {
  id            String   @id @default(cuid())
  userId        String
  topicId       String   // Primary topic for this session
  
  // Problems in this session
  problemIds    String[] // Array of problem IDs presented
  interleaveTopics String[] // Topics interleaved into this session
  
  // Session stats
  totalProblems Int
  correctCount  Int
  avgTime       Float    // Average seconds per problem
  performance   Float    // % correct
  
  completedAt   DateTime @default(now())
  
  user  User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, completedAt])
}

// ============ MASTERY ASSESSMENT ============

model MasteryAssessment {
  id            String   @id @default(cuid())
  userId        String
  topicId       String
  
  problemCount  Int      @default(10)
  correctCount  Int
  performance   Float
  
  passed        Boolean  // >= 80%
  
  completedAt   DateTime @default(now())
  
  user  User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, completedAt])
}

// ============ PROBLEM TEMPLATE (for generation) ============

model ProblemTemplate {
  id            String   @id @default(cuid())
  topicId       String
  
  templateText  String   // e.g., "Solve {{a}}x + {{b}} = {{c}}"
  variableRanges Json   // { "a": {"min": 1, "max": 10}, ... }
  
  solutionTemplate String // e.g., "x = ({{c}} - {{b}}) / {{a}}"
  
  createdAt     DateTime @default(now())
}
```

### 3.2 Key Indexes for Performance

```sql
-- UserTopicProgress queries
CREATE INDEX idx_user_topic_progress_user_next_review 
ON "UserTopicProgress"(userId, nextReviewDate);

CREATE INDEX idx_user_topic_progress_user_status 
ON "UserTopicProgress"(userId, status);

-- UserAttempt queries (analytics)
CREATE INDEX idx_user_attempt_user_created 
ON "UserAttempt"(userId, createdAt DESC);

-- Topic search
CREATE INDEX idx_topic_curriculum_grade 
ON "Topic"(curriculum, gradeLevel);
```

---

## 4. API SPECIFICATION

### 4.1 Endpoint Overview

```
┌─────────────────────────────────────────────────────────────────┐
│ AUTHENTICATION                                                  │
├─────────────────────────────────────────────────────────────────┤
POST   /api/auth/signup              Register new user
POST   /api/auth/login               Login (returns JWT)
POST   /api/auth/logout              Logout
POST   /api/auth/refresh             Refresh JWT token
GET    /api/auth/me                  Get current user

┌─────────────────────────────────────────────────────────────────┐
│ TOPICS                                                          │
├─────────────────────────────────────────────────────────────────┤
GET    /api/topics                   List all topics (with filters)
GET    /api/topics/:id               Get topic by ID
GET    /api/topics/search            Full-text search topics
GET    /api/topics/:id/summary       Get concept summary

┌─────────────────────────────────────────────────────────────────┐
│ LEARNING PROGRESS                                               │
├─────────────────────────────────────────────────────────────────┤
GET    /api/progress/:userId         Get all user progress
GET    /api/progress/:userId/due     Get topics due for review
GET    /api/progress/:userId/:topicId Get progress for topic

┌─────────────────────────────────────────────────────────────────┐
│ PRACTICE                                                        │
├─────────────────────────────────────────────────────────────────┤
POST   /api/practice/generate        Generate practice set
GET    /api/practice/:setId          Get practice set details
POST   /api/practice/:setId/submit   Submit practice responses
GET    /api/practice/problem/:id     Get single problem details

┌─────────────────────────────────────────────────────────────────┐
│ DASHBOARD / ANALYTICS                                           │
├─────────────────────────────────────────────────────────────────┤
GET    /api/dashboard/:userId        Get dashboard data
GET    /api/analytics/:userId        Get detailed analytics
GET    /api/analytics/:userId/topics Get per-topic analytics

┌─────────────────────────────────────────────────────────────────┐
│ Q&A / CHAT                                                      │
├─────────────────────────────────────────────────────────────────┤
POST   /api/chat/:topicId            Ask question about topic
GET    /api/chat/:topicId/history    Get conversation history
```

### 4.2 Detailed Endpoint Specifications

#### GET /api/topics
Returns all topics (paginated, filterable)
```
Query Parameters:
  curriculum: string (e.g., "common_core")
  gradeLevel: string (e.g., "9-10")
  search: string (search text)
  limit: number (default 20)
  offset: number (default 0)

Response:
{
  topics: [
    {
      id: "topic_123",
      title: "Quadratic Equations",
      slug: "quadratic-equations",
      description: "...",
      gradeLevel: "9-10",
      prerequisites: [{ id, title }],
      relatedTopics: [{ id, title }]
    }
  ],
  total: 150
}
```

#### GET /api/practice/generate
Generate a practice set with interleaved problems
```
Query Parameters:
  topicId: string (required)
  setSize: number (default 10)

Response:
{
  practiceSetId: "set_456",
  primaryTopic: { id, title },
  interlevedTopics: [{ id, title }, ...],
  problems: [
    {
      id: "prob_789",
      topicId: "topic_123",
      problemText: "Solve: x² + 5x + 6 = 0",
      difficulty: 2,
      order: 1
    }
  ]
}
```

#### POST /api/practice/:setId/submit
Submit responses to a practice set
```
Request Body:
{
  responses: [
    { problemId: "prob_789", response: "x = -2 or x = -3" },
    { problemId: "prob_790", response: "12" }
  ]
}

Response:
{
  performance: 0.8, // 80% correct
  results: [
    {
      problemId: "prob_789",
      isCorrect: true,
      feedback: "Correct! You used factoring.",
      solution: "..."
    }
  ],
  nextReviewDates: {
    topicId: "2024-03-15"
  }
}
```

#### GET /api/dashboard/:userId
Get today's review queue and progress
```
Response:
{
  dueToday: [
    {
      topicId: "topic_123",
      title: "Quadratic Equations",
      daysOverdue: 2,
      lastReviewDate: "2024-03-08"
    }
  ],
  upcomingThisWeek: [...],
  masteryStats: {
    mastered: 12,
    learning: 5,
    notStarted: 3
  },
  thisWeekStats: {
    problemsSolved: 42,
    daysWithReview: 6,
    avgPerformance: 0.82
  }
}
```

#### POST /api/chat/:topicId
Ask a question about a topic
```
Request Body:
{
  question: "Why do we use the quadratic formula instead of factoring?"
}

Response:
{
  answer: "The quadratic formula works for any quadratic equation...",
  relatedConcepts: ["completing the square", "discriminant"]
}
```

---

## 5. CORE ALGORITHMS

### 5.1 Spaced Repetition: SM-2 Algorithm

The SM-2 algorithm (Supermemo-2) is the backbone of our scheduling:

```typescript
// src/lib/algorithms/sm2.ts

interface SM2State {
  easinessFactor: number;    // EF (difficulty: 1.3 to 5.0)
  interval: number;          // I (days)
  repetitionCount: number;   // N
}

interface SM2Input extends SM2State {
  quality: number;           // Quality of response (0-5)
  difficulty: number;        // Problem difficulty (1-3)
}

/**
 * SM-2 Algorithm for math
 * Adapted from Supermemo-2 with difficulty weighting
 * 
 * Quality scale:
 *   5 = Perfect response, recall was immediate
 *   4 = Correct response with serious difficulty
 *   3 = Correct response after some hesitation
 *   2 = Correct response, but required serious effort
 *   1 = Incorrect response, but upon reflection correct
 *   0 = Complete blackout, wrong answer
 */
function calculateSM2(input: SM2Input): { newEF: number, newI: number, newN: number } {
  const { easinessFactor, interval, repetitionCount, quality, difficulty } = input;

  // Quality adjustment based on problem difficulty
  // Harder problems (difficulty=3) allow for slightly lower quality
  let adjustedQuality = quality;
  if (difficulty === 3 && quality === 3) {
    adjustedQuality = 4; // More forgiving for hard problems
  }

  let newEF = easinessFactor;
  let newI = interval;
  let newN = repetitionCount + 1;

  // If quality < 3, restart learning process
  if (adjustedQuality < 3) {
    newI = 1;
    newN = 1;
    newEF = Math.max(1.3, easinessFactor - 0.2);
  } else {
    // Calculate new EF
    newEF = Math.max(
      1.3,
      easinessFactor +
        (0.1 - (5 - adjustedQuality) * (0.08 + (5 - adjustedQuality) * 0.02))
    );

    // Calculate new interval
    if (newN === 1) {
      newI = 1;
    } else if (newN === 2) {
      newI = 3;
    } else {
      newI = Math.round(interval * newEF);
    }
  }

  // Cap interval at reasonable max (1 year)
  newI = Math.min(newI, 365);

  return {
    newEF: Math.min(5.0, Math.max(1.3, newEF)),
    newI,
    newN
  };
}

/**
 * Convert user performance % to SM-2 quality score
 * Used when grading practice responses
 */
function performanceToQuality(percentage: number): number {
  if (percentage >= 95) return 5;
  if (percentage >= 85) return 4;
  if (percentage >= 70) return 3;
  if (percentage >= 50) return 2;
  if (percentage >= 20) return 1;
  return 0;
}

export { calculateSM2, performanceToQuality };
```

### 5.2 Problem Interleaving Algorithm

```typescript
// src/lib/algorithms/interleaving.ts

interface ProblemSelectionParams {
  userId: string;
  primaryTopicId: string;
  setSize: number;
  userTopicProgress: UserTopicProgress[]; // All topics user has studied
}

/**
 * Generate interleaved practice set
 * 
 * Composition:
 * - 60% from primary topic
 * - 40% from related/recently-learned topics
 * - Problems arranged so consecutive problems use different strategies
 */
async function generateInterleavedSet(
  params: ProblemSelectionParams
): Promise<string[]> {
  const { userId, primaryTopicId, setSize, userTopicProgress } = params;

  // 1. Get problems from primary topic
  const primaryProblems = await getProblemsByTopic(
    primaryTopicId,
    Math.ceil(setSize * 0.6)
  );

  // 2. Get related topics that user has learned
  const primaryTopic = await db.topic.findUnique({
    where: { id: primaryTopicId },
    include: { relatedTopics: true }
  });

  const relatedTopicIds = primaryTopic.relatedTopics
    .map(t => t.id)
    .filter(id => userTopicProgress.some(p => p.topicId === id));

  // 3. Get problems from related topics
  const relatedProblems = await getProblemsByTopics(
    relatedTopicIds,
    Math.floor(setSize * 0.4)
  );

  // 4. Interleave: ensure no two consecutive problems have same strategy
  const interleavedProblems = interleave(primaryProblems, relatedProblems);

  // 5. Return problem IDs
  return interleavedProblems.map(p => p.id);
}

/**
 * Interleave two arrays of problems
 * Constraint: consecutive problems must use different strategies
 */
function interleave(primary: Problem[], related: Problem[]): Problem[] {
  if (related.length === 0) return primary;

  const result: Problem[] = [];
  let pIdx = 0;
  let rIdx = 0;

  while (pIdx < primary.length || rIdx < related.length) {
    // Add from primary
    if (pIdx < primary.length) {
      result.push(primary[pIdx++]);
    }

    // Alternate: add from related (if available and different strategy)
    if (rIdx < related.length) {
      const lastProblem = result[result.length - 1];
      
      // Find next related problem with different strategy
      let nextRelated = related[rIdx];
      while (
        rIdx < related.length - 1 &&
        nextRelated.strategy === lastProblem.strategy
      ) {
        rIdx++;
        nextRelated = related[rIdx];
      }

      if (nextRelated.strategy !== lastProblem.strategy) {
        result.push(nextRelated);
        rIdx++;
      }
    }
  }

  // Shuffle within constraints
  return shuffleConstrainedStrategy(result);
}

export { generateInterleavedSet };
```

### 5.3 Problem Difficulty Estimation (ELO-Style)

```typescript
// src/lib/algorithms/difficulty.ts

interface DifficultyUpdate {
  problemId: string;
  performance: number;      // 0-1 (0% to 100%)
  currentDifficulty: number; // ELO rating
}

const BASE_DIFFICULTY = 1500; // ELO midpoint
const K_FACTOR = 32;          // How much rating changes per attempt

/**
 * Update problem difficulty based on performance
 * Problems that are too easy or too hard get adjusted
 * 
 * Target: users should get ~70% of problems correct
 * If accuracy is much higher/lower, adjust difficulty
 */
function updateProblemDifficulty(update: DifficultyUpdate): number {
  const { performance, currentDifficulty } = update;
  
  const TARGET_ACCURACY = 0.7; // 70%
  const differenceFromTarget = performance - TARGET_ACCURACY;
  
  // ELO-style adjustment
  const ratingChange = K_FACTOR * differenceFromTarget;
  
  return Math.max(800, Math.min(2200, currentDifficulty + ratingChange));
}

export { updateProblemDifficulty, BASE_DIFFICULTY };
```

---

## 6. FRONTEND ARCHITECTURE

### 6.1 Folder Structure

```
mathflow/
├── app/
│   ├── (auth)/
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── topics/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       └── chat/
│   │   │           └── page.tsx
│   │   ├── practice/
│   │   │   ├── page.tsx
│   │   │   └── [setId]/
│   │   │       └── page.tsx
│   │   ├── analytics/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   ├── signup/route.ts
│   │   │   ├── login/route.ts
│   │   │   └── refresh/route.ts
│   │   ├── topics/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   ├── practice/
│   │   │   ├── generate/route.ts
│   │   │   └── [setId]/
│   │   │       └── submit/route.ts
│   │   └── dashboard/route.ts
│   │
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   └── ProtectedRoute.tsx
│   │
│   ├── dashboard/
│   │   ├── DueTopicsCard.tsx
│   │   ├── ProgressCard.tsx
│   │   ├── StatsCard.tsx
│   │   └── StreakBadge.tsx
│   │
│   ├── practice/
│   │   ├── ProblemCard.tsx
│   │   ├── HintButton.tsx
│   │   ├── FeedbackDisplay.tsx
│   │   └── ProgressBar.tsx
│   │
│   ├── topics/
│   │   ├── TopicCard.tsx
│   │   ├── TopicSummary.tsx
│   │   └── ConceptExplainer.tsx
│   │
│   ├── chat/
│   │   ├── ChatInterface.tsx
│   │   ├── ChatMessage.tsx
│   │   └── ChatInput.tsx
│   │
│   ├── analytics/
│   │   ├── MasteryChart.tsx
│   │   ├── TopicHeatmap.tsx
│   │   └── PerformanceTable.tsx
│   │
│   └── common/
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       ├── Footer.tsx
│       └── LoadingSpinner.tsx
│
├── lib/
│   ├── api.ts              // API client helpers
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── usePractice.ts
│   │   ├── useDashboard.ts
│   │   └── useTopics.ts
│   ├── store/
│   │   └── userStore.ts    // Zustand
│   └── utils/
│       ├── math-render.ts
│       ├── format.ts
│       └── constants.ts
│
├── styles/
│   └── globals.css
│
├── public/
│   └── assets/
│
├── .env.local
├── next.config.js
├── tsconfig.json
├── tailwind.config.js
└── package.json
```

### 6.2 Key React Components

#### DashboardPage.tsx
```typescript
// app/(dashboard)/dashboard/page.tsx

'use client';

import { useDashboard } from '@/lib/hooks/useDashboard';
import DueTopicsCard from '@/components/dashboard/DueTopicsCard';
import ProgressCard from '@/components/dashboard/ProgressCard';
import StatsCard from '@/components/dashboard/StatsCard';

export default function DashboardPage() {
  const { dashboard, isLoading } = useDashboard();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <DueTopicsCard topics={dashboard.dueToday} />
      <ProgressCard stats={dashboard.masteryStats} />
      <StatsCard weekly={dashboard.thisWeekStats} />
    </div>
  );
}
```

#### PracticeFlow.tsx (Complex Component)
```typescript
// components/practice/PracticeFlow.tsx

'use client';

import { useState } from 'react';
import { usePractice } from '@/lib/hooks/usePractice';
import ProblemCard from './ProblemCard';
import HintButton from './HintButton';
import FeedbackDisplay from './FeedbackDisplay';
import ProgressBar from './ProgressBar';

export default function PracticeFlow({ setId }: { setId: string }) {
  const { problems, currentIndex, submit, feedback, isLoading } = usePractice(setId);
  const [userResponse, setUserResponse] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);

  const currentProblem = problems[currentIndex];
  const isLastProblem = currentIndex === problems.length - 1;

  const handleSubmit = async () => {
    const result = await submit({
      problemId: currentProblem.id,
      response: userResponse,
      hintsUsed
    });

    if (isLastProblem) {
      // Show final summary
      redirect(`/practice/${setId}/complete`);
    } else {
      // Move to next problem
      setUserResponse('');
      setHintsUsed(0);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <ProgressBar current={currentIndex + 1} total={problems.length} />

      <ProblemCard problem={currentProblem} />

      <textarea
        value={userResponse}
        onChange={(e) => setUserResponse(e.target.value)}
        placeholder="Enter your answer..."
        className="w-full p-4 border rounded mt-4"
      />

      {feedback && <FeedbackDisplay feedback={feedback} />}

      <div className="flex gap-4 mt-6">
        <HintButton problem={currentProblem} onHintUsed={() => setHintsUsed(h => h + 1)} />
        <button onClick={handleSubmit} className="btn btn-primary">
          {isLastProblem ? 'Finish' : 'Next'}
        </button>
      </div>
    </div>
  );
}
```

---

## 7. LLM INTEGRATION

### 7.1 Claude API Usage

```typescript
// src/lib/llm/client.ts

import Anthropic from '@anthropic-ai/sdk';
import { RateLimiter } from 'bottleneck';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  defaultHeaders: {
    'anthropic-beta': 'max-tokens-3-5-sonnet-2024-07-15',
  }
});

// Rate limiting to avoid overages
const limiter = new RateLimiter({
  minTime: 100, // ms between requests
  maxConcurrent: 5
});

/**
 * Generate concept summary for a topic
 * Used: Admin creates new topic, system generates summary
 */
async function generateConceptSummary(topicTitle: string, context?: string): Promise<string> {
  return limiter.schedule(async () => {
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: `You are a math education expert. Create a comprehensive concept summary for: ${topicTitle}

Include:
1. Definition (plain language + formal)
2. Key concepts
3. 3-5 worked examples (simple to complex)
4. Common misconceptions
5. Real-world applications
6. Formulas (if applicable)

Format in Markdown with LaTeX for equations.
${context ? `Context: ${context}` : ''}`
        }
      ]
    });

    return message.content[0].type === 'text' ? message.content[0].text : '';
  });
}

/**
 * Generate practice problems for a topic
 * Used: When student starts practice
 */
async function generateProblem(
  topicId: string,
  difficulty: 1 | 2 | 3,
  previousProblems?: string[]
): Promise<{ problem: string; solution: string; hints: string[] }> {
  return limiter.schedule(async () => {
    const topic = await db.topic.findUnique({ where: { id: topicId } });
    
    const systemPrompt = `You are a math problem generator. Create a unique practice problem for: ${topic.title}

Requirements:
- Difficulty level: ${difficulty === 1 ? 'Easy (with hints)' : difficulty === 2 ? 'Medium' : 'Challenge'}
- DO NOT repeat these problems: ${previousProblems?.join('; ') || 'None'}
- Include: problem statement, complete solution, 4-level hint progression
- Format: JSON with keys: problem, solution, hints (array of 4)
- Use LaTeX for math notation`;

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      messages: [
        {
          role: 'user',
          content: systemPrompt
        }
      ]
    });

    const response = message.content[0].type === 'text' ? message.content[0].text : '{}';
    return JSON.parse(response);
  });
}

/**
 * Grade an open-ended math response
 * Used: When student submits answer
 */
async function gradeResponse(
  problem: string,
  solution: string,
  studentResponse: string
): Promise<{ isCorrect: boolean; explanation: string; score: number }> {
  return limiter.schedule(async () => {
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: `Grade this math response.

Problem: ${problem}
Expected Solution: ${solution}
Student Response: ${studentResponse}

Determine:
1. Is it correct? (yes/no)
2. Explanation of correctness
3. Score (0-100)

Format as JSON: { isCorrect: boolean, explanation: string, score: number }`
        }
      ]
    });

    const response = message.content[0].type === 'text' ? message.content[0].text : '{}';
    return JSON.parse(response);
  });
}

/**
 * Answer student questions about a topic
 * Used: Chat interface
 */
async function answerQuestion(
  topicId: string,
  question: string,
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  return limiter.schedule(async () => {
    const topic = await db.topic.findUnique({ where: { id: topicId } });

    const systemPrompt = `You are a friendly math tutor helping a student understand: ${topic.title}

Concept Summary:
${topic.contentMarkdown}

Answer the student's question clearly, with examples if helpful. Reference the concept summary.
Keep responses concise (2-3 paragraphs max).`;

    const messages = [
      ...(conversationHistory || []),
      {
        role: 'user' as const,
        content: question
      }
    ];

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 800,
      system: systemPrompt,
      messages
    });

    return message.content[0].type === 'text' ? message.content[0].text : '';
  });
}

export { generateConceptSummary, generateProblem, gradeResponse, answerQuestion };
```

### 7.2 Cost Optimization with OpenRouter

```typescript
// src/lib/llm/openrouter.ts

import { OpenRouter } from 'openrouter-ai';

const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

/**
 * Route to cheapest suitable model
 * Use Groq for simple tasks, Claude for complex
 */
async function generateProblemCheap(topicId: string): Promise<string> {
  // For fast, non-critical tasks use Groq
  return openrouter.generateText({
    model: 'groq/mixtral-8x7b-instruct',
    maxTokens: 1000,
    prompt: `Generate a math problem for ${topicId}...`
  });
}

export { generateProblemCheap };
```

---

## 8. SPACED REPETITION ENGINE

### 8.1 Scheduling Service

```typescript
// src/services/spacedRepetitionService.ts

import { calculateSM2, performanceToQuality } from '@/lib/algorithms/sm2';
import { db } from '@/lib/db';

class SpacedRepetitionService {
  /**
   * Get all topics due for review today
   */
  async getDueTopics(userId: string): Promise<Topic[]> {
    const dueProgress = await db.userTopicProgress.findMany({
      where: {
        userId,
        nextReviewDate: {
          lte: new Date() // Due on or before today
        }
      },
      include: {
        topic: true
      }
    });

    return dueProgress
      .sort((a, b) => {
        // Sort by overdue days (most overdue first)
        const aDaysOverdue = Math.floor(
          (Date.now() - a.nextReviewDate!.getTime()) / (1000 * 60 * 60 * 24)
        );
        const bDaysOverdue = Math.floor(
          (Date.now() - b.nextReviewDate!.getTime()) / (1000 * 60 * 60 * 24)
        );
        return bDaysOverdue - aDaysOverdue;
      })
      .map(p => p.topic);
  }

  /**
   * Get topics due within N days
   */
  async getUpcomingTopics(userId: string, daysAhead: number = 7): Promise<Map<Date, Topic[]>> {
    const upcoming = await db.userTopicProgress.findMany({
      where: {
        userId,
        nextReviewDate: {
          gt: new Date(),
          lte: new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000)
        }
      },
      include: {
        topic: true
      }
    });

    // Group by date
    const grouped = new Map<Date, Topic[]>();
    for (const progress of upcoming) {
      const dateKey = new Date(progress.nextReviewDate!).toDateString();
      if (!grouped.has(new Date(dateKey))) {
        grouped.set(new Date(dateKey), []);
      }
      grouped.get(new Date(dateKey))!.push(progress.topic);
    }

    return grouped;
  }

  /**
   * Update progress after practice session
   * Recalculates SM-2 state based on performance
   */
  async updateProgressAfterSession(
    userId: string,
    topicId: string,
    performance: number, // 0-1 (0% to 100%)
    difficulty: 1 | 2 | 3
  ): Promise<UserTopicProgress> {
    const progress = await db.userTopicProgress.findUnique({
      where: {
        userId_topicId: { userId, topicId }
      }
    });

    if (!progress) {
      throw new Error('Progress not found');
    }

    // Convert performance % to SM-2 quality score
    const quality = performanceToQuality(performance * 100);

    // Calculate new SM-2 state
    const { newEF, newI, newN } = calculateSM2({
      easinessFactor: progress.easinessFactor,
      interval: progress.interval,
      repetitionCount: progress.repetitionCount,
      quality,
      difficulty
    });

    // Calculate next review date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newI);

    // Update status based on performance
    let status = progress.status;
    if (performance >= 0.8 && progress.repetitionCount >= 4) {
      status = 'ready_for_mastery'; // Ready for mastery assessment
    } else if (performance < 0.6) {
      status = 'learning'; // Keep in learning if struggling
    }

    // Update database
    const updated = await db.userTopicProgress.update({
      where: { userId_topicId: { userId, topicId } },
      data: {
        easinessFactor: newEF,
        interval: newI,
        repetitionCount: newN,
        lastReviewDate: new Date(),
        nextReviewDate,
        status,
        totalAttempts: progress.totalAttempts + 1,
        correctAttempts: progress.correctAttempts + (performance >= 0.7 ? 1 : 0),
        avgPercentage: (progress.avgPercentage * progress.totalAttempts + performance * 100) / (progress.totalAttempts + 1),
        lastPercentage: performance * 100
      }
    });

    return updated;
  }

  /**
   * Initialize progress for a new topic
   */
  async initializeProgress(userId: string, topicId: string): Promise<UserTopicProgress> {
    return db.userTopicProgress.create({
      data: {
        userId,
        topicId,
        status: 'not_started',
        easinessFactor: 2.5,
        interval: 0,
        repetitionCount: 0
      }
    });
  }
}

export const spacedRepetitionService = new SpacedRepetitionService();
```

---

## 9. PROBLEM GENERATION PIPELINE

### 9.1 Async Problem Generation (Bull Queue)

```typescript
// src/queues/problemGenerationQueue.ts

import Bull from 'bull';
import { generateProblem } from '@/lib/llm/client';
import { db } from '@/lib/db';

const problemQueue = new Bull('problem-generation', {
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379')
  }
});

interface GenerateProblemJob {
  topicId: string;
  count: number;
  difficulty: 1 | 2 | 3;
}

// Process jobs
problemQueue.process(async (job: Bull.Job<GenerateProblemJob>) => {
  const { topicId, count, difficulty } = job.data;

  for (let i = 0; i < count; i++) {
    try {
      // Get recently generated problems to avoid duplication
      const recent = await db.practiceProblem.findMany({
        where: { topicId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { problemText: true }
      });

      const previousProblems = recent.map(p => p.problemText);

      // Generate new problem
      const { problem, solution, hints } = await generateProblem(
        topicId,
        difficulty,
        previousProblems
      );

      // Store in database
      await db.practiceProblem.create({
        data: {
          topicId,
          difficulty,
          problemText: problem,
          solutionText: solution,
          hintLevel1: hints[0],
          hintLevel2: hints[1],
          hintLevel3: hints[2],
          hintLevel4: hints[3],
          generatedBy: 'ai'
        }
      });

      job.progress((i + 1) / count);
    } catch (err) {
      console.error(`Error generating problem for topic ${topicId}:`, err);
    }
  }

  return { success: true, generated: count };
});

// Trigger generation
async function generateProblems(topicId: string, count: number): Promise<void> {
  for (const difficulty of [1, 2, 3] as const) {
    await problemQueue.add(
      { topicId, count: Math.ceil(count / 3), difficulty },
      { priority: difficulty === 2 ? 'high' : 'normal' }
    );
  }
}

export { problemQueue, generateProblems };
```

---

## 10. DEPLOYMENT & INFRASTRUCTURE

### 10.1 Environment Variables

```
# .env.local

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/mathflow

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# LLM
ANTHROPIC_API_KEY=sk-...
OPENROUTER_API_KEY=sk-...

# Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here

# Email (for reminders)
SENDGRID_API_KEY=SG.xxx

# Frontend
NEXT_PUBLIC_API_BASE=http://localhost:3000/api
```

### 10.2 Docker Setup

```dockerfile
# Dockerfile

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml

version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: mathflow
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://user:password@postgres:5432/mathflow
      REDIS_HOST: redis
      REDIS_PORT: 6379
    depends_on:
      - postgres
      - redis

volumes:
  postgres_data:
```

### 10.3 Vercel Deployment

```json
// vercel.json

{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "env": {
    "DATABASE_URL": "@database_url",
    "REDIS_HOST": "@redis_host",
    "ANTHROPIC_API_KEY": "@anthropic_api_key"
  }
}
```

---

## 11. DEVELOPMENT PRIORITIES

### Phase 1: MVP Foundation (Weeks 1-4)

**Priority 1 - Critical Path:**
- [ ] Database schema & Prisma migrations
- [ ] User auth (signup/login)
- [ ] Topic CRUD + concept summary storage
- [ ] Basic dashboard (show due topics)

**Priority 2 - Core Feature:**
- [ ] Practice problem generation (Claude API)
- [ ] Practice flow UI
- [ ] SM-2 spaced repetition engine
- [ ] Response grading

**Priority 3 - Polish:**
- [ ] Basic analytics
- [ ] Math rendering (KaTeX)
- [ ] Mobile responsiveness

### Phase 2: Enhancement (Weeks 5-8)

**Priority 1:**
- [ ] Interleaved practice generation
- [ ] Hint system (4-level progression)
- [ ] Mastery assessments
- [ ] Notifications (email/push)

**Priority 2:**
- [ ] Advanced analytics dashboard
- [ ] Chat interface (Q&A)
- [ ] Topic search
- [ ] Curriculum selection

**Priority 3:**
- [ ] Teacher/parent dashboards
- [ ] Multi-curriculum support
- [ ] A/B testing framework

---

## 12. FILE STRUCTURE

```
mathflow/
├── src/
│   ├── app/                    # Next.js pages & API routes
│   ├── components/             # React components
│   ├── lib/
│   │   ├── algorithms/         # SM-2, interleaving, difficulty
│   │   ├── llm/                # Claude API integration
│   │   ├── db.ts               # Prisma client
│   │   ├── auth.ts             # NextAuth config
│   │   ├── hooks/              # React hooks
│   │   └── utils/              # Utilities
│   ├── services/               # Business logic
│   │   ├── spacedRepetitionService.ts
│   │   ├── practiceService.ts
│   │   ├── topicService.ts
│   │   └── analyticsService.ts
│   ├── queues/                 # Bull job queues
│   └── middleware/             # Auth, logging, etc.
│
├── prisma/
│   └── schema.prisma           # Database schema
│
├── public/                     # Static assets
├── tests/                      # Jest unit/integration tests
├── .env.local                  # Environment variables
├── next.config.js
├── tsconfig.json
├── tailwind.config.js
└── package.json
```

---

## 13. KEY IMPLEMENTATION NOTES

### Performance Considerations

1. **LLM Calls:** Cache responses (Redis) for identical queries
2. **Database:** Index on (userId, nextReviewDate) for schedule queries
3. **Problem Generation:** Queue async jobs, don't block on user requests
4. **Frontend:** Use React Query for smart caching of dashboard data

### Error Handling

- **LLM API Failures:** Fallback to cached/pre-made problems
- **Database Errors:** Retry logic with exponential backoff
- **Network Errors:** Optimistic updates, with rollback on failure

### Testing Strategy

- Unit tests for SM-2 algorithm
- Integration tests for practice flow
- E2E tests for user signup → practice → schedule
- A/B test interleaving vs. blocked practice

### Monitoring & Observability

- Log all LLM calls (cost tracking)
- Monitor spaced rep schedule accuracy
- Track user engagement metrics
- Error rate monitoring

---

**Status:** Ready for Development  
**Last Updated:** March 2026  
**Next Step:** Begin with database schema setup + auth flow
