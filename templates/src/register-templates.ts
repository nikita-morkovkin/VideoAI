import { newsFlashTemplate } from './compositions/news-flash/news-flash.template';
import { promoSpotlightTemplate } from './compositions/promo-spotlight/promo-spotlight.template';
import { quoteCardTemplate } from './compositions/quote-card/quote-card.template';
import { templateRegistry } from './registry/template-registry';
import type { TemplateDefinition } from './types/template.types';

const registerIfMissing = <TProps extends Record<string, unknown>>(
  template: TemplateDefinition<TProps>,
): void => {
  if (!templateRegistry.has(template.id)) {
    templateRegistry.register(template);
  }
};

registerIfMissing(promoSpotlightTemplate);
registerIfMissing(quoteCardTemplate);
registerIfMissing(newsFlashTemplate);
