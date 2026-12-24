import React, { useState } from 'react';

import { useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';
import { AppButton, AppText, usePalette } from '@homekeep/ui';

import { useNavigation } from '../../core/navigation';
import type { WebSection } from '../../routes.config';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { SIDEBAR_ID } from '../web-sidebar';
import { BrandMark } from '../web-sidebar/BrandMark';
import { createWebHeaderStyles } from './web-header.styles';
import type { WebHeaderProps } from './web-header.types';

function HeaderSearch(): React.JSX.Element {
  const styles = createWebHeaderStyles(usePalette());
  const { navigate } = useNavigation();
  const [query, setQuery] = useState('');
  return (
    <form
      role="search"
      className="hk-header-search hk-hide-phone"
      style={styles.search}
      onSubmit={(event) => {
        event.preventDefault();
        if (!query.trim()) return;
        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        setQuery('');
      }}
    >
      <Icon name="search" size={16} />
      <input
        type="search"
        aria-label="Search all records"
        placeholder="Search appliances, receipts, error codes…"
        value={query}
        style={styles.searchInput}
        onChange={(event) => setQuery(event.target.value)}
      />
    </form>
  );
}

export function WebHeader({
  activeSection,
  isDarkTheme,
  onToggleTheme,
  isMenuOpen,
  onOpenMenu,
}: WebHeaderProps): React.JSX.Element {
  const palette = usePalette();
  const styles = createWebHeaderStyles(palette);
  const { navigate } = useNavigation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const unreadCount = useHomeKeepDataStore((s) => s.notifications.filter((n) => !n.read).length);

  return (
    <header className="hk-header" style={styles.bar}>
      <IconButton
        icon="menu"
        label="Open menu"
        className="hk-only-narrow"
        aria-expanded={isMenuOpen}
        aria-controls={SIDEBAR_ID}
        onClick={onOpenMenu}
      />
      {!isAuthenticated ? (
        <AppButton
          label="HomeKeep"
          variant="ghost"
          size="sm"
          icon={<BrandMark size={18} />}
          onPress={() => navigate('/')}
        />
      ) : null}
      {/* The search page has its own field. */}
      {isAuthenticated && activeSection !== 'search' ? <HeaderSearch /> : null}
      <div className="hk-header-actions">
        {isAuthenticated ? (
          <>
            <IconButton
              icon="search"
              label="Search"
              className="hk-only-phone"
              onClick={() => navigate('/search')}
            />
          </>
        ) : null}
        <IconButton
          icon={isDarkTheme ? 'sun' : 'moon'}
          label={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleTheme}
        />
        {isAuthenticated ? (
          <IconButton
            icon="bell"
            label={`Notifications, ${unreadCount} unread`}
            count={unreadCount}
            onClick={() => navigate('/notifications')}
          />
        ) : (
          <AppButton label="Sign In" size="sm" onPress={() => navigate('/auth')} />
        )}
      </div>
    </header>
  );
}
