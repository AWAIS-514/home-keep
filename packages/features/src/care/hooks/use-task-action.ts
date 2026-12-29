import { useCareWebChrome } from '../components/web-chrome';

export function useTaskAction(onClose: () => void) {
  const { showToast, useServiceAction } = useCareWebChrome();
  const { run, errorMsg, isPending } = useServiceAction();
  const submit = async (action: () => Promise<void>, message: string) => {
    if (!(await run(action))) return;
    showToast(message);
    onClose();
  };
  return { submit, errorMsg, isPending };
}
