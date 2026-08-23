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
import type { PurchaseOrder, PurchaseOrderStatus, Supplier } from '../../api/types';
import { useTableState } from '../../hooks/useTableState';
import { useStore } from '../../store/AppDataProvider';
import { formatDate, formatKes, formatNumber, initialsOf } from '../../utils/format';

const statusTone: Record<PurchaseOrderStatus, 'success' | 'danger' | 'warn' | 'info' | 'neutral'> = {
  Delivered: 'success',
  Delayed: 'danger',
  Awaiting: 'warn',
  Invoiced: 'info',
  Cancelled: 'neutral',
};

const supplierName = (supplier?: Supplier) => supplier?.name ?? 'Unknown supplier';

export function Suppliers() {
  const { purchaseOrders, loading, dispatch } = useStore();
  const { toast } = useToast();
  const [editing, setEditing] = useState<PurchaseOrder | null>(null);
  const [detail, setDetail] = useState<PurchaseOrder | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<PurchaseOrder | null>(null);

  const suppliersById = useMemo(() => new Map(seed.suppliers.map((s) => [s.id, s])), []);
  const supplierOptions = useMemo(() => seed.suppliers.map((s) => s.name), []);

  const table = useTableState<PurchaseOrder>({
    items: purchaseOrders,
    perPage: 6,
    searchFields: (o) => {
      const supplier = suppliersById.get(o.supplierId);
      return [o.id, supplier?.name, supplier?.location, o.status, o.deliveryPoint];
    },
    filterFn: (o, filter) => {
      if (filter.startsWith('status:')) return o.status === filter.slice(7);
      if (filter.startsWith('supplier:')) return o.supplierId === filter.slice(9);
      return true;
    },
  });

  const stats = useMemo(() => ({
    active: new Set(purchaseOrders.filter((o) => o.status !== 'Cancelled').map((o) => o.supplierId)).size,
    open: purchaseOrders.filter((o) => o.status === 'Awaiting').length,
    delayed: purchaseOrders.filter((o) => o.status === 'Delayed').length,
    spend: purchaseOrders.reduce((sum, o) => sum + o.value, 0),
  }), [purchaseOrders]);

  const save = (order: PurchaseOrder) => {
    const isNew = !purchaseOrders.some((o) => o.id === order.id);
    dispatch({ type: 'order/save', payload: order });
    setEditing(null);
    toast(isNew ? `Purchase order ${order.id} created` : `Purchase order ${order.id} updated`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles"><h1>Suppliers</h1><p>Track suppliers, purchase orders and inbound stock</p></div>
        <div className="page-header__actions"><Button icon="download" onClick={() => toast('Supplier orders exported')}>Export</Button><Button variant="primary" icon="plus" onClick={() => setEditing(blankOrder(purchaseOrders.length, seed.suppliers[0]?.id ?? 'SUP-01'))}>New Purchase Order</Button></div>
      </div>

      <div className="stat-grid">
        <StatCard label="Active Suppliers" value={formatNumber(stats.active)} caption="Approved trading partners" icon="truck" accent="accent-teal" active={!table.filter} onClick={() => table.setFilter(null)} />
        <StatCard label="Open Orders" value={formatNumber(stats.open)} caption="Awaiting delivery" icon="clock" accent="accent-amber" active={table.filter === 'status:Awaiting'} onClick={() => table.setFilter(table.filter === 'status:Awaiting' ? null : 'status:Awaiting')} />
        <StatCard label="Delayed Shipments" value={formatNumber(stats.delayed)} caption="Needs follow-up" direction="down" icon="alert" accent="accent-red" active={table.filter === 'status:Delayed'} onClick={() => table.setFilter(table.filter === 'status:Delayed' ? null : 'status:Delayed')} />
        <StatCard label="Spend This Month" value={formatKes(stats.spend, { compact: true })} caption="Purchase order value" icon="cash" accent="accent-purple" />
      </div>

      <Card>
        <CardHeader title="Purchase Orders" subtitle={table.filter ? `${table.filtered.length} orders match the current filter` : `${purchaseOrders.length} purchase orders`} actions={<><div style={{ width: 240 }}><SearchField value={table.query} onChange={table.setQuery} placeholder="Search suppliers…" /></div><PopoverHost width={300} trigger={(open, toggle) => <Button size="sm" icon="filter" onClick={toggle} variant={open ? 'soft' : 'secondary'}>Filter</Button>}>{(close) => <><PopoverLabel>Status</PopoverLabel><PopoverItem title="All orders" sub={`${purchaseOrders.length} orders`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />{(['Awaiting', 'Delayed', 'Delivered', 'Invoiced', 'Cancelled'] as PurchaseOrderStatus[]).map((status) => <PopoverItem key={status} title={status} sub={`${purchaseOrders.filter((o) => o.status === status).length} orders`} active={table.filter === `status:${status}`} onClick={() => { table.setFilter(`status:${status}`); close(); }} />)}<PopoverLabel>Supplier</PopoverLabel>{seed.suppliers.slice(0, 4).map((s) => <PopoverItem key={s.id} title={s.name} sub={s.location} active={table.filter === `supplier:${s.id}`} onClick={() => { table.setFilter(`supplier:${s.id}`); close(); }} />)}</>}</PopoverHost></>} />
        {loading ? <TableSkeleton rows={6} cols={8} /> : table.view.slice.length === 0 ? <EmptyState title="No purchase orders match" sub="Try a different supplier, status or search term." action={<Button onClick={table.reset}>Clear filters</Button>} /> : <><div className="table-wrap"><table className="table"><thead><tr><th>Supplier</th><th>Order</th><th className="table__num">Items</th><th>Ordered</th><th>Expected</th><th className="table__num">Value</th><th>Status</th><th /></tr></thead><tbody>{table.view.slice.map((o) => { const supplier = suppliersById.get(o.supplierId); return <tr key={o.id}><td><Entity initials={initialsOf(supplierName(supplier))} name={supplierName(supplier)} sub={`${supplier?.location ?? '—'} · ${supplier?.years ?? 0} yrs`} /></td><td className="muted">#{o.id}</td><td className="table__num">{formatNumber(o.items)}</td><td className="muted">{formatDate(o.ordered)}</td><td className="muted">{formatDate(o.expected)}</td><td className="table__num">{formatKes(o.value)}</td><td><Pill tone={statusTone[o.status]}>{o.status}</Pill></td><td><div className="table__actions"><IconButton icon="insights" label="View details" small onClick={() => setDetail(o)} /><IconButton icon="edit" label="Edit" small onClick={() => setEditing(o)} /><IconButton icon="delete" label="Cancel order" small onClick={() => setConfirmCancel(o)} /></div></td></tr>; })}</tbody></table></div><Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="orders" page={table.view.page} pages={table.view.pages} onPage={table.setPage} /></>}
      </Card>

      {editing && <OrderForm order={editing} existingCount={purchaseOrders.length} suppliers={seed.suppliers} supplierOptions={supplierOptions} onCancel={() => setEditing(null)} onSave={save} />}
      {detail && <OrderDrawer order={detail} supplier={suppliersById.get(detail.supplierId)} onClose={() => setDetail(null)} onChase={() => toast(`Chaser sent to ${supplierName(suppliersById.get(detail.supplierId))}`)} onReceive={() => { dispatch({ type: 'order/save', payload: { ...detail, status: 'Delivered', received: detail.items } }); toast(`${detail.id} marked received`); setDetail(null); }} />}
      {confirmCancel && <Modal title={`Cancel order #${confirmCancel.id}?`} subtitle="The purchase order remains visible but is marked as cancelled." width={460} onClose={() => setConfirmCancel(null)} actions={<><Button onClick={() => setConfirmCancel(null)}>Keep order</Button><Button variant="danger" onClick={() => { dispatch({ type: 'order/cancel', id: confirmCancel.id }); toast(`${confirmCancel.id} cancelled`, 'warn'); setConfirmCancel(null); }}>Cancel order</Button></>}><Callout tone="danger">Expected stock worth {formatKes(confirmCancel.value)} will no longer be counted as inbound.</Callout></Modal>}
    </>
  );
}

function blankOrder(n: number, supplierId: string): PurchaseOrder {
  return { id: `PO-${2297 + n}`, supplierId, items: 1, ordered: '2026-08-23', expected: '2026-08-30', value: 0, status: 'Awaiting', received: 0, deliveryPoint: 'Main branch store' };
}

function OrderForm({ order, existingCount, suppliers, supplierOptions, onCancel, onSave }: { order: PurchaseOrder; existingCount: number; suppliers: Supplier[]; supplierOptions: string[]; onCancel: () => void; onSave: (order: PurchaseOrder) => void }) {
  const [form, setForm] = useState<PurchaseOrder>(() => order.id ? order : blankOrder(existingCount, suppliers[0]?.id ?? 'SUP-01'));
  const set = <K extends keyof PurchaseOrder>(key: K, value: PurchaseOrder[K]) => setForm((o) => ({ ...o, [key]: value }));
  const supplier = suppliers.find((s) => s.id === form.supplierId) ?? suppliers[0];
  const valid = form.items > 0 && form.value > 0 && form.expected.length > 0;
  return <Modal title={order.id ? `Edit ${order.id}` : 'New purchase order'} subtitle="Inbound orders appear immediately in supplier tracking." width={620} onClose={onCancel} actions={<><Button onClick={onCancel}>Cancel</Button><Button variant="primary" disabled={!valid} onClick={() => onSave(form)}>{order.id ? 'Save changes' : 'Create order'}</Button></>}><div className="field-row"><SelectField label="Supplier" options={supplierOptions} value={supplierName(supplier)} onChange={(v) => set('supplierId', suppliers.find((s) => s.name === v)?.id ?? form.supplierId)} /><Field label="Items" type="number" value={form.items} onChange={(e) => set('items', Number(e.target.value))} /></div><div className="field-row"><Field label="Expected date" type="date" value={form.expected} onChange={(e) => set('expected', e.target.value)} /><Field label="Value (KES)" type="number" value={form.value} onChange={(e) => set('value', Number(e.target.value))} /></div><Field label="Delivery point" value={form.deliveryPoint} onChange={(e) => set('deliveryPoint', e.target.value)} /><Callout>Orders are created as Awaiting until stock is received or the supplier invoices.</Callout></Modal>;
}

function OrderDrawer({ order, supplier, onClose, onChase, onReceive }: { order: PurchaseOrder; supplier?: Supplier; onClose: () => void; onChase: () => void; onReceive: () => void }) {
  return <Drawer title={supplierName(supplier)} subtitle={`${order.id} · ${order.status}`} onClose={onClose}><Tiles items={[[formatNumber(order.items), 'Line items'], [formatKes(order.value), 'Value'], [formatDate(order.expected), 'Expected']]} /><KeyValue rows={[[ 'Ordered', formatDate(order.ordered) ], [ 'Payment terms', supplier?.terms ?? '—' ], [ 'Delivery point', order.deliveryPoint ], [ 'Received so far', `${formatNumber(order.received)} of ${formatNumber(order.items)}` ], [ 'Contact', supplier?.contact ?? '—' ], [ 'Status', order.status ]]} /><div style={{ display: 'flex', gap: 10 }}><Button block icon="truck" onClick={onChase}>Chase supplier</Button><Button block variant="primary" icon="check" onClick={onReceive}>Mark received</Button></div></Drawer>;
}
