import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { metrics } from "./metricsService";

const API_KEY = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey: API_KEY });

interface AIRequestConfig {
  model?: string;
  timeout?: number;
  retries?: number;
  useCache?: boolean;
}

const DEFAULT_CONFIG: AIRequestConfig = {
  model: "gemini-3-flash-preview",
  timeout: 10000,
  retries: 3,
  useCache: true,
};

// Simple in-memory cache
const aiCache = new Map<string, { response: string; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

// Simple Circuit Breaker
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private readonly threshold = 5;
  private readonly resetTimeout = 30000; // 30 seconds

  public async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.resetTimeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
    }
  }
}

const breaker = new CircuitBreaker();

export const aiService = {
  async generateContent(prompt: string, config: AIRequestConfig = {}): Promise<string> {
    const finalConfig = { ...DEFAULT_CONFIG, ...config };
    const cacheKey = JSON.stringify({ prompt, model: finalConfig.model });

    // 1. Caching Strategy
    if (finalConfig.useCache) {
      const cached = aiCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        console.log('AI Service: Returning cached response');
        metrics.record('ai_cache_hit', 1);
        return cached.response;
      }
      metrics.record('ai_cache_miss', 1);
    }

    // 2. Retry with Exponential Backoff
    const executeWithRetry = async (attempt: number = 0): Promise<string> => {
      return await metrics.measure('ai_generate_content', async () => {
        try {
          // 4. Circuit Breaker with Timeout
          return await breaker.execute(async () => {
            const apiCall = ai.models.generateContent({
              model: finalConfig.model!,
              contents: prompt,
            });

            const timeoutPromise = new Promise<never>((_, reject) => {
              setTimeout(() => reject(new Error('AI Service: Request timed out')), finalConfig.timeout);
            });

            const response: GenerateContentResponse = await Promise.race([apiCall, timeoutPromise]);
            
            const text = response.text || '';
            
            if (finalConfig.useCache) {
              aiCache.set(cacheKey, { response: text, timestamp: Date.now() });
            }
            
            return text;
          });
        } catch (error: any) {
          if (attempt < (finalConfig.retries || 0) && error.name !== 'AbortError') {
            const delay = Math.pow(2, attempt) * 1000;
            console.warn(`AI Service: Attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            return executeWithRetry(attempt + 1);
          }
          throw error;
        }
      }, { model: finalConfig.model!, attempt: attempt.toString() });
    };

    return executeWithRetry();
  }
};
