import { useMemo, useState } from 'react';
import { BarChart } from '../../components/Charts';
import {
  BarRow,
  Button,
  Callout,
  Card,
  CardHeader,
  Drawer,
  EmptyState,
  Entity,
  IconButton,
  KeyValue,
  Modal,
  Pagination,
  Pill,
  PopoverHost,
  PopoverItem,
  PopoverLabel,
  SearchField,
  StatCard,
  TableSkeleton,
  Tiles,
} from '../../components';
import { useToast } from '../../components/Toast';
import { useTableState } from '../../hooks/useTableState';
import { seed } from '../../api/endpoints';
import { useStore } from '../../store/AppDataProvider';
import type { Sale } from '../../api/types';
import { formatKes, formatNumber, initialsOf } from '../../utils/format';

export function CashierSales() {
  const { toast } = useToast();
  const { sales, loading, dispatch } = useStore();

  const [detail, setDetail] = useState<Sale | null>(null);
  const [refunding, setRefunding] = useState<Sale | null>(null);
  const [reason, setReason] = useState('Customer reaction — pharmacist advised');
  const [zReport, setZReport] = useState(false);

  const table = useTableState<Sale>({
    items: sales,
    perPage: 6,
    searchFields: (s) => [s.id, s.customerName, s.customerPhone, s.payment],
    filterFn: (s, filter) => {
      if (filter.startsWith('pay:')) return s.payment === filter.slice(4);
      if (filter === 'refunded') return s.status === 'Refunded';
      if (filter === 'pending') return s.status === 'Pending';
      if (filter === 'paid') return s.status === 'Paid';
      return true;
    },
  });

  const totals = useMemo(() => {
    const paid = sales.filter((s) => s.status !== 'Refunded');
    return {
      today: paid.reduce((sum, s) => sum + s.total, 0),
      count: sales.length,
      items: sales.reduce((sum, s) => sum + s.itemCount, 0),
      refunds: sales.filter((s) => s.status === 'Refunded').length,
    };
  }, [sales]);

  const statusTone = (s: Sale['status']) =>
    s === 'Paid' ? 'success' : s === 'Pending' ? 'warn' : 'danger';

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles">
          <h1>Sales</h1>
          <p>Your transactions, refunds and shift performance</p>
        </div>
        <div className="page-header__actions">
          <Button icon="print" onClick={() => setZReport(true)}>
            Print Z-Report
          </Button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Today's Sales" value={formatKes(totals.today)} caption={`${totals.count} transactions`} delta="+9.2%" icon="cash" accent="accent-teal" active={!table.filter} onClick={() => table.setFilter(null)} />
        <StatCard label="Avg. Transaction" value={formatKes(Math.round(totals.today / Math.max(1, totals.count)))} caption="Per customer" delta="+4.1%" icon="trend" accent="accent-green" />
        <StatCard label="Items Sold" value={formatNumber(totals.items)} caption="Across 6 categories" delta="+12%" icon="cart" accent="accent-blue" />
        <StatCard label="Refunds" value={formatNumber(totals.refunds)} caption="This shift" delta="-2" direction="down" icon="warning" accent="accent-red" active={table.filter === 'refunded'} onClick={() => table.setFilter(table.filter === 'refunded' ? null : 'refunded')} />
      </div>

      <div className="row-2">
        <Card>
          <CardHeader title="Sales Through the Day" subtitle="Hourly takings for your current shift" actions={<Button size="sm">Today</Button>} />
          <div className="card__body">
            <BarChart
              data={seed.hourlyTakings.map((h) => ({ label: h.hour, value: h.amount }))}
              highlightIndex={6}
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Payment Methods" subtitle="How customers paid this shift" />
          <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {seed.paymentMix.map((p) => (
              <BarRow key={p.method} label={p.method} value={formatKes(p.amount)} share={p.share} colorToken={p.colorToken} />
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Transaction History"
          subtitle={table.filter ? `${table.filtered.length} sales match` : 'Sales POS recorded on this register today'}
          actions={
            <>
              <div style={{ width: 240 }}>
                <SearchField value={table.query} onChange={table.setQuery} placeholder="Search invoice or customer…" />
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
                    <PopoverLabel>Payment</PopoverLabel>
                    <PopoverItem title="All payments" sub={`${sales.length} sales`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />
                    {(['M-Pesa', 'Cash', 'Card'] as const).map((m) => (
                      <PopoverItem key={m} title={m} sub={`${sales.filter((s) => s.payment === m).length} sales`} active={table.filter === `pay:${m}`} onClick={() => { table.setFilter(`pay:${m}`); close(); }} />
                    ))}
                    <PopoverLabel>Status</PopoverLabel>
                    <PopoverItem title="Paid" sub={`${sales.filter((s) => s.status === 'Paid').length} sales`} active={table.filter === 'paid'} onClick={() => { table.setFilter('paid'); close(); }} />
                    <PopoverItem title="Refunded" sub={`${totals.refunds} sales`} active={table.filter === 'refunded'} onClick={() => { table.setFilter('refunded'); close(); }} />
                  </>
                )}
              </PopoverHost>
              <Button size="sm" icon="download" onClick={() => toast('Shift sales exported as CSV')}>
                Export
              </Button>
            </>
          }
        />

        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : table.view.slice.length === 0 ? (
          <EmptyState title="No sales match" sub="Sales appear here automatically when POS charges a basket." action={<Button onClick={table.reset}>Clear filters</Button>} />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th className="table__num">Items</th>
                    <th>Payment</th>
                    <th>Time</th>
                    <th className="table__num">Amount</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {table.view.slice.map((s) => (
                    <tr key={s.id}>
                      <td className="muted">#{s.id}</td>
                      <td><Entity initials={initialsOf(s.customerName)} name={s.customerName} sub={s.customerPhone} /></td>
                      <td className="table__num">{s.itemCount}</td>
                      <td><Pill>{s.payment}</Pill></td>
                      <td className="muted">{s.time}</td>
                      <td className="table__num">{formatKes(s.total)}</td>
                      <td><Pill tone={statusTone(s.status)}>{s.status}</Pill></td>
                      <td>
                        <div className="table__actions">
                          <IconButton icon="insights" label="View sale" small onClick={() => setDetail(s)} />
                          <IconButton icon="print" label="Reprint receipt" small onClick={() => toast(`Receipt ${s.id} reprinted`)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="sales" page={table.view.page} pages={table.view.pages} onPage={table.setPage} />
          </>
        )}
      </Card>

      {detail && (
        <Drawer title={`#${detail.id}`} subtitle={`${detail.customerName} · ${detail.time} · ${detail.till}`} onClose={() => setDetail(null)}>
          <Tiles
            items={[
              [String(detail.itemCount), 'Items'],
              [formatKes(detail.total), 'Total'],
              [detail.payment, 'Paid by'],
            ]}
          />
          <KeyValue
            rows={[
              ...detail.items.map((l) => [l.name, `x${l.qty} · ${formatKes(l.qty * l.unitPrice)}`] as [string, string]),
              ['Subtotal', formatKes(detail.subtotal)],
              ['VAT (16%)', formatKes(detail.vat)],
              ['Reference', detail.reference],
              ['Served by', detail.servedBy],
            ]}
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button block icon="print" onClick={() => toast(`Receipt ${detail.id} reprinted`)}>
              Reprint receipt
            </Button>
            <Button
              block
              variant="danger"
              disabled={detail.status === 'Refunded'}
              onClick={() => { setRefunding(detail); setDetail(null); }}
            >
              Refund sale
            </Button>
          </div>
        </Drawer>
      )}

      {refunding && (
        <Modal
          title={`Refund ${refunding.id}?`}
          subtitle={`The money goes back the way it came — ${refunding.payment} reversal to ${refunding.customerPhone}. Stock is returned to the shelf automatically.`}
          width={520}
          onClose={() => setRefunding(null)}
          actions={
            <>
              <Button onClick={() => setRefunding(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={() => {
                  dispatch({ type: 'sale/refund', id: refunding.id });
                  refunding.items.forEach((l) =>
                    dispatch({ type: 'medicine/adjustStock', id: l.medicineId, delta: l.qty }),
                  );
                  toast(`${formatKes(refunding.total)} refunded · stock returned to shelf`, 'warn');
                  setRefunding(null);
                }}
              >
                Issue refund
              </Button>
            </>
          }
        >
          <div className="field-row">
            <KeyValue rows={[['Refund amount', formatKes(refunding.total)]]} />
            <KeyValue rows={[['Method', `${refunding.payment} reversal`]]} />
          </div>
          <label className="field">
            <span className="field__label">Reason</span>
            <input className="field__control" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <Callout tone="danger">
            Loyalty points earned on this sale will be reversed
          </Callout>
        </Modal>
      )}

      {zReport && (
        <Modal
          title="Print the Z-report"
          subtitle="The end-of-shift summary for this till. It is filed to the admin's Account & Finance page at the same time."
          width={520}
          onClose={() => setZReport(false)}
          actions={
            <>
              <Button onClick={() => setZReport(false)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={() => {
                  setZReport(false);
                  toast('Z-report printed and filed to Account & Finance');
                }}
              >
                Print Z-report
              </Button>
            </>
          }
        >
          <KeyValue
            rows={[
              ['Till', 'Till 2 · Nairobi CBD'],
              ['Shift', '08:00 – 17:04'],
              ['Gross takings', formatKes(totals.today)],
              ['Refunds', formatKes(sales.filter((s) => s.status === 'Refunded').reduce((a, s) => a + s.total, 0))],
              ['Transactions', formatNumber(totals.count)],
            ]}
          />
        </Modal>
      )}
    </>
  );
}
