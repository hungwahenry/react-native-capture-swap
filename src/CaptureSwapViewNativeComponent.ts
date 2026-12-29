import {
  codegenNativeComponent,
  type CodegenTypes,
  type ViewProps,
} from 'react-native';

export type ActiveChangeEvent = Readonly<{ active: boolean }>;

// Expects exactly two children: [0] replacement, [1] visible.
export interface NativeProps extends ViewProps {
  enabled?: CodegenTypes.WithDefault<boolean, true>;
  onActiveChange?: CodegenTypes.DirectEventHandler<ActiveChangeEvent>;
}

export default codegenNativeComponent<NativeProps>('CaptureSwapView');
