import { describe, expect, it, jest } from '@jest/globals';
import type { ReactElement } from 'react';

jest.mock('../CaptureSwapViewNativeComponent', () => 'CaptureSwapView');
jest.mock('../NativeCaptureSwap', () => ({
  __esModule: true,
  default: {
    getCapability: () => ({
      level: 'window-protected',
      substitution: 'redaction',
      mechanism: 'android-flag-secure',
      reason: 'test',
      platformVersion: '36',
      experimental: false,
    }),
    setWindowProtectionEnabled: (enabled: boolean) => enabled,
  },
}));

const { normalizeCapability, getCaptureSwapCapability } =
  require('../capability') as typeof import('../capability');
const { CaptureSwap } =
  require('../CaptureSwap') as typeof import('../CaptureSwap');

const base = {
  level: 'selective',
  substitution: 'replacement',
  mechanism: 'm',
  reason: 'r',
  platformVersion: '1',
  experimental: true,
};

describe('normalizeCapability', () => {
  it('reports unsupported when the native module is missing', () => {
    expect(normalizeCapability(null).level).toBe('unsupported');
    expect(normalizeCapability(undefined).substitution).toBe('none');
  });

  it('passes through valid records', () => {
    expect(normalizeCapability(base)).toEqual(base);
  });

  it('degrades unknown levels instead of over-claiming', () => {
    const result = normalizeCapability({ ...base, level: 'everything' });
    expect(result.level).toBe('unsupported');
    expect(result.substitution).toBe('none');
  });

  it('degrades unknown substitutions', () => {
    expect(normalizeCapability({ ...base, substitution: 'magic' }).level).toBe(
      'unsupported'
    );
  });

  it('rejects unsupported records that claim a substitution', () => {
    const result = normalizeCapability({
      ...base,
      level: 'unsupported',
      substitution: 'replacement',
    });
    expect(result.substitution).toBe('none');
  });
});

describe('getCaptureSwapCapability', () => {
  it('reads and normalizes the native record', () => {
    const result = getCaptureSwapCapability();
    expect(result.level).toBe('window-protected');
    expect(result.substitution).toBe('redaction');
  });
});

describe('CaptureSwap', () => {
  it('renders replacement in slot 0 and visible in slot 1', () => {
    const tree = CaptureSwap({
      visible: 'P',
      replacement: 'R',
    }) as ReactElement<{
      children: ReactElement<any>[];
      enabled: boolean;
    }>;

    expect(tree.props.enabled).toBe(true);
    const [slot0, slot1] = tree.props.children;
    expect(slot0?.props.children).toBe('R');
    expect(slot0?.props.pointerEvents).toBe('none');
    expect(slot0?.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(slot1?.props.children).toBe('P');
    expect(slot1?.props.collapsable).toBe(false);
  });

  it('unwraps the native active event', () => {
    const onActiveChange = jest.fn();
    const tree = CaptureSwap({
      visible: 'P',
      replacement: 'R',
      onActiveChange,
    }) as ReactElement<{
      onActiveChange: (event: { nativeEvent: { active: boolean } }) => void;
    }>;

    tree.props.onActiveChange({ nativeEvent: { active: false } });
    expect(onActiveChange).toHaveBeenCalledWith(false);
  });

  it('forwards enabled=false', () => {
    const tree = CaptureSwap({
      visible: 'P',
      replacement: 'R',
      enabled: false,
    }) as ReactElement<{ enabled: boolean }>;
    expect(tree.props.enabled).toBe(false);
  });
});
