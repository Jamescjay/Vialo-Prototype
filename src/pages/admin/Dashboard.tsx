import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart } from '../../components/Charts';
import {
  Button,
  CapsuleMark,
  Card,
  CardHeader,
  Entity,
  Icon,
  Pill,
  StatCard,
  TableSkeleton,
} from '../../components';
import { useToast } from '../../components/Toast';
import { seed } from '../../api/endpoints';
import { useStore } from '../../store/AppDataProvider';
import {
  formatKes,
  formatMonthYear,
  formatNumber,
  initialsOf,
  STOCK_LABEL,
  STOCK_TONE,
  stockStatus,
} from '../../utils/format';
import type { StatCardData } from '../../api/types';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { medicines, purchaseOrders, loading, session } = useStore();
  const [range, setRange] = useState('Last 6 months');

  const stats = seed.dashboardAdmin.stats as StatCardData[];

  const lowStock = useMemo(
    () => medicines.filter((m) => stockStatus(m) !== 'in_stock'),
    [medicines],
  );

  const recentStock = useMemo(() => medicines.slice(0, 5), [medicines]);

  const links: Record<string, string> = {
    revenue: '/admin/finance',
    stock: '/admin/inventory',
    prescriptions: '/admin/reports',
    lowstock: '/admin/inventory',
    expiring: '/admin/inventory',
    suppliers: '/admin/suppliers',
  };

  return (
    <>
      <section className="hero">
        <CapsuleMark className="hero__watermark" />
        <span className="hero__badge">All systems operational</span>
        <h2 className="hero__title">Good Morning, {session?.name.split(' ')[0]} 👋</h2>
        <p className="hero__sub">
          Monitor inventory levels, track medicine sales, manage prescriptions and keep the pharmacy
          running from one centralised dashboard.
        </p>
        <div className="hero__actions">
          <Button variant="primary" icon="box" onClick={() => navigate('/admin/inventory')}>
            Manage inventory
          </Button>
          <Button variant="secondary" icon="report" onClick={() => navigate('/admin/reports')}>
            Generate report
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
            onClick={() => navigate(links[s.id] ?? '/admin/inventory')}
          />
        ))}
      </div>

      <div className="row-2">
        <Card>
          <CardHeader
            title="Revenue Performance"
            subtitle="Revenue, profit and operating expenses overview"
            actions={
              <Button
                size="sm"
                onClick={() => {
                  const next = range === 'Last 6 months' ? 'Last 3 months' : 'Last 6 months';
                  setRange(next);
                  toast(`Period changed to ${next.toLowerCase()}`);
                }}
              >
                {range}
              </Button>
            }
          />
          <div className="card__body">
            <AreaChart
              data={(range === 'Last 6 months'
                ? seed.dashboardRevenue
                : seed.dashboardRevenue.slice(-3)
              ).map((d) => ({ label: d.month, value: d.value }))}
              height={240}
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Needs attention"
            subtitle={`${lowStock.length} medicines below reorder level`}
            actions={
              <Button size="sm" onClick={() => navigate('/admin/inventory')}>
                View all
              </Button>
            }
          />
          <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {lowStock.slice(0, 5).map((m) => {
              const status = stockStatus(m);
              return (
                <button
                  key={m.id}
                  onClick={() => navigate('/admin/inventory')}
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
            {lowStock.length === 0 && <span className="muted">Everything is above its reorder level.</span>}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Recent Stock Activity"
          subtitle="Latest medicines added or restocked"
          actions={
            <Button size="sm" icon="box" onClick={() => navigate('/admin/inventory')}>
              Open inventory
            </Button>
          }
        />
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th className="table__num">Stock</th>
                  <th className="table__num">Reorder</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStock.map((m) => {
                  const status = stockStatus(m);
                  return (
                    <tr key={m.id}>
                      <td>
                        <Entity initials={initialsOf(m.name)} name={m.name} sub={`Batch #${m.batch}`} />
                      </td>
                      <td className="muted">{m.id}</td>
                      <td>
                        <Pill>{m.category}</Pill>
                      </td>
                      <td className="table__num">{formatNumber(m.stock)}</td>
                      <td className="table__num muted">{formatNumber(m.reorderLevel)}</td>
                      <td className="muted">{formatMonthYear(m.expiry)}</td>
                      <td>
                        <Pill tone={STOCK_TONE[status]}>{STOCK_LABEL[status]}</Pill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Purchase orders in flight"
          subtitle={`${purchaseOrders.filter((o) => o.status !== 'Delivered').length} orders awaiting delivery`}
          actions={
            <Button size="sm" icon="truck" onClick={() => navigate('/admin/suppliers')}>
              Open suppliers
            </Button>
          }
        />
        <div className="card__body" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {purchaseOrders
            .filter((o) => o.status !== 'Delivered')
            .slice(0, 3)
            .map((o) => (
              <div key={o.id} className="tile">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                  <strong style={{ fontSize: 13 }}>#{o.id}</strong>
                  <Pill tone={o.status === 'Delayed' ? 'danger' : 'warn'}>{o.status}</Pill>
                </div>
                <div className="tiny" style={{ marginTop: 4 }}>
                  {seed.suppliers.find((s) => s.id === o.supplierId)?.name} · {o.items} items
                </div>
                <div style={{ marginTop: 8, fontWeight: 600, fontSize: 13 }}>{formatKes(o.value)}</div>
              </div>
            ))}
        </div>
      </Card>
    </>
  );
}
