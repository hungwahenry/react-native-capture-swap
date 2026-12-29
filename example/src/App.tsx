import { useCallback } from 'react';
import { Alert, FlatList, StatusBar, StyleSheet, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { FeedHeader } from './feed/FeedHeader';
import { PostCard } from './feed/PostCard';
import { POSTS, type Post } from './feed/posts';
import { useTheme } from './theme';

function Feed() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const openOptions = useCallback((post: Post) => {
    Alert.alert('Post options', `@${post.handle}`, [
      { text: `Mute @${post.handle}` },
      { text: 'Report post', style: 'destructive' },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, []);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      <FeedHeader topInset={insets.top} />
      <FlatList
        data={POSTS}
        keyExtractor={(post) => post.id}
        renderItem={({ item }) => (
          <PostCard post={item} onOptions={openOptions} />
        )}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Feed />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
