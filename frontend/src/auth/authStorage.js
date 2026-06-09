const AUTH_STORAGE_KEY = 'ecommerce.auth';

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }

  return null;
}

export function loadStoredSession() {
  const storage = getStorage();

  if (!storage) {
    return null;
  }

  try {
    const rawSession = storage.getItem(AUTH_STORAGE_KEY);
    return rawSession ? JSON.parse(rawSession) : null;
  } catch {
    storage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function storeSession(session) {
  const storage = getStorage();

  if (storage) {
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }
}

export function clearStoredSession() {
  const storage = getStorage();

  if (storage) {
    storage.removeItem(AUTH_STORAGE_KEY);
  }
}

export { AUTH_STORAGE_KEY };
