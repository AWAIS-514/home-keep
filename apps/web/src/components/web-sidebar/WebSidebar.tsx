import React, { useEffect, useRef } from 'react';

import { useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';
import { AppText, usePalette } from '@homekeep/ui';

import { isPrivateSection, type WebSection } from '../../routes.config';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { WebLink } from '../web-link';
import { BrandMark } from './BrandMark';
import { NAV_GROUPS } from './nav-items';
import { createWebSidebarStyles } from './web-sidebar.styles';

export const SIDEBAR_ID = 'hk-main-nav';

const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();

const countLabel = (count: number, noun: string): string =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;

/** Always visible on wide screens; slides in over the page on narrow ones. */
export function WebSidebar({
  activeSection,
  isOpen,
  onClose,
}: {
  activeSection: WebSection;
  isOpen: boolean;
  onClose: () => void;
}): React.JSX.Element {
  const styles = createWebSidebarStyles(usePalette());
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const householdName = useHomeKeepDataStore((s) => s.householdName);
  const members = useHomeKeepDataStore((s) => s.members);
  const appliances = useHomeKeepDataStore((s) => s.appliances);
  const sidebarRef = useRef<HTMLElement>(null);

  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => isAuthenticated || !item.sections.some(isPrivateSection)),
  })).filter((group) => group.items.length > 0);

  useEffect(() => {
    if (!isOpen) return;
    const sidebar = sidebarRef.current;
    const opener = document.activeElement;
    sidebar?.querySelector<HTMLElement>('.hk-sidebar-close')?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      // After choosing a page the focus is already on that page.
      if (sidebar?.contains(document.activeElement) && opener instanceof HTMLElement) {
        opener.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <>
      <div className="hk-backdrop" data-open={isOpen} onClick={onClose} />
      <aside
        id={SIDEBAR_ID}
        ref={sidebarRef}
        className="hk-sidebar"
        data-open={isOpen}
        style={styles.sidebar}
      >
        <div className="hk-sidebar-brand" style={styles.brandBar}>
          <WebLink to="/" label="HomeKeep home" style={styles.brandLink}>
            <span style={styles.brandMark}>
              <BrandMark />
            </span>
            <AppText variant="titleSm">HomeKeep</AppText>
          </WebLink>
          <IconButton
            icon="close"
            label="Close menu"
            className="hk-only-narrow hk-sidebar-close"
            onClick={onClose}
          />
        </div>

        <div className="hk-sidebar-scroll">
          {isAuthenticated && householdName ? (
            <WebLink to="/household" style={styles.household}>
              <span style={styles.householdMark} aria-hidden="true">
                {getInitials(householdName)}
              </span>
              <span style={styles.twoLines}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {householdName}
                </AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {countLabel(appliances.length, 'appliance')} •{' '}
                  {countLabel(members.length, 'member')}
                </AppText>
              </span>
            </WebLink>
          ) : null}

          <nav className="hk-nav" aria-label="Main">
            {groups.map((group) => (
              <div key={group.label} className="hk-nav-group">
                <AppText variant="eyebrow" tone="muted" style={{ paddingHorizontal: 12 }}>
                  {group.label}
                </AppText>
                {group.items.map((item) => {
                  const isActive = item.sections.includes(activeSection);
                  return (
                    <WebLink
                      key={item.path}
                      to={item.path}
                      current={isActive}
                      style={{ ...styles.navLink, ...(isActive ? styles.navLinkActive : null) }}
                    >
                      <Icon name={item.icon} size={18} />
                      {item.label}
                    </WebLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {user ? (
          <WebLink to="/settings" label={`Account of ${user.name}`} style={styles.userBar}>
            <span style={styles.userMark} aria-hidden="true">
              {getInitials(user.name)}
            </span>
            <span style={styles.twoLines}>
              <AppText variant="bodyStrong" numberOfLines={1}>
                {user.name}
              </AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {user.email}
              </AppText>
            </span>
          </WebLink>
        ) : null}
      </aside>
    </>
  );
}
