import { Platform } from 'react-native';
import NativeCaptureSwap, { type NativeCapability } from './NativeCaptureSwap';

export type CaptureSwapCapabilityLevel =
  'selective' | 'window-protected' | 'unsupported';

/** What captures show where the visible content is on screen. */
export type CaptureSwapSubstitution = 'replacement' | 'redaction' | 'none';

export interface CaptureSwapCapability {
  level: CaptureSwapCapabilityLevel;
  substitution: CaptureSwapSubstitution;
  mechanism: string;
  reason: string;
  platformVersion: string;
  /** True when the mechanism relies on undocumented platform behaviour. */
  experimental: boolean;
}

const LEVELS: readonly CaptureSwapCapabilityLevel[] = [
  'selective',
  'window-protected',
  'unsupported',
];
const SUBSTITUTIONS: readonly CaptureSwapSubstitution[] = [
  'replacement',
  'redaction',
  'none',
];

const UNSUPPORTED_NO_NATIVE: CaptureSwapCapability = {
  level: 'unsupported',
  substitution: 'none',
  mechanism: 'none',
  reason:
    'The CaptureSwap native module is not available (unsupported platform, ' +
    'Expo Go, or the app was not rebuilt after installing the package).',
  platformVersion: String(Platform.Version ?? ''),
  experimental: false,
};

// Unknown values become `unsupported`, so a JS/native mismatch never over-claims.
export function normalizeCapability(
  raw: NativeCapability | null | undefined
): CaptureSwapCapability {
  if (!raw) {
    return UNSUPPORTED_NO_NATIVE;
  }
  const level = LEVELS.find((l) => l === raw.level);
  const substitution = SUBSTITUTIONS.find((s) => s === raw.substitution);
  if (!level || !substitution) {
    return {
      ...UNSUPPORTED_NO_NATIVE,
      platformVersion: raw.platformVersion,
      reason: `Unrecognised native capability (level=${raw.level}, substitution=${raw.substitution}).`,
    };
  }
  if (level === 'unsupported' && substitution !== 'none') {
    return {
      ...UNSUPPORTED_NO_NATIVE,
      platformVersion: raw.platformVersion,
      reason: `Inconsistent native capability: unsupported with substitution=${substitution}.`,
    };
  }
  return {
    level,
    substitution,
    mechanism: raw.mechanism,
    reason: raw.reason,
    platformVersion: raw.platformVersion,
    experimental: raw.experimental,
  };
}

/** The strongest capture support available on this device. */
export function getCaptureSwapCapability(): CaptureSwapCapability {
  return normalizeCapability(NativeCaptureSwap?.getCapability());
}

/** Toggles whole-window protection. Returns false where unavailable (iOS). */
export function setWindowProtectionEnabled(enabled: boolean): boolean {
  return NativeCaptureSwap?.setWindowProtectionEnabled(enabled) ?? false;
}
