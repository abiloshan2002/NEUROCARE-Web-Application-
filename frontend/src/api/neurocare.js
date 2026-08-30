const API_BASE = '/api';

async function safeJson(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

export async function register({ username, email, password, displayName }) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, email, password, display_name: displayName }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data;
}

export async function login({ username, password }) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function logout() {
  const res = await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  return safeJson(res);
}

export async function getMe() {
  const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
  return safeJson(res);
}

export async function submitSurvey(surveyData) {
  const res = await fetch(`${API_BASE}/predict/async-recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(surveyData),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data.error || 'Failed to get prediction');
  return data;
}

export async function submitSurveyBasic(surveyData) {
  const res = await fetch(`${API_BASE}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(surveyData),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data.error || 'Failed to get prediction');
  return data;
}

export async function fetchHistory() {
  const res = await fetch(`${API_BASE}/history`, { credentials: 'include' });
  const data = await safeJson(res);
  if (!res.ok) throw new Error('Failed to fetch history');
  return data;
}

export async function fetchCheckin(id) {
  const res = await fetch(`${API_BASE}/history/${id}`, { credentials: 'include' });
  const data = await safeJson(res);
  if (!res.ok) throw new Error('Check-in not found');
  return data;
}

export async function clearHistory() {
  const res = await fetch(`${API_BASE}/history`, { method: 'DELETE', credentials: 'include' });
  const data = await safeJson(res);
  if (!res.ok) throw new Error('Failed to clear history');
  return data;
}
