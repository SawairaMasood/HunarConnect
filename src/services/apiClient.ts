let inMemoryToken: string | null = null;

export function setInMemoryAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getInMemoryAuthToken(): string | null {
  return inMemoryToken;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }
  headers.set('X-Requested-With', 'HunarConnect');

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await response.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.message ||
      `Request failed (${response.status})`;
    const code = data?.error?.code || 'HTTP_ERROR';
    throw new ApiClientError(message, response.status, code);
  }

  return data as T;
}

export async function uploadFile(file: File): Promise<{ url: string; mimeType: string; size: number }> {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest<{ url: string; mimeType: string; size: number }>('/api/uploads', {
    method: 'POST',
    body: formData,
  });
}
