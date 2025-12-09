import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { z, ZodSchema } from 'zod';
import type { DataResult } from '../types';

let genAI: GoogleGenerativeAI | null = null;
let model: GenerativeModel | null = null;

/**
 * Initialize the Gemini client with API key
 */
export function initializeGemini(apiKey: string): void {
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
}

/**
 * Check if Gemini is initialized
 */
export function isGeminiInitialized(): boolean {
  return model !== null;
}

/**
 * Clean JSON from markdown code fences and preamble text
 * Gemini often wraps JSON in ```json ... ``` blocks
 */
export function cleanJson(text: string): string {
  let cleaned = text.trim();

  // Remove markdown code fences
  // Match ```json or ``` at start
  cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, '');
  // Match ``` at end
  cleaned = cleaned.replace(/\n?```\s*$/i, '');

  // Remove any preamble text before the JSON
  // Look for the first { or [ character
  const jsonStartBrace = cleaned.indexOf('{');
  const jsonStartBracket = cleaned.indexOf('[');

  let jsonStart = -1;
  if (jsonStartBrace !== -1 && jsonStartBracket !== -1) {
    jsonStart = Math.min(jsonStartBrace, jsonStartBracket);
  } else if (jsonStartBrace !== -1) {
    jsonStart = jsonStartBrace;
  } else if (jsonStartBracket !== -1) {
    jsonStart = jsonStartBracket;
  }

  if (jsonStart > 0) {
    cleaned = cleaned.substring(jsonStart);
  }

  // Find the last } or ] to remove any trailing text
  const jsonEndBrace = cleaned.lastIndexOf('}');
  const jsonEndBracket = cleaned.lastIndexOf(']');

  let jsonEnd = Math.max(jsonEndBrace, jsonEndBracket);
  if (jsonEnd !== -1 && jsonEnd < cleaned.length - 1) {
    cleaned = cleaned.substring(0, jsonEnd + 1);
  }

  return cleaned.trim();
}

/**
 * Parse JSON with Zod validation and smart repair loop
 * If validation fails, attempts to repair the JSON up to 2 times
 */
export async function parseAndValidate<T>(
  text: string,
  schema: ZodSchema<T>,
  context: string = ''
): Promise<DataResult<T>> {
  let currentText = cleanJson(text);
  let lastError: string = '';

  // Try up to 3 times (initial + 2 repairs)
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const parsed = JSON.parse(currentText);
      const validated = schema.parse(parsed);
      return { status: 'SUCCESS', data: validated };
    } catch (error) {
      if (error instanceof SyntaxError) {
        lastError = `JSON Syntax Error: ${error.message}`;
      } else if (error instanceof z.ZodError) {
        lastError = `Validation Error: ${error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`;
      } else {
        lastError = String(error);
      }

      // If not the last attempt, try to repair
      if (attempt < 2 && model) {
        try {
          const repairPrompt = `Fix this JSON. It has the following error: ${lastError}

Context: ${context}

Original JSON:
${currentText}

Return ONLY the corrected JSON, no explanation.`;

          const result = await model.generateContent(repairPrompt);
          const response = result.response;
          currentText = cleanJson(response.text());
        } catch (repairError) {
          // If repair fails, continue to next attempt with original text
          console.error('Repair attempt failed:', repairError);
        }
      }
    }
  }

  return {
    status: 'ERROR',
    message: `Failed to parse/validate after 3 attempts. Last error: ${lastError}`,
  };
}

/**
 * Generate content with Gemini
 */
export async function generateContent(prompt: string): Promise<DataResult<string>> {
  if (!model) {
    return { status: 'ERROR', message: 'Gemini not initialized. Please set your API key.' };
  }

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    if (!text || text.trim().length === 0) {
      return { status: 'INSUFFICIENT_DATA', message: 'Gemini returned empty response' };
    }

    return { status: 'SUCCESS', data: text };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { status: 'ERROR', message: `Gemini API error: ${message}` };
  }
}

/**
 * Generate structured JSON output with validation
 */
export async function generateStructuredOutput<T>(
  prompt: string,
  schema: ZodSchema<T>,
  context: string = ''
): Promise<DataResult<T>> {
  const result = await generateContent(prompt);

  if (result.status !== 'SUCCESS') {
    return result;
  }

  return parseAndValidate(result.data, schema, context);
}

/**
 * Batch generate content for multiple prompts
 */
export async function batchGenerateContent(
  prompts: string[]
): Promise<DataResult<string>[]> {
  return Promise.all(prompts.map(prompt => generateContent(prompt)));
}
