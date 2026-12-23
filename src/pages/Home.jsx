import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageBg } from '@/hooks/usePageBg';
import { ProIcon } from '@/lib/icons';
import '@/styles/home.css';

const SLIDES = [
  {
    bg: 'https://images.unsplash.com/photo-1540914124281-342587941389?w=1200&h=440&fit=crop',
    overlay: 'linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 100%)',
    badge: 'New Feature',
    pulse: true,
    title: 'The Scorecard',
    body: 'See the full picture. Pros, cons, scandals, and track records for every candidate. Know before you vote.',
    primary: { label: 'Explore Candidates', href: '/candidates', icon: 'candidate' },
    secondary: { label: 'View Scorecards', href: '/candidates', icon: 'chart' },
  },
  {
    bg: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&h=440&fit=crop',
    overlay: 'linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 100%)',
    badge: 'Secure',
    title: 'Vote Anonymously',
    body: 'Your voice matters. Your vote is stored against a random local ID — no phone, no email required.',
    primary: { label: 'Vote Now', href: '/polls', icon: 'vote' },
  },
  {
    bg: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=1200&h=440&fit=crop',
    overlay: 'linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 100%)',
    badge: 'Real-Time',
    title: 'Security Alerts',
    body: 'Real-time alerts on police deployments, goon movements, and emergencies in your area. Stay safe.',
    primary: { label: 'Check Alerts', href: '/security-alerts', icon: 'alert' },
  },
  {
    bg: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&h=440&fit=crop',
    overlay: 'linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 100%)',
    badge: 'Offline-First',
    title: 'Works Without Internet',
    body: 'Government shuts down the internet? We\'ve got you covered. Open once, use forever.',
    primary: { label: 'Learn More', href: '/', icon: 'shield' },
  },
];

const QUICK_LINKS = [
  { to: '/polls', icon: 'vote', title: 'Polls', desc: 'Vote anonymously in pre-election polls' },
  { to: '/candidates', icon: 'candidate', title: 'Candidates', desc: 'Compare candidates side-by-side', badge: 'NEW' },
  { to: '/security-alerts', icon: 'alert', title: 'Security Alerts', desc: 'Real-time alerts on police/goon movements' },
  { to: '/violence', icon: 'shield', title: 'Violence Tracker', desc: 'Document electoral violence', badge: 'NEW' },
  { to: '/rallies', icon: 'rally', title: 'Rallies', desc: 'Campaign tour dates and locations' },
  { to: '/election-hq', icon: 'chart', title: 'Election HQ', desc: 'Live election day tracking' },
];

const FEATURES = [
  { icon: 'chart', title: 'The Scorecard', desc: 'Pros, cons, scandals, and track records for every candidate.', link: '/candidates' },
  { icon: 'candidate', title: 'Stay Anonymous', desc: 'No email. No phone. Just your voice.' },
  { icon: 'download', title: 'Works Offline', desc: 'Open once, use forever. Your votes and reports sync automatically.' },
  { icon: 'alert', title: 'Security Alerts', desc: 'Real-time alerts when police or goons are deployed in your area.' },
  { icon: 'vote', title: 'Transparent Polls', desc: 'Community-verified polling with integrity checks.' },
  { icon: 'shield', title: 'Privacy First', desc: 'Your activity is keyed to a local anonymous ID — no PII collected.' },
];

const TRENDING = [
  { id: 't1', title: '🔥 2027 Presidential Race Heats Up', content: 'Early polls show tight race between top candidates as campaigns intensify across the country.', author: 'PoliticalAnalyst', category: 'Politics', truthVotes: 845, credibility: 92 },
  { id: 't2', title: '🚨 Security Alert: Police Deployment in Major Cities', content: 'Increased police presence reported in Nairobi, Mombasa, and Kisumu ahead of major rallies.', author: 'SecurityWatch', category: 'Security', truthVotes: 567, credibility: 78 },
  { id: 't3', title: '📊 Economic Outlook: Kenya\'s Growth Projections', content: 'IMF projects 5.5% growth for Kenya in 2026, driven by infrastructure and digital economy.', author: 'EconomicAnalyst', category: 'Economy', truthVotes: 423, credibility: 88 },
  { id: 't4', title: '🌍 East African Community: New Trade Agreements', content: 'EAC members sign new trade protocol aimed at boosting intra-regional commerce by 30%.', author: 'TradeObserver', category: 'Trade', truthVotes: 356, credibility: 85 },
];

