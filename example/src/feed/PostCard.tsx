import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CaptureSwap } from 'react-native-capture-swap';
import { useTheme } from '../theme';
import { BrandLogo } from './BrandLogo';
import { OptionsButton } from './OptionsButton';
import { formatAge, type Post } from './posts';

type Props = {
  post: Post;
  onOptions: (post: Post) => void;
};

export const PostCard = memo(function PostCardView({ post, onOptions }: Props) {
  const theme = useTheme();
  const [liked, setLiked] = useState(false);
  const initials = post.author
    .split(' ')
    .map((part) => part[0])
    .join('');

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: post.avatarColor }]}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
        <View style={styles.meta}>
          <Text
            style={[styles.author, { color: theme.text }]}
            numberOfLines={1}
          >
            {post.author}
          </Text>
          <Text
            style={[styles.handle, { color: theme.muted }]}
            numberOfLines={1}
          >
            @{post.handle} · {formatAge(post.minutesAgo)}
          </Text>
        </View>
        <CaptureSwap
          style={styles.options}
          visible={<OptionsButton onPress={() => onOptions(post)} />}
          replacement={<BrandLogo color={theme.captureLogo} />}
        />
      </View>

      <Text style={[styles.body, { color: theme.text }]}>{post.text}</Text>

      {post.image && (
        <View style={[styles.image, { backgroundColor: post.image.color }]}>
          <Text style={styles.caption}>{post.image.caption}</Text>
        </View>
      )}

      <View style={styles.actions}>
        <Text style={[styles.action, { color: theme.muted }]}>
          ↩ {post.replies}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={liked ? 'Unlike' : 'Like'}
          hitSlop={8}
          onPress={() => setLiked((value) => !value)}
        >
          <Text
            style={[styles.action, { color: liked ? theme.like : theme.muted }]}
          >
            {liked ? '♥' : '♡'} {post.likes + (liked ? 1 : 0)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: 'white', fontWeight: '700' },
  meta: { flex: 1 },
  author: { fontSize: 15, fontWeight: '600' },
  handle: { fontSize: 13 },
  options: { width: 32, height: 32 },
  body: { fontSize: 15, lineHeight: 21 },
  image: {
    height: 180,
    borderRadius: 12,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    padding: 10,
  },
  caption: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 24 },
  action: { fontSize: 14 },
});
