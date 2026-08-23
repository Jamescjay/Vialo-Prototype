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
  TextAreaField,
} from '../../components';
import { useToast } from '../../components/Toast';
import { useTableState } from '../../hooks/useTableState';
import { useStore } from '../../store/AppDataProvider';
import type { Customer } from '../../api/types';
import { formatDate, formatKes, formatNumber, initialsOf, nextId } from '../../utils/format';

const BLANK: Customer = {
  id: '',
  name: '',
  email: '',
  phone: '',
  orders: 0,
  lastVisit: 'Today',
  lifetimeSpend: 0,
  balance: 0,
  tier: 'Bronze',
  status: 'Active',
  points: 0,
  allergies: [],
  memberSince: '2026-08-23',
  preferredPayment: 'M-Pesa',
};

const statusTone: Record<Customer['status'], 'success' | 'warn' | 'neutral'> = {
  Active: 'success',
  Owing: 'warn',
  Dormant: 'neutral',
  Inactive: 'neutral',
};

export function AdminCustomers() {
  const { customers, loading, dispatch } = useStore();
  const { toast } = useToast();
  const [editing, setEditing] = useState<Customer | null>(null);
  const [detail, setDetail] = useState<Customer | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Customer | null>(null);

  const table = useTableState<Customer>({
    items: customers,
    perPage: 6,
    searchFields: (c) => [c.name, c.email, c.phone, c.tier, c.status],
    filterFn: (c, filter) => {
      if (filter === 'active-month') return c.lastVisit === 'Today' || c.lastVisit.includes('day') || c.lastVisit === 'Yesterday';
      if (filter === 'loyalty') return c.tier === 'Gold' || c.tier === 'Silver';
      if (filter === 'owing') return c.balance > 0;
      if (filter.startsWith('tier:')) return c.tier === filter.slice(5);
      if (filter.startsWith('status:')) return c.status === filter.slice(7);
      return true;
    },
  });

  const stats = useMemo(() => ({
    total: customers.length,
    active: customers.filter((c) => c.lastVisit === 'Today' || c.lastVisit.includes('day') || c.lastVisit === 'Yesterday').length,
    loyalty: customers.filter((c) => c.tier === 'Gold' || c.tier === 'Silver').length,
    owing: customers.filter((c) => c.balance > 0),
  }), [customers]);

  const tiers = useMemo(() => Array.from(new Set(customers.map((c) => c.tier))).sort(), [customers]);

  const save = (customer: Customer) => {
    const isNew = !customers.some((c) => c.id === customer.id);
    dispatch({ type: 'customer/save', payload: customer });
    setEditing(null);
    toast(isNew ? `${customer.name} added as a customer` : `${customer.name} updated`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles">
          <h1>Customers</h1>
          <p>Manage customer profiles, loyalty tiers and balances</p>
        </div>
        <div className="page-header__actions">
          <Button icon="download" onClick={() => toast('Customer list exported as CSV')}>Export</Button>
          <Button icon="print" onClick={() => toast('Customer directory sent to printer')}>Print</Button>
          <Button variant="primary" icon="plus" onClick={() => setEditing({ ...BLANK })}>Add Customer</Button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Customers" value={formatNumber(stats.total)} caption="Registered profiles" icon="user" accent="accent-teal" active={!table.filter} onClick={() => table.setFilter(null)} />
        <StatCard label="Active This Month" value={formatNumber(stats.active)} caption="Recent visits" delta="+12" icon="pulse" accent="accent-green" active={table.filter === 'active-month'} onClick={() => table.setFilter(table.filter === 'active-month' ? null : 'active-month')} />
        <StatCard label="Loyalty Members" value={formatNumber(stats.loyalty)} caption="Gold and Silver tiers" delta="+8" icon="card" accent="accent-blue" active={table.filter === 'loyalty'} onClick={() => table.setFilter(table.filter === 'loyalty' ? null : 'loyalty')} />
        <StatCard label="Outstanding Balance" value={formatKes(stats.owing.reduce((sum, c) => sum + c.balance, 0), { compact: true })} caption={`${stats.owing.length} customers owing`} direction="down" icon="cash" accent="accent-amber" active={table.filter === 'owing'} onClick={() => table.setFilter(table.filter === 'owing' ? null : 'owing')} />
      </div>

      <Card>
        <CardHeader
          title="Customer Accounts"
          subtitle={table.filter ? `${table.filtered.length} customers match the current filter` : `${customers.length} customers in the register`}
          actions={
            <>
              <div style={{ width: 240 }}><SearchField value={table.query} onChange={table.setQuery} placeholder="Search customers…" /></div>
              <PopoverHost width={280} trigger={(open, toggle) => <Button size="sm" icon="filter" onClick={toggle} variant={open ? 'soft' : 'secondary'}>Filter</Button>}>
                {(close) => (
                  <>
                    <PopoverLabel>Segments</PopoverLabel>
                    <PopoverItem title="All customers" sub={`${customers.length} profiles`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />
                    <PopoverItem title="Active this month" sub={`${stats.active} profiles`} active={table.filter === 'active-month'} onClick={() => { table.setFilter('active-month'); close(); }} />
                    <PopoverItem title="Outstanding balance" sub={`${stats.owing.length} profiles`} active={table.filter === 'owing'} onClick={() => { table.setFilter('owing'); close(); }} />
                    <PopoverLabel>Tier</PopoverLabel>
                    {tiers.map((tier) => <PopoverItem key={tier} title={tier} sub={`${customers.filter((c) => c.tier === tier).length} customers`} active={table.filter === `tier:${tier}`} onClick={() => { table.setFilter(`tier:${tier}`); close(); }} />)}
                  </>
                )}
              </PopoverHost>
            </>
          }
        />
        {loading ? <TableSkeleton rows={6} cols={8} /> : table.view.slice.length === 0 ? <EmptyState title="No customers match" sub="Try another search term or clear filters." action={<Button onClick={table.reset}>Clear filters</Button>} /> : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Customer</th><th>Phone</th><th className="table__num">Orders</th><th>Last Visit</th><th className="table__num">Balance</th><th>Tier</th><th>Status</th><th /></tr></thead>
                <tbody>{table.view.slice.map((c) => (
                  <tr key={c.id}>
                    <td><Entity initials={initialsOf(c.name)} name={c.name} sub={c.email} /></td>
                    <td className="muted">{c.phone}</td>
                    <td className="table__num">{formatNumber(c.orders)}</td>
                    <td className="muted">{c.lastVisit}</td>
                    <td className="table__num">{formatKes(c.balance)}</td>
                    <td><Pill tone="info">{c.tier}</Pill></td>
                    <td><Pill tone={statusTone[c.status]}>{c.status}</Pill></td>
                    <td><div className="table__actions"><IconButton icon="insights" label="View details" small onClick={() => setDetail(c)} /><IconButton icon="edit" label="Edit" small onClick={() => setEditing(c)} /><IconButton icon="delete" label="Delete" small onClick={() => setConfirmDelete(c)} /></div></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="customers" page={table.view.page} pages={table.view.pages} onPage={table.setPage} />
          </>
        )}
      </Card>

      {editing && <CustomerForm customer={editing} existingIds={customers.map((c) => c.id)} onCancel={() => setEditing(null)} onSave={save} />}
      {detail && (
        <Drawer title={detail.name} subtitle={`${detail.id} · ${detail.tier} tier`} onClose={() => setDetail(null)}>
          <Tiles items={[[formatNumber(detail.orders), 'Orders'], [formatNumber(detail.points), 'Points'], [formatKes(detail.balance), 'Balance']]} />
          <KeyValue rows={[[ 'Email', detail.email ], [ 'Phone', detail.phone ], [ 'Tier', detail.tier ], [ 'Member since', formatDate(detail.memberSince) ], [ 'Lifetime spend', formatKes(detail.lifetimeSpend) ], [ 'Preferred payment', detail.preferredPayment ], [ 'Status', detail.status ]]} />
          {detail.allergies.length > 0 ? <Callout tone="danger" title="Allergies recorded">{detail.allergies.join(', ')}</Callout> : null}
          <div style={{ display: 'flex', gap: 10 }}><Button block icon="edit" onClick={() => { setEditing(detail); setDetail(null); }}>Edit customer</Button><Button block variant="primary" icon="cash" onClick={() => toast(`Statement opened for ${detail.name}`)}>View statement</Button></div>
        </Drawer>
      )}
      {confirmDelete && (
        <Modal title={`Delete ${confirmDelete.name}?`} subtitle="The customer profile will be removed from this prototype." width={460} onClose={() => setConfirmDelete(null)} actions={<><Button onClick={() => setConfirmDelete(null)}>Keep customer</Button><Button variant="danger" onClick={() => { dispatch({ type: 'customer/delete', id: confirmDelete.id }); toast(`${confirmDelete.name} deleted`, 'warn'); setConfirmDelete(null); }}>Delete</Button></>}>
          <Callout tone="danger">Loyalty points and balances for {confirmDelete.name} will no longer appear in customer lists.</Callout>
        </Modal>
      )}
    </>
  );
}

function CustomerForm({ customer, existingIds, onCancel, onSave }: { customer: Customer; existingIds: string[]; onCancel: () => void; onSave: (customer: Customer) => void }) {
  const isNew = !existingIds.includes(customer.id);
  const [form, setForm] = useState<Customer>(() => isNew ? { ...customer, id: nextId('CUS', existingIds) } : customer);
  const [allergyText, setAllergyText] = useState(form.allergies.join(', '));
  const set = <K extends keyof Customer>(key: K, value: Customer[K]) => setForm((c) => ({ ...c, [key]: value }));
  const valid = form.name.trim().length > 1 && form.email.includes('@') && form.phone.trim().length > 5;
  return (
    <Modal title={isNew ? 'Add customer' : `Edit ${customer.name}`} subtitle="Customer details are available at the till immediately." width={620} onClose={onCancel} actions={<><Button onClick={onCancel}>Cancel</Button><Button variant="primary" disabled={!valid} onClick={() => onSave({ ...form, allergies: allergyText.split(',').map((a) => a.trim()).filter(Boolean) })}>{isNew ? 'Add customer' : 'Save changes'}</Button></>}>
      <div className="field-row"><Field label="Name" value={form.name} onChange={(e) => set('name', e.target.value)} /><Field label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
      <div className="field-row"><Field label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} /><SelectField label="Tier" options={['Gold', 'Silver', 'Bronze']} value={form.tier} onChange={(v) => set('tier', v as Customer['tier'])} /></div>
      <TextAreaField label="Allergies" value={allergyText} onChange={setAllergyText} placeholder="Comma separated allergies" />
      <Callout>Balances and points are updated automatically from sales activity.</Callout>
    </Modal>
  );
}
