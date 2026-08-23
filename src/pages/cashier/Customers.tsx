import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useTableState } from '../../hooks/useTableState';
import { useStore } from '../../store/AppDataProvider';
import type { Customer } from '../../api/types';
import { formatKes, formatNumber, initialsOf, nextId } from '../../utils/format';

export function CashierCustomers() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { customers, loading, dispatch } = useStore();

  const [detail, setDetail] = useState<Customer | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', tier: 'Bronze', allergies: '' });

  const table = useTableState<Customer>({
    items: customers,
    perPage: 6,
    searchFields: (c) => [c.name, c.phone, c.email, c.id],
    filterFn: (c, filter) => {
      if (filter.startsWith('tier:')) return c.tier === filter.slice(5);
      if (filter === 'owing') return c.balance > 0;
      if (filter === 'today') return c.lastVisit === 'Today';
      return true;
    },
  });

  const counts = useMemo(
    () => ({
      served: customers.filter((c) => c.lastVisit === 'Today').length,
      loyalty: customers.filter((c) => c.tier !== 'Bronze').length,
      repeat: customers.filter((c) => c.orders > 10).length,
      owing: customers.filter((c) => c.balance > 0),
    }),
    [customers],
  );

  const owingTotal = counts.owing.reduce((s, c) => s + c.balance, 0);

  const submit = () => {
    const customer: Customer = {
      id: nextId('CUS', customers.map((c) => c.id)),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      orders: 1,
      lastVisit: 'Today',
      lifetimeSpend: 0,
      balance: 0,
      tier: form.tier as Customer['tier'],
      status: 'Active',
      points: 0,
      allergies: form.allergies ? form.allergies.split(',').map((a) => a.trim()).filter(Boolean) : [],
      memberSince: '2026-08-23',
      preferredPayment: 'M-Pesa',
    };
    dispatch({ type: 'customer/save', payload: customer });
    dispatch({ type: 'basket/customer', customerId: customer.id });
    setAdding(false);
    setForm({ name: '', phone: '', email: '', tier: 'Bronze', allergies: '' });
    toast(`${customer.name} enrolled · attached to this sale`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles">
          <h1>Customers</h1>
          <p>Look up a customer to attach the sale and loyalty points</p>
        </div>
        <div className="page-header__actions">
          <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>
            Add Customer
          </Button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Served Today" value={formatNumber(96)} caption="This shift" delta="+14" icon="user" accent="accent-teal" active={table.filter === 'today'} onClick={() => table.setFilter(table.filter === 'today' ? null : 'today')} />
        <StatCard label="Loyalty Members" value={formatNumber(counts.loyalty)} caption="Silver and Gold" delta="+3" icon="check" accent="accent-green" active={table.filter === 'tier:Gold'} onClick={() => table.setFilter(table.filter === 'tier:Gold' ? null : 'tier:Gold')} />
        <StatCard label="Repeat Customers" value={formatNumber(counts.repeat)} caption="More than 10 orders" delta="+6.4%" icon="trend" accent="accent-blue" />
        <StatCard label="Owing Balance" value={formatKes(owingTotal, { compact: true })} caption={`Across ${counts.owing.length} accounts`} delta={`${counts.owing.length} overdue`} direction="down" icon="warning" accent="accent-red" active={table.filter === 'owing'} onClick={() => table.setFilter(table.filter === 'owing' ? null : 'owing')} />
      </div>

      <Card>
        <CardHeader
          title="Customer Lookup"
          subtitle={table.filter ? `${table.filtered.length} customers match` : 'Search by name, phone or loyalty number'}
          actions={
            <>
              <div style={{ width: 260 }}>
                <SearchField value={table.query} onChange={table.setQuery} placeholder="Search name or phone…" />
              </div>
              <PopoverHost
                width={280}
                trigger={(open, toggle) => (
                  <Button size="sm" icon="filter" variant={open ? 'soft' : 'secondary'} onClick={toggle}>
                    Filter
                  </Button>
                )}
              >
                {(close) => (
                  <>
                    <PopoverLabel>Loyalty tier</PopoverLabel>
                    <PopoverItem title="All tiers" sub={`${customers.length} customers`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />
                    {(['Gold', 'Silver', 'Bronze'] as const).map((t) => (
                      <PopoverItem key={t} title={t} sub={`${customers.filter((c) => c.tier === t).length} customers`} active={table.filter === `tier:${t}`} onClick={() => { table.setFilter(`tier:${t}`); close(); }} />
                    ))}
                    <PopoverLabel>Account</PopoverLabel>
                    <PopoverItem title="Owing a balance" sub={`${counts.owing.length} customers`} active={table.filter === 'owing'} onClick={() => { table.setFilter('owing'); close(); }} />
                  </>
                )}
              </PopoverHost>
            </>
          }
        />

        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : table.view.slice.length === 0 ? (
          <EmptyState title="No customers match" sub="Most customers are walk-ins and never appear here." action={<Button onClick={table.reset}>Clear filters</Button>} />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Last visit</th>
                    <th className="table__num">Orders</th>
                    <th className="table__num">Balance</th>
                    <th>Tier</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {table.view.slice.map((c) => (
                    <tr key={c.id}>
                      <td><Entity initials={initialsOf(c.name)} name={c.name} sub={c.email} /></td>
                      <td className="muted">{c.phone}</td>
                      <td className="muted">{c.lastVisit}</td>
                      <td className="table__num">{c.orders}</td>
                      <td className="table__num">{formatKes(c.balance)}</td>
                      <td><Pill tone={c.tier === 'Gold' ? 'info' : 'neutral'}>{c.tier}</Pill></td>
                      <td>
                        <Pill tone={c.status === 'Active' ? 'success' : c.status === 'Owing' ? 'warn' : 'neutral'}>
                          {c.status}
                        </Pill>
                      </td>
                      <td>
                        <div className="table__actions">
                          <IconButton icon="insights" label="View customer" small onClick={() => setDetail(c)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="customers" page={table.view.page} pages={table.view.pages} onPage={table.setPage} />
          </>
        )}
      </Card>

      {detail && (
        <Drawer
          title={detail.name}
          subtitle={`${detail.phone} · ${detail.tier} · member since ${detail.memberSince.slice(0, 4)}`}
          onClose={() => setDetail(null)}
        >
          <Tiles
            items={[
              [String(detail.orders), 'Orders'],
              [formatNumber(detail.points), 'Points'],
              [formatKes(detail.balance), 'Balance'],
            ]}
          />
          {detail.allergies.length > 0 && (
            <Callout tone="danger" title={`Allergy — ${detail.allergies.join(', ')}`}>
              Vialo blocks those medicine lines at checkout while this customer is attached to the sale.
            </Callout>
          )}
          <KeyValue
            rows={[
              ['Email', detail.email],
              ['Last visit', detail.lastVisit],
              ['Lifetime spend', formatKes(detail.lifetimeSpend)],
              ['Preferred payment', detail.preferredPayment],
              ['Tier', `${detail.tier} · ${formatNumber(detail.points)} points`],
              ['Status', detail.status],
            ]}
          />
          <Button
            variant="primary"
            block
            icon="cart"
            onClick={() => {
              dispatch({ type: 'basket/customer', customerId: detail.id });
              toast(`${detail.name} attached · ${formatNumber(detail.points)} points available`);
              setDetail(null);
              navigate('/cashier/pos');
            }}
          >
            Attach to current sale
          </Button>
        </Drawer>
      )}

      {adding && (
        <Modal
          title="Add a customer"
          subtitle="Enrolling at the counter attaches this sale to a loyalty account. Only name and phone are required."
          width={560}
          onClose={() => setAdding(false)}
          actions={
            <>
              <Button onClick={() => setAdding(false)}>Cancel</Button>
              <Button variant="primary" disabled={!form.name.trim() || !form.phone.trim()} onClick={submit}>
                Add customer
              </Button>
            </>
          }
        >
          <div className="field-row">
            <Field label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Mercy Adhiambo" />
            <Field label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+254 733 210 884" />
          </div>
          <div className="field-row">
            <Field label="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="mercy.a@mail.com" />
            <SelectField label="Loyalty tier" options={['Bronze', 'Silver', 'Gold']} value={form.tier} onChange={(v) => setForm({ ...form, tier: v })} />
          </div>
          <Field label="Known allergies" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="Penicillin" hint="Separate with commas. POS enforces these at checkout." />
          <Callout title="Duplicate check">
            Vialo matches on phone number. If this number already exists the records are merged
            instead of duplicated.
          </Callout>
        </Modal>
      )}
    </>
  );
}
