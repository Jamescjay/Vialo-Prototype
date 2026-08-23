import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Callout,
  Drawer,
  Icon,
  KeyValue,
  Modal,
  Pill,
  SearchField,
  Tabs,
} from '../../components';
import { useToast } from '../../components/Toast';
import { useStore } from '../../store/AppDataProvider';
import type { Medicine, Sale } from '../../api/types';
import { formatKes, formatNumber, initialsOf, stockStatus, STOCK_LABEL } from '../../utils/format';
import './pos.css';

type Payment = Sale['payment'];

export function Pos() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    medicines,
    customers,
    basket,
    basketCustomerId,
    basketTotals,
    register,
    checkout,
    dispatch,
  } = useStore();

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('All');
  const [payment, setPayment] = useState<Payment>('M-Pesa');
  const [charging, setCharging] = useState(false);
  const [paid, setPaid] = useState<Sale | null>(null);
  const [blocked, setBlocked] = useState<Medicine | null>(null);
  const [pickCustomer, setPickCustomer] = useState(false);
  const [customerQuery, setCustomerQuery] = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(medicines.map((m) => m.category)))],
    [medicines],
  );

  const customer = customers.find((c) => c.id === basketCustomerId) ?? null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const inTab = tab === 'All' || m.category === tab;
      const inQuery = !q || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
      return inTab && inQuery;
    });
  }, [medicines, tab, query]);

  const customerMatches = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return customers.slice(0, 5);
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 5);
  }, [customers, customerQuery]);

  const addToBasket = (m: Medicine) => {
    if (!register.open) {
      toast('Open the register on the Dashboard before selling', 'warn');
      return;
    }
    const clash = customer?.allergies.some((a) => m.allergens?.includes(a));
    if (clash) {
      setBlocked(m);
      return;
    }
    dispatch({
      type: 'basket/add',
      line: { medicineId: m.id, name: m.name, qty: 1, unitPrice: m.price, stock: m.stock },
    });
    toast(`${m.name} added · ${m.stock - 1} left on shelf`);
  };

  const charge = () => {
    const sale = checkout(payment);
    setCharging(false);
    setPaid(sale);
    toast(`${sale.id} saved to Sales · receipt printed`);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header__titles">
          <h1>Point of Sale</h1>
          <p>Scan or search medicines to build the basket</p>
        </div>
        <div className="page-header__actions">
          <Pill tone={register.open ? 'success' : 'warn'}>
            {register.open ? `Register open · ${register.till}` : 'Register closed'}
          </Pill>
          {!register.open && (
            <Button variant="primary" icon="clock" onClick={() => navigate('/cashier/dashboard')}>
              Open register
            </Button>
          )}
        </div>
      </div>

      <div className="pos">
        <div className="pos__left">
          <div className="pos__scan">
            <SearchField value={query} onChange={setQuery} placeholder="Scan barcode or search medicine…" />
            <Button icon="scan" onClick={() => toast('Scanner ready — point at the barcode')}>
              Scan
            </Button>
          </div>

          <Tabs items={categories.slice(0, 7)} value={tab} onChange={setTab} />

          {visible.length === 0 ? (
            <div className="card" style={{ padding: 48, textAlign: 'center' }}>
              <span className="muted">No medicines match “{query}”.</span>
            </div>
          ) : (
            <div className="pos__grid">
              {visible.map((m) => {
                const status = stockStatus(m);
                return (
                  <button
                    key={m.id}
                    className="pos-card"
                    disabled={m.stock === 0}
                    onClick={() => addToBasket(m)}
                    title={m.stock === 0 ? 'Out of stock' : `Add ${m.name}`}
                  >
                    <span className="pos-card__thumb">{initialsOf(m.name)[0]}</span>
                    <span className="pos-card__name">{m.name}</span>
                    <span className="pos-card__meta">
                      <span className="pos-card__price">{formatKes(m.price)}</span>
                      <Pill tone={status === 'in_stock' ? 'neutral' : status === 'out_of_stock' ? 'danger' : 'warn'}>
                        {status === 'in_stock' ? m.category : STOCK_LABEL[status]}
                      </Pill>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="cart">
          <div className="cart__head">
            <div>
              <div className="cart__title">Current Basket</div>
              <div className="cart__order">Order #INV-4822</div>
            </div>
            <Pill tone="info">{basketTotals.count} items</Pill>
          </div>

          <button
            className={customer ? 'cart__customer cart__customer--attached' : 'cart__customer'}
            onClick={() => (customer ? dispatch({ type: 'basket/customer', customerId: null }) : setPickCustomer(true))}
          >
            {customer ? (
              <>
                <span className="avatar" style={{ width: 18, height: 18, fontSize: 9 }}>
                  {initialsOf(customer.name)}
                </span>
                <span style={{ flex: 1 }}>{customer.name}</span>
                <span className="tiny" style={{ color: 'inherit' }}>
                  {customer.tier} · {formatNumber(customer.points)} pts
                </span>
                <Icon name="close" size={13} />
              </>
            ) : (
              <>
                <Icon name="plus" size={14} />
                <span style={{ flex: 1 }}>Attach a registered customer</span>
                <span className="tiny">Optional</span>
              </>
            )}
          </button>

          <div className="cart__items">
            {basket.length === 0 ? (
              <div className="cart__empty">
                <Icon name="cart" size={26} />
                <strong style={{ fontSize: 13 }}>No items yet</strong>
                <span className="tiny">Scan a barcode or tap a medicine</span>
              </div>
            ) : (
              basket.map((line) => (
                <div key={line.medicineId} className="cart-line">
                  <div style={{ minWidth: 0 }}>
                    <div className="cart-line__name">{line.name}</div>
                    <div className="stepper">
                      <button
                        onClick={() => dispatch({ type: 'basket/qty', medicineId: line.medicineId, qty: line.qty - 1 })}
                        aria-label={`Reduce ${line.name}`}
                      >
                        −
                      </button>
                      <span className="stepper__qty">{line.qty}</span>
                      <button
                        onClick={() => dispatch({ type: 'basket/qty', medicineId: line.medicineId, qty: line.qty + 1 })}
                        aria-label={`Increase ${line.name}`}
                      >
                        +
                      </button>
                      <span className="stepper__unit">{formatKes(line.unitPrice)} each</span>
                    </div>
                  </div>
                  <span className="cart-line__total">{formatKes(line.qty * line.unitPrice)}</span>
                </div>
              ))
            )}
          </div>

          <div className="cart__methods">
            {(['M-Pesa', 'Cash', 'Card'] as Payment[]).map((m) => (
              <Button key={m} size="sm" variant={payment === m ? 'primary' : 'secondary'} onClick={() => setPayment(m)}>
                {m}
              </Button>
            ))}
          </div>

          <div className="cart__totals">
            <div className="cart__row">
              <span>Subtotal</span>
              <span>{formatKes(basketTotals.subtotal)}</span>
            </div>
            <div className="cart__row">
              <span>VAT (16%)</span>
              <span>{formatKes(basketTotals.vat)}</span>
            </div>
            <div className="cart__row cart__row--total">
              <span>Total</span>
              <span>{formatKes(basketTotals.total)}</span>
            </div>
          </div>

          <Button
            variant="primary"
            block
            disabled={basket.length === 0 || !register.open}
            onClick={() => setCharging(true)}
          >
            Charge {formatKes(basketTotals.total)}
          </Button>
        </aside>
      </div>

      {pickCustomer && (
        <Drawer title="Attach a customer" subtitle="Optional — most customers are walk-ins" onClose={() => setPickCustomer(false)}>
          <SearchField value={customerQuery} onChange={setCustomerQuery} placeholder="Search name or phone…" autoFocus />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {customerMatches.map((c) => (
              <button
                key={c.id}
                className="popover__item"
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => {
                  dispatch({ type: 'basket/customer', customerId: c.id });
                  setPickCustomer(false);
                  toast(`${c.name} attached · ${formatNumber(c.points)} points available`);
                }}
              >
                <span className="popover__dot" />
                <span className="popover__text">
                  <span className="popover__title">{c.name}</span>
                  <span className="popover__sub" style={{ display: 'block' }}>
                    {c.phone} · {c.tier} · {c.orders} orders
                  </span>
                </span>
              </button>
            ))}
          </div>
          <Callout title="Why attach one?">
            Attaching a registered customer earns loyalty points and lets Vialo enforce any allergies
            on file. Skipping it changes nothing about the sale being recorded.
          </Callout>
          <Button block icon="plus" onClick={() => { setPickCustomer(false); navigate('/cashier/customers'); }}>
            Add a new customer
          </Button>
        </Drawer>
      )}

      {blocked && (
        <Modal
          title={`${blocked.name} is blocked`}
          subtitle={`${customer?.name} has ${blocked.allergens?.join(', ')} recorded as an allergy. Vialo will not let this line through without a pharmacist override.`}
          width={520}
          onClose={() => setBlocked(null)}
          actions={
            <>
              <Button onClick={() => setBlocked(null)}>Remove line</Button>
              <Button
                variant="danger"
                onClick={() => {
                  dispatch({
                    type: 'basket/add',
                    line: { medicineId: blocked.id, name: blocked.name, qty: 1, unitPrice: blocked.price, stock: blocked.stock },
                  });
                  toast('Pharmacist override recorded', 'warn');
                  setBlocked(null);
                }}
              >
                Pharmacist override
              </Button>
            </>
          }
        >
          <Callout tone="danger">Allergy on file · recorded on the customer account</Callout>
        </Modal>
      )}

      {charging && (
        <Modal
          title={`Charge ${formatKes(basketTotals.total)} to ${payment}`}
          subtitle={
            payment === 'M-Pesa'
              ? 'The cashier keys the customer’s phone number and an STK push is sent to it. The number is used for this payment only — it does not create an account.'
              : payment === 'Cash'
                ? 'Open the drawer, take the cash and count the change back to the customer.'
                : 'Insert or tap the card on the terminal and wait for approval.'
          }
          width={480}
          onClose={() => setCharging(false)}
          actions={
            <>
              <Button onClick={() => setCharging(false)}>Cancel</Button>
              <Button variant="primary" onClick={charge}>
                {payment === 'M-Pesa' ? 'Confirm payment' : 'Complete sale'}
              </Button>
            </>
          }
        >
          <Callout title="Nothing is recorded yet">
            The medicines stay on the counter until this screen confirms payment. Only then does
            Vialo write the sale, decrement stock and file the takings.
          </Callout>
          <KeyValue
            rows={[
              ['Items', String(basketTotals.count)],
              ['Subtotal', formatKes(basketTotals.subtotal)],
              ['VAT (16%)', formatKes(basketTotals.vat)],
              ['Customer', customer ? `${customer.name} · ${customer.tier}` : 'Walk-in · not registered'],
            ]}
          />
        </Modal>
      )}

      {paid && (
        <Modal
          title={`Paid · ${formatKes(paid.total)}`}
          subtitle={`${paid.payment} confirmed reference ${paid.reference}. Sale ${paid.id} is on the Sales page and stock has been decremented.`}
          width={480}
          onClose={() => setPaid(null)}
          actions={
            <>
              <Button onClick={() => { setPaid(null); toast('Receipt printed'); }}>Print receipt</Button>
              <Button variant="primary" onClick={() => setPaid(null)}>
                Start next sale
              </Button>
            </>
          }
        >
          <KeyValue
            rows={[
              ['Items', String(paid.itemCount)],
              ['Subtotal', formatKes(paid.subtotal)],
              ['VAT (16%)', formatKes(paid.vat)],
              ['Paid by', paid.payment],
              ['Reference', paid.reference],
              ['Customer', paid.customerId ? paid.customerName : 'Walk-in · not registered'],
              ['Recorded as', paid.id],
            ]}
          />
        </Modal>
      )}
    </>
  );
}
