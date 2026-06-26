export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'GarimpoGamer/1.0 (+https://garimpogamer.local)',
        ...init?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText} from ${url}`);
    }

    return await response.json() as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchJsonWithRetry<T>(url: string, init?: RequestInit, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetchJson<T>(url, init);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}
