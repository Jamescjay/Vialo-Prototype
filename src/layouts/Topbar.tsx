import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Callout,
  Drawer,
  IconButton,
  KeyValue,
  Modal,
  PopoverHost,
  PopoverItem,
  PopoverLabel,
  SearchField,
  Tiles,
} from '../components';
import { useToast } from '../components/Toast';
import { useStore } from '../store/AppDataProvider';
import { useTheme } from '../theme/ThemeProvider';
import { formatKes } from '../utils/format';
import './shell.css';

interface TopbarProps {
  title: string;
  onToggleSidebar: () => void;
}

export function Topbar({ title, onToggleSidebar }: TopbarProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const { session, signOut, medicines, sales, customers, register, updateSession, dispatch } = useStore();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const isCashier = session?.role === 'cashier';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return null;
    return {
      medicines: medicines.filter((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)).slice(0, 3),
      sales: sales.filter((s) => s.id.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q)).slice(0, 2),
      customers: customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 2),
    };
  }, [query, medicines, sales, customers]);

  const alerts = isCashier
    ? [
        { title: '23 medicines low on stock', sub: 'Sell with care — tell the stock keeper', to: '/cashier/stocks' },
        { title: '12 batches expire within 30 days', sub: 'Do not dispense past expiry', to: '/cashier/stocks' },
        { title: '8 medicines out of stock', sub: 'Do not promise these to customers', to: '/cashier/stocks' },
      ]
    : [
        { title: '8 medicines out of stock', sub: 'Customers cannot be served these', to: '/admin/inventory' },
        { title: '12 batches expire within 30 days', sub: 'Do not dispense past expiry', to: '/admin/inventory' },
        { title: '5 supplier invoices overdue', sub: 'KES 640k across 3 suppliers', to: '/admin/finance' },
        { title: '1 account pending first login', sub: 'Temporary password expires in 31h', to: '/admin/administration' },
      ];

  const goTo = (path: string) => {
    setQuery('');
    setSearchOpen(false);
    navigate(path);
  };

  return (
    <header className="topbar">
      <IconButton icon="menu" label="Toggle navigation" onClick={onToggleSidebar} />
      <span className="topbar__title">{title}</span>
      <span className="topbar__spacer" />

      <div className="topbar__search">
        <SearchField
          value={query}
          onChange={(v) => {
            setQuery(v);
            setSearchOpen(v.trim().length >= 2);
          }}
          onFocus={() => setSearchOpen(query.trim().length >= 2)}
          placeholder="Search medicines, patients, orders…"
        />
        {searchOpen && results && (
          <div className="popover" style={{ ['--pop-w' as string]: '420px', top: 'calc(100% + 8px)', left: 0, right: 'auto' }}>
            {results.medicines.length > 0 && <PopoverLabel>Medicines</PopoverLabel>}
            {results.medicines.map((m) => (
              <PopoverItem
                key={m.id}
                title={m.name}
                sub={`${m.id} · Shelf ${m.shelf} · ${m.stock} in stock · ${formatKes(m.price)}`}
                onClick={() => goTo(isCashier ? '/cashier/stocks' : '/admin/inventory')}
              />
            ))}
            {results.sales.length > 0 && <PopoverLabel>{isCashier ? 'This shift' : 'Recent sales'}</PopoverLabel>}
            {results.sales.map((s) => (
              <PopoverItem
                key={s.id}
                title={`${s.id} · ${s.customerName}`}
                sub={`${s.itemCount} items · ${formatKes(s.total)} · ${s.payment}`}
                onClick={() => goTo(isCashier ? '/cashier/sales' : '/admin/finance')}
              />
            ))}
            {results.customers.length > 0 && <PopoverLabel>Customers</PopoverLabel>}
            {results.customers.map((c) => (
              <PopoverItem
                key={c.id}
                title={c.name}
                sub={`${c.phone} · ${c.tier} · ${c.orders} orders`}
                onClick={() => goTo(isCashier ? '/cashier/customers' : '/admin/customers')}
              />
            ))}
            {results.medicines.length + results.sales.length + results.customers.length === 0 && (
              <PopoverItem title="No matches" sub={`Nothing found for “${query}”`} />
            )}
          </div>
        )}
      </div>

      <div className="topbar__actions">
        <PopoverHost
          width={360}
          trigger={(open, toggle) => <IconButton icon="alert" label="Alerts" active={open} onClick={toggle} />}
        >
          {(close) => (
            <>
              <PopoverLabel>{isCashier ? 'This shift' : 'Needs attention today'}</PopoverLabel>
              {alerts.map((a) => (
                <PopoverItem
                  key={a.title}
                  title={a.title}
                  sub={a.sub}
                  onClick={() => {
                    close();
                    navigate(a.to);
                  }}
                />
              ))}
              {isCashier && register.open && (
                <>
                  <PopoverLabel>Your till</PopoverLabel>
                  <PopoverItem title={`Register open since ${register.openedAt}`} sub="Close it before the shift ends" onClick={() => { close(); navigate('/cashier/dashboard'); }} />
                </>
              )}
            </>
          )}
        </PopoverHost>

        <PopoverHost
          width={320}
          trigger={(open, toggle) => <IconButton icon="help" label="Help" active={open} onClick={toggle} />}
        >
          {(close) => (
            <>
              <PopoverLabel>Help</PopoverLabel>
              {(isCashier
                ? [
                    ['How to ring up a sale', 'Scan, adjust, charge'],
                    ['Refunds and reprints', 'What a cashier may reverse'],
                    ['Keyboard shortcuts', 'Search, new sale, scan'],
                  ]
                : [
                    ['Getting started guide', 'Set up branches, staff and stock'],
                    ['Keyboard shortcuts', 'Search, new sale, quick add'],
                    ["What's new", 'Release notes for August 2026'],
                  ]
              ).map(([t, s]) => (
                <PopoverItem key={t} title={t!} sub={s} onClick={() => { close(); toast('Opening the help centre'); }} />
              ))}
              <PopoverLabel>Support</PopoverLabel>
              <PopoverItem
                title={isCashier ? 'Contact your pharmacy administrator' : 'Contact Vialo support'}
                sub={isCashier ? 'John Doe · usually replies in minutes' : 'Replies within one working day'}
                onClick={() => { close(); toast('Support request started'); }}
              />
            </>
          )}
        </PopoverHost>

        <PopoverHost
          width={300}
          trigger={(open, toggle) => (
            <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label="Theme" active={open} onClick={toggle} />
          )}
        >
          {(close) => (
            <>
              <PopoverLabel>Appearance</PopoverLabel>
              <PopoverItem
                title="Light"
                sub="Default for daytime shifts"
                active={theme === 'light'}
                onClick={() => { setTheme('light'); close(); toast('Light mode on · saved to your profile'); }}
              />
              <PopoverItem
                title="Dark"
                sub="Easier on the eyes at night"
                active={theme === 'dark'}
                onClick={() => { setTheme('dark'); close(); toast('Dark mode on · saved to your profile'); }}
              />
              <PopoverLabel>Applies to</PopoverLabel>
              <PopoverItem title="This account, every device" sub="Saved to your profile, not the browser" />
            </>
          )}
        </PopoverHost>

        <PopoverHost
          width={300}
          trigger={(open, toggle) => (
            <button className="topbar__user" onClick={toggle} aria-expanded={open}>
              <span className={session?.photo ? 'avatar avatar--photo' : 'avatar'}>{session?.initials}</span>
              <span>
                <span className="topbar__user-name" style={{ display: 'block' }}>{session?.name}</span>
                <span className="topbar__user-role" style={{ display: 'block' }}>{session?.roleLabel}</span>
              </span>
            </button>
          )}
        >
          {(close) => (
            <>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px 12px' }}>
                <span className={session?.photo ? 'avatar avatar--photo' : 'avatar'}>{session?.initials}</span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>{session?.name}</span>
                  <span className="tiny" style={{ display: 'block' }}>{session?.email}</span>
                </span>
              </div>
              <PopoverLabel>Account</PopoverLabel>
              <PopoverItem title="View profile" sub="Role, branch and sign-in history" onClick={() => { close(); setProfileOpen(true); }} />
              <PopoverItem title="Account settings" sub="Password and two-factor" onClick={() => { close(); toast('Account settings coming from your administrator'); }} />
              <PopoverLabel>{isCashier ? 'Shift' : 'Session'}</PopoverLabel>
              <PopoverItem
                title={isCashier ? `On shift since ${session?.signedInAt}` : `Signed in since ${session?.signedInAt}`}
                sub={isCashier ? `${register.till} · ${session?.branch}` : `${session?.branch} · this device`}
              />
              <PopoverItem
                title="Sign out"
                sub={isCashier && register.open ? 'Close the register first' : 'Ends this session'}
                onClick={() => { close(); setSignOutOpen(true); }}
              />
            </>
          )}
        </PopoverHost>
      </div>

      {profileOpen && session && (
        <Drawer
          title={session.name}
          subtitle={`${session.roleLabel} · ${session.branch}${isCashier ? ` · ${register.till}` : ''}`}
          onClose={() => setProfileOpen(false)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className={session.photo ? 'avatar avatar--photo avatar--lg' : 'avatar avatar--lg'}>
              {session.photo ? '' : session.initials}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <strong style={{ fontSize: 13 }}>Profile photo</strong>
              <span className="tiny">
                {session.photo
                  ? 'Updated just now · visible to everyone in Vialo'
                  : 'No photo yet — colleagues see your initials'}
              </span>
              <Button size="sm" icon="camera" onClick={() => setPhotoOpen(true)}>
                Change photo
              </Button>
            </div>
          </div>

          <Tiles
            items={
              isCashier
                ? [[session.roleLabel, 'Role'], ['On', '2FA'], [String(sales.length), 'Sales today']]
                : [['Admin', 'Role'], ['On', '2FA'], ['1', 'Session']]
            }
          />

          <KeyValue
            rows={[
              ['Work email', session.email],
              ['Employee ID', session.staffId],
              ['Branch', session.branch],
              ['Last sign-in', `Today · ${session.signedInAt}`],
              ['Photo', session.photo ? 'profile.jpg · today' : 'Not set'],
              ['Theme', theme === 'dark' ? 'Dark' : 'Light'],
            ]}
          />

          <Callout title={isCashier ? 'Set by your administrator' : 'Your own account'}>
            {isCashier
              ? 'Role, till and branch come from Administration and a cashier cannot change them. Photo, password and theme are yours to set.'
              : 'Name, role and branch are set on Administration. From here you can change your own photo, password and theme.'}
          </Callout>

          <div style={{ display: 'flex', gap: 10 }}>
            <Button block onClick={() => toast('Password reset link sent to your email')}>
              Change password
            </Button>
            <Button block variant="danger" onClick={() => { setProfileOpen(false); setSignOutOpen(true); }}>
              Sign out
            </Button>
          </div>
        </Drawer>
      )}

      {photoOpen && (
        <Modal
          title="Update your photo"
          subtitle="A photo helps colleagues recognise who rang up a sale or approved an order. It replaces your initials everywhere in Vialo."
          width={520}
          onClose={() => setPhotoOpen(false)}
          actions={
            <>
              <Button onClick={() => setPhotoOpen(false)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={() => {
                  updateSession({ photo: 'profile.jpg' });
                  setPhotoOpen(false);
                  toast('Photo updated · visible to your team');
                }}
              >
                Save photo
              </Button>
            </>
          }
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="avatar avatar--xl">{session?.initials}</span>
            <span style={{ color: 'var(--text-tertiary)', fontSize: 20 }}>→</span>
            <span className="avatar avatar--xl avatar--photo" />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>profile.jpg</div>
              <div className="tiny">1.2 MB · 1024 × 1024 · cropped to a square</div>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              padding: '22px 16px',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--bg-surface-2)',
              border: '1px dashed var(--border-subtle)',
            }}
          >
            <strong style={{ fontSize: 13 }}>Drag a photo here, or browse</strong>
            <span className="tiny">JPG or PNG · up to 5 MB · square crops best</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button block icon="camera">Take a photo</Button>
            <Button block icon="upload">Choose file</Button>
            <Button block onClick={() => { updateSession({ photo: null }); toast('Photo removed', 'warn'); }}>
              Remove photo
            </Button>
          </div>
        </Modal>
      )}

      {signOutOpen && (
        isCashier && register.open ? (
          <Modal
            title="Close the register first"
            subtitle="Signing out with the till open would leave the shift unreconciled. Close it from the Dashboard, then sign out."
            width={480}
            onClose={() => setSignOutOpen(false)}
            actions={
              <>
                <Button onClick={() => setSignOutOpen(false)}>Cancel</Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setSignOutOpen(false);
                    navigate('/cashier/dashboard');
                    toast('Close the register to end your shift', 'warn');
                  }}
                >
                  Close register
                </Button>
              </>
            }
          >
            <Callout tone="danger">
              {register.till} open since {register.openedAt} · {sales.length} sales · {formatKes(48200)} uncounted
            </Callout>
          </Modal>
        ) : (
          <Modal
            title="Sign out of Vialo?"
            subtitle={`You will be returned to the ${isCashier ? 'cashier' : 'admin'} login screen. Anything you have not saved is discarded.`}
            width={460}
            onClose={() => setSignOutOpen(false)}
            actions={
              <>
                <Button onClick={() => setSignOutOpen(false)}>Cancel</Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    dispatch({ type: 'basket/clear' });
                    signOut();
                    navigate(isCashier ? '/login/cashier' : '/login/admin');
                  }}
                >
                  Sign out
                </Button>
              </>
            }
          >
            <Callout tone="danger">1 active session on this device will end</Callout>
          </Modal>
        )
      )}
    </header>
  );
}
