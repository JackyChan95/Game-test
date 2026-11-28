import { PLANT_BY_ID } from '../../content/plants';
import { STR } from '../../content/strings';
import type { Knack } from '../../core/types';

export function knackText(k: Knack): string {
  const K = STR.keepsake.knacks;
  switch (k.type) {
    case 'plantMult':
      return K.plantMult(PLANT_BY_ID[k.plantId]?.name ?? k.plantId, k.x);
    case 'neighborGrowth':
      return K.neighborGrowth(k.pct);
    case 'perHue':
      return K.perHue(k.charm, STR.hues[k.hue]);
    case 'eventPebbles':
      return K.eventPebbles(k.pct, STR.hues[k.hue]);
    case 'tendMult':
      return K.tendMult(k.pct);
    case 'petalMult':
      return K.petalMult(k.pct);
    case 'stampMult':
      return K.stampMult(k.pct);
    case 'offlineRate':
      return K.offlineRate(k.pct);
    case 'offlineCapHours':
      return K.offlineCapHours(k.hours);
  }
}