export default function Home() {
  usePageBg('bg-home');
  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const paused = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      if (!paused.current) setSlideIdx(i => (i + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setSlideIdx(i => (i + 1) % SLIDES.length);
      else if (e.key === 'ArrowLeft') setSlideIdx(i => (i - 1 + SLIDES.length) % SLIDES.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const onTouchStart = (e) => { touchStartX.current = e.changedTouches[0].screenX; };
  const onTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].screenX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) setSlideIdx(i => (i + 1) % SLIDES.length);
      else setSlideIdx(i => (i - 1 + SLIDES.length) % SLIDES.length);
    }
  };

  return (
    <div className="container" style={{ padding: '1.5rem 1.5rem 4rem' }}>
      <div
        className="slideshow-banner"
        onMouseEnter={() => { paused.current = true; }}
        onMouseLeave={() => { paused.current = false; }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {SLIDES.map((s, i) => (
          <div
            key={i}
            className={`slide ${i === slideIdx ? 'active' : ''}`}
            style={{ backgroundImage: `url('${s.bg}')` }}
          >
            <div className="slide-overlay" style={{ background: s.overlay }} />
            <div className="slide-content">
              <span className={`slide-badge ${s.pulse ? 'pulse-badge' : ''}`}>{s.badge}</span>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-primary"
                  style={{
                    background: 'var(--primary)', color: 'white', border: 'none',
                    padding: '0.75rem 1.5rem', borderRadius: 10, fontWeight: 700,
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer',
                  }}
                  onClick={() => navigate(s.primary.href)}
                >
                  <ProIcon name={s.primary.icon} size={18} /> {s.primary.label}
                </button>
                {s.secondary && (
                  <button
                    style={{
                      background: 'rgba(255,255,255,0.15)', color: 'white',
                      border: '1px solid rgba(255,255,255,0.35)', padding: '0.75rem 1.5rem',
                      borderRadius: 10, fontWeight: 700, cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    }}
                    onClick={() => navigate(s.secondary.href)}
                  >
                    <ProIcon name={s.secondary.icon} size={18} /> {s.secondary.label}
                  </button>
                )}
              </div>
            </div>
            <div className="slide-number">{i + 1} / {SLIDES.length}</div>
          </div>
        ))}
        <div className="dots">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`dot ${i === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(i)}
            />
          ))}
        </div>
      </div>

      <section className="hero">
        <h1>Ona Wakenya</h1>
        <p className="tagline">The Truth Platform. Anonymous. Offline-Capable. Uncensorable.</p>
        <div className="trust-badges">
          <span className="trust-badge"><ProIcon name="shield" size={18} /> Privacy First</span>
          <span className="trust-badge"><ProIcon name="download" size={18} /> Offline Mode</span>
          <span className="trust-badge"><ProIcon name="candidate" size={18} /> Anonymous Voting</span>
          <span className="trust-badge"><ProIcon name="chart" size={18} /> Real-Time Updates</span>
        </div>
        <button className="cta-btn" onClick={() => navigate('/polls')}>
          <ProIcon name="vote" size={24} /> Vote Now — Your Voice Matters
        </button>
      </section>

      <div className="quick-links">
        {QUICK_LINKS.map(link => (
          <div key={link.to} className="quick-link" onClick={() => navigate(link.to)}>
            <div className="icon"><ProIcon name={link.icon} size={56} /></div>
            <h3>{link.title}</h3>
            <p>{link.desc}</p>
            {link.badge && <span className="new-badge">{link.badge}</span>}
          </div>
        ))}
      </div>

      <section className="features">
        <h2>Why Ona Wakenya?</h2>
        <div className="feature-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon"><ProIcon name={f.icon} size={52} /></div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              {f.link && (
                <a href={f.link} onClick={(e) => { e.preventDefault(); navigate(f.link); }}
                  style={{ display: 'inline-block', marginTop: '0.5rem', color: 'var(--primary)', fontWeight: 600 }}>
                  Learn More →
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="gryl3d-section">
        <h2>Trending Now</h2>
        <p style={{ textAlign: 'center', opacity: 0.7 }}>
          Hottest political topics with community verification.
        </p>
        <div className="gryl3d-grid">
          {TRENDING.map(t => (
            <div key={t.id} className="topic-card" style={{
              borderLeft: `4px solid ${t.credibility > 80 ? 'var(--success)' : 'var(--accent)'}`,
            }}>
              <h3>{t.title}</h3>
              <p>{t.content}</p>
              <div className="topic-meta">
                <span>👤 {t.author}</span>
                <span>#{t.category}</span>
                <span>✅ {t.truthVotes} votes</span>
                <span>⭐ {t.credibility}%</span>
              </div>
              <a href="/community"
                onClick={(e) => { e.preventDefault(); navigate('/community'); }}
                style={{ color: 'var(--primary)', fontWeight: 600 }}>
                View Story →
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}