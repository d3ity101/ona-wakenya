import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { AuthProvider } from '@/hooks/useAuth';
import { OfflineProvider } from '@/hooks/useOffline';
import AppShell from '@/components/shell/AppShell';
import Home from '@/pages/Home';
import Candidates from '@/pages/Candidates';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Profile from '@/pages/Profile';
import Polls from '@/pages/Polls';
import SecurityAlerts from '@/pages/SecurityAlerts';
import Rallies from '@/pages/Rallies';
import Community from '@/pages/Community';
import ElectionHQ from '@/pages/ElectionHQ';
import Reels from '@/pages/Reels';
import Admin from '@/pages/Admin';
import Moderator from '@/pages/Moderator';
import ViolenceTracker from '@/pages/ViolenceTracker';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <OfflineProvider>
            <Routes>
              {/* Auth pages — no shell, no sidebar */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Everything else inside the shell */}
              <Route element={<AppShell />}>
                <Route path="/" element={<Home />} />
                <Route path="/polls" element={<Polls />} />
                <Route path="/candidates" element={<Candidates />} />
                <Route path="/rallies" element={<Rallies />} />
                <Route path="/security-alerts" element={<SecurityAlerts />} />
                <Route path="/violence" element={<ViolenceTracker />} />
                <Route path="/election-hq" element={<ElectionHQ />} />
                <Route path="/community" element={<Community />} />
                <Route path="/reels" element={<Reels />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/moderator" element={<Moderator />} />
              </Route>

              {/* Anything unknown → home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </OfflineProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}