const API_BASE = '/api'

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('adminToken')
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      // Don't set Content-Type for FormData — fetch sets it automatically with the correct multipart boundary
      ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (response.status === 204) return null
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.message || 'The request could not be completed.')
  return result
}
