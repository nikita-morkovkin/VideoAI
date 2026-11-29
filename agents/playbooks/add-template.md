# Playbook: Adding a New Video Template

This document defines the step-by-step procedure for adding a new video template to VideoAI.

## Core Architectural Invariant

Adding a new template **must not** require changes in `web/`, `api/`, or `worker/`. All modifications are strictly isolated within the `templates/` package. Once registered, the template automatically appears in the editor gallery, generates its dynamic form from the Zod schema, supports scene toggling and reordering, and becomes available for backend validation and worker rendering.

---

## Step-by-Step Guide

The example below uses `product-card` as the template identifier. Replace it with your target kebab-case ID.

### Step 1. Create the Composition Directory

Create a new directory and three files inside `templates/src/compositions/product-card/`:

- `product-card.schema.ts`
- `ProductCardComponent.tsx`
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
- `IMAGE`: image upload slot (supports `expectedAspectRatio`: `'square' | 'portrait' | 'landscape'`)
- `AUDIO`: audio track upload slot
- `SCENES`: scene toggle and reorder control (supports `minActiveScenes`)

Schema example:

```ts
import { z } from 'zod';
import { FIELD_INPUT_TYPE } from '../../constants/field-input.constant';
import { scenesArraySchema, type SceneItem } from '../../types/scene.types';
import { withFieldMeta } from '../../utils/with-field-meta.util';

export const PRODUCT_CARD_DEFAULT_SCENES: SceneItem[] = [
  { id: 'hero', label: '1. Hero', enabled: true, durationInFrames: 150 },
  { id: 'details', label: '2. Details', enabled: true, durationInFrames: 150 },
  { id: 'cta', label: '3. Call to Action', enabled: true, durationInFrames: 150 },
];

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
    expectedAspectRatio: 'square',
    group: 'Media',
    required: false,
  }),
  accentColor: withFieldMeta(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Use HEX color format'), {
    label: 'Accent Color',
    inputType: FIELD_INPUT_TYPE.COLOR,
    group: 'Styling',
  }),
  backgroundColor: withFieldMeta(
    z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Use HEX color format')
      .default('#18181B'),
    {
      label: 'Background Color',
      inputType: FIELD_INPUT_TYPE.COLOR,
      group: 'Styling',
    },
  ),
  scenes: withFieldMeta(scenesArraySchema.default(PRODUCT_CARD_DEFAULT_SCENES), {
    label: 'Scenes & Order',
    inputType: FIELD_INPUT_TYPE.SCENES,
    description: 'Enable, disable, and reorder scenes',
    group: 'Scenes',
    minActiveScenes: 1,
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
  accentColor: '#10B981',
  backgroundColor: '#18181B',
  scenes: PRODUCT_CARD_DEFAULT_SCENES,
  audioUrl: '',
  audioVolume: 0.8,
};
```

### Step 3. Implement the Remotion Component (`ProductCardComponent.tsx`)

Mandatory implementation rules:

- Use inline styles to guarantee Preview Parity between the browser player and the server worker.
- Render active scenes dynamically using `getEnabledScenes(props.scenes)` inside Remotion `<Series>` and `<Series.Sequence>`.
- Reference fonts exclusively via `FONT_FAMILIES` (`templates/src/fonts/fonts.ts`).
- Use the shared `BackgroundAudio` component (backed by `Html5Audio`) for audio playback.
- Respect the 9:16 vertical safe area using `getSafeAreaStyle()` or `VERTICAL_SAFE_ZONE`.
- Guard all text blocks against overflow with `calculateAdaptiveFontSize` and `getLineClampStyle`.
- Keep rendering deterministic: do not perform network requests (other than rendering passed media URLs) and avoid `Math.random()` or `Date.now()`.

### Step 4. Assemble the Template Definition (`product-card.template.ts`)

Use `calculateScenesDuration` so both the browser player and the backend render queue recalculate total video duration automatically when scenes are toggled:

```ts
import { VIDEO_PRESETS } from '@videoai/shared';
import type { TemplateDefinition } from '../../types/template.types';
import { calculateScenesDuration } from '../../utils/scene.utils';
import {
  PRODUCT_CARD_DEFAULT_SCENES,
  productCardDefaultProps,
  productCardSchema,
  type ProductCardProps,
} from './product-card.schema';
import { ProductCardComposition } from './ProductCardComponent';

const DEFAULT_DURATION = calculateScenesDuration(PRODUCT_CARD_DEFAULT_SCENES, 450);

export const productCardTemplate: TemplateDefinition<ProductCardProps> = {
  id: 'product-card',
  version: '1.0.0',
  name: 'Product Card',
  description: 'Vertical showcase template for highlighting a product and its price.',
  category: 'Marketing',
  width: VIDEO_PRESETS.VERTICAL_9_16.width,
  height: VIDEO_PRESETS.VERTICAL_9_16.height,
  fps: VIDEO_PRESETS.VERTICAL_9_16.fps,
  durationInFrames: DEFAULT_DURATION,
  accentColor: '#10B981',
  schema: productCardSchema,
  objectSchema: productCardSchema,
  defaultProps: productCardDefaultProps,
  component: ProductCardComposition,
  calculateDurationInFrames: (props) => calculateScenesDuration(props.scenes, DEFAULT_DURATION),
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
npm run build -w @videoai/templates
npm test -w @videoai/templates
npm run lint
```

Verify via `git status` that all changes remain strictly inside `templates/`.

If the application is running in Docker containers, rebuild and restart the stack so the updated `@videoai/templates` package is baked into the images:

```bash
npm run app:up
```

Once the checks pass, the new template is immediately available for live preview and background rendering.