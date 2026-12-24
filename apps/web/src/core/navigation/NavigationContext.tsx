import React, { createContext, useContext } from 'react';

export interface NavigationValue {
  /** Path without its query, e.g. /purchases/new */
  path: string;
  query: URLSearchParams;
  navigate: (to: string, options?: { replace?: boolean; keepFocus?: boolean }) => void;
}

const NavigationContext = createContext<NavigationValue | null>(null);

export function NavigationProvider({
  value,
  children,
}: {
  value: NavigationValue;
  children: React.ReactNode;
}): React.JSX.Element {
  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationValue {
  const value = useContext(NavigationContext);
  if (!value) throw new Error('useNavigation must be used inside NavigationProvider');
  return value;
}
