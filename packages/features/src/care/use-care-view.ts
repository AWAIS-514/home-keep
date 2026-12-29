import { useState } from 'react';

import { isOpenTask, useHomeKeepDataStore } from '@homekeep/shared';

import { useCareWebChrome } from './components/web-chrome';

export function useCareView() {
  const { useNavigation } = useCareWebChrome();
  const { navigate, query } = useNavigation();
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const maintenance = useHomeKeepDataStore((s) => s.maintenance);
  const [applianceId, setApplianceId] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const showsHistory = query.get('view') === 'history';

  const tasks = maintenance.filter((t) => !applianceId || t.applianceId === applianceId);
  const open = tasks.filter(isOpenTask);
  const finished = tasks.filter((task) => !isOpenTask(task));
  const visible = showsHistory ? finished : open;

  return {
    appliances,
    applianceId,
    setApplianceId,
    showAddModal,
    setShowAddModal,
    showsHistory,
    open,
    finished,
    visible,
    navigate,
  };
}
