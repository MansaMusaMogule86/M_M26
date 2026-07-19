import type { RoutingRule } from './types.js';
import { AnthropicProvider } from './providers/anthropic.js';
import { GeminiProvider } from './providers/gemini.js';
import { OllamaProvider } from './providers/ollama.js';
import { OpenAIProvider } from './providers/openai.js';
import { OpenRouterProvider } from './providers/openrouter.js';
import { ModelRouter } from './router.js';

export const defaultRoutingRules: RoutingRule[] = [
  {
    id: 'regulated-local',
    taskTypes: ['*'],
    quality: ['economy', 'balanced', 'high', 'critical'],
    dataClassifications: ['regulated'],
    providers: ['ollama'],
    models: [process.env.OLLAMA_DEFAULT_MODEL ?? 'qwen3.5'],
  },
  {
    id: 'architecture',
    taskTypes: ['architecture', 'strategy', 'executive_synthesis'],
    quality: ['high', 'critical'],
    dataClassifications: ['public', 'internal', 'confidential'],
    providers: ['anthropic', 'openai', 'gemini'],
    models: [
      process.env.ANTHROPIC_DEFAULT_MODEL ?? 'claude-opus-4-6',
      process.env.OPENAI_DEFAULT_MODEL ?? 'gpt-5.4',
      process.env.GEMINI_DEFAULT_MODEL ?? 'gemini-3.5-flash',
    ],
  },
  {
    id: 'code',
    taskTypes: ['code_generation', 'code_review', 'repository_audit'],
    quality: ['balanced', 'high', 'critical'],
    dataClassifications: ['public', 'internal', 'confidential'],
    providers: ['openai', 'anthropic', 'ollama'],
    models: [
      process.env.OPENAI_DEFAULT_MODEL ?? 'gpt-5.4',
      process.env.ANTHROPIC_DEFAULT_MODEL ?? 'claude-opus-4-6',
      process.env.OLLAMA_DEFAULT_MODEL ?? 'qwen3.5',
    ],
  },
  {
    id: 'documents',
    taskTypes: ['document_analysis', 'website_audit'],
    quality: ['economy', 'balanced', 'high'],
    dataClassifications: ['public', 'internal', 'confidential'],
    providers: ['gemini', 'anthropic', 'openai'],
    models: [
      process.env.GEMINI_DEFAULT_MODEL ?? 'gemini-3.5-flash',
      process.env.ANTHROPIC_DEFAULT_MODEL ?? 'claude-opus-4-6',
      process.env.OPENAI_DEFAULT_MODEL ?? 'gpt-5.4',
    ],
  },
  {
    id: 'economy',
    taskTypes: ['classification', 'extraction', 'tagging', '*'],
    quality: ['economy', 'balanced'],
    dataClassifications: ['public', 'internal', 'confidential'],
    providers: ['ollama', 'openrouter', 'gemini'],
    models: [
      process.env.OLLAMA_DEFAULT_MODEL ?? 'qwen3.5',
      process.env.OPENROUTER_DEFAULT_MODEL ?? 'openai/gpt-5.4',
      process.env.GEMINI_DEFAULT_MODEL ?? 'gemini-3.5-flash',
    ],
  },
];

export function createDefaultModelRouter() {
  return new ModelRouter(
    [
      new OpenAIProvider(),
      new AnthropicProvider(),
      new GeminiProvider(),
      new OpenRouterProvider(),
      new OllamaProvider(),
    ],
    defaultRoutingRules,
  );
}
