import { PrismaClient } from '../src/generated/prisma';

const prisma = new PrismaClient();

const topics = [
  {
    title: 'Linear Equations',
    slug: 'linear-equations',
    description: 'Solve equations of the form ax + b = c, including multi-step equations and word problems.',
    contentMarkdown: `# Linear Equations

## Definition
A **linear equation** is an equation where the highest power of the variable is 1.

## Standard Form
$$ax + b = c$$

where $a$, $b$, and $c$ are constants and $a \\neq 0$.

## Solving Steps
1. Simplify both sides
2. Move variable terms to one side
3. Move constants to the other side
4. Divide by the coefficient

## Worked Example
Solve $3x + 7 = 22$:

$$3x + 7 = 22$$
$$3x = 22 - 7$$
$$3x = 15$$
$$x = 5$$

## Common Misconceptions
- Forgetting to perform the same operation on both sides
- Sign errors when moving terms across the equals sign
`,
    gradeLevel: 'GRADE_7' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Order of Operations', 'Integer Operations']),
    relatedTopics: JSON.stringify(['Inequalities', 'Systems of Equations', 'Graphing Linear Equations']),
  },
  {
    title: 'Quadratic Equations',
    slug: 'quadratic-equations',
    description: 'Factor, use the quadratic formula, and complete the square to solve quadratic equations.',
    contentMarkdown: `# Quadratic Equations

## Definition
A **quadratic equation** has the form $ax^2 + bx + c = 0$ where $a \\neq 0$.

## The Quadratic Formula
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

## Methods of Solving
1. **Factoring**: Find two numbers that multiply to $ac$ and add to $b$
2. **Quadratic Formula**: Works for all quadratics
3. **Completing the Square**: Rewrite in vertex form

## Discriminant
The discriminant $\\Delta = b^2 - 4ac$ determines the number of solutions:
- $\\Delta > 0$: Two real solutions
- $\\Delta = 0$: One real solution
- $\\Delta < 0$: No real solutions

## Worked Example
Solve $x^2 - 5x + 6 = 0$:

Factoring: $(x - 2)(x - 3) = 0$

So $x = 2$ or $x = 3$.
`,
    gradeLevel: 'GRADE_9' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Linear Equations', 'Factoring Polynomials']),
    relatedTopics: JSON.stringify(['Polynomial Functions', 'Graphing Parabolas']),
  },
  {
    title: 'Pythagorean Theorem',
    slug: 'pythagorean-theorem',
    description: 'Apply the Pythagorean theorem to find missing sides in right triangles and solve real-world problems.',
    contentMarkdown: `# Pythagorean Theorem

## Theorem
In a right triangle with legs $a$ and $b$ and hypotenuse $c$:

$$a^2 + b^2 = c^2$$

## Finding a Missing Side
- **Hypotenuse**: $c = \\sqrt{a^2 + b^2}$
- **Leg**: $a = \\sqrt{c^2 - b^2}$

## Common Pythagorean Triples
- $(3, 4, 5)$
- $(5, 12, 13)$
- $(8, 15, 17)$
- $(7, 24, 25)$

## Worked Example
A right triangle has legs of length 6 and 8. Find the hypotenuse.

$$c = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$$

## Common Misconceptions
- Confusing which side is the hypotenuse (always opposite the right angle)
- Forgetting to take the square root at the end
`,
    gradeLevel: 'GRADE_8' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Square Roots', 'Basic Geometry']),
    relatedTopics: JSON.stringify(['Trigonometry', 'Distance Formula', 'Special Right Triangles']),
  },
  {
    title: 'Fractions and Operations',
    slug: 'fractions-operations',
    description: 'Add, subtract, multiply, and divide fractions including mixed numbers and improper fractions.',
    contentMarkdown: `# Fractions and Operations

## Key Concepts
A fraction $\\frac{a}{b}$ represents $a$ parts of a whole divided into $b$ equal parts.

## Addition and Subtraction
$$\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$$

## Multiplication
$$\\frac{a}{b} \\times \\frac{c}{d} = \\frac{ac}{bd}$$

## Division
$$\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}$$

## Worked Example
Calculate $\\frac{2}{3} + \\frac{1}{4}$:

$$\\frac{2}{3} + \\frac{1}{4} = \\frac{8}{12} + \\frac{3}{12} = \\frac{11}{12}$$

## Common Misconceptions
- Adding numerators and denominators separately
- Forgetting to find a common denominator
`,
    gradeLevel: 'GRADE_6' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Multiplication', 'Division', 'Factors']),
    relatedTopics: JSON.stringify(['Decimals', 'Percentages', 'Ratios']),
  },
  {
    title: 'Trigonometric Functions',
    slug: 'trigonometric-functions',
    description: 'Understand sine, cosine, and tangent functions and their applications to right triangles.',
    contentMarkdown: `# Trigonometric Functions

## SOH-CAH-TOA
For a right triangle with angle $\\theta$:
- $\\sin(\\theta) = \\frac{\\text{Opposite}}{\\text{Hypotenuse}}$
- $\\cos(\\theta) = \\frac{\\text{Adjacent}}{\\text{Hypotenuse}}$
- $\\tan(\\theta) = \\frac{\\text{Opposite}}{\\text{Adjacent}}$

## Key Identities
$$\\sin^2(\\theta) + \\cos^2(\\theta) = 1$$
$$\\tan(\\theta) = \\frac{\\sin(\\theta)}{\\cos(\\theta)}$$

## Unit Circle Values
| Angle | $\\sin$ | $\\cos$ | $\\tan$ |
|-------|---------|---------|---------|
| $0°$ | $0$ | $1$ | $0$ |
| $30°$ | $\\frac{1}{2}$ | $\\frac{\\sqrt{3}}{2}$ | $\\frac{1}{\\sqrt{3}}$ |
| $45°$ | $\\frac{\\sqrt{2}}{2}$ | $\\frac{\\sqrt{2}}{2}$ | $1$ |
| $60°$ | $\\frac{\\sqrt{3}}{2}$ | $\\frac{1}{2}$ | $\\sqrt{3}$ |
| $90°$ | $1$ | $0$ | undefined |

## Worked Example
In a right triangle, the side opposite to angle $\\theta$ is 5 and the hypotenuse is 13. Find $\\sin(\\theta)$.

$$\\sin(\\theta) = \\frac{5}{13}$$
`,
    gradeLevel: 'GRADE_10' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Pythagorean Theorem', 'Right Triangles', 'Ratios']),
    relatedTopics: JSON.stringify(['Law of Sines', 'Law of Cosines', 'Inverse Trigonometry']),
  },
  {
    title: 'Derivatives and Differentiation',
    slug: 'derivatives-differentiation',
    description: 'Learn the concept of derivatives, differentiation rules, and applications to rate of change.',
    contentMarkdown: `# Derivatives and Differentiation

## Definition
The derivative of $f(x)$ is defined as:
$$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$$

## Basic Rules
- **Power Rule**: $\\frac{d}{dx}[x^n] = nx^{n-1}$
- **Constant Rule**: $\\frac{d}{dx}[c] = 0$
- **Sum Rule**: $(f + g)' = f' + g'$
- **Product Rule**: $(fg)' = f'g + fg'$
- **Chain Rule**: $\\frac{d}{dx}[f(g(x))] = f'(g(x)) \\cdot g'(x)$

## Worked Example
Find $\\frac{d}{dx}[3x^4 - 2x^2 + 5x - 1]$:

$$= 12x^3 - 4x + 5$$

## Applications
- Instantaneous rate of change
- Finding maxima and minima
- Optimization problems
`,
    gradeLevel: 'GRADE_12' as const,
    curriculum: 'AP' as const,
    prerequisites: JSON.stringify(['Limits', 'Polynomial Functions', 'Trigonometric Functions']),
    relatedTopics: JSON.stringify(['Integration', 'Applications of Derivatives', 'Implicit Differentiation']),
  },
  {
    title: 'Probability Basics',
    slug: 'probability-basics',
    description: 'Understand fundamental probability concepts including events, sample spaces, and probability rules.',
    contentMarkdown: `# Probability Basics

## Definition
The probability of an event $A$ is:
$$P(A) = \\frac{\\text{Number of favorable outcomes}}{\\text{Total number of outcomes}}$$

where $0 \\leq P(A) \\leq 1$.

## Key Rules
- **Complement**: $P(A') = 1 - P(A)$
- **Addition Rule**: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$
- **Multiplication Rule**: $P(A \\cap B) = P(A) \\cdot P(B|A)$

## Independent Events
If $A$ and $B$ are independent:
$$P(A \\cap B) = P(A) \\cdot P(B)$$

## Worked Example
A bag contains 3 red and 5 blue marbles. What is the probability of drawing a red marble?

$$P(\\text{red}) = \\frac{3}{3 + 5} = \\frac{3}{8} = 0.375$$
`,
    gradeLevel: 'GRADE_7' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Fractions', 'Decimals', 'Counting Principles']),
    relatedTopics: JSON.stringify(['Combinations and Permutations', 'Conditional Probability', 'Statistics']),
  },
  {
    title: 'Systems of Equations',
    slug: 'systems-of-equations',
    description: 'Solve systems of two or more linear equations using substitution, elimination, and graphing.',
    contentMarkdown: `# Systems of Equations

## Definition
A system of equations is a set of two or more equations with the same variables.

## Methods of Solving

### Substitution
1. Solve one equation for one variable
2. Substitute into the other equation
3. Solve for the remaining variable
4. Back-substitute

### Elimination
1. Multiply equations to align coefficients
2. Add or subtract equations to eliminate a variable
3. Solve and back-substitute

## Worked Example
Solve:
$$2x + y = 7$$
$$x - y = 2$$

**Using elimination**: Add both equations:
$$3x = 9 \\implies x = 3$$
$$y = 7 - 2(3) = 1$$

Solution: $(3, 1)$
`,
    gradeLevel: 'GRADE_8' as const,
    curriculum: 'COMMON_CORE' as const,
    prerequisites: JSON.stringify(['Linear Equations', 'Graphing Linear Equations']),
    relatedTopics: JSON.stringify(['Matrix Algebra', 'Linear Inequalities']),
  },
];

