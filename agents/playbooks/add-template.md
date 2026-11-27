# Playbook: Adding a New Video Template

This document defines the step-by-step procedure for adding a new video template to VideoAI.

## Core Architectural Invariant

Adding a new template **must not** require changes in `web/`, `api/`, or `worker/`. All modifications are strictly isolated within the `templates/` package. Once registered, the template automatically appears in the editor gallery, generates its dynamic form from the Zod schema, and becomes available for backend validation and worker rendering.

---

## Step-by-Step Guide

The example below uses `product-card` as the template identifier. Replace it with your target kebab-case ID.

### Step 1. Create the Composition Directory

Create a new directory and three files inside `templates/src/compositions/product-card/`:

- `product-card.schema.ts`
- `product-card.component.tsx`
- `product-card.template.ts`

### Step 2. Define the Zod Schema and Field Metadata (`product-card.schema.ts`)

Wrap every schema field with `withFieldMeta` so the frontend editor can automatically render the appropriate input control.

Supported `FIELD_INPUT_TYPE` values:

- `TEXT`: single-line text input
- `TEXTAREA`: multi-line text input
- `NUMBER`: numeric input (supports `min`, `max`, `step`)
- `COLOR`: HEX color picker
- `SELECT`: dropdown selector (requires an `options` array)
- `BOOLEAN`: toggle switch
- `IMAGE`: image upload slot
- `AUDIO`: audio track upload slot

Schema example:

```ts
import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const productCardSchema = z.object({
  title: withFieldMeta(z.string().trim().min(1).max(80), {
    label: 'Product Title',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: 'Smart Speaker Pro',
    group: 'Content',
    maxLength: 80,
  }),
  price: withFieldMeta(z.string().trim().min(1).max(24), {
    label: 'Price',
    inputType: FIELD_INPUT_TYPE.TEXT,
    placeholder: '$149',
    group: 'Content',
    maxLength: 24,
  }),
  imageUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Product Image',
    inputType: FIELD_INPUT_TYPE.IMAGE,
    group: 'Media',
    required: false,
  }),
  audioUrl: withFieldMeta(z.string().trim().max(2048).default(''), {
    label: 'Background Audio',
    inputType: FIELD_INPUT_TYPE.AUDIO,
    group: 'Media',
    required: false,
  }),
  audioVolume: withFieldMeta(z.number().min(0).max(1).default(0.8), {
    label: 'Audio Volume',
    inputType: FIELD_INPUT_TYPE.NUMBER,
    min: 0,
    max: 1,
    step: 0.1,
    group: 'Media',
  }),
});

export type ProductCardProps = z.infer<typeof productCardSchema>;

export const productCardDefaultProps: ProductCardProps = {
  title: 'New Product',
  price: '$99',
  imageUrl: '',
  audioUrl: '',
  audioVolume: 0.8,
};
```

### Step 3. Implement the Remotion Component (`product-card.component.tsx`)

Mandatory implementation rules:

- Use inline styles to guarantee Preview Parity between the browser player and the server worker.
- Reference fonts exclusively via `FONT_FAMILIES` (`templates/src/fonts/fonts.ts`).
- Use the shared `BackgroundAudio` component (backed by `Html5Audio`) for audio playback.
- Respect the 9:16 vertical safe area using `getSafeAreaStyle()` or `VERTICAL_SAFE_ZONE`.
- Guard all text blocks against overflow with `calculateAdaptiveFontSize` and `getLineClampStyle`.
- Keep rendering deterministic: do not perform network requests (other than rendering passed media URLs) and avoid `Math.random()` or `Date.now()`.

### Step 4. Assemble the Template Definition (`product-card.template.ts`)

```ts
import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { ProductCardComposition } from './product-card.component';
import {
  productCardDefaultProps,
  productCardSchema,
  type ProductCardProps,
} from './product-card.schema';

export const productCardTemplate: TemplateDefinition<ProductCardProps> = {
  id: 'product-card',
  version: '1.0.0',
  name: 'Product Card',
  description: 'Vertical showcase template for highlighting a product and its price.',
  category: 'Marketing',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: 150,
  accentColor: '#10B981',
  schema: productCardSchema,
  objectSchema: productCardSchema,
  defaultProps: productCardDefaultProps,
  component: ProductCardComposition,
};
```

### Step 5. Register the Template

Open `templates/src/register-templates.ts`, import the new template definition, and register it at the bottom of the file:

```ts
registerIfMissing(productCardTemplate);
```

### Step 6. Update Unit Tests

In `templates/src/tests/template-registry.test.ts`, add the new `id` to the registered templates assertion and update the expected template count. Existing `defaultProps` validation and field metadata extraction tests will automatically cover the new template.

### Step 7. Run Verification Checks

Execute the following commands from the monorepo root:

```bash
npm run build --workspace=@videoai/templates
npm test --workspace=@videoai/templates
npm run lint
```

Once the build, unit tests, and linter pass without errors, the template is ready for live preview and background rendering.
