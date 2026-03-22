import { logger } from './logger';

interface Metric {
  name: string;
  value: number;
  timestamp: number;
  tags?: Record<string, string>;
}

class MetricsService {
  private metrics: Metric[] = [];
  private readonly maxMetrics = 5000;

  public record(name: string, value: number, tags?: Record<string, string>) {
    const metric: Metric = {
      name,
      value,
      timestamp: Date.now(),
      tags
    };

    this.metrics.push(metric);
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    // In a real app, we would send this to a service like Datadog or Prometheus
    if (value > 1000) { // Log slow operations
      logger.warn(`Slow operation detected: ${name} took ${value}ms`, tags);
    }
  }

  public async measure<T>(name: string, fn: () => Promise<T>, tags?: Record<string, string>): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      this.record(`${name}_duration`, duration, tags);
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.record(`${name}_error_duration`, duration, { ...tags, status: 'error' });
      this.record(`${name}_error_count`, 1, tags);
      throw error;
    }
  }

  public getMetricsSummary() {
    const summary: Record<string, { avg: number; count: number; max: number }> = {};
    
    this.metrics.forEach(m => {
      if (!summary[m.name]) {
        summary[m.name] = { avg: 0, count: 0, max: 0 };
      }
      const s = summary[m.name];
      s.count++;
      s.avg = (s.avg * (s.count - 1) + m.value) / s.count;
      s.max = Math.max(s.max, m.value);
    });

    return summary;
  }
}

export const metrics = new MetricsService();
