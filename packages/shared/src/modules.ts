// Optional modules an organization can switch on or off (Organization settings -> Modules).
//
// A module is a feature area with its own navbar entries. Switching it off hides those entries
// and removes their permissions for everyone in the organization (the API's `permissionIdsOf`
// drops them), so every endpoint gated by those permissions refuses too. The setting lives in
// `organizations.settings.modules` as `{ "<id>": true|false }`; a module missing there takes
// its default, so new modules reach existing organizations without a migration.
//
// Keep this file erasable TypeScript (no enums, no imports) so Node tests can load it directly.

export interface ModuleDefinition {
  id: string;
  /** i18n key of the module's name; the description is `<caption>.description`. */
  caption: string;
  /** Enabled when the organization has not chosen. */
  defaultEnabled: boolean;
  /** Permission objects (packages/shared/src/permissions.ts) that belong to the module. */
  objects: readonly string[];
  /**
   * A licensed (paid) module: it runs only while the organization has a valid license (given by the
   * instance's operator on the server) and has switched it on.
   */
  licensed?: boolean;
}

/** The core's modules, then the plugins' (registerModule). */
export const MODULES: ModuleDefinition[] = [
  // Requests: tickets to one's line manager or a department (HR, ...), with a message thread.
  { id: 'flows', caption: 'modules.flows', defaultEnabled: true, objects: ['nav.flows'] },
  // Reports: project hours, attendance and overtime, absences, with filters, chart and export.
  { id: 'reports', caption: 'modules.reports', defaultEnabled: true, objects: ['nav.reports'] },
  // News: posts by admin or HR to the organization or some departments, with optional read confirmation.
  { id: 'news', caption: 'modules.news', defaultEnabled: true, objects: ['nav.news'] },
];

/**
 * Adds a plugin's module (its package.json `apensum.module`): the API's plugin loader and the web
 * app's plugin registry call it once at startup, before anything reads MODULES. Registering an id
 * again replaces it (tests, hot reload).
 */
export function registerModule(def: ModuleDefinition): void {
  if (!def || typeof def.id !== 'string' || !/^[a-z][a-zA-Z0-9]*$/.test(def.id)) throw new Error(`invalid module id: ${String(def?.id)}`);
  if (typeof def.caption !== 'string' || typeof def.defaultEnabled !== 'boolean' || !Array.isArray(def.objects)) {
    throw new Error(`invalid module definition: ${def.id}`);
  }
  if (def.licensed !== undefined && typeof def.licensed !== 'boolean') throw new Error(`invalid module definition: ${def.id}`);
  if (def.licensed && def.defaultEnabled) throw new Error(`a licensed module is off by default: ${def.id}`);
  const at = MODULES.findIndex((m) => m.id === def.id);
  const copy: ModuleDefinition = { id: def.id, caption: def.caption, defaultEnabled: def.defaultEnabled, objects: [...def.objects] };
  if (def.licensed) copy.licensed = true;
  if (at >= 0) MODULES[at] = copy;
  else MODULES.push(copy);
}

export type ModuleSettings = Record<string, boolean>;

/**
 * Every module's state for an organization's `settings.modules` value (anything else = defaults).
 * `licenses`: the ids of its valid licenses; a licensed module without one is off, whatever is stored.
 */
export function resolveModules(stored: unknown, licenses?: unknown, lapsed?: unknown): ModuleSettings {
  const chosen = stored && typeof stored === 'object' && !Array.isArray(stored) ? (stored as Record<string, unknown>) : {};
  const out: ModuleSettings = {};
  const held = Array.isArray(licenses) ? licenses : [];
  const ended = Array.isArray(lapsed) ? lapsed : [];
  for (const m of MODULES) {
    const on = typeof chosen[m.id] === 'boolean' ? (chosen[m.id] as boolean) : m.defaultEnabled;
    // A module whose license ended stays on, read only (readOnlyModules), until it is ordered or switched off.
    out[m.id] = on && (!m.licensed || held.includes(m.id) || ended.includes(m.id));
  }
  return out;
}

/**
 * The licensed modules switched on whose license (or trial) ended (`lapsed`: a license row whose last day passed)
 * and that hold no valid one: read only, so nothing entered is lost or hidden (withReadOnlyModules).
 */
export function readOnlyModules(stored: unknown, licenses?: unknown, lapsed?: unknown): string[] {
  const chosen = stored && typeof stored === 'object' && !Array.isArray(stored) ? (stored as Record<string, unknown>) : {};
  const held = Array.isArray(licenses) ? licenses : [];
  const ended = Array.isArray(lapsed) ? lapsed : [];
  return MODULES.filter((m) => {
    const on = typeof chosen[m.id] === 'boolean' ? (chosen[m.id] as boolean) : m.defaultEnabled;
    return on && m.licensed && !held.includes(m.id) && ended.includes(m.id);
  }).map((m) => m.id);
}

/** Validates a modules patch: known ids with boolean values. */
export function validateModules(body: unknown): { ok: true; modules: ModuleSettings } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'invalid-modules' };
  const out: ModuleSettings = {};
  for (const [id, value] of Object.entries(body as Record<string, unknown>)) {
    if (!MODULES.some((m) => m.id === id)) return { ok: false, error: 'unknown-module' };
    if (typeof value !== 'boolean') return { ok: false, error: 'invalid-modules' };
    out[id] = value;
  }
  return { ok: true, modules: out };
}

/** The licensed modules a patch switches (on only with a license). */
export function licensedIn(patch: ModuleSettings): string[] {
  return Object.keys(patch).filter((id) => MODULES.some((m) => m.id === id && m.licensed));
}

/** Permission objects of the modules switched off. */
export function disabledObjects(modules: ModuleSettings): Set<string> {
  const out = new Set<string>();
  for (const m of MODULES) if (modules[m.id] === false) for (const o of m.objects) out.add(o);
  return out;
}

/**
 * `ids` with the read-only modules' objects seen only: every `edit` grant on them becomes `see` in its scope (so who
 * edited still sees what they saw), every write refuses.
 */
export function withReadOnlyModules(ids: Set<string>, readOnly: readonly string[]): Set<string> {
  if (readOnly.length === 0) return ids;
  const objects = new Set(MODULES.filter((m) => readOnly.includes(m.id)).flatMap((m) => m.objects));
  const out = new Set<string>();
  for (const id of ids) {
    const [object, action, scope] = id.split(':');
    if (objects.has(object) && action === 'edit') out.add(`${object}:see:${scope}`);
    else out.add(id);
  }
  return out;
}

/** `ids` without the permissions of switched-off modules. */
export function withoutDisabledModules(ids: Set<string>, modules: ModuleSettings): Set<string> {
  const off = disabledObjects(modules);
  if (off.size === 0) return ids;
  return new Set([...ids].filter((id) => !off.has(id.split(':')[0])));
}
