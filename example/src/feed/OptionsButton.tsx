import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

export function OptionsButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    // Opaque so the logo underneath can't show through on iOS.
    <View style={[styles.fill, { backgroundColor: theme.card }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Post options"
        hitSlop={8}
        onPress={onPress}
        style={({ pressed }) => [
          styles.fill,
          styles.circle,
          { backgroundColor: theme.options },
          pressed && { backgroundColor: theme.pressed },
        ]}
      >
        {[0, 1, 2].map((dot) => (
          <View
            key={dot}
            style={[styles.dot, { backgroundColor: theme.optionsIcon }]}
          />
        ))}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  circle: {
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Spaced to sit on the dark parts of the logo in Android captures.
  dot: { width: 4, height: 4, borderRadius: 2 },
});
