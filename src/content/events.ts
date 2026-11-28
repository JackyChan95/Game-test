import type { EventDef } from '../core/types';
import { BALANCE } from './balance';

// One event per season, in order. Each event's hue favours matching keepsakes.
export const EVENTS: EventDef[] = [
  { id: 'spring-show', season: 'spring', name: 'Spring Show', hue: 'dawn', scale: BALANCE.events.scale.spring, isFair: false },
  { id: 'summer-show', season: 'summer', name: 'Summer Show', hue: 'noon', scale: BALANCE.events.scale.summer, isFair: false },
  { id: 'harvest-show', season: 'autumn', name: 'Harvest Show', hue: 'dusk', scale: BALANCE.events.scale.autumn, isFair: false },
  { id: 'lantern-fair', season: 'winter', name: 'Lantern Fair', hue: 'night', scale: BALANCE.events.scale.winter, isFair: true },
];

export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e])) as Record<EventDef['id'], EventDef>;
