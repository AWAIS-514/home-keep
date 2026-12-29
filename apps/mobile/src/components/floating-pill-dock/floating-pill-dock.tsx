import React from 'react';
import { Animated, Pressable, View } from 'react-native';
import type { MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppText, usePalette } from '@homekeep/ui';

import { createFloatingPillDockStyles } from './floating-pill-dock.styles';
import { useFloatingPillDock } from './use-floating-pill-dock';

const ICON_NAMES: Record<string, string> = {
  Dashboard: 'home-outline',
  Appliances: 'cube-outline',
  Decoder: 'scan-outline',
  Purchases: 'receipt-outline',
  Hub: 'grid-outline',
};

const LABELS: Record<string, string> = {
  Dashboard: 'Home',
  Appliances: 'Vault',
  Decoder: 'Decode',
  Purchases: 'Receipts',
  Hub: 'Hub',
};

export function FloatingPillDock({ state, navigation }: MaterialTopTabBarProps): React.JSX.Element {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const {
    dockRef,
    panHandlers,
    onDockLayout,
    slotWidth,
    indicatorX,
    pillScale,
    hoveredIndex,
    selectTab,
  } = useFloatingPillDock(state, navigation);

  const styles = createFloatingPillDockStyles(palette, insets.bottom, slotWidth);
  const activeIndex = hoveredIndex ?? state.index;

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <View
        ref={dockRef}
        onLayout={onDockLayout}
        {...panHandlers}
        style={styles.dock}
      >
        {slotWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeIndicator,
              { transform: [{ translateX: indicatorX }, { scale: pillScale }] },
            ]}
          />
        ) : null}

        {state.routes.map((route, index) => {
          const isFocused = activeIndex === index;
          const label = LABELS[route.name] ?? route.name;
          const iconName = ICON_NAMES[route.name] ?? 'ellipse-outline';

          return (
            <Pressable
              key={route.key}
              onPress={() => selectTab(index, route.name, route.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              style={styles.item}
            >
              <Ionicons
                name={iconName}
                size={18}
                color={isFocused ? palette.white : palette.dockInactiveInk}
              />
              <AppText
                variant="caption"
                style={isFocused ? styles.activeLabel : styles.inactiveLabel}
              >
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
