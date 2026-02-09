/**
 * Lightweight error logging and monitoring utility.
 *
 * This is a placeholder that can be replaced with Sentry or LogRocket
 * when the npm installation issues are resolved.
 *
 * To integrate Sentry later:
 * 1. npm install @sentry/react
 * 2. Initialize in main.tsx: Sentry.init({ dsn: 'your-dsn' })
 * 3. Replace logger methods with Sentry.captureException/captureMessage
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  data?: Record<string, unknown>;
  timestamp: string;
  url?: string;
  userAgent?: string;
}

interface LoggerConfig {
  enabled: boolean;
  minLevel: LogLevel;
  maxEntries: number;
  sendToConsole: boolean;
  persistToStorage: boolean;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const DEFAULT_CONFIG: LoggerConfig = {
  enabled: true,
  minLevel: import.meta.env.PROD ? 'warn' : 'debug',
  maxEntries: 100,
  sendToConsole: import.meta.env.DEV,
  persistToStorage: true,
};

class Logger {
  private config: LoggerConfig;
  private entries: LogEntry[] = [];
  private readonly STORAGE_KEY = 'app-error-logs';

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.loadFromStorage();
  }

  private shouldLog(level: LogLevel): boolean {
    if (!this.config.enabled) return false;
    return LOG_LEVELS[level] >= LOG_LEVELS[this.config.minLevel];
  }

  private createEntry(level: LogLevel, message: string, data?: Record<string, unknown>): LogEntry {
    return {
      level,
      message,
      data,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    };
  }

  private addEntry(entry: LogEntry): void {
    this.entries.push(entry);

    // Keep only the last N entries
    if (this.entries.length > this.config.maxEntries) {
      this.entries = this.entries.slice(-this.config.maxEntries);
    }

    if (this.config.persistToStorage) {
      this.saveToStorage();
    }
  }

  private loadFromStorage(): void {
    if (typeof localStorage === 'undefined') return;

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.entries = JSON.parse(stored);
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveToStorage(): void {
    if (typeof localStorage === 'undefined') return;

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.entries));
    } catch {
      // Ignore storage errors (e.g., quota exceeded)
    }
  }

  private formatForConsole(entry: LogEntry): string {
    const prefix = `[${entry.level.toUpperCase()}] ${entry.timestamp}`;
    return entry.data
      ? `${prefix} ${entry.message} ${JSON.stringify(entry.data)}`
      : `${prefix} ${entry.message}`;
  }

  debug(message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog('debug')) return;

    const entry = this.createEntry('debug', message, data);
    this.addEntry(entry);

    if (this.config.sendToConsole) {
      console.debug(this.formatForConsole(entry));
    }
  }

  info(message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog('info')) return;

    const entry = this.createEntry('info', message, data);
    this.addEntry(entry);

    if (this.config.sendToConsole) {
      console.info(this.formatForConsole(entry));
    }
  }

  warn(message: string, data?: Record<string, unknown>): void {
    if (!this.shouldLog('warn')) return;

    const entry = this.createEntry('warn', message, data);
    this.addEntry(entry);

    if (this.config.sendToConsole) {
      console.warn(this.formatForConsole(entry));
    }
  }

  error(message: string, error?: Error | unknown, data?: Record<string, unknown>): void {
    if (!this.shouldLog('error')) return;

    const errorData: Record<string, unknown> = { ...data };

    if (error instanceof Error) {
      errorData.errorName = error.name;
      errorData.errorMessage = error.message;
      errorData.errorStack = error.stack;
    } else if (error) {
      errorData.error = error;
    }

    const entry = this.createEntry('error', message, errorData);
    this.addEntry(entry);

    if (this.config.sendToConsole) {
      console.error(this.formatForConsole(entry), error);
    }
  }

  /**
   * Capture an exception with context
   */
  captureException(error: Error, context?: Record<string, unknown>): void {
    this.error(error.message, error, context);

    // TODO: When Sentry is installed, replace with:
    // Sentry.captureException(error, { extra: context });
  }

  /**
   * Capture a message with context
   */
  captureMessage(message: string, level: LogLevel = 'info', context?: Record<string, unknown>): void {
    switch (level) {
      case 'debug':
        this.debug(message, context);
        break;
      case 'info':
        this.info(message, context);
        break;
      case 'warn':
        this.warn(message, context);
        break;
      case 'error':
        this.error(message, undefined, context);
        break;
    }

    // TODO: When Sentry is installed, replace with:
    // Sentry.captureMessage(message, { level, extra: context });
  }

  /**
   * Set user context for error tracking
   */
  setUser(user: { id?: string; email?: string; name?: string } | null): void {
    if (user) {
      this.info('User context set', { userId: user.id, email: user.email });
    } else {
      this.info('User context cleared');
    }

    // TODO: When Sentry is installed, replace with:
    // Sentry.setUser(user);
  }

  /**
   * Get all logged entries (for debugging/admin panel)
   */
  getEntries(): LogEntry[] {
    return [...this.entries];
  }

  /**
   * Get error entries only
   */
  getErrors(): LogEntry[] {
    return this.entries.filter(e => e.level === 'error');
  }

  /**
   * Clear all logged entries
   */
  clear(): void {
    this.entries = [];
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  /**
   * Export logs as JSON (for support/debugging)
   */
  exportLogs(): string {
    return JSON.stringify(this.entries, null, 2);
  }
}

// Singleton instance
export const logger = new Logger();

// Global error handler
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    logger.captureException(event.error || new Error(event.message), {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Unhandled promise rejection', event.reason, {
      type: 'unhandledrejection',
    });
  });
}

export default logger;
