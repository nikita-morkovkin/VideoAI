import type { ServiceHealthStatus } from './service-health-status.type';

export interface HealthCheckResult {
  status: ServiceHealthStatus;
  timestamp: string;
  services: {
    database: ServiceHealthStatus;
    redis: ServiceHealthStatus;
  };
}
