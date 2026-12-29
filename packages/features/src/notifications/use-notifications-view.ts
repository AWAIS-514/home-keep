import {
  type NotificationItem,
  useAuthStore,
  useHomeKeepDataStore,
} from '@homekeep/shared';

import { useNotificationsWebChrome } from './components/web-chrome';

export function useNotificationsView() {
  const { services, showToast, useNavigation, useServiceAction } = useNotificationsWebChrome();
  const { navigate } = useNavigation();
  const notifications = useHomeKeepDataStore((s) => s.notifications);
  const reminders = useHomeKeepDataStore((s) => s.reminders);
  const isMuted = useAuthStore((s) => s.user?.notifInApp === false);
  const { run, errorMsg, isPending } = useServiceAction();
  const hasUnread = notifications.some((n) => !n.read);
  const scheduled = reminders
    .filter((r) => !r.sent && !r.isOff)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  const open = async (item: NotificationItem) => {
    if (!item.read) await run(() => services.notifications.markRead(item.id));
    navigate(item.targetPath);
  };

  const handleTest = async () => {
    const sent = await run(() => services.reminders.sendTest());
    if (sent) showToast('Test reminder delivered.');
  };

  return {
    notifications,
    scheduled,
    isMuted,
    hasUnread,
    errorMsg,
    isPending,
    open,
    handleTest,
    markAllRead: () => run(() => services.notifications.markAllRead()),
    remove: (id: string) => run(() => services.notifications.remove(id)),
  };
}
