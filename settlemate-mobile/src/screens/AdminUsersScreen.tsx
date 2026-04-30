import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient from '../api/client';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale } from '../utils/responsive';
import { useAuthStore } from '../store/authStore';

type UserItem = {
  id: number;
  email?: string | null;
  name?: string | null;
  status: string;
  aadhaarVerified: boolean;
  panVerified: boolean;
};

export const AdminUsersScreen = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserItem[]>([]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/users');
      // backend returns { users, pagination } or users directly
      const list = res.data.users ?? res.data;
      setUsers(list);
    } catch (err: any) {
      console.error('Failed to load users', err);
      Alert.alert('Error', err?.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) fetchUsers();
  }, [user?.isAdmin]);

  const verifyUser = async (id: number) => {
    try {
      await apiClient.post(`/admin/users/${id}/verify`);
      Alert.alert('Success', 'User verified successfully');
      fetchUsers();
    } catch (err: any) {
      console.error('Verify error', err);
      Alert.alert('Error', err?.response?.data?.message || 'Verification failed');
    }
  };

  const renderItem = ({ item }: { item: UserItem }) => (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name || item.email}</Text>
        <Text style={styles.meta}>Status: {item.status}</Text>
        <Text style={styles.meta}>Aadhaar: {item.aadhaarVerified ? 'Yes' : 'No'} • PAN: {item.panVerified ? 'Yes' : 'No'}</Text>
      </View>
      <View style={styles.actions}>
        {item.status !== 'VERIFIED' && (
          <TouchableOpacity style={styles.verifyBtn} onPress={() => verifyUser(item.id)}>
            <Text style={styles.verifyText}>Verify</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
        <Text style={styles.subtitle}>Approve KYC and manage user accounts</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: SPACING.lg }} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: SPACING.md }}
          ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          ListEmptyComponent={() => (
            <View style={{ padding: SPACING.md }}>
              <Text style={styles.empty}>No users found</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.md },
  title: { ...TYPOGRAPHY.h2, color: COLORS.text },
  subtitle: { ...TYPOGRAPHY.body2, color: COLORS.textMuted, marginTop: SPACING.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  info: { flex: 1, minWidth: 0 },
  name: { ...TYPOGRAPHY.h4, color: COLORS.text },
  meta: { ...TYPOGRAPHY.caption, color: COLORS.textMuted, marginTop: SPACING.xs },
  actions: { marginLeft: SPACING.md },
  verifyBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.md },
  verifyText: { color: COLORS.surface, fontWeight: '700' },
  empty: { ...TYPOGRAPHY.body2, color: COLORS.textMuted },
});
