import { useMemo, useState } from 'react';
import { AreaChart, DonutChart } from '../../components/Charts';
import {
  Button,
  Card,
  CardHeader,
  Entity,
  Pagination,
  Pill,
  PopoverHost,
  PopoverItem,
  PopoverLabel,
  SearchField,
  StatCard,
} from '../../components';
import { useToast } from '../../components/Toast';
import { seed } from '../../api/endpoints';
import type { Kpi } from '../../api/types';
import { useTableState } from '../../hooks/useTableState';
import { formatNumber, initialsOf } from '../../utils/format';

const statusTone: Record<Kpi['status'], 'success' | 'warn' | 'danger'> = {
  'On track': 'success',
  Watch: 'warn',
  'Off track': 'danger',
};

export function Analytics() {
  const { toast } = useToast();
  const [period, setPeriod] = useState(seed.analyticsMeta.activePeriod);
  const areas = useMemo(() => Array.from(new Set(seed.kpis.map((k) => k.area))).sort(), []);

  const table = useTableState<Kpi>({
    items: seed.kpis,
    perPage: 6,
    searchFields: (k) => [k.metric, k.scope, k.area, k.status],
    filterFn: (k, filter) => {
      if (filter.startsWith('status:')) return k.status === filter.slice(7);
      if (filter.startsWith('area:')) return k.area === filter.slice(5);
      return true;
    },
  });

  const setActivePeriod = (next: string) => {
    setPeriod(next);
    toast(`Analytics period changed to ${next}`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles"><h1>Analytics</h1><p>Track revenue, stock and customer performance</p></div>
        <div className="page-header__actions"><PopoverHost width={260} trigger={(open, toggle) => <Button icon="clock" onClick={toggle} variant={open ? 'soft' : 'secondary'}>{period}</Button>}>{(close) => <>{seed.analyticsMeta.periods.map((p) => <PopoverItem key={p} title={p} active={period === p} onClick={() => { setActivePeriod(p); close(); }} />)}</>}</PopoverHost><Button icon="download" onClick={() => toast('Analytics report exported')}>Export Report</Button></div>
      </div>

      <div className="stat-grid">
        <StatCard label="Revenue Growth" value="+18.4%" caption="Compared with previous period" delta="+18.4%" icon="trend" accent="accent-teal" active={table.filter === 'area:Sales and revenue'} onClick={() => table.setFilter(table.filter === 'area:Sales and revenue' ? null : 'area:Sales and revenue')} />
        <StatCard label="Inventory Turnover" value="6.2x" caption="Times per year" delta="+14.8%" icon="box" accent="accent-blue" active={table.filter === 'area:Stock and turnover'} onClick={() => table.setFilter(table.filter === 'area:Stock and turnover' ? null : 'area:Stock and turnover')} />
        <StatCard label="Customer Retention" value="82%" caption="Returning customers" delta="+3.1%" icon="user" accent="accent-green" onClick={() => toast('Customer retention trend opened')} />
        <StatCard label="Avg. Basket Size" value="4.6 items" caption="Per transaction" delta="+0.4" icon="cart" accent="accent-purple" onClick={() => toast('Basket size benchmark opened')} />
      </div>

      <div className="row-2">
        <Card><CardHeader title="Monthly Revenue Performance" subtitle={`Period · ${period}`} /><div className="card__body"><AreaChart data={seed.revenueTrend.map((d) => ({ label: d.month, value: d.revenue }))} /></div></Card>
        <Card><CardHeader title="Inventory Distribution" subtitle={`${formatNumber(seed.analyticsMeta.totalStock)} units by form`} /><div className="card__body"><DonutChart data={seed.inventoryDistribution} total={seed.analyticsMeta.totalStock} /><div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{seed.inventoryDistribution.map((d) => <div key={d.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: `var(--${d.colorToken})` }} />{d.label}</span><span className="muted">{formatNumber(d.value)} · {d.share}%</span></div>)}</div></div></Card>
      </div>

      <Card>
        <CardHeader title="Key Performance Indicators" subtitle={table.filter ? `${table.filtered.length} KPIs match the current filter` : `${seed.kpis.length} KPIs tracked`} actions={<><div style={{ width: 240 }}><SearchField value={table.query} onChange={table.setQuery} placeholder="Search KPIs…" /></div><PopoverHost width={300} trigger={(open, toggle) => <Button size="sm" icon="filter" onClick={toggle} variant={open ? 'soft' : 'secondary'}>Filter</Button>}>{(close) => <><PopoverLabel>Status</PopoverLabel><PopoverItem title="All KPIs" sub={`${seed.kpis.length} metrics`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />{(['On track', 'Watch', 'Off track'] as Kpi['status'][]).map((status) => <PopoverItem key={status} title={status} sub={`${seed.kpis.filter((k) => k.status === status).length} metrics`} active={table.filter === `status:${status}`} onClick={() => { table.setFilter(`status:${status}`); close(); }} />)}<PopoverLabel>Area</PopoverLabel>{areas.map((area) => <PopoverItem key={area} title={area} active={table.filter === `area:${area}`} onClick={() => { table.setFilter(`area:${area}`); close(); }} />)}</>}</PopoverHost></>} />
        <div className="table-wrap"><table className="table"><thead><tr><th>Metric</th><th>Current</th><th>Previous</th><th>Change</th><th>Target</th><th>Status</th></tr></thead><tbody>{table.view.slice.map((k) => <tr key={k.id}><td><Entity initials={initialsOf(k.metric)} name={k.metric} sub={k.scope} /></td><td>{k.current}</td><td className="muted">{k.previous}</td><td style={{ color: k.direction === 'up' ? 'var(--success-fg)' : 'var(--danger-fg)' }}>{k.change}</td><td className="muted">{k.target}</td><td><Pill tone={statusTone[k.status]}>{k.status}</Pill></td></tr>)}</tbody></table></div>
        <Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="KPIs" page={table.view.page} pages={table.view.pages} onPage={table.setPage} />
      </Card>
    </>
  );
}
