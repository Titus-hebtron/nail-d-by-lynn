let PIN = '';

export function setApiPin(pin) {
  PIN = pin || '';
}

export const editGallery = (id, body) => api('/api/admin/gallery/' + id, 'PATCH', body);

export async function api(path, method = 'GET', body) {
  const r = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Admin-Pin': PIN },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw new Error(e.detail || 'Request failed');
  }
  return r.json();
}