import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import CaptureSwapView from './CaptureSwapViewNativeComponent';

export interface CaptureSwapProps extends Omit<ViewProps, 'children'> {
  /** Shown to the user; excluded from captures where supported. */
  visible: ReactNode;
  /** Shown in captures instead of `visible`. See the README for colour limits on Android. */
  replacement: ReactNode;
  /** Set to `false` to show `visible` in captures. Defaults to `true`. */
  enabled?: boolean;
  /** Called once the state is known, then on change. `false` means captures show `visible`. */
  onActiveChange?: (active: boolean) => void;
}

export function CaptureSwap({
  visible,
  replacement,
  enabled = true,
  onActiveChange,
  ...viewProps
}: CaptureSwapProps) {
  return (
    <CaptureSwapView
      {...viewProps}
      enabled={enabled}
      onActiveChange={
        onActiveChange && ((event) => onActiveChange(event.nativeEvent.active))
      }
    >
      <View
        collapsable={false}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {replacement}
      </View>
      <View collapsable={false} style={StyleSheet.absoluteFill}>
        {visible}
      </View>
    </CaptureSwapView>
  );
}
