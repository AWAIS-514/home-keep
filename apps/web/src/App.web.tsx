import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';

import { useAppStateStore, useAuthStore, useHomeKeepDataStore } from '@homekeep/shared';
import { AppCard, AppText, usePalette } from '@homekeep/ui';

import { PageLoading, ToastHost, WebHeader, WebSidebar } from './components';
import { NavigationProvider, type NavigationValue } from './core/navigation';
import { useSavedTheme } from './core/preferences';
import { useReminderRefresh, useSessionBootstrap } from './core/services';
import { queryClient } from './core/services/queryClient';
import { ConnectedPaletteProvider } from './core/theme';
import { AuthView, OnboardingView, VerifyEmailView } from './features';
import { getPageMeta } from './pageMeta';
import { getSafeNextPath, parseWebRoute, renderWebPage, resolveRouteAccess } from './routes';
import { createWebLayoutStyles } from './styles/layout.styles';

export interface WebAppProps {
  /** Path, with its query when there is one. */
  initialPath?: string;
}

const readAddress = (): string => window.location.pathname + window.location.search;

export function AppWeb(props: WebAppProps): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <ConnectedPaletteProvider>
        <AppWebShell {...props} />
      </ConnectedPaletteProvider>
    </QueryClientProvider>
  );
}

function AppWebShell({ initialPath = '/' }: WebAppProps): React.JSX.Element {
  const palette = usePalette();
  const layout = createWebLayoutStyles(palette);
  const isDarkTheme = useAppStateStore((s) => s.isDarkTheme);
  const toggleTheme = useAppStateStore((s) => s.toggleTheme);
  const storageError = useAppStateStore((s) => s.storageError);
  const user = useAuthStore((s) => s.user);
  const isBootstrapped = useAuthStore((s) => s.isBootstrapped);
  const errorCodes = useHomeKeepDataStore((s) => s.errorCodes);
  const [address, setAddress] = useState(initialPath);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useSessionBootstrap();
  useSavedTheme();
  useReminderRefresh();

  useEffect(() => {
    const onPopState = () => setAddress(readAddress());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  const navigate = useCallback<NavigationValue['navigate']>((to, options) => {
    if (options?.replace) window.history.replaceState({}, '', to);
    else window.history.pushState({}, '', to);
    setAddress(readAddress());
    setIsMenuOpen(false);
    // Typing in a field that is part of the address must not lose the cursor.
    if (options?.keepFocus) return;
    window.scrollTo({ top: 0 });
    // Lets keyboard and screen reader users continue from the new page.
    mainRef.current?.focus({ preventScroll: true });
  }, []);

  const navigation = useMemo<NavigationValue>(() => {
    const [path = '/', query = ''] = address.split('?');
    return { path, query: new URLSearchParams(query), navigate };
  }, [address, navigate]);

  const route = parseWebRoute(navigation.path);
  const access = resolveRouteAccess(route.section, { isBootstrapped, user });

  useEffect(() => {
    if (access === 'go-home') {
      navigate(getSafeNextPath(navigation.query.get('next')), { replace: true });
    }
  }, [access, navigate, navigation.query]);

  useEffect(() => {
    document.title = getPageMeta(navigation.path, errorCodes).title;
  }, [navigation.path, errorCodes]);

  // The page's own scrollbar sits outside the app, so it needs the theme as well.
  useEffect(() => {
    document.documentElement.style.colorScheme = isDarkTheme ? 'dark' : 'light';
  }, [isDarkTheme]);

  const renderPage = (): React.JSX.Element => {
    if (access === 'loading' || access === 'go-home') return <PageLoading />;
    // The address stays the same, so signing in reveals the page that was asked for.
    if (access === 'verify-email') return <VerifyEmailView />;
    if (access === 'onboarding') return <OnboardingView />;
    if (access === 'sign-in') {
      return (
        <AuthView
          notice={
            route.section === 'join'
              ? 'Sign in or create an account to see this invitation.'
              : 'Sign in to open this page.'
          }
        />
      );
    }
    return renderWebPage(route, user !== null);
  };

  const isAuthView =
    route.section === 'auth' ||
    access === 'sign-in' ||
    (route.section === 'home' && user === null);
  const showSidebar = user !== null && !isAuthView;

  return (
    <NavigationProvider value={navigation}>
      <View style={[layout.page, { colorScheme: isDarkTheme ? 'dark' : 'light' } as object]}>
        <a href="#main" className="hk-skip">
          Skip to content
        </a>
        {showSidebar ? (
          <WebSidebar activeSection={route.section} isOpen={isMenuOpen} onClose={closeMenu} />
        ) : null}
        <div
          className="hk-workspace"
          // Colours for the hover rules of the style sheet.
          style={
            {
              '--hk-hover': palette.sidebar,
              '--hk-accent': palette.accent,
            } as React.CSSProperties
          }
        >
          {!isAuthView ? (
            <WebHeader
              activeSection={route.section}
              isDarkTheme={isDarkTheme}
              onToggleTheme={toggleTheme}
              isMenuOpen={isMenuOpen}
              onOpenMenu={() => setIsMenuOpen(true)}
            />
          ) : null}
          <main id="main" ref={mainRef} tabIndex={-1} className="hk-main">
            <View style={layout.container}>
              {storageError ? (
                <AppCard variant="copperSoft">
                  <AppText variant="bodyStrong" tone="copper" accessibilityRole="alert">
                    {storageError}
                  </AppText>
                </AppCard>
              ) : null}
              {renderPage()}
            </View>
          </main>
        </div>
        <ToastHost />
      </View>
    </NavigationProvider>
  );
}
