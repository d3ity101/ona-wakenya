import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import AuthControl from './AuthControl';
import OfflineIndicator from './OfflineIndicator';
import DarkModeToggle from './DarkModeToggle';

export default function AppShell() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const sub = App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        App.exitApp();
      }
    });
    return () => { sub.then(h => h.remove()); };
  }, [navigate]);

  return (
    <>
      <div className="bg-icons" aria-hidden="true">
        <span className="float-icon">🗳️</span>
        <span className="float-icon">🔐</span>
        <span className="float-icon">📊</span>
        <span className="float-icon">📡</span>
        <span className="float-icon">🚨</span>
        <span className="float-icon">👤</span>
        <span className="float-icon">⚡</span>
        <span className="float-icon">🌍</span>
      </div>

      <OfflineIndicator />
      <AuthControl />
      <Sidebar />

      <div className="header-controls desktop-only">
        <DarkModeToggle />
      </div>

      <MobileNav />

      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}