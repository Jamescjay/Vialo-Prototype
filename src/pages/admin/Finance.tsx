import { useMemo, useState } from 'react';
import { GroupedBarChart } from '../../components/Charts';
import {
  BarRow,
  Button,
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
import type { LedgerEntry } from '../../api/types';
import { useTableState } from '../../hooks/useTableState';
import { useStore } from '../../store/AppDataProvider';
import { formatDate, formatKes, formatSignedKes, initialsOf, nextId } from '../../utils/format';

const statusTone: Record<LedgerEntry['status'], 'success' | 'warn' | 'danger'> = {
  Cleared: 'success',
  Pending: 'warn',
  Overdue: 'danger',
};

const BLANK: LedgerEntry = {
  id: '',
  description: '',
  reference: 'Manual entry',
  category: 'Revenue',
  date: '2026-08-23',
  method: 'Bank',
  amount: 0,
  status: 'Pending',
};

export function Finance() {
  const { ledger, loading, dispatch } = useStore();
  const { toast } = useToast();
  const [editing, setEditing] = useState<LedgerEntry | null>(null);
  const [detail, setDetail] = useState<LedgerEntry | null>(null);

  const categories = useMemo(() => Array.from(new Set(ledger.map((e) => e.category))).sort(), [ledger]);
  const methods = useMemo(() => Array.from(new Set(ledger.map((e) => e.method))).sort(), [ledger]);
  const payable = useMemo(() => ledger.filter((e) => e.amount < 0 && e.status !== 'Cleared').reduce((sum, e) => sum + Math.abs(e.amount), 0), [ledger]);

  const table = useTableState<LedgerEntry>({
    items: ledger,
    perPage: 6,
    searchFields: (e) => [e.id, e.description, e.reference, e.category, e.method, e.status],
    filterFn: (e, filter) => {
      if (filter === 'income') return e.amount > 0;
      if (filter === 'expense') return e.amount < 0;
      if (filter.startsWith('status:')) return e.status === filter.slice(7);
      if (filter.startsWith('cat:')) return e.category === filter.slice(4);
      return true;
    },
  });

  const addEntry = (entry: LedgerEntry) => {
    dispatch({ type: 'ledger/add', payload: entry });
    setEditing(null);
    toast(`${entry.description} recorded in finance`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles"><h1>Finance</h1><p>Monitor revenue, expenses, cashflow and transactions</p></div>
        <div className="page-header__actions"><Button icon="print" onClick={() => toast('Finance summary sent to printer')}>Print</Button><Button icon="download" onClick={() => toast('Finance ledger exported')}>Export</Button><Button variant="primary" icon="plus" onClick={() => setEditing({ ...BLANK, id: nextId('TRX', ledger.map((e) => e.id)) })}>Record Entry</Button></div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Revenue" value="KES 4.86M" caption="This month" delta="+18.4%" icon="cash" accent="accent-teal" active={table.filter === 'income'} onClick={() => table.setFilter(table.filter === 'income' ? null : 'income')} />
        <StatCard label="Net Profit" value="KES 1.24M" caption="After operating costs" delta="+11.2%" icon="trend" accent="accent-green" onClick={() => toast('Profit detail opened')} />
        <StatCard label="Operating Expenses" value="KES 2.18M" caption="Month to date" direction="down" icon="card" accent="accent-amber" active={table.filter === 'expense'} onClick={() => table.setFilter(table.filter === 'expense' ? null : 'expense')} />
        <StatCard label="Accounts Payable" value={formatKes(payable, { compact: true })} caption="Negative unpaid entries" direction="down" icon="warning" accent="accent-red" active={table.filter === 'status:Overdue'} onClick={() => table.setFilter(table.filter === 'status:Overdue' ? null : 'status:Overdue')} />
      </div>

      <div className="row-2">
        <Card><CardHeader title="Cashflow Overview" subtitle="Weekly money in and out" /><div className="card__body"><GroupedBarChart data={seed.cashflow} /></div></Card>
        <Card><CardHeader title="Expense Breakdown" subtitle="Operating cost mix" /><div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{seed.expenseBreakdown.map((e) => <BarRow key={e.label} label={e.label} value={formatKes(e.amount, { compact: true })} share={e.share} colorToken={e.colorToken} />)}</div></Card>
      </div>

      <Card>
        <CardHeader title="Recent Transactions" subtitle={table.filter ? `${table.filtered.length} transactions match the current filter` : `${ledger.length} ledger entries`} actions={<><div style={{ width: 240 }}><SearchField value={table.query} onChange={table.setQuery} placeholder="Search transactions…" /></div><PopoverHost width={280} trigger={(open, toggle) => <Button size="sm" icon="filter" onClick={toggle} variant={open ? 'soft' : 'secondary'}>Filter</Button>}>{(close) => <><PopoverLabel>Flow</PopoverLabel><PopoverItem title="All transactions" sub={`${ledger.length} entries`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} /><PopoverItem title="Income" sub="Positive entries" active={table.filter === 'income'} onClick={() => { table.setFilter('income'); close(); }} /><PopoverItem title="Expenses" sub="Negative entries" active={table.filter === 'expense'} onClick={() => { table.setFilter('expense'); close(); }} /><PopoverLabel>Category</PopoverLabel>{categories.slice(0, 5).map((c) => <PopoverItem key={c} title={c} sub={`${ledger.filter((e) => e.category === c).length} entries`} active={table.filter === `cat:${c}`} onClick={() => { table.setFilter(`cat:${c}`); close(); }} />)}</>}</PopoverHost></>} />
        {loading ? <TableSkeleton rows={6} cols={8} /> : table.view.slice.length === 0 ? <EmptyState title="No transactions match" sub="Try a different search or filter." action={<Button onClick={table.reset}>Clear filters</Button>} /> : <><div className="table-wrap"><table className="table"><thead><tr><th>Reference</th><th>Description</th><th>Category</th><th>Date</th><th>Method</th><th className="table__num">Amount</th><th>Status</th><th /></tr></thead><tbody>{table.view.slice.map((e) => <tr key={e.id}><td className="muted">{e.id}</td><td><Entity initials={initialsOf(e.description)} name={e.description} sub={e.reference} /></td><td><Pill tone="info">{e.category}</Pill></td><td className="muted">{formatDate(e.date)}</td><td><Pill>{e.method}</Pill></td><td className="table__num" style={{ color: e.amount > 0 ? 'var(--success-fg)' : 'var(--danger-fg)' }}>{formatSignedKes(e.amount)}</td><td><Pill tone={statusTone[e.status]}>{e.status}</Pill></td><td><div className="table__actions"><IconButton icon="insights" label="View transaction" small onClick={() => toast(`${e.id} · ${formatSignedKes(e.amount)}`)} /></div></td></tr>)}</tbody></table></div><Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="transactions" page={table.view.page} pages={table.view.pages} onPage={table.setPage} /></>}
      </Card>

      {detail && <Drawer title={detail.description} subtitle={`${detail.id} ? ${detail.status}`} onClose={() => setDetail(null)}><Tiles items={[[formatSignedKes(detail.amount), 'Amount'], [detail.category, 'Category'], [detail.method, 'Method']]} /><KeyValue rows={[[ 'Reference', detail.reference ], [ 'Date', formatDate(detail.date) ], [ 'Status', detail.status ]]} /></Drawer>}
      {editing && <LedgerForm entry={editing} categories={categories} methods={methods} onCancel={() => setEditing(null)} onSave={addEntry} />}
    </>
  );
}

function LedgerForm({ entry, categories, methods, onCancel, onSave }: { entry: LedgerEntry; categories: string[]; methods: string[]; onCancel: () => void; onSave: (entry: LedgerEntry) => void }) {
  const [form, setForm] = useState(entry);
  const [kind, setKind] = useState(entry.amount < 0 ? 'Expense' : 'Income');
  const set = <K extends keyof LedgerEntry>(key: K, value: LedgerEntry[K]) => setForm((e) => ({ ...e, [key]: value }));
  const amount = Math.abs(form.amount);
  const valid = form.description.trim().length > 2 && amount > 0;
  return <Modal title="Record ledger entry" subtitle="Manual finance entries appear at the top of recent transactions." width={620} onClose={onCancel} actions={<><Button onClick={onCancel}>Cancel</Button><Button variant="primary" disabled={!valid} onClick={() => onSave({ ...form, amount: kind === 'Expense' ? -amount : amount })}>Record entry</Button></>}><div className="field-row"><SelectField label="Type" options={['Income', 'Expense']} value={kind} onChange={setKind} /><Field label="Amount (KES)" type="number" value={amount} onChange={(e) => set('amount', Number(e.target.value))} /></div><div className="field-row"><SelectField label="Category" options={categories.length ? categories : ['Revenue', 'Inventory', 'Payroll']} value={form.category} onChange={(v) => set('category', v)} /><SelectField label="Method" options={methods.length ? methods : ['Bank', 'M-Pesa', 'Cash']} value={form.method} onChange={(v) => set('method', v)} /></div><Field label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} /><Field label="Reference" value={form.reference} onChange={(e) => set('reference', e.target.value)} /></Modal>;
}
