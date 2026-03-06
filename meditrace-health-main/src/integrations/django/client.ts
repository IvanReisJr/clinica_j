/**
 * Cliente HTTP para a API Django do Meditrace Health.
 *
 * Estratégia de migração gradual:
 * - O Supabase continua funcionando para auth enquanto não migrarmos.
 * - Novas features apontam para a API Django via este cliente.
 * - URL configurada via VITE_API_URL no .env (default: localhost:8000)
 */

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

// Chaves do localStorage
const TOKEN_KEY = 'meditrace_access';
const REFRESH_KEY = 'meditrace_refresh';

// ── Token helpers ──────────────────────────────────────────────────────────────

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setRefresh: (token: string) => localStorage.setItem(REFRESH_KEY, token),
};

// ── Core fetch com refresh automático ─────────────────────────────────────────

async function refreshAccessToken(): Promise<string | null> {
  const refresh = tokenStorage.getRefresh();
  if (!refresh) return null;

  const res = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) {
    tokenStorage.clear();
    return null;
  }

  const data = await res.json();
  tokenStorage.set(data.access);
  return data.access;
}

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let token = tokenStorage.get();

  const makeRequest = async (accessToken: string | null) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
    return fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  };

  let response = await makeRequest(token);

  // 401: tenta refresh e reenvia
  if (response.status === 401 && token) {
    token = await refreshAccessToken();
    if (token) {
      response = await makeRequest(token);
    } else {
      window.location.href = '/login';
      throw new Error('Sessão expirada. Faça login novamente.');
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail ?? `Erro ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// ── Auth ───────────────────────────────────────────────────────────────────────

export const authApi = {
  login: async (username: string, password: string) => {
    const data = await apiFetch<{ access: string; refresh: string }>('/auth/token/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    tokenStorage.set(data.access);
    tokenStorage.setRefresh(data.refresh);
    return data;
  },
  logout: () => tokenStorage.clear(),
};

// ── Recursos da API ────────────────────────────────────────────────────────────

/** Cria funções CRUD genéricas para qualquer endpoint. */
function createResource<T>(path: string) {
  return {
    list: (params?: Record<string, string>) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return apiFetch<{ results: T[]; count: number }>(`${path}/${query}`);
    },
    get: (id: number | string) => apiFetch<T>(`${path}/${id}/`),
    create: (data: Partial<T>) =>
      apiFetch<T>(`${path}/`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number | string, data: Partial<T>) =>
      apiFetch<T>(`${path}/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id: number | string) =>
      apiFetch<void>(`${path}/${id}/`, { method: 'DELETE' }),
  };
}

export const api = {
  professionals: createResource('/professionals'),
  patients: createResource('/patients'),
  appointments: createResource('/appointments'),
  medicalRecords: createResource('/medical-records'),
  prescriptions: createResource('/prescriptions'),
  medications: createResource('/medications'),
  kardex: createResource('/kardex'),
};
