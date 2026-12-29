import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, type LayoutChangeEvent, PanResponder, type View } from 'react-native';
import type { MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';

const DOCK_INNER_PADDING = 6;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

export function useFloatingPillDock(
  state: MaterialTopTabBarProps['state'],
  navigation: MaterialTopTabBarProps['navigation'],
) {
  const dockRef = useRef<ComponentRef<typeof View> | null>(null);
  const dockPageXRef = useRef<number | null>(null);
  const startIndicatorXRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastTargetIndexRef = useRef(state.index);

  const [slotWidth, setSlotWidth] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const indicatorX = useRef(new Animated.Value(0)).current;
  const pillScale = useRef(new Animated.Value(1)).current;

  const routesRef = useRef(state.routes);
  routesRef.current = state.routes;

  const activeIndexRef = useRef(state.index);
  activeIndexRef.current = state.index;

  const slotWidthRef = useRef(0);
  slotWidthRef.current = slotWidth;

  const springToIndex = (index: number) => {
    const sw = slotWidthRef.current;
    if (sw <= 0) return;
    lastTargetIndexRef.current = index;
    Animated.spring(indicatorX, {
      toValue: index * sw,
      useNativeDriver: true,
      damping: 22,
      stiffness: 240,
      mass: 0.75,
    }).start();
  };

  useEffect(() => {
    if (!isDraggingRef.current && lastTargetIndexRef.current !== state.index) {
      springToIndex(state.index);
    } else if (slotWidth > 0 && lastTargetIndexRef.current === state.index && !isDraggingRef.current) {
      indicatorX.setValue(state.index * slotWidth);
    }
  }, [state.index, slotWidth]);

  const selectTab = (index: number, routeName: string, routeKey: string) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    });
    if (event.defaultPrevented) return;
    springToIndex(index);
    if (state.index !== index) {
      navigation.navigate(routeName);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 5 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderGrant: () => {
          isDraggingRef.current = true;
          const sw = slotWidthRef.current;
          startIndicatorXRef.current = activeIndexRef.current * sw;
          setHoveredIndex(activeIndexRef.current);
          Animated.spring(pillScale, {
            toValue: 1.05,
            useNativeDriver: true,
            damping: 18,
            stiffness: 280,
          }).start();
          dockRef.current?.measureInWindow((x: number) => {
            dockPageXRef.current = x;
          });
        },
        onPanResponderMove: (_evt, gesture) => {
          const sw = slotWidthRef.current;
          const count = routesRef.current.length;
          if (sw <= 0 || count <= 0) return;

          const maxTranslate = sw * (count - 1);
          let nextX: number;

          if (dockPageXRef.current !== null && gesture.moveX > 0) {
            const fingerInTrack = gesture.moveX - dockPageXRef.current - DOCK_INNER_PADDING;
            nextX = clamp(fingerInTrack - sw / 2, 0, maxTranslate);
          } else {
            nextX = clamp(startIndicatorXRef.current + gesture.dx, 0, maxTranslate);
          }

          indicatorX.setValue(nextX);
          setHoveredIndex(clamp(Math.round(nextX / sw), 0, count - 1));
        },
        onPanResponderRelease: (_evt, gesture) => {
          isDraggingRef.current = false;
          const sw = slotWidthRef.current;
          const routes = routesRef.current;
          const count = routes.length;
          const maxTranslate = sw * (count - 1);
          let finalIndex = activeIndexRef.current;

          if (sw > 0 && count > 0) {
            const rawX =
              dockPageXRef.current !== null && gesture.moveX > 0
                ? clamp(
                    gesture.moveX - dockPageXRef.current - DOCK_INNER_PADDING - sw / 2,
                    0,
                    maxTranslate,
                  )
                : clamp(startIndicatorXRef.current + gesture.dx, 0, maxTranslate);
            finalIndex = clamp(Math.round(rawX / sw), 0, count - 1);
          }

          setHoveredIndex(null);
          springToIndex(finalIndex);
          Animated.spring(pillScale, {
            toValue: 1,
            useNativeDriver: true,
            damping: 18,
            stiffness: 240,
          }).start();

          const targetRoute = routes[finalIndex];
          if (targetRoute && finalIndex !== activeIndexRef.current) {
            navigation.navigate(targetRoute.name);
          }
        },
        onPanResponderTerminate: () => {
          isDraggingRef.current = false;
          setHoveredIndex(null);
          springToIndex(activeIndexRef.current);
          Animated.spring(pillScale, {
            toValue: 1,
            useNativeDriver: true,
            damping: 18,
            stiffness: 240,
          }).start();
        },
      }),
    [indicatorX, navigation, pillScale],
  );

  const onDockLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    const count = Math.max(1, routesRef.current.length);
    const computedSlot = (width - DOCK_INNER_PADDING * 2) / count;
    if (computedSlot > 0) {
      setSlotWidth(computedSlot);
    }
    dockRef.current?.measureInWindow((x: number) => {
      dockPageXRef.current = x;
    });
  };

  return {
    dockRef,
    panHandlers: panResponder.panHandlers,
    onDockLayout,
    slotWidth,
    indicatorX,
    pillScale,
    hoveredIndex,
    selectTab,
  };
}
