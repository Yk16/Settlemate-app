import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale, verticalScale } from '../utils/responsive';

export const ProfileScreen = () => {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();
  const { width } = useWindowDimensions();
  const isFocused = useIsFocused();

  // Get user role
  const getUserRole = () => {
    if (user?.isAdmin) return 'Admin';
    if (user?.isOwner) return 'Owner';
    if (user?.isProvider) return 'Provider';
    return 'Member';
  };

  const profileUser = (user as any)?.data ?? user;
  const displayName =
    profileUser?.name ||
    [profileUser?.firstName, profileUser?.lastName].filter(Boolean).join(' ') ||
    profileUser?.email?.split('@')[0] ||
    'User';
  const userRole = getUserRole();
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((part: string) => part[0])
    .join('')
    .toUpperCase();

  // Refresh profile when returning to this screen so KYC/status are accurate
  React.useEffect(() => {
    let mounted = true;
    const refreshProfile = async () => {
      try {
        const res = await apiClient.get('/users/me');
        const profile = res.data?.data ?? res.data;
        await AsyncStorage.setItem('user', JSON.stringify(profile));
        useAuthStore.setState({ user: profile });
      } catch (e) {
        // ignore
      }
    };

    if (isFocused && mounted) {
      refreshProfile();
    }

    return () => {
      mounted = false;
    };
  }, [isFocused]);

  // Quick actions
  const quickActions = [
    {
      id: 'edit',
      label: 'Edit Profile',
      icon: '✏️',
      color: COLORS.primary,
      onPress: () => navigation.navigate('EditProfile'),
    },
    {
      id: 'transactions',
      label: 'Transaction History',
      icon: '💳',
      color: '#10B981',
      onPress: () => navigation.navigate('TransactionHistory'),
    },
    {
      id: 'flatmate',
      label: 'Flatmate Profile',
      icon: '👥',
      color: '#F59E0B',
      onPress: () => navigation.navigate('FlatmateProfile'),
    },
    {
      id: 'provider',
      label: 'Become Host/Provider',
      icon: '🏠',
      color: '#8B5CF6',
      onPress: () => {
        if (!user?.isOwner && !user?.isProvider) {
          navigation.navigate('UpgradeRequest');
        } else {
          Alert.alert('Info', 'You are already a Host/Provider');
        }
      },
    },
    {
      id: 'help',
      label: 'Help & Support',
      icon: '❓',
      color: '#EC4899',
      onPress: () => navigation.navigate('HelpSupport'),
    },
    {
      id: 'logout',
      label: 'Logout',
      icon: '🚪',
      color: COLORS.error,
      onPress: () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
          { text: 'Cancel', onPress: () => {} },
          {
            text: 'Logout',
            onPress: () => logout(),
            style: 'destructive',
          },
        ]);
      },
    },
  ];

  // Responsive values
  const headerFontSize = moderateScale(28);
  const avatarSize = moderateScale(100);
  const usernameFontSize = moderateScale(20);
  const roleFontSize = moderateScale(12);
  const actionIconSize = moderateScale(32);
  const actionLabelSize = moderateScale(14);


  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { fontSize: headerFontSize }]}>Profile</Text>
        </View>

        <View style={styles.userCardContainer}>
          <View style={styles.userCardTopRow}>
            <View
              style={[
                styles.userAvatarPlaceholder,
                { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 },
              ]}
            >
              <Text style={[styles.avatarInitials, { fontSize: avatarSize * 0.4 }]}>
                {initials || 'U'}
              </Text>
            </View>

            <View style={styles.userTextColumn}>
              <Text style={[styles.username, { fontSize: usernameFontSize }]} numberOfLines={1}>
                {displayName}
              </Text>

              <View
                style={[
                  styles.roleTag,
                  {
                    backgroundColor:
                      userRole === 'Admin'
                        ? COLORS.primary
                        : userRole === 'Owner'
                        ? '#10B981'
                        : userRole === 'Provider'
                        ? '#F59E0B'
                        : '#6B7280',
                  },
                ]}
              >
                <Text style={[styles.roleTagText, { fontSize: roleFontSize }]}>{userRole}</Text>
              </View>

              {user?.email && (
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user.email}
                </Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.quickActionsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>

          <View style={styles.actionList}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionItem}
                onPress={action.onPress}
                activeOpacity={0.75}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: `${action.color}15` }]}>
                  <Text style={[styles.actionIcon, { fontSize: actionIconSize }]}>{action.icon}</Text>
                </View>
                <Text style={[styles.actionLabel, { fontSize: actionLabelSize }]} numberOfLines={1}>
                  {action.label}
                </Text>
                <Text style={styles.actionChevron}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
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
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.text,
    letterSpacing: 0.8,
  },
  headerUser: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    fontWeight: '600',
  },

  userCardContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    alignSelf: 'stretch',
  },
  userCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  userAvatar: {
    borderRadius: 9999,
    backgroundColor: COLORS.primary,
  },
  userAvatarPlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: COLORS.surface,
    fontWeight: '700',
  },
  userTextColumn: {
    flex: 1,
    minWidth: 0,
  },
  username: {
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  roleTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
    marginBottom: SPACING.xs,
  },
  roleTagText: {
    color: COLORS.surface,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  userEmail: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    maxWidth: '90%',
    textAlign: 'left',
  },

  quickActionsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    alignSelf: 'stretch',
  },

  sectionHeader: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    fontWeight: '700',
  },

  actionList: {
    gap: SPACING.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: verticalScale(56),
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: BORDER_RADIUS.round,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  actionIcon: {
    textAlign: 'center',
  },
  actionLabel: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    fontWeight: '600',
    flex: 1,
  },
  actionChevron: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textMuted,
    marginLeft: SPACING.sm,
  },
});
