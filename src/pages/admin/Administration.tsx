import { useMemo, useState } from 'react';
import {
  Button,
  Callout,
  Card,
  CardHeader,
  Drawer,
  EmptyState,
  Entity,
  Field,
  IconButton,
  KeyValue,
  Modal,
  Pagination,
  Pill,
  PopoverHost,
  PopoverItem,
  PopoverLabel,
  SearchField,
  SelectField,
  StatCard,
  TableSkeleton,
  Tiles,
} from '../../components';
import { useToast } from '../../components/Toast';
import { seed } from '../../api/endpoints';
import type { StaffMember } from '../../api/types';
import { useTableState } from '../../hooks/useTableState';
import { useStore } from '../../store/AppDataProvider';
import { formatDate, formatNumber, initialsOf, nextId } from '../../utils/format';

const statusTone: Record<StaffMember['status'], 'success' | 'warn' | 'danger'> = {
  Active: 'success',
  'Pending login': 'warn',
  Suspended: 'danger',
};

const roleTone = (role: StaffMember['role']) => role === 'Administrator' ? 'info' : 'neutral';
const presenceColor: Record<StaffMember['presence'], string> = {
  online: 'var(--success-fg)',
  offline: 'var(--text-tertiary)',
  never: 'var(--text-tertiary)',
  leave: 'var(--warn-fg)',
};

