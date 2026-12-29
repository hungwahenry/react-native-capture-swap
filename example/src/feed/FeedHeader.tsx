import { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type AlertButton,
} from 'react-native';
import {
  getCaptureSwapCapability,
  setWindowProtectionEnabled,
  type CaptureSwapCapabilityLevel,
} from 'react-native-capture-swap';
import { useTheme } from '../theme';
import { BrandLogo } from './BrandLogo';

const LEVEL_COLORS: Record<CaptureSwapCapabilityLevel, string> = {
  'selective': '#30A46C',
  'window-protected': '#F76B15',
  'unsupported': '#8E8E93',
};

export function FeedHeader({ topInset }: { topInset: number }) {
  const theme = useTheme();
  const capability = useMemo(() => getCaptureSwapCapability(), []);
  const [windowProtected, setWindowProtected] = useState(false);

  const showDetails = () => {
    const buttons: AlertButton[] = [{ text: 'Close', style: 'cancel' }];
    if (Platform.OS === 'android') {
      buttons.unshift({
        text: windowProtected ? 'Disable FLAG_SECURE' : 'Enable FLAG_SECURE',
        onPress: () => {
          const next = !windowProtected;
          if (setWindowProtectionEnabled(next)) {
            setWindowProtected(next);
          }
        },
      });
    }
    Alert.alert(
      'Capture swap',
      `level: ${capability.level}\nsubstitution: ${capability.substitution}\n` +
        `mechanism: ${capability.mechanism}\n\n${capability.reason}`,
      buttons
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: topInset + 8,
          backgroundColor: theme.background,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.logo}>
        <BrandLogo />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>Feed</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Capture swap details"
        onPress={showDetails}
        style={[styles.pill, { backgroundColor: theme.card }]}
      >
        <View
          style={[
            styles.dot,
            { backgroundColor: LEVEL_COLORS[capability.level] },
          ]}
        />
        <Text style={[styles.pillText, { color: theme.text }]}>
          {windowProtected
            ? 'window-protected'
            : capability.level === 'selective'
              ? `selective · ${capability.substitution}`
              : capability.level}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logo: { width: 28, height: 28 },
  title: { flex: 1, fontSize: 22, fontWeight: '700' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pillText: { fontSize: 12, fontWeight: '600' },
});
