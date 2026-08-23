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
import { useStore } from '../../store/AppDataProvider';
import type { Medicine } from '../../api/types';
import {
  formatKes,
  formatMonthYear,
  formatNumber,
  initialsOf,
  STOCK_LABEL,
  STOCK_TONE,
  stockStatus,
} from '../../utils/format';

export function ViewStocks() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { medicines, loading, dispatch } = useStore();

  const [detail, setDetail] = useState<Medicine | null>(null);
  const [restock, setRestock] = useState<Medicine | null>(null);
  const [qty, setQty] = useState(300);

  const table = useTableState<Medicine>({
    items: medicines,
    perPage: 6,
    searchFields: (m) => [m.name, m.id, m.category, m.shelf],
    filterFn: (m, filter) => {
      if (filter.startsWith('cat:')) return m.category === filter.slice(4);
      const s = stockStatus(m);
      if (filter === 'in') return s === 'in_stock';
      if (filter === 'low') return s === 'low_stock' || s === 'critical';
      if (filter === 'out') return s === 'out_of_stock';
      return true;
    },
  });

  const counts = useMemo(() => {
    const s = medicines.map(stockStatus);
    return {
      total: medicines.length,
      inStock: s.filter((x) => x === 'in_stock').length,
      low: s.filter((x) => x === 'low_stock' || x === 'critical').length,
      out: s.filter((x) => x === 'out_of_stock').length,
    };
  }, [medicines]);

  const categories = useMemo(
    () => Array.from(new Set(medicines.map((m) => m.category))).sort(),
    [medicines],
  );

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles">
          <h1>View Stocks</h1>
          <p>Check availability, price and expiry before dispensing</p>
        </div>
        <div className="page-header__actions">
          <Button icon="print" onClick={() => toast('Shelf list sent to the counter printer')}>
            Print
          </Button>
          <Button variant="primary" icon="truck" onClick={() => setRestock(medicines[1] ?? null)}>
            Request Restock
          </Button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Medicines" value={formatNumber(counts.total)} caption={`Across ${categories.length} categories`} delta="+42" icon="box" accent="accent-teal" active={!table.filter} onClick={() => table.setFilter(null)} />
        <StatCard label="In Stock" value={formatNumber(counts.inStock)} caption="Ready to dispense" delta="+38" icon="check" accent="accent-green" active={table.filter === 'in'} onClick={() => table.setFilter(table.filter === 'in' ? null : 'in')} />
        <StatCard label="Low Stock" value={formatNumber(counts.low)} caption="Sell with care" delta="6 urgent" direction="down" icon="warning" accent="accent-amber" active={table.filter === 'low'} onClick={() => table.setFilter(table.filter === 'low' ? null : 'low')} />
        <StatCard label="Out of Stock" value={formatNumber(counts.out)} caption="Do not promise" delta="-3" direction="down" icon="alert" accent="accent-red" active={table.filter === 'out'} onClick={() => table.setFilter(table.filter === 'out' ? null : 'out')} />
      </div>

      <Card>
        <CardHeader
          title="Medicine Availability"
          subtitle="Read-only view — contact admin to edit"
          actions={
            <>
              <div style={{ width: 240 }}>
                <SearchField value={table.query} onChange={table.setQuery} placeholder="Search medicines…" />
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
                    <PopoverLabel>Availability</PopoverLabel>
                    <PopoverItem title="All medicines" sub={`${counts.total} items`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />
                    <PopoverItem title="In stock" sub={`${counts.inStock} items`} active={table.filter === 'in'} onClick={() => { table.setFilter('in'); close(); }} />
                    <PopoverItem title="Low stock" sub={`${counts.low} items`} active={table.filter === 'low'} onClick={() => { table.setFilter('low'); close(); }} />
                    <PopoverItem title="Out of stock" sub={`${counts.out} items`} active={table.filter === 'out'} onClick={() => { table.setFilter('out'); close(); }} />
                    <PopoverLabel>Category</PopoverLabel>
                    {categories.slice(0, 4).map((c) => (
                      <PopoverItem key={c} title={c} sub={`${medicines.filter((m) => m.category === c).length} items`} active={table.filter === `cat:${c}`} onClick={() => { table.setFilter(`cat:${c}`); close(); }} />
                    ))}
                  </>
                )}
              </PopoverHost>
            </>
          }
        />

        {loading ? (
          <TableSkeleton rows={6} cols={8} />
        ) : table.view.slice.length === 0 ? (
          <EmptyState title="No medicines match" sub="Try a different search term or clear the filter." action={<Button onClick={table.reset}>Clear filters</Button>} />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Shelf</th>
                    <th className="table__num">Stock</th>
                    <th className="table__num">Price</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {table.view.slice.map((m) => {
                    const status = stockStatus(m);
                    return (
                      <tr key={m.id}>
                        <td><Entity initials={initialsOf(m.name)} name={m.name} sub={`Batch #${m.batch}`} /></td>
                        <td className="muted">{m.id}</td>
                        <td><Pill>{m.category}</Pill></td>
                        <td className="muted">{m.shelf}</td>
                        <td className="table__num">{formatNumber(m.stock)}</td>
                        <td className="table__num">{formatKes(m.price)}</td>
                        <td className="muted">{formatMonthYear(m.expiry)}</td>
                        <td><Pill tone={STOCK_TONE[status]}>{STOCK_LABEL[status]}</Pill></td>
                        <td>
                          <div className="table__actions">
                            <IconButton icon="insights" label="View details" small onClick={() => setDetail(m)} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination from={table.view.from} to={table.view.to} total={table.view.total} noun="medicines" page={table.view.page} pages={table.view.pages} onPage={table.setPage} />
          </>
        )}
      </Card>

      {detail && (
        <Drawer title={detail.name} subtitle={`${detail.id} · ${detail.category} · Shelf ${detail.shelf}`} onClose={() => setDetail(null)}>
          <Tiles
            items={[
              [formatNumber(detail.stock), 'In stock'],
              [formatNumber(detail.reorderLevel), 'Reorder at'],
              [formatMonthYear(detail.expiry), 'Expiry'],
            ]}
          />
          <KeyValue
            rows={[
              ['Batch', `#${detail.batch}`],
              ['Price', formatKes(detail.price)],
              ['Pack size', detail.packSize],
              ['Prescription', detail.prescription ? 'Required' : 'Not required'],
              ['Last restocked', detail.lastRestocked],
              ['Status', STOCK_LABEL[stockStatus(detail)]],
            ]}
          />
          {stockStatus(detail) !== 'in_stock' && (
            <Callout tone="warn" title="Below reorder level">
              {detail.stock} of {detail.reorderLevel} left. Keep dispensing, but flag it to the admin —
              a cashier cannot change stock or raise a purchase order.
            </Callout>
          )}
          {detail.allergens?.length ? (
            <Callout tone="danger" title={`Allergen — ${detail.allergens.join(', ')}`}>
              POS blocks this line for any customer with the allergy on file.
            </Callout>
          ) : null}
          <div style={{ display: 'flex', gap: 10 }}>
            <Button block icon="truck" onClick={() => { setRestock(detail); setDetail(null); }}>
              Request restock
            </Button>
            <Button
              block
              variant="primary"
              icon="cart"
              disabled={detail.stock === 0}
              onClick={() => {
                dispatch({
                  type: 'basket/add',
                  line: { medicineId: detail.id, name: detail.name, qty: 1, unitPrice: detail.price, stock: detail.stock },
                });
                toast(`${detail.name} added to the basket`);
                setDetail(null);
                navigate('/cashier/pos');
              }}
            >
              Add to basket
            </Button>
          </div>
        </Drawer>
      )}

      {restock && (
        <Modal
          title="Request a restock"
          subtitle="This notifies the pharmacy administrator. It does not change stock levels — only the admin can do that."
          width={520}
          onClose={() => setRestock(null)}
          actions={
            <>
              <Button onClick={() => setRestock(null)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={() => {
                  toast(`Restock requested for ${restock.name} · admin notified`);
                  setRestock(null);
                }}
              >
                Send request
              </Button>
            </>
          }
        >
          <div className="field-row">
            <KeyValue rows={[['Medicine', `${restock.name} · ${restock.id}`]]} />
            <KeyValue rows={[['Current stock', `${formatNumber(restock.stock)} units`]]} />
          </div>
          <div className="field-row">
            <label className="field">
              <span className="field__label">Suggested quantity</span>
              <input className="field__control" type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
            </label>
            <KeyValue rows={[['Urgency', stockStatus(restock) === 'critical' ? 'Urgent' : 'Normal']]} />
          </div>
          <Callout title="Read-only module">
            Requesting a restock writes a message, not a stock change. The admin receives it on
            Suppliers and decides whether to raise a purchase order.
          </Callout>
        </Modal>
      )}
    </>
  );
}
