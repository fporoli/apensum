import { grantedScopes } from '@worktime3/shared/permissions';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Box,
  Chip,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { Button } from './Button';
import { BarChart } from '@mui/x-charts/BarChart';
import { bucket, minutes, periodRange, shiftPeriod, startOfWeek, todayDate, type Entry } from './aggregate';
import BalanceOverview from './BalanceOverview';
import { useI18n } from './i18n';
import { formatDurationMinutes, formatLocaleDateTime, formatSignedMinutes, swissLocale } from './localeFormat';
import { formatDays } from './BalancesPanel';
import { ConfirmDialog, PageHeader, TableEmptyRow } from './components';
import SetupChecklist from './SetupChecklist';
import NewsHomeCard from './NewsHomeCard';
import { HomeCards } from './HomeCards';
import EventsHomeCard from './EventsHomeCard';
import { ReviewQueue } from './BasicDataPanel';
import { errorText } from './errorText';
import {
  AccountBalanceWalletIcon,
  BeachAccessIcon,
  CalendarMonthIcon,
  CheckCircleIcon,
  PlayArrowIcon,
  ScheduleIcon,
  StopIcon,
  TimerIcon,
} from './icons';

export { BasicDataPanel, sectionKeys } from './BasicDataPanel';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8001/api/v1';

interface WorkSession {
  id: string;
  check_in: string;
  check_out: string | null;
}

interface Balance {
  /** Closed months plus adjustments. */
  overtimeMinutes: number;
  /** Days before today in months not closed yet. */
  pendingOvertimeMinutes: number;
  vacationDays: number;
}

interface TimesheetPeriod {
  id: string;
  period_start: string;
  status: 'open' | 'submitted' | 'approved' | 'rejected';
}

interface ActionItemSummary {
  id: string;
  definition_name: string;
  source: string | null;
}

/** The permission object of each core quick action's page. */
const SECTION_OBJECTS: Record<string, string> = { time: 'nav.time', absences: 'nav.absences', timesheet: 'nav.timesheet' };

export interface HomeProps {
  orgId: string;
  userId: string;
  displayName: string;
  canManage: boolean;
  isHrOrAdmin: boolean;
  authHeaders: () => Promise<Record<string, string>>;
  /** Opens a page by its section id. */
  onNavigate: (section: string) => void;
  /** The plugins' quick actions the person may use (PluginPage.homeAction), labels translated. */
  pluginActions?: { section: string; label: string; icon: ReactNode; after?: string }[];
  /** The person's permission ids here (null: not loaded yet, everything shown); a module off removes its own. */
  permissions?: Set<string> | null;
  onWorkTimeChanged?: () => void;
  onReviewResolved?: () => void;
}

const TIMESHEET_COLOR: Record<TimesheetPeriod['status'], 'default' | 'warning' | 'success' | 'error'> = {
  open: 'default',
  submitted: 'warning',
  approved: 'success',
  rejected: 'error',
};

