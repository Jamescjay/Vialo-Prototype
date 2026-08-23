import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brand, Button, CapsuleMark, Copyright, Icon } from '../../components';
import { useToast } from '../../components/Toast';
import { useStore } from '../../store/AppDataProvider';
import './auth.css';

const COPY = {
  admin: {
    headline: ['Full control of your', 'pharmacy operations.'],
    lede: 'Administrator access to inventory, suppliers, finance, reporting and staff permissions — everything in one workspace.',
    features: [
      'Inventory, batches and expiry control',
      'Suppliers, purchase orders and reorder rules',
      'Sales, finance and compliance reporting',
      'Staff accounts, roles and permissions',
    ],
    email: 'john.doe@vialo.co.ke',
    title: 'Administrator sign in',
    sub: 'Enter your credentials to access the workspace',
    switch: ['Not an administrator?', 'Switch account'],
  },
  cashier: {
    headline: ['Serve customers quickly', 'at the counter.'],
    lede: 'Cashier access to the point of sale, customer lookups and your daily takings — built for speed at the till.',
    features: [
      'Fast POS with M-Pesa, card and cash',
      'Scan, search and sell in seconds',
      'Customer lookup and receipt history',
      'Your shift totals and daily takings',
    ],
    email: 'sarah.m@vialo.co.ke',
    title: 'Cashier sign in',
    sub: 'Enter your credentials to access the workspace',
    switch: ['Not a cashier?', 'Switch account'],
  },
} as const;

export function Login({ role }: { role: 'admin' | 'cashier' }) {
  const navigate = useNavigate();
  const { signIn } = useStore();
  const { toast } = useToast();
  const copy = COPY[role];

  const [email, setEmail] = useState<string>(copy.email);
  const [password, setPassword] = useState<string>('vialo-demo');

  const submit = () => {
    // Prototype only: no credentials are checked, this is client-side routing.
    signIn(role);
    toast(`Signed in as ${role === 'admin' ? 'Administrator' : 'Cashier'}`);
    navigate(role === 'admin' ? '/admin/dashboard' : '/cashier/dashboard');
  };

  return (
    <div className="auth login">
      <aside className="login__aside">
        <CapsuleMark
          className="login__watermark"
          width={220}
          height={400}
          stroke={24}
          opacity={0.08}
        />
        <Brand onDark large />

        <div className="login__spacer" />

        <h2 className="login__headline">
          {copy.headline[0]}
          <br />
          {copy.headline[1]}
        </h2>
        <p className="login__lede">{copy.lede}</p>

        <ul className="login__features">
          {copy.features.map((f) => (
            <li key={f} className="login__feature">
              <span className="login__tick">
                <Icon name="check" size={13} />
              </span>
              {f}
            </li>
          ))}
        </ul>

        <div className="login__spacer" />
        <Copyright onDark />
      </aside>

      <section className="login__panel">
        <form
          className="login__card"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="login__titles">
            <h3>{copy.title}</h3>
            <p>{copy.sub}</p>
          </div>

          <label className="field">
            <span className="field__label">Email address</span>
            <input
              className="field__control"
              type="email"
              value={email}
              autoComplete="username"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <input
              className="field__control"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <div className="login__meta">
            <label className="login__remember">
              <input type="checkbox" defaultChecked /> Keep me signed in
            </label>
            <button
              type="button"
              className="login__link"
              onClick={() => toast('Ask your administrator to reset it', 'warn')}
            >
              Forgot password?
            </button>
          </div>

          <Button variant="primary" block type="submit" className="login__submit">
            Sign in
          </Button>

          <p className="login__switch">
            {copy.switch[0]}{' '}
            <button type="button" className="login__link" onClick={() => navigate('/select-role')}>
              {copy.switch[1]}
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}
