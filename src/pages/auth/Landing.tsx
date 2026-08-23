import { useNavigate } from 'react-router-dom';
import brandImage from '../../assets/Brand.png';
import { Brand, Button, Copyright, Icon } from '../../components';
import './auth.css';

const FEATURES = [
  ['box', 'Live stock control', 'Batches, expiry and reorder levels in one place'],
  ['cart', 'Fast point of sale', 'Scan, charge and print in a few taps'],
  ['user', 'Customer loyalty', 'Points, allergies and history on every sale'],
  ['graph', 'Insight that matters', 'Margins, turnover and shrinkage at a glance'],
] as const;

export function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <nav className="landing__nav">
        <Brand />
        <span style={{ flex: 1 }} />
        <Button variant="primary" onClick={() => navigate('/select-role')}>
          Get Started →
        </Button>
      </nav>

      <div className="landing__inner">
        <div>
          <span className="landing__badge">
            <Icon name="pulse" size={14} /> Pharmacy operations, simplified
          </span>
          <h1>
            Run your pharmacy with <em>clarity and control</em>.
          </h1>
          <p className="landing__lede">
            Vialo brings stock, sales, suppliers and staff into one workspace — so the counter keeps
            moving and the numbers still add up at the end of the day.
          </p>

          <div className="landing__features">
            {FEATURES.map(([icon, title, sub]) => (
              <div key={title} className="landing__feature">
                <Icon name={icon} size={20} />
                <div>
                  <strong>{title}</strong>
                  <span>{sub}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="landing__cta">
            <Button variant="primary" onClick={() => navigate('/select-role')}>
              Get Started →
            </Button>
            <Button onClick={() => navigate('/select-role')}>See how it works</Button>
          </div>
        </div>

        <div className="landing__art">
          <img src={brandImage} alt="Vialo dashboard preview" />
        </div>
      </div>

      <div className="landing__trust">
        <span>Trusted by 240+ pharmacies across East Africa</span>
        <span>M-Pesa, cash and card at the till</span>
        <span>Batch and expiry tracking built in</span>
        <span style={{ marginLeft: 'auto' }}>
          <Copyright />
        </span>
      </div>
    </div>
  );
}
