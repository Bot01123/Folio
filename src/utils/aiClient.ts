import type { AiWriteMode, AppLanguage } from '../types/pdf';

export interface AiSpellIssuePayload {
  wrong: string;
  suggestion: string;
  reason: string;
  kind: 'spelling' | 'spacing' | 'grammar' | 'punctuation';
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  let payload: Record<string, unknown> = {};
  try {
    payload = (await res.json()) as Record<string, unknown>;
  } catch {
    // ignore invalid json
  }
  if (!res.ok) {
    const msg =
      typeof payload.error === 'string' && payload.error.trim()
        ? payload.error
        : `Server error (${res.status})`;
    throw new Error(msg);
  }
  return payload as T;
}

export async function fetchAiStatus(): Promise<{ available: boolean; model?: string }> {
  const res = await fetch('/api/ai/status');
  return parseJsonOrThrow<{ available: boolean; model?: string }>(res);
}

export async function requestAiSuggestion(
  params: { text: string; title?: string; language?: AppLanguage },
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch('/api/ai/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });
  const data = await parseJsonOrThrow<{ suggestion: string }>(res);
  return data.suggestion ?? '';
}

export async function requestAiWrite(
  params: {
    mode: AiWriteMode;
    prompt?: string;
    text?: string;
    title?: string;
    language?: AppLanguage;
  },
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch('/api/ai/write', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });
  const data = await parseJsonOrThrow<{ text: string }>(res);
  return data.text ?? '';
}

export async function requestAiSpellcheck(
  params: { text: string; language?: AppLanguage },
  signal?: AbortSignal,
): Promise<AiSpellIssuePayload[]> {
  const res = await fetch('/api/ai/spellcheck', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });
  const data = await parseJsonOrThrow<{ issues: AiSpellIssuePayload[] }>(res);
  return Array.isArray(data.issues) ? data.issues : [];
}
