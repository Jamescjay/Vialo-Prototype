/**
 * Simulated API client.
 *
 * Every read in the app goes through here so that swapping the local JSON for a
 * real backend later is a change in this one file: replace `read` with `fetch`
 * and keep the endpoint signatures in `endpoints.ts` identical.
 */

const DEFAULT_LATENCY = 260;

export interface RequestOptions {
  /** Simulated network delay in ms. Set to 0 in tests. */
  latency?: number;
}

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/** Reads a bundled JSON "resource" as if it came back from an API. */
export async function read<T>(resource: T, options: RequestOptions = {}): Promise<T> {
  await delay(options.latency ?? DEFAULT_LATENCY);
  // Deep clone so callers can never mutate the seed data by accident.
  return structuredClone(resource);
}

/** Mimics a write. The store applies the change optimistically; this just ack's. */
export async function write<T>(payload: T, options: RequestOptions = {}): Promise<T> {
  await delay(options.latency ?? 180);
  return structuredClone(payload);
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
