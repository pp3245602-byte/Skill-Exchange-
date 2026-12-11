const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function requestJson(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export function mapApiItemToSkill(item) {
  return {
    id: `api-${item.id}`,
    apiId: item.id,
    ownerId: 'community-api',
    ownerName: item.mentor_name || 'Community Member',
    department: 'Community',
    title: item.title,
    category: item.category || 'General',
    level: item.level || 'Beginner',
    format: 'Online',
    availability: 'Flexible',
    description: item.description || '',
    rating: 5.0,
    reviewCount: 0,
    createdAt: item.created_at
  };
}

export function checkHealth() {
  return requestJson('/api/health');
}

export function fetchItems() {
  return requestJson('/api/items');
}

export function createItem(payload) {
  return requestJson('/api/items', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function deleteItem(id) {
  return requestJson(`/api/items/${id}`, {
    method: 'DELETE'
  });
}
