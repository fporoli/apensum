import { Fragment, useState } from 'react';
import { Box, Chip, CircularProgress, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Button } from './Button';
import { PageHeader } from './components';
import { CustomerCards } from './CustomerCards';
import { CustomerDialog, customerErrorText, type Customer } from './CustomerDialog';
import { useTermT } from './customerTerm';
import { formatDurationMinutes } from './localeFormat';
import { SectionPaper } from './SettingsSection';
import { useApi } from './useApi';
import { ApiErrorAlert } from './ApiErrorAlert';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8001/api/v1';

interface Minutes { month: number; year: number; total: number }
interface OverviewSub { id: string; name: string; reference: string | null; contactName: string | null; minutes: Minutes }
interface OverviewProject {
  id: string; name: string; type: string; reference: string | null; contactName: string | null; ownerName: string | null;
  minutes: Minutes; subprojects: OverviewSub[];
}
interface Overview { customer: Customer; editable: boolean; projects: OverviewProject[]; minutes: Minutes }

/**
 * One customer's overview (the Customers page with `?id=`): address and contact people, its projects and subprojects
 * with the time booked on them (all people together), and the modules' cards (CustomerCards: Billing's invoices and
 * what is still to bill, the cases for it), each shown only to whoever may see its module's data.
 */
export default function CustomerOverview({ orgId, authHeaders, customerId, onBack }: {
  orgId: string; authHeaders: () => Promise<Record<string, string>>; customerId: string; onBack: () => void;
}) {
  const t = useTermT();
  const [editing, setEditing] = useState(false);
  const { data, error, errorRef, loading, reload, clearError } = useApi<Overview>(`${API}/organizations/${orgId}/customers/${customerId}/overview`, authHeaders);
  const hours = (m: number) => (m ? formatDurationMinutes(m) : '—');
  const c = data?.customer;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <PageHeader title={c?.name ?? t('customers.overview.title')} subtitle={c ? [[c.street, c.houseNumber].filter(Boolean).join(' '), [c.zip, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', ') : undefined}
        end={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={onBack}>{t('customers.overview.back')}</Button>
            {data?.editable && c && <Button variant="contained" onClick={() => setEditing(true)}>{t('customers.overview.edit')}</Button>}
          </Stack>
        } />
      <ApiErrorAlert error={error} errorRef={errorRef} message={error ? customerErrorText(t, error) : undefined} onRetry={() => void reload()} onClose={clearError} sx={{ mb: 2 }} />
      {loading && !data && <CircularProgress size={24} />}
      {c && data && (
        <Box sx={{ display: 'grid', gap: 2 }}>
          <SectionPaper title={t('customers.overview.contact')}>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ alignItems: 'center' }}>
              {!c.active && <Chip size="small" label={t('customers.inactive')} />}
              {c.email && <Typography variant="body2">{c.email}</Typography>}
              {c.phone && <Typography variant="body2">{c.phone}</Typography>}
            </Stack>
            {c.contacts.length === 0
              ? <Typography variant="body2" color="text.secondary">{t('customers.noContacts')}</Typography>
              : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {c.contacts.map((k) => (
                    <li key={k.id}>
                      <Typography variant="body2">
                        {[k.name, k.role].filter(Boolean).join(', ')}
                        {(k.email || k.phone) && <Box component="span" sx={{ color: 'text.secondary' }}> · {[k.email, k.phone].filter(Boolean).join(' · ')}</Box>}
                      </Typography>
                    </li>
                  ))}
                </Box>
              )}
          </SectionPaper>

          <SectionPaper title={t('customers.overview.projects')} subtitle={t('customers.overview.projectsHint')}>
            {data.projects.length === 0
              ? <Typography variant="body2" color="text.secondary">{t('customers.overview.noProjects')}</Typography>
              : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('customers.overview.project')}</TableCell>
                        <TableCell>{t('customers.reference')}</TableCell>
                        <TableCell>{t('customers.overview.attention')}</TableCell>
                        <TableCell align="right">{t('customers.overview.thisMonth')}</TableCell>
                        <TableCell align="right">{t('customers.overview.thisYear')}</TableCell>
                        <TableCell align="right">{t('customers.overview.total')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.projects.map((p) => (
                        <Fragment key={p.id}>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>
                              {p.name}
                              {p.ownerName && <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{p.ownerName}</Typography>}
                            </TableCell>
                            <TableCell>{p.reference ?? ''}</TableCell>
                            <TableCell>{p.contactName ?? ''}</TableCell>
                            <TableCell align="right">{hours(p.minutes.month)}</TableCell>
                            <TableCell align="right">{hours(p.minutes.year)}</TableCell>
                            <TableCell align="right">{hours(p.minutes.total)}</TableCell>
                          </TableRow>
                          {p.subprojects.map((s) => (
                            <TableRow key={s.id}>
                              <TableCell sx={{ pl: 4 }}>{s.name}</TableCell>
                              <TableCell>{s.reference ?? ''}</TableCell>
                              <TableCell>{s.contactName ?? ''}</TableCell>
                              <TableCell align="right">{hours(s.minutes.month)}</TableCell>
                              <TableCell align="right">{hours(s.minutes.year)}</TableCell>
                              <TableCell align="right">{hours(s.minutes.total)}</TableCell>
                            </TableRow>
                          ))}
                        </Fragment>
                      ))}
                      <TableRow>
                        <TableCell colSpan={3} sx={{ fontWeight: 600 }}>{t('customers.overview.sum')}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{hours(data.minutes.month)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{hours(data.minutes.year)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{hours(data.minutes.total)}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
          </SectionPaper>

          <CustomerCards orgId={orgId} authHeaders={authHeaders} customerId={customerId} />
        </Box>
      )}
      {editing && c && (
        <CustomerDialog orgId={orgId} authHeaders={authHeaders} initial={c} onClose={() => setEditing(false)}
          onSaved={async () => { setEditing(false); await reload(); }} />
      )}
    </Box>
  );
}
