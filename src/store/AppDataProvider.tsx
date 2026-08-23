import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react';
import { seed } from '../api/endpoints';
import type {
  Customer,
  LedgerEntry,
  Medicine,
  PurchaseOrder,
  RegisterState,
  ReportItem,
  Sale,
  SaleLine,
  Session,
  StaffMember,
} from '../api/types';
import { nextId, randomRef, timeNow } from '../utils/format';

/**
 * In-session mutable store.
 *
 * Hydrated once from the JSON seed through the API layer, then mutated locally so
 * that create/edit/delete actions produce visible changes during a demo. Nothing
 * is persisted — a refresh returns the prototype to its seeded state.
 */

export interface BasketLine extends SaleLine {
  stock: number;
}

interface State {
  loading: boolean;
  medicines: Medicine[];
  customers: Customer[];
  purchaseOrders: PurchaseOrder[];
  sales: Sale[];
  staff: StaffMember[];
  ledger: LedgerEntry[];
  reports: ReportItem[];
  auditLog: { id: string; at: string; action: string; detail: string }[];
  basket: BasketLine[];
  basketCustomerId: string | null;
  register: RegisterState;
}

type Action =
  | { type: 'hydrate'; payload: Omit<State, 'loading' | 'basket' | 'basketCustomerId' | 'register'> }
  | { type: 'medicine/save'; payload: Medicine }
  | { type: 'medicine/delete'; id: string }
  | { type: 'medicine/adjustStock'; id: string; delta: number }
  | { type: 'customer/save'; payload: Customer }
  | { type: 'customer/delete'; id: string }
  | { type: 'order/save'; payload: PurchaseOrder }
  | { type: 'order/cancel'; id: string }
  | { type: 'staff/save'; payload: StaffMember }
  | { type: 'staff/delete'; id: string }
  | { type: 'ledger/add'; payload: LedgerEntry }
  | { type: 'report/add'; payload: ReportItem }
  | { type: 'report/delete'; id: string }
  | { type: 'sale/add'; payload: Sale }
  | { type: 'sale/refund'; id: string }
  | { type: 'audit/add'; action: string; detail: string }
  | { type: 'basket/add'; line: BasketLine }
  | { type: 'basket/qty'; medicineId: string; qty: number }
  | { type: 'basket/remove'; medicineId: string }
  | { type: 'basket/clear' }
  | { type: 'basket/customer'; customerId: string | null }
  | { type: 'register/open'; float: number; note?: string }
  | { type: 'register/close' }
  | { type: 'register/restore'; payload: RegisterState };

const initialState: State = {
  loading: true,
  medicines: [],
  customers: [],
  purchaseOrders: [],
  sales: [],
  staff: [],
  ledger: [],
  reports: [],
  auditLog: [],
  basket: [],
  basketCustomerId: null,
  register: { open: false, till: 'Till 2', openedAt: null, openingFloat: 0 },
};

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((entry) => entry.id === item.id);
  if (idx === -1) return [item, ...list];
  const copy = [...list];
  copy[idx] = item;
  return copy;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { ...state, ...action.payload, loading: false };

    case 'medicine/save':
      return { ...state, medicines: upsert(state.medicines, action.payload) };
    case 'medicine/delete':
      return { ...state, medicines: state.medicines.filter((m) => m.id !== action.id) };
    case 'medicine/adjustStock':
      return {
        ...state,
        medicines: state.medicines.map((m) =>
          m.id === action.id ? { ...m, stock: Math.max(0, m.stock + action.delta) } : m,
        ),
      };

    case 'customer/save':
      return { ...state, customers: upsert(state.customers, action.payload) };
    case 'customer/delete':
      return { ...state, customers: state.customers.filter((c) => c.id !== action.id) };

    case 'order/save':
      return { ...state, purchaseOrders: upsert(state.purchaseOrders, action.payload) };
    case 'order/cancel':
      return {
        ...state,
        purchaseOrders: state.purchaseOrders.map((o) =>
          o.id === action.id ? { ...o, status: 'Cancelled' } : o,
        ),
      };

    case 'staff/save':
      return { ...state, staff: upsert(state.staff, action.payload) };
    case 'staff/delete':
      return {
        ...state,
        staff: state.staff.map((s) =>
          s.id === action.id ? { ...s, status: 'Suspended', presence: 'offline', presenceLabel: 'Deactivated' } : s,
        ),
      };

    case 'ledger/add':
      return { ...state, ledger: [action.payload, ...state.ledger] };

    case 'report/add':
      return { ...state, reports: [action.payload, ...state.reports] };
    case 'report/delete':
      return { ...state, reports: state.reports.filter((r) => r.id !== action.id) };

    case 'sale/add':
      return { ...state, sales: [action.payload, ...state.sales] };
    case 'sale/refund':
      return {
        ...state,
        sales: state.sales.map((s) => (s.id === action.id ? { ...s, status: 'Refunded' } : s)),
      };

    case 'audit/add':
      return {
        ...state,
        auditLog: [
          { id: `AUD-${Date.now()}`, at: 'Just now', action: action.action, detail: action.detail },
          ...state.auditLog,
        ],
      };

    case 'basket/add': {
      const existing = state.basket.find((l) => l.medicineId === action.line.medicineId);
      if (existing) {
        return {
          ...state,
          basket: state.basket.map((l) =>
            l.medicineId === action.line.medicineId ? { ...l, qty: l.qty + action.line.qty } : l,
          ),
        };
      }
      return { ...state, basket: [action.line, ...state.basket] };
    }
    case 'basket/qty':
      return {
        ...state,
        basket: state.basket
          .map((l) => (l.medicineId === action.medicineId ? { ...l, qty: action.qty } : l))
          .filter((l) => l.qty > 0),
      };
    case 'basket/remove':
      return { ...state, basket: state.basket.filter((l) => l.medicineId !== action.medicineId) };
    case 'basket/clear':
      return { ...state, basket: [], basketCustomerId: null };
    case 'basket/customer':
      return { ...state, basketCustomerId: action.customerId };

    case 'register/open':
      return {
        ...state,
        register: {
          open: true,
          till: 'Till 2',
          openedAt: timeNow(),
          openingFloat: action.float,
          note: action.note,
        },
      };
    case 'register/close':
      return { ...state, register: { ...state.register, open: false, openedAt: null } };
    case 'register/restore':
      return { ...state, register: action.payload };

    default:
      return state;
  }
}

