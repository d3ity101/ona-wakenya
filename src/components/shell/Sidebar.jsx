import { NavLink } from 'react-router-dom';
import { ProIcon } from '@/lib/icons';
import { useAuth } from '@/hooks/useAuth';

const NAV = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/polls', label: 'Polls', icon: 'vote' },
  { to: '/candidates', label: 'Candidates', icon: 'candidate' },
  { to: '/rallies', label: 'Rallies', icon: 'rally' },
  { to: '/security-alerts', label: 'Alerts', icon: 'alert' },
  { to: '/violence', label: 'Violence', icon: 'shield' },
  { to: '/election-hq', label: 'Election HQ', icon: 'chart' },
  { to: '/community', label: 'Community', icon: 'community' },
  { to: '/reels', label: 'Reels', icon: 'reels' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
];

export default function Sidebar() {
  const { isAdmin, isModerator } = useAuth();

  return (
    <header id="imageHeader" className="desktop-only">
      <div className="header-logo">
        <NavLink to="/">
          <img src="/images/logo.png" alt="Ona Wakenya" className="header-logo-img" />
        </NavLink>
      </div>

      <nav id="slidingNav">
        <div className="nav-links">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'active' : '')}
              title={item.label}
            >
              <span className="nav-icon pro-icon">
                <ProIcon name={item.icon} size={22} />
              </span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')} title="Admin">
              <span className="nav-icon pro-icon"><ProIcon name="shield" size={22} /></span>
              <span className="nav-label">Admin</span>
            </NavLink>
          )}
          {isModerator && (
            <NavLink to="/moderator" className={({ isActive }) => (isActive ? 'active' : '')} title="Moderator">
              <span className="nav-icon pro-icon"><ProIcon name="shield" size={22} /></span>
              <span className="nav-label">Moderator</span>
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}