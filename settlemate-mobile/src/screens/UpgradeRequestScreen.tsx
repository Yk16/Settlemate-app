import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/authStore';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale } from '../utils/responsive';

const upgradeSchema = z.object({
  documentType: z.enum(['aadhaar', 'pan'], { message: 'Please select a document type' }),
  documentNumber: z.string().min(1, 'Document number is required'),
  documentImage: z.string().min(1, 'Document image is required'),
});

type UpgradeFormData = z.infer<typeof upgradeSchema>;

export const UpgradeRequestScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'owner' | 'provider'>('owner');

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<UpgradeFormData>({
    resolver: zodResolver(upgradeSchema),
    defaultValues: {
      documentType: 'aadhaar',
      documentNumber: '',
      documentImage: 'https://placeholder.com/mock-doc-image.jpg', // Mock URL as requested
    }
  });

  const selectedType = watch('documentType');

  const onSubmit = async (data: UpgradeFormData) => {
    // Navigate into KYC flows based on selectedRole
    if (selectedRole === 'owner') {
      navigation.navigate('OwnerKyc' as never);
      return;
    }
    if (selectedRole === 'provider') {
      navigation.navigate('ProviderKyc' as never);
      return;
    }
    Alert.alert('Error', 'Please select a valid role to proceed.');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: COLORS.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.pageTitle, { fontSize: moderateScale(28) }]}>Become Host/Provider</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile' as never)}
            style={styles.backButton}
          >
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Verification Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Verification Type</Text>
          <View style={styles.roleGrid}>
            <TouchableOpacity
              style={[styles.roleCard, selectedRole === 'owner' && styles.roleCardActive]}
              onPress={() => setSelectedRole('owner')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="home-outline"
                size={24}
                color={selectedRole === 'owner' ? COLORS.surface : COLORS.primary}
              />
              <Text style={[styles.roleCardTitle, selectedRole === 'owner' && styles.roleCardTitleActive]}>
                House Owner
              </Text>
              <Text style={[styles.roleCardText, selectedRole === 'owner' && styles.roleCardTextActive]}>
                Submit KYC to verify your house owner profile.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.roleCard, selectedRole === 'provider' && styles.roleCardActive]}
              onPress={() => setSelectedRole('provider')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="construct-outline"
                size={24}
                color={selectedRole === 'provider' ? COLORS.surface : COLORS.primary}
              />
              <Text style={[styles.roleCardTitle, selectedRole === 'provider' && styles.roleCardTitleActive]}>
                Service Provider
              </Text>
              <Text style={[styles.roleCardText, selectedRole === 'provider' && styles.roleCardTextActive]}>
                Submit KYC to verify your service provider profile.
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Document Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Document Type</Text>
          <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedType === 'aadhaar' && styles.activeTab]}
          onPress={() => setValue('documentType', 'aadhaar')}
          >
            <Text style={[styles.tabText, selectedType === 'aadhaar' && styles.activeTabText]}>Aadhaar</Text>
        </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedType === 'pan' && styles.activeTab]}
          onPress={() => setValue('documentType', 'pan')}
          >
            <Text style={[styles.tabText, selectedType === 'pan' && styles.activeTabText]}>PAN</Text>
        </TouchableOpacity>
          </View>
          {errors.documentType && <Text style={styles.errorText}>{errors.documentType.message}</Text>}
        </View>

        {/* Document Number Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Document Number</Text>
          <Controller
        control={control}
        name="documentNumber"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
                style={[styles.input, errors.documentNumber && styles.inputError]}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder="Enter document number"
            autoCapitalize="characters"
                placeholderTextColor={COLORS.textMuted}
          />
        )}
      />
          {errors.documentNumber && <Text style={styles.errorText}>{errors.documentNumber.message}</Text>}
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
        {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Submitting request...</Text>
            </View>
        ) : (
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: COLORS.primary }]}
              onPress={handleSubmit(onSubmit)}
              activeOpacity={0.8}
            >
              <Text style={styles.submitButtonText}>
                {selectedRole === 'owner' ? 'Submit Owner KYC Request' : 'Submit Provider KYC Request'}
              </Text>
            </TouchableOpacity>
        )}
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: `${COLORS.primary}15`,
  },
  pageTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.text,
    letterSpacing: 0.8,
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    alignItems: 'flex-start',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  infoText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
    fontWeight: '500',
  },
  roleGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  roleCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(128),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  roleCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roleCardTitle: {
    ...TYPOGRAPHY.body1,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  roleCardTitleActive: {
    color: COLORS.surface,
  },
  roleCardText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: moderateScale(18),
  },
  roleCardTextActive: {
    color: COLORS.surface,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  label: {
    ...TYPOGRAPHY.body2,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    ...TYPOGRAPHY.body2,
    fontWeight: '600',
    color: COLORS.text,
  },
  activeTabText: {
    color: COLORS.surface,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  submitContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  loadingText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
    marginTop: SPACING.sm,
    fontWeight: '500',
  },
  submitButton: {
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonText: {
    ...TYPOGRAPHY.body1,
    fontWeight: '700',
    color: COLORS.surface,
  },
});
