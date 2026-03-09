import prisma from '@/lib/db';
import crypto from 'crypto';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
const DEFAULT_MODEL = 'anthropic/claude-3.5-sonnet';

interface LLMResponse {
  content: string;
  model: string;
  tokenCount: number;
}

/**
 * Generate a cache key from the request parameters
 */
function generateCacheKey(prefix: string, params: Record<string, unknown>): string {
  const hash = crypto.createHash('sha256').update(JSON.stringify({ prefix, ...params })).digest('hex');
  return `${prefix}:${hash}`;
}

/**
 * Check cache for existing response
 */
async function checkCache(cacheKey: string): Promise<string | null> {
  const cached = await prisma.lLMCache.findUnique({ where: { cacheKey } });
  if (cached && cached.expiresAt > new Date()) {
    return cached.response;
  }
  return null;
}

/**
 * Store response in cache
 */
async function storeCache(cacheKey: string, response: string, model: string, tokenCount: number, ttlHours: number = 24) {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + ttlHours);

  await prisma.lLMCache.upsert({
    where: { cacheKey },
    update: { response, model, tokenCount, expiresAt },
    create: { cacheKey, response, model, tokenCount, expiresAt },
  });
}

/**
 * Call OpenRouter API
 */
async function callLLM(prompt: string, systemPrompt: string, maxTokens: number = 1500): Promise<LLMResponse> {
  if (!OPENROUTER_API_KEY) {
    // Return a placeholder when no API key is configured
    return {
      content: 'LLM service is not configured. Please set OPENROUTER_API_KEY.',
      model: 'none',
      tokenCount: 0,
    };
  }

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000',
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    throw new Error(`LLM API error: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    content: data.choices?.[0]?.message?.content || '',
    model: data.model || DEFAULT_MODEL,
    tokenCount: data.usage?.total_tokens || 0,
  };
}

export class LLMService {
  /**
   * Generate a concept summary for a topic
   */
  static async generateConceptSummary(topicTitle: string, topicDescription: string): Promise<string> {
    const cacheKey = generateCacheKey('summary', { topicTitle });
    const cached = await checkCache(cacheKey);
    if (cached) return cached;

    const systemPrompt = `You are a math tutor creating clear, concise concept summaries for students. 
Use markdown formatting with LaTeX math expressions (use $...$ for inline and $$...$$ for display math).
Include: definition, key formulas, a worked example, common misconceptions, and prerequisites.`;

    const prompt = `Create a comprehensive concept summary for the math topic: "${topicTitle}"
Description: ${topicDescription}

Include:
1. Clear definition
2. Key formulas and properties
3. A step-by-step worked example
4. Common misconceptions to avoid
5. Prerequisites needed`;

    const response = await callLLM(prompt, systemPrompt, 2000);
    await storeCache(cacheKey, response.content, response.model, response.tokenCount);
    return response.content;
  }

  /**
   * Generate practice problems for a topic
   */
  static async generateProblems(topicTitle: string, difficulty: number, count: number = 5): Promise<string> {
    const cacheKey = generateCacheKey('problems', { topicTitle, difficulty, count });
    const cached = await checkCache(cacheKey);
    if (cached) return cached;

    const difficultyName = difficulty === 1 ? 'Scaffolded (easy)' : difficulty === 2 ? 'Standard (medium)' : 'Challenge (hard)';

    const systemPrompt = `You are a math problem generator. Create practice problems with solutions.
Return valid JSON array of problems. Use LaTeX for math expressions.`;

    const prompt = `Generate ${count} ${difficultyName} math practice problems for the topic: "${topicTitle}"

Return a JSON array where each element has:
{
  "problemText": "the problem statement with LaTeX math",
  "solution": "the final answer",
  "hintLevel1": "strategy hint",
  "hintLevel2": "first step hint", 
  "hintLevel3": "partial solution hint",
  "hintLevel4": "nearly complete solution"
}`;

    const response = await callLLM(prompt, systemPrompt, 1500);
    await storeCache(cacheKey, response.content, response.model, response.tokenCount, 48);
    return response.content;
  }

  /**
   * Grade a student's response
   */
  static async gradeResponse(problemText: string, correctSolution: string, studentResponse: string): Promise<string> {
    const systemPrompt = `You are a math tutor grading student work. Be encouraging but accurate.
Return JSON: { "isCorrect": boolean, "explanation": "string", "score": number (0-100) }`;

    const prompt = `Problem: ${problemText}
Correct solution: ${correctSolution}
Student's answer: ${studentResponse}

Grade this response and provide a helpful explanation.`;

    const response = await callLLM(prompt, systemPrompt, 500);
    return response.content;
  }

  /**
   * Answer a student question about a topic
   */
  static async answerQuestion(topicTitle: string, question: string, history: Array<{ role: string; content: string }>): Promise<string> {
    const systemPrompt = `You are a friendly, patient math tutor helping a student understand "${topicTitle}".
Use LaTeX math expressions when helpful. Keep explanations clear and age-appropriate.
Don't solve problems directly - guide the student to understand the concept.`;

    const contextMessages = history.slice(-6).map(m => `${m.role}: ${m.content}`).join('\n');
    const prompt = contextMessages ? `Previous conversation:\n${contextMessages}\n\nNew question: ${question}` : question;

    const response = await callLLM(prompt, systemPrompt, 800);
    return response.content;
  }
}