export default function Home({
  orgId,
  userId,
  displayName,
  canManage,
  isHrOrAdmin,
  authHeaders,
  onNavigate,
  pluginActions = [],
  permissions = null,
  onWorkTimeChanged,
  onReviewResolved,
}: HomeProps) {
  const { t, locale } = useI18n();
  // What the organization has switched on and the person may see (a module off removes its permissions): the parts
  // of this page for work time, project time, absences, balances, the timesheet and flows show only then.
  // `edit` grants count for `see` (grantedScopes).
  const sees = useCallback((object: string) => !permissions || grantedScopes(permissions, object, 'see').size > 0, [permissions]);

  const quickActions = useMemo(() => {
    const list: { section: string; label: string; icon: ReactNode }[] = [
      { section: 'time', label: t('dashboard.logTime'), icon: <ScheduleIcon fontSize="small" /> },
      { section: 'absences', label: t('dashboard.requestAbsence'), icon: <BeachAccessIcon fontSize="small" /> },
      { section: 'timesheet', label: t('dashboard.openTimesheet'), icon: <CalendarMonthIcon fontSize="small" /> },
    ];
    const core = list.filter((a) => sees(SECTION_OBJECTS[a.section] ?? ''));
    for (const a of pluginActions) {
      const at = a.after ? core.findIndex((x) => x.section === a.after) : -1;
      core.splice(at >= 0 ? at + 1 : core.length, 0, a);
    }
    return core;
  }, [t, pluginActions, sees]);
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Checking out after more than 16 hours (usually a forgotten check-out) is confirmed first.
  const [longCheckOut, setLongCheckOut] = useState<string | null>(null);
  const [status, setStatus] = useState<WorkSession | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [weekEntries, setWeekEntries] = useState<Entry[]>([]);
  const [timesheetStatus, setTimesheetStatus] = useState<TimesheetPeriod['status']>('open');
  const [approvalsCount, setApprovalsCount] = useState<number>(0);
  const [now, setNow] = useState(() => Date.now());
  const [clockBusy, setClockBusy] = useState(false);
  const [timeRecorded, setTimeRecorded] = useState(true);

  const today = todayDate();
  const currentMonthStart = `${today.slice(0, 7)}-01`;
  const weekStart = startOfWeek(today);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    const headers = await authHeaders();
    const { from, to } = periodRange('week', today);
    try {
      const requests: Promise<Response>[] = [
        fetch(`${API}/work-time/status`, { headers }),
        fetch(`${API}/organizations/${orgId}/balances`, { headers }),
        fetch(`${API}/organizations/${orgId}/project-time?userId=${userId}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, { headers }),
        fetch(`${API}/organizations/${orgId}/timesheet-periods?userId=${userId}`, { headers }),
      ];
      if (canManage) {
        requests.push(fetch(`${API}/workflows/assigned-to-me`, { headers }));
      }
      const responses = await Promise.all(requests);
      const [statusData, balanceData, entriesData, periodsData, workflowsData] = await Promise.all(
        responses.map((r) => r.json().catch(() => null)),
      );
      setStatus(statusData && statusData.check_in ? statusData : null);
      setTimeRecorded(balanceData?.timeRecorded !== false);
      setBalance(
        balanceData && typeof balanceData.overtimeMinutes === 'number'
          ? { overtimeMinutes: balanceData.overtimeMinutes, pendingOvertimeMinutes: balanceData.pendingOvertimeMinutes ?? 0, vacationDays: balanceData.vacationDays ?? 0 }
          : null,
      );
      setWeekEntries(Array.isArray(entriesData?.entries) ? entriesData.entries : []);
      if (Array.isArray(periodsData)) {
        const cur = periodsData.find((p: TimesheetPeriod) => p.period_start === currentMonthStart);
        setTimesheetStatus(cur?.status ?? 'open');
      }
      if (canManage && Array.isArray(workflowsData)) {
        setApprovalsCount((workflowsData as ActionItemSummary[]).length);
      } else {
        setApprovalsCount(0);
      }
    } catch {
      /* offline fallback */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId, userId, canManage]);

  const checkedIn = !!status && !status.check_out;
  useEffect(() => {
    if (!checkedIn) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [checkedIn]);

  async function toggleClock(acknowledgeLongSession = false) {
    setClockBusy(true);
    setError(null);
    try {
      const headers = { 'Content-Type': 'application/json', ...(await authHeaders()) };
      const res = checkedIn
        ? await fetch(`${API}/work-time/check-out`, { method: 'POST', headers, body: JSON.stringify({ acknowledgeLongSession }) })
        : await fetch(`${API}/organizations/${orgId}/work-time/check-in`, { method: 'POST', headers, body: JSON.stringify({}) });
      const data = await res.json();
      if (data.error === 'long-session-confirm') {
        const minutes = Math.round((Date.now() - new Date(data.checkIn).getTime()) / 60000);
        setLongCheckOut(t('workTime.longCheckOut', { since: formatLocaleDateTime(data.checkIn, locale), duration: formatDurationMinutes(minutes) }));
        return;
      }
      if (!data.ok) {
        setError(t(checkedIn ? 'workTime.checkOutFailed' : 'workTime.checkInFailed', { error: errorText(t, data) }));
        return;
      }
      await loadDashboard();
      onWorkTimeChanged?.();
    } catch {
      setError(t('common.cannotReachApi'));
    } finally {
      setClockBusy(false);
    }
  }

  const elapsedMinutes = checkedIn ? Math.max(0, Math.round((now - new Date(status!.check_in).getTime()) / 60000)) : 0;
  const totalWeekMinutes = weekEntries.reduce((sum, e) => sum + minutes(e), 0);

  const weekChartData = useMemo(() => {
    const byDay = new Map(bucket(weekEntries, 'daily').map((r) => [r.label, r.minutes]));
    const days: { day: string; hours: number }[] = [];
    for (let i = 0; i < 7; i += 1) {
      const dStr = shiftPeriod('day', weekStart, i);
      const [y, m, d] = dStr.split('-').map(Number);
      const label = new Date(y, m - 1, d).toLocaleDateString(swissLocale(locale), { weekday: 'short' });
      const mins = byDay.get(dStr) ?? 0;
      days.push({ day: label, hours: Math.round((mins / 60) * 100) / 100 });
    }
    return days;
  }, [weekEntries, weekStart, locale]);

  const recentEntries = useMemo(
    () => [...weekEntries].sort((a, b) => (a.start_time < b.start_time ? 1 : -1)).slice(0, 5),
    [weekEntries],
  );

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle', { name: displayName })}
        end={sees('nav.workTime') && (timeRecorded || checkedIn) &&
          <Button
            variant="contained"
            color={checkedIn ? 'warning' : 'success'}
            disabled={clockBusy}
            startIcon={checkedIn ? <StopIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
            onClick={() => void toggleClock()}
          >
            {checkedIn ? `${t('workTime.checkOut')} (${formatDurationMinutes(elapsedMinutes)})` : t('workTime.checkIn')}
          </Button>
        }
      />

      <SetupChecklist orgId={orgId} authHeaders={authHeaders} />
      <NewsHomeCard orgId={orgId} authHeaders={authHeaders} />
      {sees('nav.events') && <EventsHomeCard orgId={orgId} authHeaders={authHeaders} onNavigate={onNavigate} />}
      <HomeCards orgId={orgId} userId={userId} authHeaders={authHeaders} navigate={onNavigate} sees={sees} />

      {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
      {loading && <LinearProgress />}

      {/* Quick Actions: the core's, with the plugins' put in after the action they name. */}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {quickActions.map((a) => (
          <Button
            key={a.section}
            size="small"
            variant="outlined"
            startIcon={a.icon}
            onClick={() => onNavigate(a.section)}
            sx={{
              borderRadius: 6,
              px: 1.5,
              bgcolor: 'background.paper',
              borderColor: 'divider',
              color: 'text.primary',
              fontWeight: 500,
              '&:hover': { bgcolor: (th) => alpha(th.palette.primary.main, 0.05), borderColor: 'primary.main' },
            }}
          >
            {a.label}
          </Button>
        ))}
      </Box>

      {/* KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 2,
        }}
      >
        {sees('nav.workTime') && (
        <Paper
          elevation={1}
          sx={{
            p: 2.25,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRadius: 2,
            transition: 'all 0.18s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              borderColor: 'primary.main',
              boxShadow: (th) =>
                th.palette.mode === 'dark'
                  ? '0 6px 20px rgba(0,0,0,0.5)'
                  : '0 6px 16px -2px rgba(16,24,40,0.08), 0 2px 6px -1px rgba(16,24,40,0.04)',
            },
          }}
          onClick={() => onNavigate('workTime')}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {t('dashboard.attendance')}
            </Typography>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: checkedIn ? alpha('#10b981', 0.14) : (th) => alpha(th.palette.text.secondary, 0.08),
                color: checkedIn ? '#059669' : 'text.secondary',
              }}
            >
              <TimerIcon fontSize="small" />
            </Box>
          </Box>
          <Box sx={{ my: 1.25 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {checkedIn && (
                <Box
                  sx={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    bgcolor: '#10b981',
                    boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.25)',
                    animation: 'pulse 2s infinite ease-in-out',
                    '@keyframes pulse': {
                      '0%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(16, 185, 129, 0.6)' },
                      '70%': { transform: 'scale(1)', boxShadow: '0 0 0 6px rgba(16, 185, 129, 0)' },
                      '100%': { transform: 'scale(0.95)', boxShadow: '0 0 0 0 rgba(16, 185, 129, 0)' },
                    },
                  }}
                />
              )}
              <Typography variant="h5" sx={{ fontWeight: 700, color: checkedIn ? 'success.main' : 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
                {checkedIn ? formatDurationMinutes(elapsedMinutes) : timeRecorded ? t('dashboard.checkedOut') : '—'}
              </Typography>
            </Box>
          </Box>
          <Typography variant="caption" color="text.secondary">
            {checkedIn ? t('dashboard.checkedIn') : timeRecorded ? t('workTime.checkIn') : t('timesheet.status.not_recorded')}
          </Typography>
        </Paper>
        )}

        {sees('nav.time') && (
        <Paper
          elevation={1}
          sx={{
            p: 2.25,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRadius: 2,
            transition: 'all 0.18s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              borderColor: 'primary.main',
              boxShadow: (th) =>
                th.palette.mode === 'dark'
                  ? '0 6px 20px rgba(0,0,0,0.5)'
                  : '0 6px 16px -2px rgba(16,24,40,0.08), 0 2px 6px -1px rgba(16,24,40,0.04)',
            },
          }}
          onClick={() => onNavigate('time')}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {t('dashboard.weekHours')}
            </Typography>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha('#3b82f6', 0.12),
                color: '#2563eb',
              }}
            >
              <ScheduleIcon fontSize="small" />
            </Box>
          </Box>
          <Box sx={{ my: 1.25 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {formatDurationMinutes(totalWeekMinutes)}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            {weekEntries.length} {t('time.entries').toLowerCase()}
          </Typography>
        </Paper>
        )}

        {sees('nav.balances') && (
        <Paper
          elevation={1}
          sx={{
            p: 2.25,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRadius: 2,
            transition: 'all 0.18s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              borderColor: 'primary.main',
              boxShadow: (th) =>
                th.palette.mode === 'dark'
                  ? '0 6px 20px rgba(0,0,0,0.5)'
                  : '0 6px 16px -2px rgba(16,24,40,0.08), 0 2px 6px -1px rgba(16,24,40,0.04)',
            },
          }}
          onClick={() => onNavigate('workTime')}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {t('dashboard.overtime')}
            </Typography>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha('#8b5cf6', 0.12),
                color: '#7c3aed',
              }}
            >
              <AccountBalanceWalletIcon fontSize="small" />
            </Box>
          </Box>
          <Box sx={{ my: 1.25 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: balance && balance.overtimeMinutes + balance.pendingOvertimeMinutes < 0 ? 'error.main' : 'success.main',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {balance ? formatSignedMinutes(balance.overtimeMinutes + balance.pendingOvertimeMinutes) : '—'}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">{t('balances.type.overtime')}</Typography>
        </Paper>
        )}

        {sees('nav.absences') && (
        <Paper
          elevation={1}
          sx={{
            p: 2.25,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRadius: 2,
            transition: 'all 0.18s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              borderColor: 'primary.main',
              boxShadow: (th) =>
                th.palette.mode === 'dark'
                  ? '0 6px 20px rgba(0,0,0,0.5)'
                  : '0 6px 16px -2px rgba(16,24,40,0.08), 0 2px 6px -1px rgba(16,24,40,0.04)',
            },
          }}
          onClick={() => onNavigate('absences')}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {t('dashboard.vacation')}
            </Typography>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha('#f59e0b', 0.12),
                color: '#d97706',
              }}
            >
              <BeachAccessIcon fontSize="small" />
            </Box>
          </Box>
          <Box sx={{ my: 1.25 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {balance ? t('balances.days', { value: formatDays(balance.vacationDays, locale) }) : '—'}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">{t('balances.type.vacation')}</Typography>
        </Paper>
        )}
      </Box>

      {/* Main grid: Weekly Hours Chart + Action Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        {sees('nav.time') && <Box sx={{ display: 'grid', gap: 2 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>{t('dashboard.weeklyChart')}</Typography>
            <BarChart
              height={220}
              dataset={weekChartData}
              xAxis={[{ scaleType: 'band', dataKey: 'day' }]}
              yAxis={[{ min: 0, max: weekChartData.some((d) => d.hours > 0) ? undefined : 8 }]}
              series={[{ dataKey: 'hours', color: theme.palette.primary.main, valueFormatter: (v) => (v == null ? '' : `${v}h`) }]}
              margin={{ top: 16, right: 16, bottom: 28, left: 40 }}
            />
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{t('dashboard.recentEntries')}</Typography>
              <Button size="small" onClick={() => onNavigate('time')}>{t('notifications.viewAction')}</Button>
            </Box>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('time.date')}</TableCell>
                    <TableCell>{t('time.project')}</TableCell>
                    <TableCell>{t('time.comment')}</TableCell>
                    <TableCell align="right">{t('approvals.duration')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentEntries.map((e) => (
                    <TableRow key={e.id} hover>
                      <TableCell>{new Date(e.start_time).toLocaleDateString(swissLocale(locale))}</TableCell>
                      <TableCell>{e.project_name ?? '—'}</TableCell>
                      <TableCell>{e.comment || '—'}</TableCell>
                      <TableCell align="right">{formatDurationMinutes(minutes(e))}</TableCell>
                    </TableRow>
                  ))}
                  {recentEntries.length === 0 && (
                    <TableEmptyRow colSpan={4} icon={<ScheduleIcon fontSize="inherit" />} title={t('time.noEntries')} />
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>}

        <Box sx={{ display: 'grid', gap: 2 }}>
          {sees('nav.balances') && <BalanceOverview orgId={orgId} authHeaders={authHeaders} refreshKey={status?.check_out ?? status?.check_in} layout="column" />}
          {sees('nav.timesheet') && (
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>{t('dashboard.currentTimesheet')}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Box>
                <Typography variant="body2" color="text.secondary">{currentMonthStart.slice(0, 7)}</Typography>
                <Chip
                  label={t(!timeRecorded && timesheetStatus === 'open' ? 'timesheet.status.not_recorded' : `timesheet.status.${timesheetStatus}`)}
                  color={TIMESHEET_COLOR[timesheetStatus]}
                  size="small"
                  sx={{ mt: 0.75 }}
                />
              </Box>
              <Button size="small" variant="outlined" onClick={() => onNavigate('timesheet')}>
                {t('dashboard.openTimesheet')}
              </Button>
            </Box>
          </Paper>
          )}

          {canManage && sees('nav.flows') && (
            <Paper sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CheckCircleIcon fontSize="small" color={approvalsCount > 0 ? 'warning' : 'success'} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {t('dashboard.pendingApprovals', { count: approvalsCount })}
                </Typography>
              </Box>
              <Button size="small" variant="contained" onClick={() => onNavigate('flows')}>
                {t('dashboard.openApprovals')}
              </Button>
            </Paper>
          )}

          {isHrOrAdmin && (
            <ReviewQueue orgId={orgId} authHeaders={authHeaders} onResolved={onReviewResolved} />
          )}
        </Box>
      </Box>

      <ConfirmDialog
        open={!!longCheckOut}
        title={t('workTime.longTitle')}
        message={longCheckOut ?? ''}
        confirmLabel={t('workTime.checkOutAnyway')}
        cancelLabel={t('common.cancel')}
        confirmColor="warning"
        onClose={() => setLongCheckOut(null)}
        onConfirm={() => toggleClock(true)}
      />
    </Box>
  );
}
