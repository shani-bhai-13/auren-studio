export class ApiError extends Error {
  readonly status: number
  readonly code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

// This build is intentionally frontend-only. Ignore any stale API URL in deployment env vars.
const configuredBaseUrl = ''
const DEFAULT_TIMEOUT_MS = 12_000

export const apiConfig = {
  baseUrl: configuredBaseUrl,
  isConfigured: Boolean(configuredBaseUrl),
  timeoutMs: DEFAULT_TIMEOUT_MS,
}

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  timeoutMs?: number
}

async function readResponsePayload(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try { return await response.json() } catch { return null }
  }
  const text = await response.text()
  if (!text) return null
  try { return JSON.parse(text) as unknown } catch { return text }
}

function getErrorDetails(payload: unknown, status: number): ApiError {
  const record = typeof payload === 'object' && payload !== null
    ? payload as { message?: unknown; code?: unknown }
    : undefined
  const message = typeof record?.message === 'string'
    ? record.message
    : `API request failed (${status}).`
  return new ApiError(message, status, typeof record?.code === 'string' ? record.code : undefined)
}

async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!apiConfig.isConfigured) {
    throw new Error('API is not configured. Set VITE_API_BASE_URL in your environment.')
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS)
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')

  try {
    const response = await fetch(`${apiConfig.baseUrl}${path}`, {
      ...options,
      headers,
      credentials: 'include',
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    })

    const payload = await readResponsePayload(response)
    if (!response.ok) throw getErrorDetails(payload, response.status)
    return payload as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('The API request timed out. Please try again.')
    }
    throw new Error(error instanceof Error ? error.message : 'Could not reach the API server.')
  } finally {
    window.clearTimeout(timeout)
  }
}

export const apiClient = {
  get<T>(path: string, options?: Omit<ApiRequestOptions, 'body' | 'method'>) {
    return request<T>(path, { ...options, method: 'GET' })
  },
  post<T>(path: string, body: unknown, options?: Omit<ApiRequestOptions, 'body' | 'method'>) {
    return request<T>(path, { ...options, method: 'POST', body })
  },
  put<T>(path: string, body: unknown, options?: Omit<ApiRequestOptions, 'body' | 'method'>) {
    return request<T>(path, { ...options, method: 'PUT', body })
  },
  patch<T>(path: string, body: unknown, options?: Omit<ApiRequestOptions, 'body' | 'method'>) {
    return request<T>(path, { ...options, method: 'PATCH', body })
  },
  delete<T>(path: string, options?: Omit<ApiRequestOptions, 'body' | 'method'>) {
    return request<T>(path, { ...options, method: 'DELETE' })
  },
  async uploadPdf<T>(path: string, file: File): Promise<T> {
    if (!apiConfig.isConfigured) throw new Error('API is not configured.')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 20_000)
    try {
      const response = await fetch(`${apiConfig.baseUrl}${path}`, { method: 'POST', credentials: 'include', signal: controller.signal, headers: { 'Content-Type': 'application/pdf', 'X-File-Name': encodeURIComponent(file.name) }, body: await file.arrayBuffer() })
      const payload = await readResponsePayload(response)
      if (!response.ok) throw getErrorDetails(payload, response.status)
      return payload as T
    } catch (error) {
      if (error instanceof ApiError) throw error
      if (error instanceof DOMException && error.name === 'AbortError') throw new Error('The PDF upload timed out.')
      throw new Error(error instanceof Error ? error.message : 'Could not upload the PDF.')
    } finally { window.clearTimeout(timeout) }
  },
}

export interface ApiHealthResponse {
  status: 'ok' | 'degraded'
  service: string
  timestamp: string
  version?: string
}

export async function checkApiHealth(): Promise<ApiHealthResponse> {
  return apiClient.get<ApiHealthResponse>('/api/health', { timeoutMs: 5_000 })
}
