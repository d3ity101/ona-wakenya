import { useOffline } from '@/hooks/useOffline';
import { ProIcon } from '@/lib/icons';

export default function OfflineIndicator() {
  const { online, pendingCount } = useOffline();

  const label = !online
    ? `Offline${pendingCount > 0 ? ` — ${pendingCount} queued` : ' — votes will sync later'}`
    : pendingCount > 0
      ? `Syncing ${pendingCount} items…`
      : 'Online';

  const cls = !online ? 'offline' : pendingCount > 0 ? 'syncing' : 'online';
  const icon = !online ? 'offline' : pendingCount > 0 ? 'submit' : 'online';

  return (
    <div className={`offline-indicator visible ${cls}`}>
      <ProIcon name={icon} size={16} />
      <span>{label}</span>
    </div>
  );
}