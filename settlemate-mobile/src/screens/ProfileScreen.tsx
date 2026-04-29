import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale, verticalScale } from '../utils/responsive';

export const ProfileScreen = () => {
  const { user, logout } = useAuthStore();
  const navigation = useNavigation<any>();

  const displayName =
    user?.name || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'My Profile';
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const statusChips = [
    { label: 'Owner', value: user?.isOwner ? 'Yes' : 'No', active: !!user?.isOwner },
    { label: 'Provider', value: user?.isProvider ? 'Yes' : 'No', active: !!user?.isProvider },
  ];

  const quickActions = [
    {
      key: 'edit',
      label: 'Edit Profile',
      icon: 'person-outline' as const,
      onPress: () => {},
    },
    {
      key: 'security',
      label: 'Security',
      icon: 'shield-checkmark-outline' as const,
      onPress: () => {},
    },
    {
      key: 'support',
      label: 'Help & Support',
      icon: 'help-circle-outline' as const,
      onPress: () => {},
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials || 'SM'}</Text>
              </View>
              <View style={styles.statusDot} />
            </View>

            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>Account</Text>
              <Text style={styles.title}>{displayName}</Text>
              <Text style={styles.subtitle} numberOfLines={2}>
                Manage your profile, preferences, and account access.
              </Text>
            </View>
          </View>

          <View style={styles.heroInfoRow}>
            <View style={styles.heroInfoItem}>
              <Ionicons name="mail-outline" size={16} color={COLORS.primary} />
              <Text style={styles.heroInfoText} numberOfLines={1}>
                {user?.email || 'No email available'}
              </Text>
            </View>
            <View style={styles.heroInfoItem}>
              <MaterialCommunityIcons name="shield-account-outline" size={16} color={COLORS.primary} />
              <Text style={styles.heroInfoText}>
                {user?.isAdmin ? 'Admin' : user?.isOwner ? 'Owner' : user?.isProvider ? 'Provider' : 'Member'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {statusChips.map((chip) => (
            <View key={chip.label} style={[styles.statCard, chip.active && styles.statCardActive]}>
              <Text style={[styles.statLabel, chip.active && styles.statLabelActive]}>{chip.label}</Text>
              <Text style={[styles.statValue, chip.active && styles.statValueActive]}>{chip.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <MaterialCommunityIcons name="lightning-bolt" size={18} color={COLORS.primary} />
          </View>

          <View style={styles.actionList}>
            {quickActions.map((action) => (
              <Pressable key={action.key} style={styles.actionItem} onPress={action.onPress}>
                <View style={styles.actionIconWrap}>
                  <Ionicons name={action.icon} size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Access</Text>
            <Ionicons name="options-outline" size={20} color={COLORS.primary} />
          </View>

          <View style={styles.accessGrid}>
            <View style={[styles.accessPill, user?.isOwner && styles.accessPillActive]}>
              <Text style={[styles.accessPillText, user?.isOwner && styles.accessPillTextActive]}>Owner</Text>
            </View>
            <View style={[styles.accessPill, user?.isProvider && styles.accessPillActive]}>
              <Text style={[styles.accessPillText, user?.isProvider && styles.accessPillTextActive]}>Provider</Text>
            </View>
          </View>

          {!user?.isOwner && !user?.isProvider ? (
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => navigation.navigate('UpgradeRequest')}
              activeOpacity={0.85}
            >
              <Ionicons name="sparkles-outline" size={18} color={COLORS.surface} />
              <Text style={styles.upgradeButtonText}>Become a Host / Provider</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Session</Text>
            <Ionicons name="key-outline" size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.sessionText}>
            You are signed in and can continue using your account securely. Use logout to switch accounts.
          </Text>

          <TouchableOpacity style={styles.logoutButton} onPress={logout} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.error} />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
    marginBottom: SPACING.lg,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarWrap: {
    marginRight: SPACING.md,
    alignItems: 'center',
  },
  avatar: {
    width: moderateScale(68),
    height: moderateScale(68),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.surface,
    fontSize: moderateScale(20),
    fontWeight: '700',
  },
  statusDot: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surface,
    marginTop: -SPACING.sm,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    ...TYPOGRAPHY.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    lineHeight: moderateScale(30),
  },
  subtitle: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    lineHeight: moderateScale(20),
  },
  heroInfoRow: {
    marginTop: SPACING.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  heroInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    maxWidth: '100%',
  },
  heroInfoText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statLabelActive: {
    color: 'rgba(255,255,255,0.85)',
  },
  statValue: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '600',
    marginTop: SPACING.xs,
  },
  statValueActive: {
    color: COLORS.surface,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  detailLabel: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
  },
  detailValue: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },
  actionList: {
    gap: SPACING.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIconWrap: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: 'rgba(79, 70, 229, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  actionLabel: {
    ...TYPOGRAPHY.body2,
    flex: 1,
    color: COLORS.text,
    fontWeight: '600',
  },
  accessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  accessPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  accessPillActive: {
    backgroundColor: 'rgba(79, 70, 229, 0.12)',
    borderColor: COLORS.primary,
  },
  accessPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  accessPillTextActive: {
    color: COLORS.primary,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
  },
  upgradeButtonText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.surface,
    fontWeight: '700',
    marginLeft: SPACING.xs,
  },
  sessionText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    lineHeight: moderateScale(20),
    marginBottom: SPACING.md,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
  },
  logoutButtonText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.error,
    fontWeight: '700',
    marginLeft: SPACING.xs,
  },
});
