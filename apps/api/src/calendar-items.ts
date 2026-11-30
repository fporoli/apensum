import type { Db } from './db.service';
import { modulesOf } from './modules-of';

/**
 * An entry a module adds to the Termine calendar (Events.tsx, tab Kalender), e.g. a published shift of the roster:
 * shown on its day beside the dates, a click opens the module's page (`hash`). Read only; the module keeps it.
 */
export interface CalendarItem {
  /** Stable within the module (e.g. `<userId>:<date>`); the core prefixes the module's id. */
  id: string;
  /** Whose entry it is (the caller, or one of the people picked in the calendar's filter). */
  userId: string;
  title: string;
  /** Instants (ISO, UTC); an all-day entry counts by its local day. */
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  /** A colour (#rrggbb) for its mark, or null. */
  color: string | null;
  /** The page that shows it, e.g. `#/roster?month=2026-12`. */
  hash: string;
}

/**
 * A module's entries from `from` to `to` (local days, inclusive) of these people (`userIds`: the caller, or the people
 * picked in the calendar's filter), only those the caller may see: the module checks it with its own permission object.
 */
export type CalendarItemSource = (db: Db, query: { orgId: string; callerId: string; userIds: string[]; from: string; to: string }) => Promise<CalendarItem[]>;

const SOURCES: { module: string; source: CalendarItemSource }[] = [];

/** Registers a plugin's source (ApiPlugin.calendarItems); it is asked only while its module is on. */
export function registerCalendarItems(module: string, source: CalendarItemSource): void {
  SOURCES.push({ module, source });
}

/** Every module's entries for the calendar (modules switched off left out; one that fails is logged and left out). */
export async function calendarItemsOf(db: Db, query: { orgId: string; callerId: string; userIds: string[]; from: string; to: string }): Promise<(CalendarItem & { source: string })[]> {
  if (SOURCES.length === 0 || query.userIds.length === 0) return [];
  const modules = await modulesOf(db, query.orgId);
  const out: (CalendarItem & { source: string })[] = [];
  for (const { module, source } of SOURCES) {
    if (modules[module] !== true) continue;
    try {
      for (const item of await source(db, query)) out.push({ ...item, id: `${module}:${item.id}`, source: module });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`calendarItems of ${module} failed: ${err instanceof Error ? err.message : err}`);
    }
  }
  return out.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}