export function Administration() {
  const { staff, auditLog, loading, dispatch } = useStore();
  const { toast } = useToast();
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [detail, setDetail] = useState<StaffMember | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<StaffMember | null>(null);
  const [showAudit, setShowAudit] = useState(false);

  const roles = useMemo(() => seed.roles.map((r) => r.label), []);
  const table = useTableState<StaffMember>({
    items: staff,
    perPage: 6,
    searchFields: (s) => [s.name, s.email, s.role, s.branch, s.status, s.presenceLabel],
    filterFn: (s, filter) => {
      if (filter.startsWith('role:')) return s.role === filter.slice(5);
      if (filter.startsWith('status:')) return s.status === filter.slice(7);
      if (filter.startsWith('presence:')) return s.presence === filter.slice(9);
      return true;
    },
  });

  const stats = useMemo(() => ({
    total: staff.length,
    online: staff.filter((s) => s.presence === 'online').length,
    pending: staff.filter((s) => s.status === 'Pending login').length,
  }), [staff]);

  const save = (member: StaffMember) => {
    dispatch({ type: 'staff/save', payload: member });
    dispatch({ type: 'audit/add', action: 'Account created', detail: `John Doe created ${member.name} as ${member.role} · ${member.branch}` });
    setEditing(null);
    toast(`${member.name} account created`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles"><h1>Administration</h1><p>Create staff accounts, manage access and review audit activity</p></div>
        <div className="page-header__actions"><Button icon="report" onClick={() => setShowAudit(true)}>Audit log</Button><Button variant="primary" icon="plus" onClick={() => setEditing(blankStaff(staff.map((s) => s.id)))}>Create Account</Button></div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Staff" value={formatNumber(stats.total)} caption="Accounts managed by admins" icon="user" accent="accent-teal" active={!table.filter} onClick={() => table.setFilter(null)} />
        <StatCard label="Active Sessions" value={formatNumber(stats.online)} caption="Presence is online" icon="pulse" accent="accent-green" active={table.filter === 'presence:online'} onClick={() => table.setFilter(table.filter === 'presence:online' ? null : 'presence:online')} />
        <StatCard label="Roles Defined" value={formatNumber(seed.roles.length)} caption="Permission groups" icon="lock" accent="accent-blue" active={table.filter?.startsWith('role:') ?? false} onClick={() => table.setFilter('role:Administrator')} />
        <StatCard label="Pending First Login" value={formatNumber(stats.pending)} caption="Temporary password issued" direction="down" icon="warning" accent="accent-amber" active={table.filter === 'status:Pending login'} onClick={() => table.setFilter(table.filter === 'status:Pending login' ? null : 'status:Pending login')} />
      </div>

      <Card>
        <CardHeader title="Staff Accounts" subtitle={table.filter ? `${table.filtered.length} accounts match the current filter` : `${staff.length} staff accounts`} actions={<><div style={{ width: 240 }}><SearchField value={table.query} onChange={table.setQuery} placeholder="Search staff…" /></div><PopoverHost width={280} trigger={(open, toggle) => <Button size="sm" icon="filter" onClick={toggle} variant={open ? 'soft' : 'secondary'}>Filter</Button>}>{(close) => <><PopoverLabel>Account status</PopoverLabel><PopoverItem title="All staff" sub={`${staff.length} accounts`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />{(['Active', 'Pending login', 'Suspended'] as StaffMember['status'][]).map((status) => <PopoverItem key={status} title={status} sub={`${staff.filter((s) => s.status === status).length} accounts`} active={table.filter === `status:${status}`} onClick={() => { table.setFilter(`status:${status}`); close(); }} />)}<PopoverLabel>Role</PopoverLabel>{roles.map((role) => <PopoverItem key={role} title={role} active={table.filter === `role:${role}`} onClick={() => { table.setFilter(`role:${role}`); close(); }} />)}</>}</PopoverHost></>} />
        {loading ? <TableSkeleton rows={6} cols={8} /> : table.view.slice.length === 0 ? <EmptyState title="No staff accounts match" sub="Try a different search or filter." action={<Button onClick={table.reset}>Clear filters</Button>} /> : <><div className="table-wrap"><table className="table"><thead><tr><th>User</th><th>Role</th><th>Branch</th><th>Presence</th><th>2FA</th><th>Status</th><th /></tr></thead><tbody>{table.view.slice.map((s) => <tr key={s.id}><td><Entity initials={initialsOf(s.name)} name={s.name} sub={s.email} /></td><td><Pill tone={roleTone(s.role)}>{s.role}</Pill></td><td className="muted">{s.branch}</td><td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: s.presence === 'leave' ? 'var(--warn-fg)' : undefined }}><span style={{ width: 8, height: 8, borderRadius: 999, background: presenceColor[s.presence] }} />{s.presenceLabel}</span></td><td><Pill tone={s.twoFactor ? 'success' : 'warn'}>{s.twoFactor ? 'On' : 'Off'}</Pill></td><td><Pill tone={statusTone[s.status]}>{s.status}</Pill></td><td><div className="table__actions"><IconButton icon="insights" label="View details" small onClick={() => setDetail(s)} /><IconButton icon="edit" label="Edit account" small onClick={() => setEditing(s)} /><IconButton icon="delete" label="Deactivate" small onClick={() => setConfirmDelete(s)} /></div></td></tr>)}</tbody></table></div><Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="staff" page={table.view.page} pages={table.view.pages} onPage={table.setPage} /></>}
      </Card>

      {editing && <StaffForm member={editing} roleOptions={roles} onCancel={() => setEditing(null)} onSave={save} />}
      {detail && <StaffDrawer member={detail} onClose={() => setDetail(null)} onReset={() => { dispatch({ type: 'audit/add', action: 'Password reset', detail: `John Doe reset the password for ${detail.name}` }); toast(`Temporary password issued for ${detail.name}`); }} onSuspend={() => setConfirmDelete(detail)} />}
      {showAudit && <Drawer title="Audit log" subtitle="Administrative account activity" onClose={() => setShowAudit(false)}>{auditLog.map((entry) => <div key={entry.id} style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}><span className="tiny">{entry.at}</span><span><strong style={{ display: 'block', fontSize: 13 }}>{entry.action}</strong><span className="muted">{entry.detail}</span></span></div>)}</Drawer>}
      {confirmDelete && <Modal title={`Deactivate ${confirmDelete.name}?`} subtitle="The account is suspended instead of erased." width={460} onClose={() => setConfirmDelete(null)} actions={<><Button onClick={() => setConfirmDelete(null)}>Keep active</Button><Button variant="danger" onClick={() => { dispatch({ type: 'staff/delete', id: confirmDelete.id }); dispatch({ type: 'audit/add', action: 'Account deactivated', detail: `John Doe deactivated ${confirmDelete.name}` }); toast(`${confirmDelete.name} suspended`, 'warn'); setConfirmDelete(null); setDetail(null); }}>Deactivate</Button></>}><Callout tone="danger">{confirmDelete.name} will lose access until an administrator restores the account.</Callout></Modal>}
    </>
  );
}

