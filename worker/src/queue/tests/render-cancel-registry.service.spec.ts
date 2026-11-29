import { describe, expect, it } from 'vitest';
import { RenderCancelRegistryService } from '../render-cancel-registry.service';

describe('RenderCancelRegistryService', () => {
  it('aborts registered controller on cancel and removes it on unregister', () => {
    const registry = new RenderCancelRegistryService();
    const controller = registry.register('job-1');

    expect(controller.signal.aborted).toBe(false);
    expect(registry.cancel('job-1')).toBe(true);
    expect(controller.signal.aborted).toBe(true);

    registry.unregister('job-1');

    expect(registry.cancel('job-1')).toBe(false);
  });

  it('aborts all active controllers on cancelAll', () => {
    const registry = new RenderCancelRegistryService();
    const first = registry.register('job-1');
    const second = registry.register('job-2');

    registry.cancelAll();

    expect(first.signal.aborted).toBe(true);
    expect(second.signal.aborted).toBe(true);
  });
});
