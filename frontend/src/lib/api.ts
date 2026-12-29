import type { AnalyzeResponse, HealthResponse } from '../types/analysis';

/**
 * Optional override for custom deployments.
 * By default, empty string uses Vite's dev proxy (/api -> http://127.0.0.1:8000).
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!response.ok) {
      throw new ApiError('The screening backend returned an unexpected status.', response.status);
    }
    return (await response.json()) as HealthResponse;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError('Could not reach the screening backend. Make sure the FastAPI server is running.');
  }
}

export async function analyzePosting(text: string): Promise<AnalyzeResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the JobShield AI backend server. Please verify it is running on port 8000 and try again.'
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON error response
  }

  if (!response.ok) {
    const serverDetail =
      data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string'
        ? data.detail
        : null;

    if (serverDetail) {
      throw new ApiError(serverDetail, response.status);
    }

    if (response.status === 502 || response.status === 503 || response.status === 504) {
      throw new ApiError(
        'The JobShield AI backend server is unavailable at http://127.0.0.1:8000. Please start the FastAPI server and try again.',
        response.status
      );
    }

    if (response.status === 500) {
      throw new ApiError(
        'The request failed with status 500 and no JSON error detail. If you are using Vite dev mode, verify the FastAPI backend is running on http://127.0.0.1:8000 and check its terminal logs.',
        response.status
      );
    }

    throw new ApiError(`Analysis failed (status ${response.status}). Please try again.`, response.status);
  }

  if (
    !data ||
    typeof data !== 'object' ||
    !('risk_level' in data) ||
    !('risk_score' in data) ||
    !('signals' in data) ||
    !('next_steps' in data)
  ) {
    throw new ApiError('Received an unexpected response format from the backend API.', response.status);
  }

  return data as AnalyzeResponse;
}

