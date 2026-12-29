import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

export function BrandLogo({ color }: { color?: string }) {
  const theme = useTheme();
  const fill = color ?? theme.brand;
  return (
    <View style={[styles.badge, { backgroundColor: fill }]}>
      <View style={styles.diamond}>
        <View style={[styles.core, { backgroundColor: fill }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flex: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamond: {
    width: '38%',
    height: '38%',
    borderRadius: 3,
    backgroundColor: 'white',
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: { width: '46%', height: '46%', borderRadius: 999 },
});
