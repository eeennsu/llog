import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, View, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { radii, spacing, touchTarget, useTheme } from '@/theme';

export function Loading({ label }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.center} accessible accessibilityLabel={label ?? '불러오는 중'}>
      <ActivityIndicator color={colors.primary} />
      {label ? (
        <Text variant="caption" color="textMuted" style={{ marginTop: spacing.md }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

export function ErrorView({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.iconBox, { backgroundColor: colors.lossSurface }]}>
        <Feather name="alert-triangle" size={24} color={colors.loss} />
      </View>
      <Text
        variant="body"
        color="textSecondary"
        align="center"
        style={{ marginTop: spacing.md, maxWidth: 320 }}
      >
        {message}
      </Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="다시 시도"
          style={({ pressed }) => [
            styles.retry,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Feather name="rotate-cw" size={14} color={colors.onPrimary} />
          <Text variant="bodyStrong" color="onPrimary">
            다시 시도
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
}: {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  description?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.iconBox, { backgroundColor: colors.surface }]}>
        <Feather name={icon} size={22} color={colors.textMuted} />
      </View>
      <Text variant="title" color="text" style={{ marginTop: spacing.md }}>
        {title}
      </Text>
      {description ? (
        <Text
          variant="caption"
          color="textMuted"
          align="center"
          style={{ marginTop: spacing.xs, maxWidth: 260 }}
        >
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xl,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
    minHeight: touchTarget,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
  },
});
