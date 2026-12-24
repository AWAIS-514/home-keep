import React from 'react';

import { useNavigation } from '../../core/navigation';

/** A real link: opens in a new tab, can be copied, and still navigates without a page load. */
export function WebLink({
  to,
  children,
  style,
  current,
  label,
  className,
}: {
  to: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  current?: boolean;
  label?: string;
  className?: string;
}): React.JSX.Element {
  const { navigate } = useNavigation();
  return (
    <a
      href={to}
      aria-current={current ? 'page' : undefined}
      aria-label={label}
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        color: 'inherit',
        textDecoration: 'none',
        borderRadius: 12,
        ...style,
      }}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
