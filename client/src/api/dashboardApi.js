const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.message || 'Request failed');
  }

  return payload;
}

export function fetchDashboardData(objectName) {
  return requestJson(`/api/data/${objectName}`);
}

export function fetchEntities() {
  return requestJson('/api/data/entities');
}

export function fetchEntityMetadata(entityName) {
  return requestJson(`/api/data/metadata/${entityName}`);
}

export function interpretVisualizationFromPrompt(text, records) {
  return requestJson('/api/visualization/interpret', {
    method: 'POST',
    body: JSON.stringify({ text, records }),
  });
}