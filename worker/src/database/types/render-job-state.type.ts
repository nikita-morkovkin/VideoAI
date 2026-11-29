import type { RenderJob } from '@videoai/database';

export type RenderJobState = Pick<RenderJob, 'id' | 'status' | 'attempts'>;
