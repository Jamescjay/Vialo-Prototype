import { useNavigate } from 'react-router-dom';
import { Brand, Copyright, Icon } from '../../components';
import './auth.css';

export function RoleSelect() {
  const navigate = useNavigate();

  return (
    <div className="auth roles">
      <Brand />
      <h1>Which workspace are you in?</h1>
      <p>
        Vialo splits admin and till staff at the door so each role gets the right login screen and the
        right home page.
      </p>

      <div className="roles__grid">
        <button className="role-card" onClick={() => navigate('/login/admin')}>
          <span className="role-card__icon">
            <Icon name="insights" size={22} />
          </span>
          <strong>Administrator</strong>
          <span>
            Stock, suppliers, finance, analytics and staff accounts. The only role that can create
            other accounts.
          </span>
        </button>

        <button className="role-card" onClick={() => navigate('/login/cashier')}>
          <span className="role-card__icon">
            <Icon name="cart" size={22} />
          </span>
          <strong>Cashier</strong>
          <span>
            The till: ring up sales, look up stock and customers, and reconcile the register at the
            end of a shift.
          </span>
        </button>
      </div>

      <div className="roles__footer">
        <Copyright />
      </div>
    </div>
  );
}
