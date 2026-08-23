import { useMemo, useState } from 'react';
import {
  Button,
  Callout,
  Card,
  CardHeader,
  Drawer,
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
  Tiles,
  EmptyState,
  TableSkeleton,
} from '../../components';
import { useToast } from '../../components/Toast';
import { useTableState } from '../../hooks/useTableState';
import { seed } from '../../api/endpoints';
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

const BLANK: Medicine = {
  id: '',
  name: '',
  batch: '',
  category: 'Pain Relief',
  form: 'Tablet',
  shelf: '',
  stock: 0,
  reorderLevel: 100,
  price: 0,
  cost: 0,
  packSize: '',
  expiry: '2027-01-31',
  supplierId: 'SUP-01',
  prescription: false,
  soldThisMonth: 0,
  lastRestocked: '2026-08-23',
};

export function Inventory() {
  const { medicines, loading, dispatch } = useStore();
  const { toast } = useToast();

  const [editing, setEditing] = useState<Medicine | null>(null);
  const [detail, setDetail] = useState<Medicine | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Medicine | null>(null);

  const table = useTableState<Medicine>({
    items: medicines,
    perPage: 6,
    searchFields: (m) => [m.name, m.id, m.category, m.shelf, m.batch],
    filterFn: (m, filter) => {
      if (filter.startsWith('cat:')) return m.category === filter.slice(4);
      const status = stockStatus(m);
      if (filter === 'low') return status === 'low_stock';
      if (filter === 'critical') return status === 'critical';
      if (filter === 'out') return status === 'out_of_stock';
      return true;
    },
  });

  const categories = useMemo(
    () => Array.from(new Set(medicines.map((m) => m.category))).sort(),
    [medicines],
  );

  const counts = useMemo(() => {
    const s = medicines.map(stockStatus);
    return {
      total: medicines.length,
      low: s.filter((x) => x === 'low_stock').length,
      out: s.filter((x) => x === 'out_of_stock' || x === 'critical').length,
      value: medicines.reduce((sum, m) => sum + m.stock * m.cost, 0),
    };
  }, [medicines]);

  const save = (m: Medicine) => {
    const isNew = !medicines.some((x) => x.id === m.id);
    dispatch({ type: 'medicine/save', payload: m });
    setEditing(null);
    toast(isNew ? `${m.name} added to inventory` : `${m.name} updated`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles">
          <h1>Inventory &amp; Stock</h1>
          <p>Manage medicines, stock levels and expiry dates</p>
        </div>
        <div className="page-header__actions">
          <Button icon="upload" onClick={() => toast('Import started · 0 rows queued', 'warn')}>
            Import
          </Button>
          <Button icon="download" onClick={() => toast('Inventory exported as CSV')}>
            Export
          </Button>
          <Button variant="primary" icon="plus" onClick={() => setEditing({ ...BLANK })}>
            Add Medicine
          </Button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard
          label="Total Medicines"
          value={formatNumber(counts.total)}
          caption={`Across ${categories.length} categories`}
          delta="+42"
          icon="box"
          accent="accent-teal"
          active={table.filter === null}
          onClick={() => table.setFilter(null)}
        />
        <StatCard
          label="Low Stock"
          value={formatNumber(counts.low)}
          caption="Needs reorder"
          delta="6 urgent"
          direction="down"
          icon="warning"
          accent="accent-amber"
          active={table.filter === 'low'}
          onClick={() => table.setFilter(table.filter === 'low' ? null : 'low')}
        />
        <StatCard
          label="Out of Stock"
          value={formatNumber(counts.out)}
          caption="Unavailable now"
          delta="-3"
          direction="down"
          icon="alert"
          accent="accent-red"
          active={table.filter === 'out'}
          onClick={() => table.setFilter(table.filter === 'out' ? null : 'out')}
        />
        <StatCard
          label="Total Stock Value"
          value={formatKes(counts.value, { compact: true })}
          caption="Valuation today"
          delta="+5.1%"
          icon="cash"
          accent="accent-purple"
        />
      </div>

      <Card>
        <CardHeader
          title="Medicines"
          subtitle={
            table.filter
              ? `${table.filtered.length} medicines match the current filter`
              : `${medicines.length} medicines across all categories`
          }
          actions={
            <>
              <div style={{ width: 240 }}>
                <SearchField value={table.query} onChange={table.setQuery} placeholder="Search medicines…" />
              </div>
              <PopoverHost
                width={280}
                trigger={(open, toggle) => (
                  <Button size="sm" icon="filter" onClick={toggle} variant={open ? 'soft' : 'secondary'}>
                    Filter
                  </Button>
                )}
              >
                {(close) => (
                  <>
                    <PopoverLabel>Availability</PopoverLabel>
                    <PopoverItem title="All medicines" sub={`${medicines.length} items`} active={!table.filter} onClick={() => { table.setFilter(null); close(); }} />
                    <PopoverItem title="Low stock" sub={`${counts.low} items`} active={table.filter === 'low'} onClick={() => { table.setFilter('low'); close(); }} />
                    <PopoverItem title="Out of stock" sub={`${counts.out} items`} active={table.filter === 'out'} onClick={() => { table.setFilter('out'); close(); }} />
                    <PopoverLabel>Category</PopoverLabel>
                    {categories.slice(0, 5).map((c) => (
                      <PopoverItem
                        key={c}
                        title={c}
                        sub={`${medicines.filter((m) => m.category === c).length} items`}
                        active={table.filter === `cat:${c}`}
                        onClick={() => { table.setFilter(`cat:${c}`); close(); }}
                      />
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
          <EmptyState
            title="No medicines match"
            sub="Try a different search term, or clear the filter to see the full catalogue."
            action={<Button onClick={table.reset}>Clear filters</Button>}
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th className="table__num">Stock</th>
                    <th className="table__num">Reorder</th>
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
                        <td>
                          <Entity initials={initialsOf(m.name)} name={m.name} sub={`Batch #${m.batch}`} />
                        </td>
                        <td className="muted">{m.id}</td>
                        <td>
                          <Pill>{m.category}</Pill>
                        </td>
                        <td className="table__num">{formatNumber(m.stock)}</td>
                        <td className="table__num muted">{formatNumber(m.reorderLevel)}</td>
                        <td className="table__num">{formatKes(m.price)}</td>
                        <td className="muted">{formatMonthYear(m.expiry)}</td>
                        <td>
                          <Pill tone={STOCK_TONE[status]}>{STOCK_LABEL[status]}</Pill>
                        </td>
                        <td>
                          <div className="table__actions">
                            <IconButton icon="insights" label="View details" small onClick={() => setDetail(m)} />
                            <IconButton icon="edit" label="Edit" small onClick={() => setEditing(m)} />
                            <IconButton icon="delete" label="Delete" small onClick={() => setConfirmDelete(m)} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              from={table.view.from}
              to={table.view.to}
              total={table.view.total}
              noun="medicines"
              page={table.view.page}
              pages={table.view.pages}
              onPage={table.setPage}
            />
          </>
        )}
      </Card>

      {editing && (
        <MedicineForm
          medicine={editing}
          existingIds={medicines.map((m) => m.id)}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSave={save}
        />
      )}

      {detail && (
        <Drawer
          title={detail.name}
          subtitle={`${detail.id} · ${detail.category} · Shelf ${detail.shelf}`}
          onClose={() => setDetail(null)}
        >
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
              ['Selling price', formatKes(detail.price)],
              ['Unit cost', formatKes(detail.cost)],
              ['Pack size', detail.packSize || '—'],
              ['Supplier', seed.suppliers.find((s) => s.id === detail.supplierId)?.name ?? '—'],
              ['Prescription', detail.prescription ? 'Required' : 'Not required'],
              ['Sold this month', formatNumber(detail.soldThisMonth)],
              ['Status', STOCK_LABEL[stockStatus(detail)]],
            ]}
          />
          {detail.allergens?.length ? (
            <Callout tone="danger" title={`Allergen — ${detail.allergens.join(', ')}`}>
              POS blocks this line for any customer with the allergy recorded on their account.
            </Callout>
          ) : null}
          <div style={{ display: 'flex', gap: 10 }}>
            <Button block icon="edit" onClick={() => { setEditing(detail); setDetail(null); }}>
              Edit medicine
            </Button>
            <Button
              block
              variant="primary"
              icon="truck"
              onClick={() => { toast(`Restock requested for ${detail.name}`); setDetail(null); }}
            >
              Request restock
            </Button>
          </div>
        </Drawer>
      )}

      {confirmDelete && (
        <Modal
          title={`Remove ${confirmDelete.name}?`}
          subtitle="The medicine is taken out of the catalogue. Sales already recorded against it are unaffected."
          width={460}
          onClose={() => setConfirmDelete(null)}
          actions={
            <>
              <Button onClick={() => setConfirmDelete(null)}>Keep medicine</Button>
              <Button
                variant="danger"
                onClick={() => {
                  dispatch({ type: 'medicine/delete', id: confirmDelete.id });
                  toast(`${confirmDelete.name} removed from inventory`, 'warn');
                  setConfirmDelete(null);
                }}
              >
                Remove
              </Button>
            </>
          }
        >
          <Callout tone="danger">
            {formatNumber(confirmDelete.stock)} units worth {formatKes(confirmDelete.stock * confirmDelete.cost)} will
            leave the valuation
          </Callout>
        </Modal>
      )}
    </>
  );
}

function MedicineForm({
  medicine,
  existingIds,
  categories,
  onCancel,
  onSave,
}: {
  medicine: Medicine;
  existingIds: string[];
  categories: string[];
  onCancel: () => void;
  onSave: (m: Medicine) => void;
}) {
  const isNew = !existingIds.includes(medicine.id);
  const [form, setForm] = useState<Medicine>(() =>
    isNew
      ? { ...medicine, id: `PHM-${String(existingIds.length + 1).padStart(3, '0')}`, batch: String(800140 + existingIds.length) }
      : medicine,
  );
  const set = <K extends keyof Medicine>(key: K, value: Medicine[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const valid = form.name.trim().length > 1 && form.price > 0;

  return (
    <Modal
      title={isNew ? 'Add a medicine' : `Edit ${medicine.name}`}
      subtitle={
        isNew
          ? 'New medicines appear in the catalogue and at the till immediately.'
          : 'Changes apply everywhere the medicine is shown, including POS.'
      }
      width={620}
      onClose={onCancel}
      actions={
        <>
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="primary" disabled={!valid} onClick={() => onSave(form)}>
            {isNew ? 'Add medicine' : 'Save changes'}
          </Button>
        </>
      }
    >
      <div className="field-row">
        <Field label="Medicine name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Paracetamol 500mg" />
        <Field label="SKU" value={form.id} onChange={(e) => set('id', e.target.value)} />
      </div>
      <div className="field-row">
        <SelectField label="Category" options={categories} value={form.category} onChange={(v) => set('category', v)} />
        <SelectField label="Form" options={['Tablet', 'Capsule', 'Syrup', 'Injection', 'Inhaler', 'Sachet', 'Gel', 'Device']} value={form.form} onChange={(v) => set('form', v)} />
      </div>
      <div className="field-row">
        <Field label="Stock on hand" type="number" value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} />
        <Field label="Reorder level" type="number" value={form.reorderLevel} onChange={(e) => set('reorderLevel', Number(e.target.value))} />
      </div>
      <div className="field-row">
        <Field label="Selling price (KES)" type="number" value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
        <Field label="Unit cost (KES)" type="number" value={form.cost} onChange={(e) => set('cost', Number(e.target.value))} />
      </div>
      <div className="field-row">
        <Field label="Shelf" value={form.shelf} onChange={(e) => set('shelf', e.target.value)} placeholder="A-12" />
        <Field label="Expiry" type="date" value={form.expiry} onChange={(e) => set('expiry', e.target.value)} />
      </div>
      <Callout title="Stock status is derived">
        Vialo works out In stock, Low stock, Critical and Out of stock from the quantity against the
        reorder level — you never set it by hand.
      </Callout>
    </Modal>
  );
}
