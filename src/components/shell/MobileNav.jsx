import { NavLink } from 'react-router-dom';
import { ProIcon } from '@/lib/icons';

const ITEMS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/polls', label: 'Polls', icon: 'vote' },
  { to: '/candidates', label: 'Candidates', icon: 'candidate' },
  { to: '/security-alerts', label: 'Alerts', icon: 'alert' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
];

export default function MobileNav() {
  return (
    <>
      <div className="mobile-header-bar mobile-only">
        <div className="header-logo">
          <NavLink to="/">
            <img src="/images/logo.png" alt="Ona Wakenya" className="mobile-logo" />
          </NavLink>
        </div>
        <button
          className="menu-toggle"
          onClick={() => document.body.classList.toggle('mobile-menu-open')}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </div>

      <nav className="mobile-nav mobile-only">
        <div className="mobile-nav-links">
          {ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <span className="pro-icon"><ProIcon name={item.icon} size={26} /></span>
              <span className="label">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}