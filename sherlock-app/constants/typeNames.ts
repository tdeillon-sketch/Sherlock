// The nine type names without their article, for tight places (the Duo
// wheels, the Enneagram circle).
import type { Locale } from '../i18n';

const NAMES: Record<Locale, string[]> = {
  fr: ['Perfectionniste', 'Altruiste', 'Battant', 'Romantique', 'Observateur', 'Loyaliste', 'Épicurien', 'Chef', 'Médiateur'],
  en: ['Reformer', 'Helper', 'Achiever', 'Individualist', 'Investigator', 'Loyalist', 'Enthusiast', 'Challenger', 'Peacemaker'],
};

export const shortTypeName = (type: number, locale: Locale): string => NAMES[locale][type - 1] ?? '';
