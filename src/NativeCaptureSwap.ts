import { TurboModuleRegistry, type TurboModule } from 'react-native';

export type NativeCapability = {
  level: string;
  substitution: string;
  mechanism: string;
  reason: string;
  platformVersion: string;
  experimental: boolean;
};

export interface Spec extends TurboModule {
  getCapability(): NativeCapability;
  setWindowProtectionEnabled(enabled: boolean): boolean;
}

export default TurboModuleRegistry.get<Spec>('CaptureSwap');
