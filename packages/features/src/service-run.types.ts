export type ServiceRun = (action: () => Promise<unknown>) => Promise<boolean>;
