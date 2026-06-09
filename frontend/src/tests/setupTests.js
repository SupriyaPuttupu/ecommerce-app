import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

function createMemoryStorage() {
  const entries = new Map();

  return {
    get length() {
      return entries.size;
    },
    clear() {
      entries.clear();
    },
    getItem(key) {
      return entries.has(key) ? entries.get(key) : null;
    },
    key(index) {
      return Array.from(entries.keys())[index] || null;
    },
    removeItem(key) {
      entries.delete(key);
    },
    setItem(key, value) {
      entries.set(key, String(value));
    }
  };
}

const testStorage = createMemoryStorage();

Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: testStorage
});

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: testStorage
});

afterEach(() => {
  cleanup();
  testStorage.clear();
});
