import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Callout,
  CapsuleMark,
  Card,
  CardHeader,
  Drawer,
  Entity,
  Field,
  Icon,
  KeyValue,
  Modal,
  Pill,
  StatCard,
  TableSkeleton,
  Tiles,
} from '../../components';
import { useToast } from '../../components/Toast';
import { seed } from '../../api/endpoints';
import { useStore } from '../../store/AppDataProvider';
import type { Sale, StatCardData } from '../../api/types';
import {
  formatKes,
  formatNumber,
  initialsOf,
  STOCK_LABEL,
  STOCK_TONE,
  stockStatus,
} from '../../utils/format';

export function CashierDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { sales, medicines, register, loading, session, dispatch } = useStore();

  const [openRegister, setOpenRegister] = useState(false);
  const [closeRegister, setCloseRegister] = useState(false);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [watchItem, setWatchItem] = useState<string | null>(null);
  const [summary, setSummary] = useState(false);

  const [float, setFloat] = useState(5000);
  const [counted, setCounted] = useState(48150);
  const [note, setNote] = useState('');

  const stats = seed.dashboardCashier.stats as StatCardData[];
  const watch = useMemo(
    () => medicines.filter((m) => stockStatus(m) !== 'in_stock').slice(0, 5),
    [medicines],
  );
  const selected = medicines.find((m) => m.id === watchItem) ?? null;
  const variance = counted - seed.dashboardCashier.shift.expectedCash;

  return (
    <>
      <section className="hero">
        <CapsuleMark className="hero__watermark" />
        <span className="hero__badge">
          {register.open ? `Register open · ${register.till}` : 'All systems operational'}
        </span>
        <h2 className="hero__title">Good Morning, {session?.name.split(' ')[0]} 👋</h2>
        <p className="hero__sub">
          Your shift runs 08:00 AM – 05:00 PM. Ring up sales, check stock and look after customers
          from here.
        </p>
        <div className="hero__actions">
          {register.open ? (
            <Button variant="secondary" icon="clock" onClick={() => setCloseRegister(true)}>
              Close Register
            </Button>
          ) : (
            <Button variant="secondary" icon="clock" onClick={() => setOpenRegister(true)}>
              Open Register
            </Button>
          )}
          <Button variant="primary" icon="cart" onClick={() => navigate('/cashier/pos')}>
            Open POS
          </Button>
          <span className="hero__meta">
            <span>
              <Icon name="trend" size={15} /> {formatNumber(184)} transactions today
            </span>
            <span>
              <Icon name="check" size={15} /> Compliance: 98%
            </span>
          </span>
        </div>
      </section>

      <div className="stat-grid stat-grid--6">
        {stats.map((s) => (
          <StatCard
            key={s.id}
            label={s.label}
            value={s.value}
            caption={s.caption}
            delta={s.delta}
            direction={s.direction}
            icon={s.icon as never}
            accent={s.accent}
            onClick={() =>
              navigate(['low', 'expiring'].includes(s.id) ? '/cashier/stocks' : '/cashier/sales')
            }
          />
        ))}
      </div>

      <div className="row-2">
        <Card>
          <CardHeader
            title="My Recent Sales"
            subtitle="Transactions POS has recorded on this register"
            actions={
              <Button size="sm" icon="eye" onClick={() => navigate('/cashier/sales')}>
                View all
              </Button>
            }
          />
          {loading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th className="table__num">Items</th>
                    <th>Payment</th>
                    <th className="table__num">Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, 5).map((s) => (
                    <tr key={s.id} onClick={() => setReceipt(s)} style={{ cursor: 'pointer' }}>
                      <td className="muted">#{s.id}</td>
                      <td>
                        <Entity
                          initials={initialsOf(s.customerName)}
                          name={s.customerName}
                          sub={s.customerPhone}
                        />
                      </td>
                      <td className="table__num">{s.itemCount}</td>
                      <td>
                        <Pill>{s.payment}</Pill>
                      </td>
                      <td className="table__num">{formatKes(s.total)}</td>
                      <td>
                        <Pill
                          tone={
                            s.status === 'Paid' ? 'success' : s.status === 'Pending' ? 'warn' : 'danger'
                          }
                        >
                          {s.status}
                        </Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Watch List" subtitle="Low stock and expiring items" />
          <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {watch.map((m) => {
              const status = stockStatus(m);
              return (
                <button
                  key={m.id}
                  onClick={() => setWatchItem(m.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-surface-2)',
                    border: '1px solid var(--border-subtle)',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>{m.name}</span>
                    <span className="tiny">
                      {m.stock} of {m.reorderLevel} left
                    </span>
                  </span>
                  <Pill tone={STOCK_TONE[status]}>{STOCK_LABEL[status]}</Pill>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {openRegister && (
        <Modal
          title="Open the register"
          subtitle="Count the opening float before the first sale. Vialo locks this till to your shift until you close it."
          width={520}
          onClose={() => setOpenRegister(false)}
          actions={
            <>
              <Button onClick={() => setOpenRegister(false)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={() => {
                  dispatch({ type: 'register/open', float, note });
                  setOpenRegister(false);
                  toast(`${register.till} open · float ${formatKes(float)}`);
                }}
              >
                Open register
              </Button>
            </>
          }
        >
          <div className="field-row">
            <Field label="Register" value={`${register.till} · ${session?.branch}`} readOnly />
            <Field label="Shift" value="08:00 – 17:00" readOnly />
          </div>
          <Field
            label="Opening float (KES)"
            type="number"
            value={float}
            onChange={(e) => setFloat(Number(e.target.value))}
          />
          <Field
            label="Note (optional)"
            value={note}
            placeholder="Counted with Peter K."
            onChange={(e) => setNote(e.target.value)}
          />
          <Callout title="No sale without an open till">
            POS refuses a checkout until the float is counted, so every shilling taken is attributable
            to one shift.
          </Callout>
        </Modal>
      )}

      {closeRegister && (
        <Modal
          title="Close the register"
          subtitle="Count the cash drawer. Vialo reconciles it against every sale rung up on this till during your shift."
          width={520}
          onClose={() => setCloseRegister(false)}
          actions={
            <>
              <Button onClick={() => setCloseRegister(false)}>Cancel</Button>
              <Button
                variant="primary"
                disabled={variance !== 0 && note.trim().length === 0}
                onClick={() => {
                  dispatch({ type: 'register/close' });
                  setCloseRegister(false);
                  setSummary(true);
                  toast('Z-report saved · shift closed');
                }}
              >
                Close register
              </Button>
            </>
          }
        >
          <div className="field-row">
            <Field
              label="Expected in drawer"
              value={formatKes(seed.dashboardCashier.shift.expectedCash)}
              readOnly
            />
            <Field
              label="Counted cash (KES)"
              type="number"
              value={counted}
              onChange={(e) => setCounted(Number(e.target.value))}
            />
          </div>
          {variance !== 0 && (
            <Callout tone="warn">
              {variance < 0 ? 'Short by ' : 'Over by '}
              {formatKes(Math.abs(variance))} — a note is required before the shift can close.
            </Callout>
          )}
          <Field
            label="Note"
            value={note}
            placeholder="Change given from float to a customer without coins"
            onChange={(e) => setNote(e.target.value)}
          />
        </Modal>
      )}

      {summary && (
        <Drawer
          title="Shift summary"
          subtitle={`${session?.name} · ${register.till} · 08:00 – 17:04`}
          onClose={() => setSummary(false)}
        >
          <Tiles
            items={[
              [formatNumber(184), 'Sales'],
              [formatKes(486400, { compact: true }), 'Takings'],
              [formatKes(variance), 'Variance'],
            ]}
          />
          <KeyValue
            rows={[
              ['Opening float', formatKes(register.openingFloat || 5000)],
              ['Cash sales', formatKes(48200)],
              ['M-Pesa', formatKes(386100)],
              ['Card', formatKes(52100)],
              ['Counted cash', formatKes(counted)],
              ['Variance', variance === 0 ? 'Balanced' : `${variance < 0 ? 'Short' : 'Over'} ${formatKes(Math.abs(variance))}`],
              ['Z-report', 'ZR-2026-0823-T2'],
            ]}
          />
          <Button variant="primary" block icon="print" onClick={() => toast('Z-report sent to the counter printer')}>
            Print Z-report
          </Button>
        </Drawer>
      )}

      {receipt && (
        <Drawer
          title={`#${receipt.id}`}
          subtitle={`${receipt.customerName} · ${receipt.time} · ${receipt.till}`}
          onClose={() => setReceipt(null)}
        >
          <Tiles
            items={[
              [String(receipt.itemCount), 'Items'],
              [formatKes(receipt.total), 'Total'],
              [receipt.payment, 'Paid by'],
            ]}
          />
          <KeyValue
            rows={[
              ...receipt.items.map(
                (l) => [l.name, `x${l.qty} · ${formatKes(l.qty * l.unitPrice)}`] as [string, string],
              ),
              ['Subtotal', formatKes(receipt.subtotal)],
              ['VAT (16%)', formatKes(receipt.vat)],
              ['Reference', receipt.reference],
              ['Served by', receipt.servedBy],
            ]}
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button block icon="print" onClick={() => toast(`Receipt ${receipt.id} reprinted`)}>
              Reprint receipt
            </Button>
            <Button
              block
              variant="danger"
              disabled={receipt.status === 'Refunded'}
              onClick={() => {
                dispatch({ type: 'sale/refund', id: receipt.id });
                toast(`${formatKes(receipt.total)} refunded · stock returned`, 'warn');
                setReceipt(null);
              }}
            >
              Refund
            </Button>
          </div>
        </Drawer>
      )}

      {selected && (
        <Drawer
          title={selected.name}
          subtitle={`${selected.id} · Shelf ${selected.shelf} · ${selected.category}`}
          onClose={() => setWatchItem(null)}
        >
          <Tiles
            items={[
              [formatNumber(selected.stock), 'In stock'],
              [formatNumber(selected.reorderLevel), 'Reorder at'],
              [STOCK_LABEL[stockStatus(selected)], 'Status'],
            ]}
          />
          <KeyValue
            rows={[
              ['Batch', `#${selected.batch}`],
              ['Price', formatKes(selected.price)],
              ['Pack size', selected.packSize],
              ['Prescription', selected.prescription ? 'Required' : 'Not required'],
            ]}
          />
          <Callout title="Read-only">
            Cashiers cannot change stock levels. Requesting a restock notifies the admin, who raises
            the purchase order.
          </Callout>
          <Button
            variant="primary"
            block
            icon="truck"
            onClick={() => {
              toast(`Restock requested for ${selected.name} · admin notified`);
              setWatchItem(null);
            }}
          >
            Request restock
          </Button>
        </Drawer>
      )}
    </>
  );
}