interface StoreValue extends State {
  session: Session | null;
  signIn: (role: 'admin' | 'cashier') => void;
  signOut: () => void;
  updateSession: (patch: Partial<Session>) => void;
  dispatch: React.Dispatch<Action>;
  // Derived helpers
  basketTotals: { subtotal: number; vat: number; total: number; count: number };
  checkout: (payment: Sale['payment']) => Sale;
}

const StoreContext = createContext<StoreValue | null>(null);

const VAT_RATE = 0.16;
const SESSION_KEY = 'vialo.session';
const REGISTER_KEY = 'vialo.register';

/** The signed-in user and the open till survive a refresh so the prototype
 *  doesn't bounce you back to the landing page or silently close the shift.
 *  Seeded catalogue data still resets by design. */
function readStored<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [session, setSession] = useState<Session | null>(() => readStored<Session>(SESSION_KEY));

  useEffect(() => {
    if (session) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(SESSION_KEY);
  }, [session]);

  useEffect(() => {
    if (!state.loading) window.sessionStorage.setItem(REGISTER_KEY, JSON.stringify(state.register));
  }, [state.register, state.loading]);

  useEffect(() => {
    // Hydrate through the API layer so the swap to a real backend is a one-liner.
    let cancelled = false;
    const load = async () => {
      const payload = {
        medicines: structuredClone(seed.medicines),
        customers: structuredClone(seed.customers),
        purchaseOrders: structuredClone(seed.purchaseOrders),
        sales: structuredClone(seed.sales),
        staff: structuredClone(seed.staff),
        ledger: structuredClone(seed.ledger),
        reports: structuredClone(seed.reports),
        auditLog: structuredClone(seed.auditLog),
      };
      await new Promise((r) => setTimeout(r, 200));
      if (!cancelled) {
        dispatch({ type: 'hydrate', payload });
        const storedRegister = readStored<RegisterState>(REGISTER_KEY);
        if (storedRegister) dispatch({ type: 'register/restore', payload: storedRegister });
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback((role: 'admin' | 'cashier') => {
    const staffMember = role === 'admin' ? seed.staff[0]! : seed.staff[1]!;
    setSession({
      role,
      staffId: staffMember.id,
      name: staffMember.name,
      email: staffMember.email,
      initials: staffMember.name
        .split(' ')
        .slice(0, 2)
        .map((p) => p[0])
        .join(''),
      roleLabel: staffMember.role,
      branch: staffMember.branch,
      photo: null,
      signedInAt: timeNow(),
    });
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    window.sessionStorage.removeItem(REGISTER_KEY);
  }, []);
  const updateSession = useCallback(
    (patch: Partial<Session>) => setSession((s) => (s ? { ...s, ...patch } : s)),
    [],
  );

  const basketTotals = useMemo(() => {
    const subtotal = state.basket.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
    const vat = Math.round(subtotal * VAT_RATE);
    return {
      subtotal,
      vat,
      total: subtotal + vat,
      count: state.basket.reduce((sum, l) => sum + l.qty, 0),
    };
  }, [state.basket]);

  const checkout = useCallback(
    (payment: Sale['payment']): Sale => {
      const customer = state.customers.find((c) => c.id === state.basketCustomerId) ?? null;
      const id = `INV-${4822 + state.sales.filter((s) => s.id.startsWith('INV-48')).length}`;
      const sale: Sale = {
        id,
        customerId: customer?.id ?? null,
        customerName: customer?.name ?? 'Walk-in customer',
        customerPhone: customer?.phone ?? '—',
        items: state.basket.map(({ medicineId, name, qty, unitPrice }) => ({
          medicineId,
          name,
          qty,
          unitPrice,
        })),
        itemCount: basketTotals.count,
        payment,
        reference: payment === 'Cash' ? `CASH-${id.slice(-4)}` : randomRef('QK'),
        time: timeNow(),
        date: '2026-08-23',
        subtotal: basketTotals.subtotal,
        vat: basketTotals.vat,
        total: basketTotals.total,
        status: 'Paid',
        servedBy: session?.name ?? 'Sarah Mwangi',
        till: state.register.till,
      };
      dispatch({ type: 'sale/add', payload: sale });
      state.basket.forEach((line) =>
        dispatch({ type: 'medicine/adjustStock', id: line.medicineId, delta: -line.qty }),
      );
      dispatch({ type: 'basket/clear' });
      return sale;
    },
    [basketTotals, session, state.basket, state.basketCustomerId, state.customers, state.register.till, state.sales],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      session,
      signIn,
      signOut,
      updateSession,
      dispatch,
      basketTotals,
      checkout,
    }),
    [state, session, signIn, signOut, updateSession, basketTotals, checkout],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside AppDataProvider');
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export { nextId };
