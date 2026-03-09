# MATHFLOW: Math Learning Platform
## Product Requirements Document (v1.0)

---

## 1. EXECUTIVE SUMMARY

**Product:** MathFlow – A research-backed web application designed to help math students at all levels master concepts through concept-focused instruction, intelligent spaced repetition, and evidence-based practice strategies.

**Core Value Proposition:**
- Teaches math concepts with AI-generated summaries and explanations
- Enforces interleaved and spaced practice to maximize retention
- Uses adaptive scheduling to remind students when to practice specific topics
- Eliminates useless video content; focuses on learning science and problem-solving

**Target Users:**
- Middle school (grades 6-8) to high school (grades 9-12) students
- Post-secondary students (college, adult learners)
- Students preparing for standardized tests (SAT, ACT, AP exams)

**Market Opportunity:**
- NotebookLM-style tools exist but don't optimize for math pedagogy
- Math education SaaS market is $2B+ annually
- Teachers and students actively seek evidence-based learning tools
- Spaced repetition is backed by 100+ years of psychological research

---

## 2. PROBLEM STATEMENT

### Current Pain Points

1. **Ineffective Practice:** Most math students use blocked practice (all addition problems, then all multiplication). Research shows this leads to rapid short-term gains but catastrophic long-term forgetting.

2. **Lack of Concept Understanding:** Students memorize procedures without understanding underlying concepts. When presented with mixed problem types (like on exams), they struggle to choose the right strategy.

3. **Unscientific Spaced Repetition:** Students either cram (massed practice) or study sporadically with no schedule. Apps like Quizlet don't optimize intervals for math learning specifically.

4. **One-Size-Fits-All:** Most tutoring platforms ignore individual memory decay and difficulty levels. A student who struggles with derivatives shouldn't have the same review schedule as someone who mastered them.

5. **Distraction from Videos:** NotebookLM's video features waste time. Math learning is about understanding concepts and practicing strategies—not passive consumption.

6. **No Integration of Pedagogy:** Existing platforms don't combine spaced repetition + interleaving + immediate feedback. The research shows combining these triples learning outcomes.

---

## 3. RESEARCH FOUNDATION

### Evidence-Based Learning Principles

All product decisions are grounded in peer-reviewed cognitive science:

#### 3.1 Spaced Repetition (The Spacing Effect)
- **Finding:** Spaced repetition improves scores on delayed tests; practice should be spaced across many sessions for long-term retention.
- **Effect Size:** Hundreds of studies show spacing produces superior long-term learning compared with massed repetitions.
- **Math-Specific:** Classroom studies have confirmed spacing effects in math learning.
- **Implementation:** Review intervals expand over time (1 day → 3 days → 1 week → 2 weeks → 1 month). Students are reminded when intervals are due.

#### 3.2 Interleaved Practice (Mixing Problem Types)
- **Finding:** Interleaved practice improves mathematics learning by requiring students to choose strategies based on problems themselves.
- **Effect Size:** Students completing interleaved math problems had nearly double exam performance after one day (77%) vs. blocked practice (38%).
- **Retention:** Interleaved practice provided near immunity against forgetting; test delay reduced scores by less than a tenth (80% to 74%).
- **Implementation:** Practice sets mix different problem types so students can't solve problems by rote. They must choose the correct strategy.

#### 3.3 Testing Effect & Immediate Feedback
- **Finding:** Retrieving information from memory during tests strengthens neural connections. Testing effect amplifies benefits of spaced practice.
- **Implementation:** Every practice question is a mini-test. Immediate feedback prevents misconceptions from taking root.

#### 3.4 Discriminative Contrast
- **Finding:** Students better identify problem categories if consecutive problems belong to different categories; this ability to discriminate is critical.
- **Implementation:** By interleaving problems, students learn to distinguish between similar-looking problems that require different strategies.

#### 3.5 Optimal Spacing Schedules
- **Finding:** Research by Cepeda et al. and others shows expanding intervals yield higher retention than fixed intervals.
- **Optimal Gap:** Optimal review should occur just before learners forget material (using forgetting curves).
- **Implementation:** SM-2 algorithm (used in Anki) adapted for math. Difficulty tracking ensures easy topics get reviewed less often.