function blankStaff(existingIds: string[]): StaffMember {
  return { id: nextId('VL', existingIds), name: '', email: '', phone: '+254 ', role: 'Cashier', branch: seed.branches[0] ?? 'Nairobi CBD', twoFactor: false, status: 'Pending login', presence: 'never', presenceLabel: 'Never signed in', joined: '2026-08-23', lastSignIn: '—', passwordChanged: '—', createdBy: 'John Doe', temporaryPassword: 'Vialo-7fK2mQ', passwordExpiresIn: '48 hours' };
}

function StaffForm({ member, roleOptions, onCancel, onSave }: { member: StaffMember; roleOptions: string[]; onCancel: () => void; onSave: (member: StaffMember) => void }) {
  const [form, setForm] = useState<StaffMember>(() => ({ ...member, role: member.role || 'Cashier', temporaryPassword: member.temporaryPassword ?? 'Vialo-7fK2mQ' }));
  const set = <K extends keyof StaffMember>(key: K, value: StaffMember[K]) => setForm((s) => ({ ...s, [key]: value }));
  const role = seed.roles.find((r) => r.label === form.role) ?? seed.roles[1];
  const valid = form.name.trim().length > 2 && form.email.includes('@');
  return <Modal title={member.name ? `Edit ${member.name}` : 'Create staff account'} subtitle="Administrators create accounts; staff do not self-register." width={640} onClose={onCancel} actions={<><Button onClick={onCancel}>Cancel</Button><Button variant="primary" disabled={!valid} onClick={() => onSave({ ...form, status: 'Pending login', presence: 'never', presenceLabel: 'Never signed in', createdBy: 'John Doe' })}>Create account</Button></>}><div className="field-row"><Field label="Full name" value={form.name} onChange={(e) => set('name', e.target.value)} /><Field label="Work email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div><div className="field-row"><SelectField label="Role" options={roleOptions} value={form.role} onChange={(v) => set('role', v as StaffMember['role'])} /><SelectField label="Branch" options={seed.branches} value={form.branch} onChange={(v) => set('branch', v)} /></div><Field label="Temporary password" value={form.temporaryPassword ?? ''} onChange={(e) => set('temporaryPassword', e.target.value)} /><Callout title={role?.label}>{role?.description} Permissions: {role?.permissions.join(', ')}</Callout></Modal>;
}

function StaffDrawer({ member, onClose, onReset, onSuspend }: { member: StaffMember; onClose: () => void; onReset: () => void; onSuspend: () => void }) {
  return <Drawer title={member.name} subtitle={`${member.id} · ${member.role}`} onClose={onClose}><Tiles items={[[member.role, 'Role'], [member.twoFactor ? 'On' : 'Off', '2FA'], [member.presence === 'online' ? '1' : '0', 'Sessions']]} /><KeyValue rows={[[ 'Email', member.email ], [ 'Phone', member.phone ], [ 'Employee id', member.id ], [ 'Branch', member.branch ], [ 'Created by', member.createdBy ], [ 'Last sign-in', member.lastSignIn ], [ 'Password changed', member.passwordChanged === '—' ? '—' : formatDate(member.passwordChanged) ], [ 'Status', member.status ]]} /><div style={{ display: 'flex', gap: 10 }}><Button block icon="lock" onClick={onReset}>Reset password</Button><Button block variant="danger" icon="alert" onClick={onSuspend}>Suspend account</Button></div></Drawer>;
}
