import axios, { AxiosError } from 'axios';
import { ParseResult, ApiErrorResponse } from '@/types/cfg';

/**
 * Axios instance configured with the backend base URL.
 * Reads from the VITE_API_URL environment variable, falling back to
 * localhost:5000 for local development.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000, // 30 seconds — grammar parsing can be slow for complex inputs
});

/**
 * Sends a grammar and test string to the Flask backend for parsing
 * and ambiguity detection.
 *
 * @param grammar  - The CFG rules (e.g. "S -> a S b | a b")
 * @param input    - The test string to parse (e.g. "a a b b")
 * @returns The parse result including status, bg_color, and tree data.
 * @throws A human-readable error string for UI consumption.
 */
export async function parseCFG(
  grammar: string,
  input: string,
): Promise<ParseResult> {
  try {
    const response = await apiClient.post<ParseResult>('/parse', {
      grammar,
      string: input,
    });
    return response.data;
  } catch (err) {
    // Backend returned an error response (400 / 500)
    if (axios.isAxiosError(err)) {
      const axiosError = err as AxiosError<ApiErrorResponse>;

      if (axiosError.response) {
        const serverMessage =
          axiosError.response.data?.error || 'An unexpected server error occurred.';
        throw new Error(serverMessage);
      }

      // Network error — backend unreachable
      if (axiosError.code === 'ECONNABORTED') {
        throw new Error('Request timed out. The server took too long to respond.');
      }

      throw new Error(
        'Server not reachable. Please make sure the backend is running on ' +
          (import.meta.env.VITE_API_URL || 'http://localhost:5000'),
      );
    }

    // Unknown error
    throw new Error('An unexpected error occurred while parsing the grammar.');
  }
}