---

## 4. PRODUCT VISION

### What MathFlow Does

MathFlow is a concept-focused, evidence-based math tutoring platform that:

1. **Generates Smart Concept Summaries** – AI creates clear, structured explanations of math topics (not video fluff)
2. **Teaches Problem-Solving Strategy** – Explains not just *how* to solve problems but *why* each step matters
3. **Creates Personalized Practice Sets** – Generates practice problems dynamically, interleaving different concepts per research
4. **Tracks Memory Decay** – Monitors each student's mastery of each topic using spaced repetition algorithms
5. **Sends Smart Reminders** – Notifies students *exactly when* they should review topics they're forgetting
6. **Adapts to Difficulty** – Adjusts problem difficulty and spacing intervals based on student performance
7. **Prevents Rote Learning** – Forces strategy selection through interleaving; no "just plug numbers in"

### What MathFlow Does NOT Do

- ❌ Video content (passive, doesn't optimize for math)
- ❌ Generic tutoring (all students follow the same path)
- ❌ Massed practice (30 identical problems in one sitting)
- ❌ One-shot learning (no spaced review)
- ❌ Guessing at problem difficulty

---

## 5. CORE FEATURES

### 5.1 Topic Library & Concept Summaries

**What it does:**
- Users select a math topic (e.g., "Quadratic Equations")
- System generates a comprehensive yet concise concept summary
- Summary includes: definition, key formulas, common mistakes, worked examples

**Specification:**
- **Content Tiers:** Elementary Math, Middle School (6-8), High School (9-12), Pre-Calculus, Calculus, Linear Algebra, Abstract Algebra, Statistics
- **Per-Topic Includes:**
  - Concept Definition (plain language + formal mathematical definition)
  - 3-5 Worked Examples (simple → complex progression)
  - Common Misconceptions (what students often get wrong)
  - Real-World Application (why this matters)
  - Prerequisites (what students must know first)
  - Related Concepts (conceptual links)
  - Formula Sheet (all relevant formulas)

**Technical:**
- AI (Claude) generates initial summary via prompt
- Human mathematics educators review and verify accuracy
- Summaries stored in DB with version control
- Markdown with LaTeX rendering (for equations)

**Example Structure:**
```
# Quadratic Equations

## Definition
An equation of the form ax² + bx + c = 0 where a ≠ 0.

## Key Concepts
- Discriminant (b² - 4ac) determines number of solutions
- Vertex form vs. standard form
- Factoring, completing the square, quadratic formula (3 methods)

## Worked Examples
[Example 1] Solve x² + 5x + 6 = 0 by factoring
[Example 2] Use quadratic formula for x² - 7x + 10 = 0
[Example 3] Complete the square for x² + 4x - 5 = 0

## Common Mistakes
- Forgetting ± when applying quadratic formula
- Sign errors in discriminant calculation
- Confusing vertex form with standard form

## Why It Matters
Used in physics (projectile motion), engineering, finance (break-even analysis)
```

---

### 5.2 Interactive Concept Learning

**What it does:**
- After reading a summary, student can ask clarifying questions
- Chatbot (Claude) answers follow-up questions in plain language
- Students can request additional worked examples or see alternative methods

**Specification:**
- Chat interface tied to concept
- Context-aware responses (bot knows which topic you're studying)
- Student can ask: "Can you show me an easier example?", "Why do we use the quadratic formula?", "How is this different from completing the square?"
- Responses tie back to concept summary

**Technical:**
- Conversational Claude API with system prompt
- System context includes current topic + concept summary
- Rate limit: reasonable (e.g., 10 follow-ups per concept session)

---

### 5.3 Practice Question Generation & Interleaved Sets

**What it does:**
- System generates unlimited practice problems for a topic
- Problems are automatically interleaved with other recent topics
- Each problem has: question, multiple attempts with feedback, step-by-step hints, solution

**Specification:**

#### Practice Set Generation
- **Triggered By:** User clicks "Start Practice" for a topic
- **Set Composition:**
  - 60% of problems from the current topic
  - 40% from recently-studied related topics (interleaving)
  - Problems randomized so no two consecutive problems use same strategy
  
- **Problem Variety:**
  - Computational problems (standard algorithm practice)
  - Conceptual problems (why does this work?)
  - Real-world application problems (when would you use this?)
  - Word problems requiring strategy selection

- **Difficulty Levels:**
  - **Level 1 (Scaffolded):** Guided steps, extensive hints
  - **Level 2 (Standard):** Some hints, problem explicitly stated
  - **Level 3 (Challenge):** Minimal hints, conceptual understanding required
  
  Difficulty adapts based on performance.

#### Per-Problem Features
- **Multiple Attempts:** Student can submit 3 attempts before revealing solution
- **Immediate Feedback:** After each attempt, show whether correct or why wrong
- **Hint System:** 
  - Hint 1: Identify the strategy needed
  - Hint 2: Show first step
  - Hint 3: Partial work-through
  - Hint 4: Full solution with explanation
- **Learning Explanation:** After solving, show full worked solution with conceptual notes

**Technical:**
- Problem templates with variable generation (ensures infinite unique problems)
- LLM (Claude) grades responses, provides feedback
- Rubric-based scoring for conceptual questions
- Track: questions seen, correctness, attempts, hints used, time spent

---

### 5.4 Spaced Repetition Scheduler

**What it does:**
- Tracks which topics student has learned
- Calculates when each topic needs review based on forgetting curves
- Recommends or auto-schedules daily review sessions
- Sends notifications when topics are due for review

**Algorithm:**
- **Base Algorithm:** SM-2 (Supermemo-2) adapted for math
- **Input:** For each topic, track:
  - Easiness factor (how quickly student masters it)
  - Interval (days until next review)
  - Repetition count
  - Last review date
  - Recent performance on that topic

- **Calculation:**
  ```
  IF performance >= 60% (passing):
    interval = interval × easiness_factor × [1.3 to 1.5 based on difficulty]
  ELSE:
    interval = 1 (review tomorrow)
    easiness_factor = max(1.3, easiness_factor - 0.2)
  
  NEXT_REVIEW_DATE = TODAY + interval
  ```

- **Personalization:** 
  - Struggling topics reviewed more frequently (shorter intervals)
  - Mastered topics reviewed less often
  - Adapts to student's natural forgetting rate

**Review Schedule Example:**
```
Topic: Quadratic Equations
- Learned: Jan 5
- Review 1: Jan 6 (1 day later) → 90% correct
- Review 2: Jan 9 (3 days later) → 85% correct
- Review 3: Jan 16 (7 days later) → 80% correct
- Review 4: Feb 2 (17 days later) → 88% correct
- Review 5: Mar 1 (27 days later) → Scheduled
```

**Technical:**
- Daily cron job calculates due topics
- Store: easiness_factor, last_review_date, interval, difficulty_rating per (user, topic) pair
- Push notifications or email reminders

---

### 5.5 Daily Review Dashboard

**What it does:**
- Central hub showing:
  - Topics due for review *today*
  - Topics coming due soon
  - Overall mastery progress
  - Streaks and learning stats

**Specification:**
- **Today's Queue:** Ordered by urgency (most overdue first)
- **Upcoming (Next 7 Days):** What's scheduled to review
- **Progress Visualization:** % mastered, % in active learning, % not started
- **Stats:**
  - Total practice problems solved this week
  - Consistency (days with at least one review)
  - Average performance by topic
  - Topics near mastery

**Example:**
```
📊 YOUR REVIEW DASHBOARD

TODAY'S REVIEWS (3 due):
1. 🔴 Quadratic Equations (2 days overdue)
2. 🟡 Systems of Linear Equations (Due today)
3. 🟢 Factoring Polynomials (Due today)

UPCOMING THIS WEEK:
- Thu: Exponent Rules
- Fri: Polynomial Division
- Sat: None scheduled

PROGRESS:
- Mastered: 12 topics (60%)
- Learning: 5 topics (25%)
- Not Started: 3 topics (15%)

THIS WEEK:
- 42 practice problems solved
- 6 of 7 days with reviews ✓
- Avg. performance: 82%
```

---

### 5.6 Topic Mastery Assessment

**What it does:**
- After sufficient practice and spacing, student takes a mastery quiz
- If passed (80%+), topic moves to "Maintenance Review" (longer intervals)
- If failed, topic reverts to "Active Learning" (shorter intervals)

**Specification:**
- **Trigger:** Automatically offered after 5+ spaced reviews with avg. 70%+ performance
- **Format:** 10 random problems from that topic (no previous attempts)
- **Passing Score:** 80% (8/10 correct)
- **Outcome:**
  - Pass → Topic marked "Mastered", review frequency drops to 1x per month
  - Fail → Stay in "Active Learning", increase review frequency to every 3 days

---

### 5.7 Analytics & Progress Tracking

**What it does:**
- Students see detailed learning analytics
- Teachers/parents can view student progress

**Metrics Tracked:**
- Problems attempted per topic
- Success rate per topic
- Average hints used (lower = better understanding)
- Time spent per problem
- Mastery timeline (when topics become mastered)
- Weak areas (topics with <70% success rate)
- Learning velocity (how many topics mastered per week)
- Consistency (reviewing on schedule)

**Visualizations:**
- Mastery graph (% mastered over time)
- Topic heatmap (color-coded by performance)
- Spaced repetition calendar (showing review schedule)
- Performance by difficulty level

---

## 6. USER FLOWS

### 6.1 First-Time Setup
1. Sign up / Log in
2. Select education level (grade level or college discipline)
3. Choose curriculum (Common Core, AP, International Baccalaureate, etc.)
4. System loads appropriate topic library
5. Tutorial: "How Spaced Repetition Works" (brief explainer)

### 6.2 Learn a New Topic
1. Browse or search topic library
2. Read concept summary
3. Ask clarifying questions (optional)
4. Click "I'm Ready to Practice"
5. Receive first practice set (problems interleaved with related topics)
6. Solve problems, receive immediate feedback
7. After 5+ problems, system suggests: "Review this again in 2 days"

### 6.3 Daily Review Routine
1. Log in → See "Today's Reviews" dashboard
2. Select a due topic
3. Solve practice set (interleaved from that topic + others)
4. System records performance, updates next review date
5. Earn streak badge (consecutive days with reviews)

### 6.4 Mastery Assessment
1. After sufficient spacing + performance, offered a mastery quiz
2. Take 10 random problems without hints
3. If 80%+: topic marked "Mastered", move to monthly maintenance
4. If <80%: continue active learning, increase review frequency

---

## 7. EDUCATIONAL VALUE PROPOSITION

### Why MathFlow Is Different

**vs. Traditional Math Textbooks:**
- Textbooks use massed practice (chapter exercises). MathFlow spaces across weeks.
- Textbooks block problems by type. MathFlow interleaves.
- Textbooks have one solution. MathFlow shows multiple approaches.

**vs. Khan Academy / Generic Tutoring:**
- Generic platforms don't optimize spacing intervals per individual.
- Don't force strategy selection through interleaving.
- Don't combine testing effect + spaced repetition + interleaving.

**vs. Quizlet:**
- Quizlet is designed for vocabulary. Math requires procedural + conceptual learning.
- MathFlow generates infinite unique problems; Quizlet uses static flashcards.
- MathFlow interleaves problem types; Quizlet reviews in isolation.

**vs. NotebookLM:**
- NotebookLM's strength is summarizing existing content. MathFlow *teaches* concepts optimally.
- NotebookLM uses videos (passive). MathFlow is practice-focused (active).
- NotebookLM doesn't optimize for math pedagogy. MathFlow is built on cognitive science.

---

## 8. TECHNICAL REQUIREMENTS

### 8.1 Backend Stack
- **Language:** TypeScript (Node.js)
- **Framework:** Express or Next.js API routes
- **Database:** PostgreSQL (structured data, spaced repetition scheduling)
- **Vector DB:** Pinecone or Supabase (semantic search for topics)
- **Cache:** Redis (session state, daily dashboard queries)
- **Queue:** Bull or RabbitMQ (async problem generation, notifications)
- **AI/LLM:** Claude API (OpenRouter for model routing, cost optimization)
- **Auth:** NextAuth or Auth0

### 8.2 Frontend Stack
- **Framework:** React (Next.js)
- **Styling:** Tailwind CSS
- **Math Rendering:** KaTeX (fast LaTeX rendering)
- **State:** React Query + Zustand
- **Charts:** Recharts (for analytics)

### 8.3 Data Models (High-Level)
```
User
├── id
├── email
├── auth_provider
├── grade_level
├── curriculum
├── created_at

Topic
├── id
├── title
├── description
├── content (markdown + LaTeX)
├── curriculum_tags
├── prerequisites (topic_ids)
├── related_topics (topic_ids)

UserTopicProgress
├── user_id
├── topic_id
├── status (not_started | learning | mastered)
├── easiness_factor (SM-2)
├── interval (days)
├── repetition_count
├── last_review_date
├── next_review_date
├── avg_performance (%)

PracticeProblem
├── id
├── topic_id
├── difficulty (1-3)
├── problem_text (markdown + LaTeX)
├── problem_type (computational | conceptual | word_problem)
├── solution
├── hints (array of hints)
├── generated_by (human | ai)

UserAttempt
├── id
├── user_id
├── problem_id
├── response
├── is_correct
├── attempt_number
├── time_spent_seconds
├── hints_used
├── created_at

ReviewSession
├── id
├── user_id
├── topic_id
├── problems_in_set (problem_ids)
├── interleaved_topics (topic_ids)
├── completed_at
├── performance (%)
```

### 8.4 Key Algorithms
- **Spaced Repetition:** SM-2 (Supermemo-2) adapted for variable difficulty
- **Problem Generation:** Template-based with LLM enhancement
- **Interleaving:** Algorithm to select 60% current topic + 40% related topics
- **Difficulty Adaptation:** ELO-style difficulty rating based on performance

---

## 9. LAUNCH ROADMAP

### Phase 1: MVP (Weeks 1-8)
**Must Have:**
- [ ] User auth (email + password)
- [ ] Topic library (20-30 core topics, pre-written)
- [ ] Concept summaries (AI-generated, human-reviewed)
- [ ] Basic practice problem generation (template-based)
- [ ] Simple spaced repetition scheduler (SM-2)
- [ ] Daily dashboard
- [ ] Basic analytics (% mastered, problems solved)
- [ ] Mobile-responsive design

**Out of Scope:**
- Multi-curriculum support (start with US Common Core grades 6-12)
- Advanced hints system (basic hints only)
- Teacher/parent dashboards
- Notifications
- Advanced analytics

### Phase 2: Refinement (Weeks 9-16)
**Add:**
- [ ] Question bank expansion (100+ problems per topic)
- [ ] Hint system (4-level hint progression)
- [ ] Mastery assessments
- [ ] Interleaved practice validation (A/B test interleaving vs. blocked)
- [ ] Push notifications for due topics
- [ ] Performance heatmap visualization
- [ ] User feedback loop (What was confusing? What helped?)

### Phase 3: Scale (Weeks 17+)
**Add:**
- [ ] Additional curricula (AP, IB, SAT prep, college math)
- [ ] Teacher dashboards (view student progress, assign topics)
- [ ] Collaborative learning (peer problem discussions)
- [ ] Difficulty estimation for new problems
- [ ] Mobile app (React Native or native iOS/Android)
- [ ] Offline mode

---

## 10. SUCCESS METRICS

### Primary Metrics
1. **Learning Outcomes:** Avg. student mastery improvement (baseline → 6 months)
   - Target: Students improve by 1.5 grade levels in test performance
   
2. **Retention:** % of topics remembered after 1 month of no review
   - Target: 85%+ (vs. 40% for traditional study)
   
3. **User Engagement:** Daily active users, review consistency
   - Target: 60% daily active rate among active users
   
4. **Test Performance:** Correlation between MathFlow mastery and standardized test scores
   - Target: Students using MathFlow 3x/week show 0.5+ standard deviation improvement

### Secondary Metrics
- **Content Quality:** Avg. rating of summaries and problems
- **Pedagogical Effectiveness:** A/B test interleaving vs. blocked → measure retention
- **User Satisfaction:** NPS (Net Promoter Score)
- **Churn:** % of users continuing after 30 days
- **Problem Quality:** % of problems marked as "helpful" by students

---

## 11. MONETIZATION (Future)

### Freemium Model
- **Free Tier:** 
  - Access to 50 topics
  - 10 practice problems/day
  - Basic dashboard
  
- **Pro Tier ($9.99/month):**
  - All topics
  - Unlimited practice problems
  - Advanced analytics
  - No ads
  
- **School License:**
  - Bulk pricing for schools
  - Teacher dashboards
  - Curriculum management

---

## 12. CONSTRAINTS & ASSUMPTIONS

### Constraints
- Initial launch for US Math curriculum (grades 6-12)
- No live tutoring (async only)
- LLM costs must stay <$2/user/month
- Problem generation must be <5 second latency

### Assumptions
- Students have consistent internet access
- Users are motivated by mastery (vs. gamification)
- Teachers/parents want data on learning progress
- Spaced repetition benefit is known to target audience

---

## 13. COMPETITIVE ANALYSIS

| Feature | MathFlow | Khan Academy | Quizlet | NotebookLM |
|---------|----------|--------------|---------|-----------|
| Spaced Repetition | ✅ Personalized | ⚠️ Limited | ✅ Basic | ❌ No |
| Interleaved Practice | ✅ Yes | ❌ Blocked | ❌ No | ❌ N/A |
| Problem Generation | ✅ Infinite | ⚠️ Fixed sets | ❌ Static | ✅ Generates |
| Immediate Feedback | ✅ Yes | ✅ Yes | ⚠️ Some | ⚠️ Some |
| Video Instruction | ❌ No | ✅ Yes | ❌ No | ✅ Yes |
| Math-Specific | ✅ Yes | ✅ Yes | ⚠️ Generic | ❌ Generic |
| Adaptive Difficulty | ✅ Yes | ⚠️ Manual | ❌ No | ❌ No |
| Free Tier | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |

---

## 14. APPENDIX: RESEARCH CITATIONS

All claims in this PRD are backed by peer-reviewed research:

1. **Spacing Effect:** Kang, S. H. (2016). Spaced Repetition Promotes Efficient and Effective Learning.
2. **Math Spacing:** Rawson, K. A., et al. (2013, 2018). Spacing effects in mathematics learning.
3. **Interleaving:** Rohrer, D., & Taylor, K. (2007, 2010). The shuffling and interleaving of mathematics problems improves learning.
4. **Testing Effect:** Roediger, H. L., & Karpicke, J. D. (2006). The power of testing memory.
5. **Discriminative Contrast:** Rohrer, D., Dedrick, R. F., & Burgess, K. (2014). The benefit of interleaved mathematics practice.
6. **Forgetting Curve:** Ebbinghaus, H. (1885). Memory: A contribution to experimental psychology.

---

## 15. NEXT STEPS

1. **Week 1:** Finalize curriculum scope, begin topic library creation
2. **Week 2:** Design database schema, API endpoints
3. **Week 3:** Set up Claude API integration, prompt engineering
4. **Week 4:** Build core auth + dashboard UI
5. **Week 5:** Implement spaced repetition engine
6. **Week 6:** Problem generation + practice flow
7. **Week 7:** Analytics & testing
8. **Week 8:** Launch MVP

---

**Document Version:** 1.0  
**Last Updated:** March 2026  
**Owner:** [Your Name]  
**Status:** Ready for Development
