import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';
import type { ComponentRef, RefObject } from 'react';
import { AppleSvg } from './AppleSvg';

type Bounds = { x: number; y: number; width: number; height: number };
interface Props {
  appleId: number;
  basketRef: RefObject<ComponentRef<typeof View> | null>;
  onAdd: (id: number) => void;
  onDragChange: (dragging: boolean) => void;
  disabled?: boolean;
}

export function DraggableApple({ appleId, basketRef, onAdd, onDragChange, disabled }: Props) {
  const [position] = useState(() => new Animated.ValueXY());
  const [dragActive, setDragActive] = useState(false);
  const bounds = useRef<Bounds | null>(null);
  const latest = useRef({ onAdd, onDragChange, disabled });
  useLayoutEffect(() => { latest.current = { onAdd, onDragChange, disabled }; }, [onAdd, onDragChange, disabled]);

  // PanResponder only uses the refs when a gesture event occurs.
  // eslint-disable-next-line react-hooks/refs
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !latest.current.disabled,
    onMoveShouldSetPanResponder: () => !latest.current.disabled,
    onPanResponderGrant: () => {
      bounds.current = null;
      setDragActive(true);
      latest.current.onDragChange(true);
      basketRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        bounds.current = { x: pageX, y: pageY, width, height };
      });
    },
    onPanResponderMove: (_e, g) => position.setValue({ x: g.dx, y: g.dy }),
    onPanResponderRelease: (e, g) => {
      const b = bounds.current;
      const x = g.moveX || e.nativeEvent.pageX;
      const y = g.moveY || e.nativeEvent.pageY;
      const isTap = Math.hypot(g.dx, g.dy) < 10;
      const inBasket = b && x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
      position.setValue({ x: 0, y: 0 });
      setDragActive(false);
      latest.current.onDragChange(false);
      if (!latest.current.disabled && (isTap || inBasket)) latest.current.onAdd(appleId);
    },
    onPanResponderTerminate: () => {
      position.setValue({ x: 0, y: 0 });
      setDragActive(false);
      latest.current.onDragChange(false);
    },
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
  }), [appleId, basketRef, position]);

  return (
    <Animated.View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`تفاحة ${appleId + 1}، المسها لإضافتها أو اسحبها إلى السلة`}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={e => { if (!disabled && e.nativeEvent.actionName === 'activate') onAdd(appleId); }}
      style={[styles.apple, dragActive && { zIndex: 20, elevation: 5 }, { transform: position.getTranslateTransform() }]}
    >
      <AppleSvg size={42} />
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  apple: { padding: 6, borderRadius: 15, borderWidth: 2, borderColor: '#E5E0D8', backgroundColor: '#FFFFFF', margin: 3 },
});
