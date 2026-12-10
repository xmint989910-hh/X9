import type {
  ArchitectureConnection,
  EvidenceClaim,
  ExperimentRecord,
  HypothesisRecord,
  LabDatabase,
  LabSettings,
  MemoryItem,
  ScientificDiscipline,
} from '../types/research';

export interface ServerCapabilities {
  geminiConfigured: boolean;
  model: string;
}

function isHtmlResponse(res: Response, rawText: string): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const trimmed = rawText.trimStart().toLowerCase();
  return ct.includes('text/html') || trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html');
}

function isServerStartingResponse(res: Response, rawText: string): boolean {
  if (!isHtmlResponse(res, rawText)) return false;
  return /starting server|warming up|please wait while.*start/i.test(rawText);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServerReady(maxWaitMs = 35_000): Promise<boolean> {
  const deadline = Date.now() + maxWaitMs;
  let step = 0;
  while (Date.now() < deadline) {
    const waitMs = Math.min(2000 + step * 500, 3500);
    await delay(waitMs);
    step += 1;
    try {
      const probe = await fetch('/api/health', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      const text = await probe.text();
      if (probe.ok && !isHtmlResponse(probe, text)) {
        return true;
      }
    } catch {
      // Server still restarting; continue waiting until deadline.
    }
  }
  return false;
}

async function request<T>(url: string, options?: RequestInit, timeoutMs?: number): Promise<T> {
  const method = options?.method || 'GET';
  const effectiveTimeout = timeoutMs ?? (url.startsWith('/api/ai/') ? 120_000 : 15_000);
  const maxWarmupRetries = 2;

  for (let attempt = 0; attempt <= maxWarmupRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), effectiveTimeout);

    let res: Response;
    try {
      res = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(options?.headers || {}),
        },
        cache: 'no-store',
        ...options,
        signal: options?.signal ?? controller.signal,
      });
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const message = isAbort
        ? `Request timed out after ${Math.round(effectiveTimeout / 1000)}s (${method} ${url})`
        : err instanceof Error
        ? `Network error (${method} ${url}): ${err.message}`
        : `Network error (${method} ${url})`;
      console.error('[CRL API Fetch Error]', {
        url,
        method,
        isAbort,
        error: err instanceof Error ? err.message : String(err),
      });
      throw new Error(message);
    } finally {
      clearTimeout(timer);
    }

    const rawText = await res.text().catch((readErr) => {
      console.error('[CRL API Response Read Error]', {
        url,
        method,
        status: res.status,
        error: readErr instanceof Error ? readErr.message : String(readErr),
      });
      return '';
    });

    // Cloud Run / preview proxy serves HTTP 200 HTML ("Starting Server...") during restarts.
    // Wait on lightweight /api/health until Express is ready before retrying.
    if (isServerStartingResponse(res, rawText)) {
      if (attempt < maxWarmupRetries) {
        console.warn('[CRL API Warmup] Waiting for backend server to finish starting...', {
          url,
          method,
          attempt: attempt + 1,
        });
        const ready = await waitForServerReady(35_000);
        if (ready) {
          continue;
        }
      }
      throw new Error(
        'The backend server is temporarily restarting or warming up. Wait a moment and try again.'
      );
    }

    let parsed: Record<string, unknown> | null = null;
    if (rawText) {
      try {
        const json: unknown = JSON.parse(rawText);
        if (typeof json === 'object' && json !== null) {
          parsed = json as Record<string, unknown>;
        }
      } catch (parseErr) {
        const htmlReply = isHtmlResponse(res, rawText);
        console.error('[CRL API Invalid JSON Response]', {
          url,
          method,
          status: res.status,
          statusText: res.statusText,
          isHtml: htmlReply,
          bodyPreview: rawText.slice(0, 200),
          error: parseErr instanceof Error ? parseErr.message : String(parseErr),
        });
        if (res.ok) {
          throw new Error(
            htmlReply
              ? 'Server returned an HTML page instead of JSON (server may have restarted). Please retry.'
              : `Invalid JSON returned by ${method} ${url} (HTTP ${res.status})`
          );
        }
      }
    }

    if (!res.ok) {
      const serverError =
        parsed && typeof parsed.error === 'string' && parsed.error.trim()
          ? parsed.error.trim()
          : `HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''} (${method} ${url})`;
      console.error('[CRL API HTTP Error]', {
        url,
        method,
        status: res.status,
        statusText: res.statusText,
        serverError,
        bodyPreview: rawText.slice(0, 200),
      });
      throw new Error(serverError);
    }

    return (parsed ?? {}) as T;
  }

  throw new Error(`Request failed after retries (${method} ${url})`);
}

