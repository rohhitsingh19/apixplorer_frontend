import axios from 'axios';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ─── Request payload ─────────────────────────────────────────────────────────

export interface ExplorePayload {
  /** Raw curl command string. Provide either curl OR json, not both. */
  curl?: string;
  /** Raw JSON string of the API response. */
  json?: string;
  /** Plain-English description of what the user wants to find. */
  query: string;
}

// ─── Response shape ───────────────────────────────────────────────────────────

export type ExploreMode = 'explain' | 'find';

export interface FieldMapItem {
  path: string;
  type: string;
  description: string;
  example?: string;
}

export interface ExploreResult {
  mode: ExploreMode;
  summary: string;
  targetField?: {
    path: string;
    value: string;
    explanation: string;
  };
  codeSnippet?: string;
  fieldMap: FieldMapItem[];
  rateLimit?: {
    limit: number;
    remaining: number;
  };
}

// ─── Fetch helper ─────────────────────────────────────────────────────────────

export async function exploreApi(
  payload: ExplorePayload,
): Promise<ExploreResult> {
  try {
    const res = await axios.post<ExploreResult>(`${API_URL}/api/explore`, payload);
    const data = res.data;

    const limit = res.headers['x-ratelimit-limit'] || res.headers['X-RateLimit-Limit'];
    const remaining = res.headers['x-ratelimit-remaining'] || res.headers['X-RateLimit-Remaining'];

    console.log('API Response Headers:', res.headers);
    console.log('Parsed Limits:', { limit, remaining });

    if (limit && remaining) {
      data.rateLimit = {
        limit: parseInt(limit as string, 10),
        remaining: parseInt(remaining as string, 10),
      };
    }

    return data;
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response) {
      const res = err.response;
      if (res.status === 429) {
        throw new Error('Oops you exhausted todays all the request');
      }

      const limitHeader = res.headers['x-ratelimit-limit'] || res.headers['X-RateLimit-Limit'];
      const remainingHeader = res.headers['x-ratelimit-remaining'] || res.headers['X-RateLimit-Remaining'];

      let rateLimitInfo = '';
      if (limitHeader && remainingHeader) {
        const used = parseInt(limitHeader as string, 10) - parseInt(remainingHeader as string, 10);
        rateLimitInfo = ` (${used} / ${limitHeader} requests used)`;
      }

      const message = res.data?.message || `Error ${res.status}`;
      const errMessage = Array.isArray(message) ? message.join(', ') : message;

      throw new Error(errMessage + rateLimitInfo);
    }

    throw new Error(err instanceof Error ? err.message : 'Network error');
  }
}
