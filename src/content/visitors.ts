import type { Banter } from '../core/types';

/** Used in share codes when no names are set in Settings. */
export const VISITOR_DEFAULTS = { name: 'A grower', glasshouse: 'a glasshouse' };

/** Lines for visiting growers imported from share codes. */
export const VISITOR_BANTER: Banter = {
  above: [
    'Long way to come for a lantern contest. Worth it.',
    'Back home they will not believe I placed here.',
    'Your harbor is lovely. Your competition is fierce.',
  ],
  below: [
    'I came all this way to lose to you. Fair enough.',
    'Lovely town. Lovelier lantern. Yours, I mean.',
    'I will tell everyone at home about your glasshouse.',
  ],
};
