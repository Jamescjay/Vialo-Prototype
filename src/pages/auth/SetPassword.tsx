import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brand, Button, Callout, CapsuleMark, Copyright, Field } from '../../components';
import { useToast } from '../../components/Toast';
import { useStore } from '../../store/AppDataProvider';
import './auth.css';

export function SetPassword() {
  const navigate = useNavigate();
  const { signIn } = useStore();
  const { toast } = useToast();
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  const mismatch = confirm.length > 0 && next !== confirm;
  const tooShort = next.length > 0 && next.length < 8;

  return (
    <div className="auth login">
      <aside className="login__aside">
        <CapsuleMark className="login__watermark" width={220} height={400} stroke={24} opacity={0.08} />
        <Brand onDark large />
        <div className="login__spacer" />
        <h2 className="login__headline">Set your own password before your first shift.</h2>
        <p className="login__lede">
          Your administrator created this account and issued a temporary password. It stops working
          the moment you save your own.
        </p>
        <ul className="login__features">
          <li className="login__feature"><span className="login__tick">✓</span>Temporary passwords expire after 48 hours</li>
          <li className="login__feature"><span className="login__tick">✓</span>Only you will know the new password</li>
          <li className="login__feature"><span className="login__tick">✓</span>You can change it again from your profile</li>
        </ul>
        <div className="login__spacer" />
        <Copyright onDark />
      </aside>

      <section className="login__panel">
        <form
          className="login__card"
          onSubmit={(e) => {
            e.preventDefault();
            if (mismatch || tooShort || !next) return;
            signIn('cashier');
            toast('Password set · welcome to Vialo');
            navigate('/cashier/dashboard');
          }}
        >
          <div className="login__titles">
            <h3>Set a new password</h3>
            <p>This is your first sign-in, so Vialo needs a password only you know.</p>
          </div>

          <Callout title="Temporary password used">
            Issued by John Doe · expires in 31 hours. It will stop working once you save below.
          </Callout>

          <Field
            label="New password"
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            hint="At least 8 characters."
            error={tooShort ? 'Use at least 8 characters.' : undefined}
            autoComplete="new-password"
          />
          <Field
            label="Confirm password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={mismatch ? 'Passwords do not match.' : undefined}
            autoComplete="new-password"
          />

          <Button variant="primary" block type="submit" disabled={!next || mismatch || tooShort}>
            Save password and continue
          </Button>
          <Button variant="ghost" block onClick={() => navigate('/login/cashier')}>
            ← Back to sign in
          </Button>
        </form>
      </section>
    </div>
  );
}
