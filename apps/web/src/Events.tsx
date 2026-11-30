import { useMemo, useState } from 'react';
import {
  Alert, Box, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, LinearProgress, MenuItem,
  Paper, Stack, Switch, Tab, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import type { EventAnswer } from '@worktime3/shared/events';
import { Button } from './Button';
import { useApi } from './useApi';
import { apiRequest } from './apiRequest';
import { ApiErrorAlert } from './ApiErrorAlert';
import { errorText } from './errorText';
import { useI18n } from './i18n';
import { swissLocale } from './localeFormat';
import { PageHeader } from './components';
import { AddIcon, BlockIcon, DeleteIcon, EditIcon, EventIcon, GroupIcon, HistoryIcon, PlaceIcon } from './icons';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8001/api/v1';

export interface EventRow {
  id: string;
  seriesId: string | null;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  askResponse: boolean;
  /** Sent as a calendar invitation by e-mail. */
  mailInvite: boolean;
  cancelled: boolean;
  teams: { id: string; name: string }[];
  myAnswer: EventAnswer | null;
  myReason: string;
  invited: boolean;
  counts: { yes: number; no: number; maybe: number };
  editable: boolean;
}

interface EventsAnswer { events: EventRow[]; teams: { id: string; name: string }[]; canCreate: boolean; mailbox?: string | null }

/** A local day (yyyy-mm-dd) `n` days from today, in Swiss time. */
export function dayFromToday(n: number): string {
  const d = new Date(Date.now() + n * 86_400_000); // real time: the dates shown start today, by the calendar
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(d);
}

/** Swiss local day and time (HH:MM) of an instant. */
function local(iso: string): { day: string; time: string } {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(d),
    time: new Intl.DateTimeFormat('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' }).format(d),
  };
}

/** "Do, 3.12. · 18:30–20:00" or "Sa, 5.12. · ganztägig" in the app's language. */
export function eventWhen(e: Pick<EventRow, 'startsAt' | 'endsAt' | 'allDay'>, locale: string, allDayLabel: string): string {
  const start = local(e.startsAt);
  const day = new Date(e.startsAt).toLocaleDateString(swissLocale(locale), { timeZone: 'Europe/Zurich', weekday: 'short', day: 'numeric', month: 'numeric' });
  if (e.allDay) return `${day} · ${allDayLabel}`;
  return `${day} · ${start.time}${e.endsAt ? `–${local(e.endsAt).time}` : ''}`;
}

/**
 * Termine (module "events", events.controller.ts): the dates one is invited to, from today on (or the past ones),
 * by month; yes / maybe / no with a reason where asked; whoever may set dates (for everyone, or the teams they lead)
 * creates them, once or weekly, changes, cancels or deletes one or the rest of a series, and sees who answered.
 */
