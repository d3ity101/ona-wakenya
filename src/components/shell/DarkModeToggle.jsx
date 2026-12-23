import { useTheme } from '@/hooks/useTheme';

export default function DarkModeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <div className="dark-mode-control">
      <span>Dark Mode</span>
      <label className="toggle-switch">
        <input type="checkbox" checked={dark} onChange={toggle} />
        <span className="toggle-slider"></span>
      </label>
    </div>
  );
}