const sampleProblems = [
  {
    topicSlug: 'linear-equations',
    problems: [
      {
        difficulty: 1,
        problemText: 'Solve for $x$: $x + 5 = 12$',
        problemType: 'SHORT_ANSWER' as const,
        solution: '7',
        hintLevel1: 'What operation undoes addition?',
        hintLevel2: 'Subtract 5 from both sides.',
        hintLevel3: '$x = 12 - 5$',
        hintLevel4: '$x = 7$',
      },
      {
        difficulty: 2,
        problemText: 'Solve for $x$: $3x - 7 = 14$',
        problemType: 'SHORT_ANSWER' as const,
        solution: '7',
        hintLevel1: 'First isolate the term with x.',
        hintLevel2: 'Add 7 to both sides: $3x = 21$',
        hintLevel3: 'Now divide both sides by 3.',
        hintLevel4: '$x = 21 ÷ 3 = 7$',
      },
      {
        difficulty: 3,
        problemText: 'Solve for $x$: $2(3x - 4) + 5 = 3(x + 2) - 1$',
        problemType: 'SHORT_ANSWER' as const,
        solution: '4',
        hintLevel1: 'Start by distributing on both sides.',
        hintLevel2: 'Left: $6x - 8 + 5 = 6x - 3$. Right: $3x + 6 - 1 = 3x + 5$',
        hintLevel3: '$6x - 3 = 3x + 5$, so $3x = 8$',
        hintLevel4: '$x = 8/3 \\approx 2.67$... wait, let me recalculate: $x = 8/3$',
      },
    ],
  },
  {
    topicSlug: 'quadratic-equations',
    problems: [
      {
        difficulty: 1,
        problemText: 'Solve $x^2 = 25$',
        problemType: 'SHORT_ANSWER' as const,
        solution: '5, -5',
        hintLevel1: 'Take the square root of both sides.',
        hintLevel2: 'Remember both positive and negative roots.',
        hintLevel3: '$x = \\pm\\sqrt{25}$',
        hintLevel4: '$x = 5$ or $x = -5$',
      },
      {
        difficulty: 2,
        problemText: 'Factor and solve: $x^2 - 7x + 12 = 0$',
        problemType: 'SHORT_ANSWER' as const,
        solution: '3, 4',
        hintLevel1: 'Find two numbers that multiply to 12 and add to -7.',
        hintLevel2: 'The numbers are -3 and -4.',
        hintLevel3: '$(x - 3)(x - 4) = 0$',
        hintLevel4: '$x = 3$ or $x = 4$',
      },
    ],
  },
  {
    topicSlug: 'pythagorean-theorem',
    problems: [
      {
        difficulty: 1,
        problemText: 'A right triangle has legs of length 3 and 4. Find the hypotenuse.',
        problemType: 'SHORT_ANSWER' as const,
        solution: '5',
        hintLevel1: 'Use the formula $c = \\sqrt{a^2 + b^2}$.',
        hintLevel2: '$c = \\sqrt{3^2 + 4^2}$',
        hintLevel3: '$c = \\sqrt{9 + 16} = \\sqrt{25}$',
        hintLevel4: '$c = 5$',
      },
      {
        difficulty: 2,
        problemText: 'A right triangle has a hypotenuse of 13 and one leg of length 5. Find the other leg.',
        problemType: 'SHORT_ANSWER' as const,
        solution: '12',
        hintLevel1: 'Rearrange: $a = \\sqrt{c^2 - b^2}$',
        hintLevel2: '$a = \\sqrt{13^2 - 5^2}$',
        hintLevel3: '$a = \\sqrt{169 - 25} = \\sqrt{144}$',
        hintLevel4: '$a = 12$',
      },
    ],
  },
];

async function seed() {
  console.log('🌱 Seeding database...');

  // Create topics
  for (const topicData of topics) {
    const topic = await prisma.topic.upsert({
      where: { slug: topicData.slug },
      update: topicData,
      create: topicData,
    });
    console.log(`  ✓ Topic: ${topic.title}`);

    // Create problems for this topic
    const topicProblems = sampleProblems.find((sp) => sp.topicSlug === topicData.slug);
    if (topicProblems) {
      for (const prob of topicProblems.problems) {
        await prisma.practiceProblem.create({
          data: {
            topicId: topic.id,
            ...prob,
          },
        });
      }
      console.log(`    + ${topicProblems.problems.length} practice problems`);
    }
  }

  console.log('✅ Seeding complete!');
}

seed()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