export default function Events({ orgId, authHeaders }: { orgId: string; authHeaders: () => Promise<Record<string, string>> }) {
  const { t, locale } = useI18n();
  const [past, setPast] = useState(false);
  const from = past ? dayFromToday(-92) : dayFromToday(0);
  const to = past ? dayFromToday(-1) : dayFromToday(122);
  const api = useApi<EventsAnswer>(`${API}/organizations/${orgId}/events?from=${from}&to=${to}`, authHeaders);
  const [editing, setEditing] = useState<EventRow | 'new' | null>(null);
  const [answering, setAnswering] = useState<{ event: EventRow; answer: EventAnswer } | null>(null);
  const [responsesOf, setResponsesOf] = useState<EventRow | null>(null);
  const [removing, setRemoving] = useState<{ event: EventRow; action: 'cancel' | 'delete' } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const events = api.data?.events ?? [];
  const byMonth = useMemo(() => {
    const groups = new Map<string, EventRow[]>();
    for (const e of past ? [...events].reverse() : events) {
      const key = local(e.startsAt).day.slice(0, 7);
      groups.set(key, [...(groups.get(key) ?? []), e]);
    }
    return [...groups.entries()];
  }, [events, past]);

  async function send(path: string, init: { method: 'POST' | 'PUT' | 'DELETE'; body?: unknown }): Promise<boolean> {
    setBusy(true);
    setError(null);
    const answer = await apiRequest(`${API}/organizations/${orgId}/events${path}`, { ...init, headers: await authHeaders() });
    setBusy(false);
    if (!answer.ok) {
      setError(errorText(t, answer));
      return false;
    }
    api.reload();
    return true;
  }

  async function respond(e: EventRow, answer: EventAnswer, reason = '') {
    await send(`/${e.id}/response`, { method: 'POST', body: { answer, reason } });
  }

  const month = (key: string) => new Date(`${key}-15T12:00:00Z`).toLocaleDateString(swissLocale(locale), { month: 'long', year: 'numeric' });

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <PageHeader title={t('events.title')} subtitle={t('events.subtitle')}
        end={api.data?.canCreate && <Button variant="contained" startIcon={<AddIcon fontSize="small" />} onClick={() => setEditing('new')}>{t('events.new')}</Button>} />
      <Tabs value={past ? 1 : 0} onChange={(_, v) => setPast(v === 1)}>
        <Tab icon={<EventIcon fontSize="small" />} iconPosition="start" label={t('events.upcoming')} />
        <Tab icon={<HistoryIcon fontSize="small" />} iconPosition="start" label={t('events.past')} />
      </Tabs>
      {api.error && <ApiErrorAlert error={api.error} errorRef={api.errorRef} message={t('events.error.load')} onRetry={api.reload} onClose={api.clearError} />}
      {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
      {api.loading && <LinearProgress />}
      {!api.loading && events.length === 0 && <Typography color="text.secondary">{t(past ? 'events.nonePast' : 'events.none')}</Typography>}

      {byMonth.map(([key, list]) => (
        <Box key={key} sx={{ display: 'grid', gap: 1.25 }}>
          <Typography variant="overline" color="text.secondary">{month(key)}</Typography>
          {list.map((e) => (
            <Paper key={e.id} sx={{ p: 2, display: 'grid', gap: 1, opacity: e.cancelled ? 0.65 : 1 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', flexWrap: 'wrap' }} useFlexGap>
                <Box sx={{ flex: 1, minWidth: 220 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>{eventWhen(e, locale, t('events.allDay'))}</Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, textDecoration: e.cancelled ? 'line-through' : 'none' }}>{e.title}</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', alignItems: 'center' }} useFlexGap>
                    {e.cancelled && <Chip size="small" color="error" label={t('events.cancelled')} />}
                    {e.location && <Chip size="small" variant="outlined" icon={<PlaceIcon fontSize="small" />} label={e.location} />}
                    <Chip size="small" variant="outlined" icon={<GroupIcon fontSize="small" />} label={e.teams.length ? e.teams.map((x) => x.name).join(', ') : t('events.everyone')} />
                    {e.seriesId && <Chip size="small" variant="outlined" label={t('events.weekly')} />}
                  </Stack>
                </Box>
                {e.editable && (
                  <Stack direction="row" spacing={0.5}>
                    {e.askResponse && (
                      <Button size="small" onClick={() => setResponsesOf(e)}>
                        {t('events.answers', { yes: String(e.counts.yes), maybe: String(e.counts.maybe), no: String(e.counts.no) })}
                      </Button>
                    )}
                    <Tooltip title={t('common.edit')}><IconButton size="small" onClick={() => setEditing(e)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title={t(e.cancelled ? 'events.uncancel' : 'events.cancel')}>
                      <IconButton size="small" onClick={() => (e.cancelled ? void send(`/${e.id}/cancel`, { method: 'POST', body: { undo: true } }) : setRemoving({ event: e, action: 'cancel' }))}>
                        <BlockIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t('common.delete')}><IconButton size="small" color="error" onClick={() => setRemoving({ event: e, action: 'delete' })}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                  </Stack>
                )}
              </Stack>
              {e.description && <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{e.description}</Typography>}
              {e.invited && e.askResponse && !e.cancelled && !past && (
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
                  <Button size="small" variant={e.myAnswer === 'yes' ? 'contained' : 'outlined'} color="success" disabled={busy} onClick={() => void respond(e, 'yes')}>{t('events.answer.yes')}</Button>
                  <Button size="small" variant={e.myAnswer === 'maybe' ? 'contained' : 'outlined'} color="warning" disabled={busy} onClick={() => setAnswering({ event: e, answer: 'maybe' })}>{t('events.answer.maybe')}</Button>
                  <Button size="small" variant={e.myAnswer === 'no' ? 'contained' : 'outlined'} color="error" disabled={busy} onClick={() => setAnswering({ event: e, answer: 'no' })}>{t('events.answer.no')}</Button>
                  {e.myReason && <Typography variant="caption" color="text.secondary">«{e.myReason}»</Typography>}
                </Stack>
              )}
            </Paper>
          ))}
        </Box>
      ))}

      {editing && (
        <EventDialog orgId={orgId} authHeaders={authHeaders} event={editing === 'new' ? null : editing} teams={api.data?.teams ?? []} mailbox={api.data?.mailbox ?? null}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); api.reload(); }} />
      )}
      {answering && (
        <ReasonDialog answer={answering.answer} initial={answering.event.myAnswer === answering.answer ? answering.event.myReason : ''} busy={busy}
          onClose={() => setAnswering(null)} onSave={(reason) => { const a = answering; setAnswering(null); void respond(a.event, a.answer, reason); }} />
      )}
      {responsesOf && <ResponsesDialog orgId={orgId} authHeaders={authHeaders} event={responsesOf} onClose={() => setResponsesOf(null)} />}
      {removing && (
        <Dialog open onClose={() => setRemoving(null)} maxWidth="xs" fullWidth>
          <DialogTitle>{t(removing.action === 'cancel' ? 'events.cancelTitle' : 'events.deleteTitle', { title: removing.event.title })}</DialogTitle>
          <DialogContent><Typography variant="body2">{t(removing.action === 'cancel' ? 'events.cancelHint' : 'events.deleteHint')}</Typography></DialogContent>
          <DialogActions>
            <Button onClick={() => setRemoving(null)}>{t('common.cancel')}</Button>
            {removing.event.seriesId && (
              <Button color="error" disabled={busy} onClick={() => { const r = removing; setRemoving(null); void (r.action === 'cancel'
                ? send(`/${r.event.id}/cancel`, { method: 'POST', body: { series: true } }) : send(`/${r.event.id}?series=1`, { method: 'DELETE' })); }}>
                {t('events.thisAndLater')}
              </Button>
            )}
            <Button variant="contained" color="error" disabled={busy} onClick={() => { const r = removing; setRemoving(null); void (r.action === 'cancel'
              ? send(`/${r.event.id}/cancel`, { method: 'POST', body: {} }) : send(`/${r.event.id}`, { method: 'DELETE' })); }}>
              {t(removing.event.seriesId ? 'events.onlyThis' : removing.action === 'cancel' ? 'events.cancel' : 'common.delete')}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

/** A reason for "no" or "maybe" (optional). */
function ReasonDialog({ answer, initial, busy, onClose, onSave }: { answer: EventAnswer; initial: string; busy: boolean; onClose: () => void; onSave: (reason: string) => void }) {
  const { t } = useI18n();
  const [reason, setReason] = useState(initial);
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{t(`events.answer.${answer}`)}</DialogTitle>
      <DialogContent>
        <TextField autoFocus fullWidth multiline minRows={2} label={t('events.reason')} value={reason} onChange={(e) => setReason(e.target.value)} inputProps={{ maxLength: 500 }} sx={{ mt: 1 }} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="contained" disabled={busy} onClick={() => onSave(reason.trim())}>{t('events.send')}</Button>
      </DialogActions>
    </Dialog>
  );
}

/** Who a date is for and what they answered. */
function ResponsesDialog({ orgId, authHeaders, event, onClose }: { orgId: string; authHeaders: () => Promise<Record<string, string>>; event: EventRow; onClose: () => void }) {
  const { t } = useI18n();
  const api = useApi<{ people: { userId: string; name: string; answer: EventAnswer | null; reason: string }[] }>(`${API}/organizations/${orgId}/events/${event.id}/responses`, authHeaders);
  const groups: (EventAnswer | null)[] = ['yes', 'maybe', 'no', null];
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{event.title}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        {api.loading && <LinearProgress />}
        {groups.map((g) => {
          const people = (api.data?.people ?? []).filter((p) => p.answer === g);
          return (
            <Box key={g ?? 'open'}>
              <Typography variant="subtitle2">{t(g ? `events.answer.${g}` : 'events.noAnswer')} ({people.length})</Typography>
              {people.map((p) => (
                <Typography key={p.userId} variant="body2">{p.name}{p.reason ? ` — «${p.reason}»` : ''}</Typography>
              ))}
            </Box>
          );
        })}
      </DialogContent>
      <DialogActions><Button onClick={onClose}>{t('common.close')}</Button></DialogActions>
    </Dialog>
  );
}

/** A new date (once or weekly) or a change to one occurrence. */
function EventDialog({ orgId, authHeaders, event, teams, mailbox, onClose, onSaved }: {
  orgId: string; authHeaders: () => Promise<Record<string, string>>; event: EventRow | null; teams: { id: string; name: string }[];
  /** Where invitations come from and answers go (null: no mails on this instance). */
  mailbox: string | null;
  onClose: () => void; onSaved: () => void;
}) {
  const { t } = useI18n();
  const start = event ? local(event.startsAt) : { day: dayFromToday(1), time: '18:00' };
  const [form, setForm] = useState({
    title: event?.title ?? '', description: event?.description ?? '', location: event?.location ?? '',
    date: start.day, start: event?.allDay ? '18:00' : start.time, end: event?.endsAt && !event.allDay ? local(event.endsAt).time : '',
    allDay: event?.allDay ?? false, teamIds: event?.teams.map((x) => x.id) ?? [], askResponse: event?.askResponse ?? true,
    weekly: false, repeatUntil: '', mailInvite: event ? event.mailInvite : !!mailbox,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  async function save() {
    setBusy(true);
    setError(null);
    const body = { ...form, repeatUntil: !event && form.weekly ? form.repeatUntil : '' };
    const answer = await apiRequest(`${API}/organizations/${orgId}/events${event ? `/${event.id}` : ''}`, { method: event ? 'PUT' : 'POST', body, headers: await authHeaders() });
    setBusy(false);
    if (!answer.ok) {
      const key = `events.error.${answer.error}`;
      setError(t(key) === key ? errorText(t, answer) : t(key));
      return;
    }
    onSaved();
  }

  return (
    <Dialog open onClose={() => !busy && onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>{t(event ? 'events.editTitle' : 'events.new')}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
        {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
        <TextField autoFocus required label={t('events.field.title')} value={form.title} onChange={(e) => set({ title: e.target.value })} inputProps={{ maxLength: 200 }} />
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
          <TextField type="date" required label={t('events.field.date')} value={form.date} onChange={(e) => set({ date: e.target.value })} InputLabelProps={{ shrink: true }} />
          {!form.allDay && <TextField type="time" label={t('events.field.start')} value={form.start} onChange={(e) => set({ start: e.target.value })} InputLabelProps={{ shrink: true }} />}
          {!form.allDay && <TextField type="time" label={t('events.field.end')} value={form.end} onChange={(e) => set({ end: e.target.value })} InputLabelProps={{ shrink: true }} />}
          <FormControlLabel control={<Switch checked={form.allDay} onChange={(e) => set({ allDay: e.target.checked })} />} label={t('events.allDay')} />
        </Stack>
        <TextField label={t('events.field.location')} value={form.location} onChange={(e) => set({ location: e.target.value })} inputProps={{ maxLength: 300 }} />
        <TextField select SelectProps={{ multiple: true, renderValue: (v) => ((v as string[]).length ? (v as string[]).map((id) => teams.find((x) => x.id === id)?.name ?? id).join(', ') : t('events.everyone')), displayEmpty: true }}
          label={t('events.field.teams')} value={form.teamIds} onChange={(e) => set({ teamIds: e.target.value as unknown as string[] })} InputLabelProps={{ shrink: true }}
          helperText={t('events.field.teamsHint')}>
          {teams.map((x) => <MenuItem key={x.id} value={x.id}><Checkbox size="small" checked={form.teamIds.includes(x.id)} />{x.name}</MenuItem>)}
        </TextField>
        <TextField multiline minRows={3} label={t('events.field.description')} value={form.description} onChange={(e) => set({ description: e.target.value })} inputProps={{ maxLength: 4000 }} />
        <FormControlLabel control={<Switch checked={form.askResponse} onChange={(e) => set({ askResponse: e.target.checked })} />} label={t('events.field.askResponse')} />
        {mailbox && (
          <Box>
            <FormControlLabel control={<Switch checked={form.mailInvite} onChange={(e) => set({ mailInvite: e.target.checked })} />} label={t('events.field.mailInvite')} />
            {form.mailInvite && <Typography variant="body2" color="text.secondary" sx={{ ml: 6 }}>{t('events.field.mailInviteHint', { mailbox })}</Typography>}
          </Box>
        )}
        {!event && (
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
            <FormControlLabel control={<Switch checked={form.weekly} onChange={(e) => set({ weekly: e.target.checked })} />} label={t('events.field.weekly')} />
            {form.weekly && <TextField type="date" label={t('events.field.until')} value={form.repeatUntil} onChange={(e) => set({ repeatUntil: e.target.value })} InputLabelProps={{ shrink: true }} />}
          </Stack>
        )}
        {event?.seriesId && <Typography variant="caption" color="text.secondary">{t('events.editOneHint')}</Typography>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>{t('common.cancel')}</Button>
        <Button variant="contained" onClick={() => void save()} disabled={busy || !form.title.trim() || !form.date || (form.weekly && !form.repeatUntil)}>{t('common.save')}</Button>
      </DialogActions>
    </Dialog>
  );
}
