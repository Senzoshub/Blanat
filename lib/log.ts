/**
 * Centralized logging service
 * Provides structured logging with requestId and userId context
 */

export interface LogContext {
  requestId?: string;
  userId?: string;
  [key: string]: any;
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  context?: LogContext;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

/**
 * Generate a unique request ID
 */
function generateRequestId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * Format log entry for output
 */
function formatLogEntry(entry: LogEntry): string {
  const contextStr = entry.context ? ` | ${JSON.stringify(entry.context)}` : '';
  const errorStr = entry.error ? ` | Error: ${entry.error.name}: ${entry.error.message}` : '';
  
  return `[${entry.timestamp}] ${entry.level.toUpperCase()}: ${entry.message}${contextStr}${errorStr}`;
}

/**
 * Create a logger instance with context
 */
export function createLogger(context: LogContext = {}) {
  return {
    info: (message: string, additionalContext?: Partial<LogContext>) => {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'info',
        message,
        context: { ...context, ...additionalContext }
      };
      
      if (process.env.NODE_ENV === 'development') {
        console.log(formatLogEntry(entry));
      } else {
        // In production, you might want to send to a logging service
        console.log(formatLogEntry(entry));
      }
    },

    warn: (message: string, additionalContext?: Partial<LogContext>) => {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message,
        context: { ...context, ...additionalContext }
      };
      
      if (process.env.NODE_ENV === 'development') {
        console.warn(formatLogEntry(entry));
      } else {
        console.warn(formatLogEntry(entry));
      }
    },

    error: (message: string, error?: Error, additionalContext?: Partial<LogContext>) => {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'error',
        message,
        context: { ...context, ...additionalContext },
        error: error ? {
          name: error.name,
          message: error.message,
          stack: error.stack
        } : undefined
      };
      
      if (process.env.NODE_ENV === 'development') {
        console.error(formatLogEntry(entry));
        if (error?.stack) {
          console.error(error.stack);
        }
      } else {
        console.error(formatLogEntry(entry));
      }
    },

    debug: (message: string, additionalContext?: Partial<LogContext>) => {
      if (process.env.NODE_ENV !== 'development') return;
      
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'debug',
        message,
        context: { ...context, ...additionalContext }
      };
      
      console.debug(formatLogEntry(entry));
    }
  };
}

/**
 * Create a logger with request context for API handlers
 */
export function withRequestContext(messageOrRequest: string | Request, context: LogContext = {}): Promise<void> {
  const logger = createLogger(context);

  return new Promise((resolve) => {
    if (typeof messageOrRequest === 'string') {
      logger.info(messageOrRequest);
    } else {
      logger.info('request.received', {
        method: messageOrRequest.method,
        url: messageOrRequest.url,
      });
    }
    resolve();
  });
}

/**
 * Create a logger with request context for API handlers (synchronous version)
 */
export function withRequestContextSync(message: string, context: LogContext = {}) {
  const logger = createLogger(context);
  logger.info(message);
}

/**
 * Extract request ID from headers or generate new one
 */
export function getRequestId(request: Request): string {
  return request.headers.get('x-request-id') || generateRequestId();
}

/**
 * Create structured error response for API routes
 */
export function createErrorResponse(
  message: string, 
  status: number = 500, 
  details?: any,
  requestId?: string
) {
  const errorResponse = {
    error: message,
    status,
    requestId,
    timestamp: new Date().toISOString(),
    ...(details && { details })
  };

  if (process.env.NODE_ENV === 'development' && details) {
    console.error('API Error Response:', errorResponse);
  }

  return errorResponse;
}

/**
 * Wrap API handler with error handling and logging
 */
export function withApiErrorHandling<T extends any[], R>(
  handler: (...args: T) => Promise<R>,
  handlerName: string
) {
  return async (...args: T): Promise<R> => {
    const requestId = generateRequestId();
    const logger = createLogger({ requestId, handler: handlerName });

    try {
      logger.info(`Starting ${handlerName}`);
      const result = await handler(...args);
      logger.info(`Completed ${handlerName}`);
      return result;
    } catch (error) {
      logger.error(`Failed ${handlerName}`, error as Error);
      
      // Re-throw the error to be handled by the API route
      throw error;
    }
  };
}

/**
 * Log API request details
 */
export function logApiRequest(
  method: string,
  url: string,
  context: LogContext = {}
) {
  const logger = createLogger(context);
  logger.info(`API Request: ${method} ${url}`);
}

/**
 * Log API response details
 */
export function logApiResponse(
  method: string,
  url: string,
  status: number,
  context: LogContext = {}
) {
  const logger = createLogger(context);
  const level = status >= 400 ? 'error' : status >= 300 ? 'warn' : 'info';
  logger[level](`API Response: ${method} ${url} - ${status}`);
}

/**
 * Default logger instance
 */
export const log = createLogger();

/**
 * Log database operations
 */
export const dbLog = {
  query: (operation: string, table: string, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'db_query' });
    logger.debug(`DB Query: ${operation} on ${table}`);
  },

  error: (operation: string, table: string, error: Error, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'db_error' });
    logger.error(`DB Error: ${operation} on ${table}`, error);
  }
};

/**
 * Log authentication events
 */
export const authLog = {
  login: (userId: string, method: string, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'auth_login' });
    logger.info(`User login: ${userId} via ${method}`);
  },

  logout: (userId: string, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'auth_logout' });
    logger.info(`User logout: ${userId}`);
  },

  error: (action: string, error: Error, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'auth_error' });
    logger.error(`Auth error in ${action}`, error);
  }
};

/**
 * Log email operations
 */
export const emailLog = {
  sent: (type: string, recipient: string, messageId?: string, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'email_sent' });
    logger.info(`Email sent: ${type} to ${recipient}`, { messageId });
  },

  failed: (type: string, recipient: string, error: Error, context: LogContext = {}) => {
    const logger = createLogger({ ...context, operation: 'email_failed' });
    logger.error(`Email failed: ${type} to ${recipient}`, error);
  }
};
