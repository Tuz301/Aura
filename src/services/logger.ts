import { auth } from '../firebase';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: any;
  userId?: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private readonly maxLogs = 1000;

  private log(level: LogLevel, message: string, context?: any) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      userId: auth?.currentUser?.uid
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Structured logging to stdout (console)
    const logOutput = `[${entry.timestamp}] [${level.toUpperCase()}] ${message}`;
    if (level === 'error') {
      console.error(logOutput, context);
    } else if (level === 'warn') {
      console.warn(logOutput, context);
    } else {
      console.log(logOutput, context);
    }

    // In a real app, we would send this to a service like Sentry or Datadog
  }

  public info(message: string, context?: any) {
    this.log('info', message, context);
  }

  public warn(message: string, context?: any) {
    this.log('warn', message, context);
  }

  public error(message: string, context?: any) {
    this.log('error', message, context);
  }

  public debug(message: string, context?: any) {
    this.log('debug', message, context);
  }

  public getLogs() {
    return [...this.logs];
  }
}

export const logger = new Logger();
