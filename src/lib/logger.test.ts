import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock Sentry before importing the logger
const mockCaptureException = vi.fn();
const mockCaptureMessage = vi.fn();
const mockSetUser = vi.fn();

vi.mock('@sentry/react', () => ({
  captureException: (...args: unknown[]) => mockCaptureException(...args),
  captureMessage: (...args: unknown[]) => mockCaptureMessage(...args),
  setUser: (...args: unknown[]) => mockSetUser(...args),
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
    _getStore: () => store,
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true });

// We need to create fresh Logger instances per test to avoid singleton state leaking.
// The module exports a singleton, so we'll use resetModules to get fresh instances.
// However, for simplicity we can also test the exported singleton and clear it between tests.

describe('Logger', () => {
  // We dynamically import so each describe/test group gets the singleton
  // but we clear entries between tests.
  let logger: typeof import('@/lib/logger').logger;

  beforeEach(async () => {
    vi.clearAllMocks();
    localStorageMock.clear();

    // Reset modules to get a fresh Logger instance each time
    vi.resetModules();

    // Re-apply mocks after resetModules
    vi.doMock('@sentry/react', () => ({
      captureException: (...args: unknown[]) => mockCaptureException(...args),
      captureMessage: (...args: unknown[]) => mockCaptureMessage(...args),
      setUser: (...args: unknown[]) => mockSetUser(...args),
    }));

    const mod = await import('@/lib/logger');
    logger = mod.logger;

    // Make sure we start with a clean slate
    logger.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // -------------------------------------------------------
  // debug / info / warn / error add entries
  // -------------------------------------------------------
  describe('logging methods add entries', () => {
    it('debug() should add a debug entry', () => {
      logger.debug('debug message', { key: 'value' });

      const entries = logger.getEntries();
      expect(entries).toHaveLength(1);
      expect(entries[0].level).toBe('debug');
      expect(entries[0].message).toBe('debug message');
      expect(entries[0].data).toEqual({ key: 'value' });
      expect(entries[0].timestamp).toBeDefined();
    });

    it('info() should add an info entry', () => {
      logger.info('info message');

      const entries = logger.getEntries();
      expect(entries).toHaveLength(1);
      expect(entries[0].level).toBe('info');
      expect(entries[0].message).toBe('info message');
    });

    it('warn() should add a warn entry', () => {
      logger.warn('warning message');

      const entries = logger.getEntries();
      expect(entries).toHaveLength(1);
      expect(entries[0].level).toBe('warn');
      expect(entries[0].message).toBe('warning message');
    });

    it('error() should add an error entry', () => {
      const err = new Error('something broke');
      logger.error('error message', err, { extra: 'data' });

      const entries = logger.getEntries();
      expect(entries).toHaveLength(1);
      expect(entries[0].level).toBe('error');
      expect(entries[0].message).toBe('error message');
      expect(entries[0].data).toEqual(
        expect.objectContaining({
          errorName: 'Error',
          errorMessage: 'something broke',
          extra: 'data',
        })
      );
    });

    it('error() should handle non-Error objects', () => {
      logger.error('error message', 'string error');

      const entries = logger.getEntries();
      expect(entries).toHaveLength(1);
      expect(entries[0].data).toEqual(
        expect.objectContaining({ error: 'string error' })
      );
    });
  });

  // -------------------------------------------------------
  // captureException
  // -------------------------------------------------------
  describe('captureException', () => {
    it('should log the error and call Sentry.captureException', () => {
      const err = new Error('test error');
      const context = { userId: 'u-1' };

      logger.captureException(err, context);

      // Should have added an error entry
      const entries = logger.getEntries();
      expect(entries.length).toBeGreaterThanOrEqual(1);
      const errorEntry = entries.find(e => e.level === 'error');
      expect(errorEntry).toBeDefined();
      expect(errorEntry!.message).toBe('test error');

      // Should call Sentry
      expect(mockCaptureException).toHaveBeenCalledWith(err, { extra: context });
    });
  });

  // -------------------------------------------------------
  // captureMessage
  // -------------------------------------------------------
  describe('captureMessage', () => {
    it('should log and call Sentry.captureMessage with default level info', () => {
      logger.captureMessage('hello');

      const entries = logger.getEntries();
      expect(entries.some(e => e.message === 'hello')).toBe(true);

      expect(mockCaptureMessage).toHaveBeenCalledWith('hello', {
        level: 'info',
        extra: undefined,
      });
    });

    it('should pass custom level and context to Sentry', () => {
      logger.captureMessage('warning msg', 'warn', { detail: 'x' });

      expect(mockCaptureMessage).toHaveBeenCalledWith('warning msg', {
        level: 'warning',
        extra: { detail: 'x' },
      });
    });

    it('should map debug level to Sentry severity debug', () => {
      logger.captureMessage('debug msg', 'debug', { detail: 'x' });

      expect(mockCaptureMessage).toHaveBeenCalledWith('debug msg', {
        level: 'debug',
        extra: { detail: 'x' },
      });
    });

    it('should map info level to Sentry severity info', () => {
      logger.captureMessage('info msg', 'info', { detail: 'x' });

      expect(mockCaptureMessage).toHaveBeenCalledWith('info msg', {
        level: 'info',
        extra: { detail: 'x' },
      });
    });

    it('should map error level to Sentry severity error', () => {
      logger.captureMessage('error msg', 'error', { detail: 'x' });

      expect(mockCaptureMessage).toHaveBeenCalledWith('error msg', {
        level: 'error',
        extra: { detail: 'x' },
      });
    });

    it('should route to the correct internal log method based on level', () => {
      logger.captureMessage('debug msg', 'debug');
      logger.captureMessage('warn msg', 'warn');
      logger.captureMessage('error msg', 'error');

      const entries = logger.getEntries();
      const levels = entries.map(e => e.level);
      expect(levels).toContain('debug');
      expect(levels).toContain('warn');
      expect(levels).toContain('error');
    });
  });

  // -------------------------------------------------------
  // setUser
  // -------------------------------------------------------
  describe('setUser', () => {
    it('should call Sentry.setUser with user info', () => {
      const user = { id: 'u-1', email: 'test@example.com', name: 'Test' };
      logger.setUser(user);

      expect(mockSetUser).toHaveBeenCalledWith(user);
    });

    it('should call Sentry.setUser with null to clear user', () => {
      logger.setUser(null);

      expect(mockSetUser).toHaveBeenCalledWith(null);
    });

    it('should log an info entry when setting user context', () => {
      logger.setUser({ id: 'u-1', email: 'a@b.com' });

      const entries = logger.getEntries();
      expect(entries.some(e => e.message === 'User context set')).toBe(true);
    });

    it('should log an info entry when clearing user context', () => {
      logger.setUser(null);

      const entries = logger.getEntries();
      expect(entries.some(e => e.message === 'User context cleared')).toBe(true);
    });
  });

  // -------------------------------------------------------
  // getEntries
  // -------------------------------------------------------
  describe('getEntries', () => {
    it('should return all entries', () => {
      logger.debug('a');
      logger.info('b');
      logger.warn('c');

      const entries = logger.getEntries();
      expect(entries).toHaveLength(3);
    });

    it('should return a copy (not a reference)', () => {
      logger.info('msg');

      const entries1 = logger.getEntries();
      const entries2 = logger.getEntries();
      expect(entries1).not.toBe(entries2);
      expect(entries1).toEqual(entries2);
    });
  });

  // -------------------------------------------------------
  // getErrors
  // -------------------------------------------------------
  describe('getErrors', () => {
    it('should return only error-level entries', () => {
      logger.debug('d');
      logger.info('i');
      logger.warn('w');
      logger.error('e1');
      logger.error('e2');

      const errors = logger.getErrors();
      expect(errors).toHaveLength(2);
      expect(errors.every(e => e.level === 'error')).toBe(true);
    });

    it('should return empty array when there are no errors', () => {
      logger.info('just info');

      expect(logger.getErrors()).toHaveLength(0);
    });
  });

  // -------------------------------------------------------
  // clear
  // -------------------------------------------------------
  describe('clear', () => {
    it('should remove all entries', () => {
      logger.info('a');
      logger.warn('b');
      logger.error('c');
      expect(logger.getEntries().length).toBeGreaterThan(0);

      logger.clear();

      expect(logger.getEntries()).toHaveLength(0);
    });

    it('should remove logs from localStorage', () => {
      logger.info('persisted');
      logger.clear();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('app-error-logs');
    });
  });

  // -------------------------------------------------------
  // exportLogs
  // -------------------------------------------------------
  describe('exportLogs', () => {
    it('should return a JSON string of all entries', () => {
      logger.info('test export');

      const json = logger.exportLogs();
      const parsed = JSON.parse(json);

      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed).toHaveLength(1);
      expect(parsed[0].message).toBe('test export');
    });

    it('should return "[]" when there are no entries', () => {
      expect(logger.exportLogs()).toBe('[]');
    });
  });

  // -------------------------------------------------------
  // maxEntries limit
  // -------------------------------------------------------
  describe('maxEntries limit', () => {
    it('should keep only the last maxEntries entries (default 100)', () => {
      // Log 110 entries
      for (let i = 0; i < 110; i++) {
        logger.info(`entry-${i}`);
      }

      const entries = logger.getEntries();
      expect(entries.length).toBeLessThanOrEqual(100);
      // The first entries should have been pruned; the last should remain
      expect(entries[entries.length - 1].message).toBe('entry-109');
      // entry-0 through entry-9 should have been dropped
      expect(entries[0].message).toBe('entry-10');
    });
  });

  // -------------------------------------------------------
  // localStorage persistence
  // -------------------------------------------------------
  describe('localStorage persistence', () => {
    it('should save entries to localStorage on each log call', () => {
      logger.info('saved');

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'app-error-logs',
        expect.any(String)
      );

      const stored = localStorageMock.getItem('app-error-logs');
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveLength(1);
      expect(parsed[0].message).toBe('saved');
    });
  });
});