export const labApi = {
  getDatabase: () => request<{ db: LabDatabase; capabilities: ServerCapabilities }>('/api/db'),
  resetDatabase: () => request<{ db: LabDatabase }>('/api/reset', { method: 'POST' }),
  setActiveProject: (projectId: string) =>
    request<{ db: LabDatabase }>('/api/active-project', {
      method: 'PUT',
      body: JSON.stringify({ projectId }),
    }),
  createProject: (payload: {
    title: string;
    question: string;
    objective: string;
    disciplines: ScientificDiscipline[];
  }) =>
    request<{ db: LabDatabase }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  uploadDocument: (
    projectId: string,
    payload: { name: string; mimeType: string; sizeBytes: number; content: string }
  ) =>
    request<{ db: LabDatabase }>(`/api/projects/${projectId}/documents`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createEvidence: (payload: Partial<EvidenceClaim>) =>
    request<{ db: LabDatabase }>('/api/evidence', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteEvidence: (id: string) =>
    request<{ db: LabDatabase }>(`/api/evidence/${id}`, { method: 'DELETE' }),
  createHypothesis: (payload: Partial<HypothesisRecord>) =>
    request<{ db: LabDatabase }>('/api/hypotheses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateHypothesis: (
    id: string,
    payload: {
      status?: HypothesisRecord['status'];
      revisionNote?: string;
      aiApplicabilityConfidence?: HypothesisRecord['aiApplicabilityConfidence'];
    }
  ) =>
    request<{ db: LabDatabase }>(`/api/hypotheses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  createExperiment: (payload: Partial<ExperimentRecord>) =>
    request<{ db: LabDatabase }>('/api/experiments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateExperiment: (
    id: string,
    payload: { status?: ExperimentRecord['status']; observedOutcome?: string }
  ) =>
    request<{ db: LabDatabase }>(`/api/experiments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  createMemory: (payload: Partial<MemoryItem>) =>
    request<{ db: LabDatabase }>('/api/memory', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMemory: (
    id: string,
    payload: {
      isVerified?: boolean;
      verificationNote?: string;
      promoteToSemantic?: boolean;
      incrementReplay?: boolean;
      confidence?: MemoryItem['confidence'];
    }
  ) =>
    request<{ db: LabDatabase }>(`/api/memory/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  runAdaptiveReplay: (projectId: string, itemIds: string[]) =>
    request<{ db: LabDatabase }>('/api/memory/replay', {
      method: 'POST',
      body: JSON.stringify({ projectId, itemIds }),
    }),
  createConnection: (payload: Partial<ArchitectureConnection>) =>
    request<{ db: LabDatabase }>('/api/connections', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteConnection: (id: string) =>
    request<{ db: LabDatabase }>(`/api/connections/${id}`, { method: 'DELETE' }),
  updateSettings: (payload: Partial<LabSettings>) =>
    request<{ db: LabDatabase }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  runAiInvestigation: async (payload: {
    projectId: string;
    question: string;
    objective: string;
    disciplines: ScientificDiscipline[];
  }): Promise<{ db: LabDatabase }> => {
    const started = await request<{ jobId: string; status: string }>(
      '/api/ai/investigate/start',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      20_000
    );

    const deadline = Date.now() + 180_000;
    while (Date.now() < deadline) {
      await delay(2500);
      let job: {
        jobId: string;
        status: 'running' | 'completed' | 'failed';
        result?: { db: LabDatabase };
        error?: string;
      };
      try {
        job = await request(`/api/ai/jobs/${encodeURIComponent(started.jobId)}`, { method: 'GET' }, 15_000);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('not found or expired')) {
          throw new Error(
            'The backend server restarted while the investigation was running. Please retry or lower Thinking Depth in Settings.'
          );
        }
        throw err;
      }

      if (job.status === 'completed' && job.result?.db) {
        return { db: job.result.db };
      }
      if (job.status === 'failed') {
        throw new Error(job.error || 'Gemini investigation failed.');
      }
    }

    throw new Error(
      'The investigation is taking longer than 3 minutes. Try lowering Thinking Depth in Settings and retry.'
    );
  },
  generateAiHypothesis: (payload: {
    projectId: string;
    promptFocus: string;
    mechanismName?: string;
  }) =>
    request<{ db: LabDatabase }>('/api/ai/hypothesis', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateAiExperiment: (payload: { hypothesisId: string; constraints: string }) =>
    request<{ db: LabDatabase }>('/api/ai/experiment', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  runAiMetacognition: (projectId: string) =>
    request<{
      audit: {
        critique: string;
        blindSpots: string[];
        shouldAbstain: boolean;
        recommendedNextStep: string;
      };
    }>('/api/ai/metacognition', {
      method: 'POST',
      body: JSON.stringify({ projectId }),
    }),
};
