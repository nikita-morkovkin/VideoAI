export class RenderCancelRegistryService {
  private readonly controllers = new Map<string, AbortController>();

  public register(jobId: string): AbortController {
    const existing = this.controllers.get(jobId);

    if (existing) {
      existing.abort();
    }

    const controller = new AbortController();

    this.controllers.set(jobId, controller);

    return controller;
  }

  public cancel(jobId: string): boolean {
    const controller = this.controllers.get(jobId);

    if (!controller) {
      return false;
    }

    controller.abort();

    return true;
  }

  public unregister(jobId: string): void {
    this.controllers.delete(jobId);
  }

  public cancelAll(): void {
    for (const controller of this.controllers.values()) {
      controller.abort();
    }

    this.controllers.clear();
  }
}
