import { coursePromoTemplate } from './compositions/course-promo/course-promo.template';
import { liveAnnouncementTemplate } from './compositions/live-announcement/live-announcement.template';
import { specialOfferTemplate } from './compositions/special-offer/special-offer.template';
import { studentCaseTemplate } from './compositions/student-case/student-case.template';
import { templateRegistry } from './registry/template-registry';
import type { TemplateDefinition } from './types/template.types';

const registerIfMissing = <TProps extends Record<string, unknown>>(
  template: TemplateDefinition<TProps>,
): void => {
  if (!templateRegistry.has(template.id)) {
    templateRegistry.register(template);
  }
};

registerIfMissing(liveAnnouncementTemplate);
registerIfMissing(coursePromoTemplate);
registerIfMissing(studentCaseTemplate);
registerIfMissing(specialOfferTemplate);
