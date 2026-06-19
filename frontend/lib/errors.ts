export function formatApiError(error: any, fallback: string) {
  if (error?.code === 'ERR_NETWORK') {
    return 'Cannot connect to the backend. Make sure Docker is running and the backend container is available at http://localhost:8000/api/health/.';
  }

  if (error?.code === 'ECONNABORTED') {
    return 'The backend request timed out. Restart Docker and try again.';
  }

  const status = error?.response?.status;
  const data = error?.response?.data;

  if (!data) return fallback;

  if (typeof data === 'string') {
    const trimmed = data.trim().toLowerCase();
    if (trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html')) {
      return `The server returned an HTML error page instead of JSON${status ? ` (HTTP ${status})` : ''}. Open http://localhost:8000/api/health/ to check the backend, then restart Docker with docker compose down --remove-orphans and docker compose up --build.`;
    }
    return data;
  }

  if (data.detail) return String(data.detail);

  const messages: string[] = [];
  Object.entries(data).forEach(([field, value]) => {
    if (Array.isArray(value)) {
      messages.push(`${field}: ${value.join(' ')}`);
    } else if (typeof value === 'string') {
      messages.push(`${field}: ${value}`);
    } else if (value && typeof value === 'object') {
      messages.push(`${field}: ${JSON.stringify(value)}`);
    }
  });

  return messages.length > 0 ? messages.join('\n') : fallback;
}
