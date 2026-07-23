/**
 * Provider adapter types for unified LLM interface
 * Abstracts differences between OpenAI, Anthropic, Ollama
 */

export type ModelProvider = 'openai' | 'anthropic' | 'ollama';

export interface ProviderConfig {
  provider: ModelProvider;
  apiKey?: string;
  apiUrl?: string;
  maxRetries?: number;
  timeoutMs?: number;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, unknown>;
    required: string[];
  };
}

export interface ToolChoice {
  type: 'tool';
  name: string;
}

export interface CompletionRequest {
  model: string;
  messages: Message[];
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  tools?: ToolDefinition[];
  toolChoice?: ToolChoice | 'auto' | 'none';
  systemPrompt?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface CompletionResponse {
  id: string;
  model: string;
  content: string;
  toolCalls?: ToolCall[];
  stopReason: 'end_turn' | 'max_tokens' | 'tool_use' | 'stop_sequence';
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
  cost: {
    inputCostUsd: number;
    outputCostUsd: number;
    totalCostUsd: number;
  };
}

export interface StreamingCompletionResponse {
  type: 'text' | 'tool_call' | 'done' | 'error';
  delta?: string;
  toolCall?: ToolCall;
  stopReason?: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
  cost?: {
    totalCostUsd: number;
  };
  error?: string;
}

/**
 * Provider adapter interface - implemented by OpenAI, Anthropic, Ollama
 */
export interface ProviderAdapter {
  provider: ModelProvider;

  /**
   * Complete a single message or conversation
   */
  complete(request: CompletionRequest): Promise<CompletionResponse>;

  /**
   * Stream completion for real-time response
   */
  stream(request: CompletionRequest): AsyncIterable<StreamingCompletionResponse>;

  /**
   * Get available models for this provider
   */
  listModels(): Promise<Array<{
    id: string;
    name: string;
    contextWindow: number;
    costPer1mInputTokens: number;
    costPer1mOutputTokens: number;
  }>>;

  /**
   * Check provider health/connectivity
   */
  health(): Promise<boolean>;
}

/**
 * Cost tracker for billing
 */
export interface CostTracker {
  recordUsage(
    organizationId: string,
    provider: ModelProvider,
    model: string,
    inputTokens: number,
    outputTokens: number,
    costUsd: number
  ): Promise<void>;

  getMonthlyUsage(
    organizationId: string,
    month: string // YYYY-MM
  ): Promise<{
    provider: ModelProvider;
    model: string;
    inputTokens: number;
    outputTokens: number;
    costUsd: number;
  }[]>;

  getMonthlyTotal(organizationId: string, month: string): Promise<number>;
}

/**
 * Provider router for fallback handling and load balancing
 */
export interface ProviderRouter {
  /**
   * Get next provider in fallback chain
   */
  getProvider(primaryProvider: ModelProvider): ProviderAdapter;

  /**
   * Execute with fallback chain
   */
  executeWithFallback(
    primaryProvider: ModelProvider,
    fallbackProviders: ModelProvider[],
    request: CompletionRequest
  ): Promise<CompletionResponse>;

  /**
   * Stream with fallback chain
   */
  streamWithFallback(
    primaryProvider: ModelProvider,
    fallbackProviders: ModelProvider[],
    request: CompletionRequest
  ): AsyncIterable<StreamingCompletionResponse>;
}
