import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';

const schema = z.object({
  businessName: z.string().min(1),
  registrationNumber: z.string().optional(),
  documentImage: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

export const ProviderKycScreen = () => {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { businessName: '', registrationNumber: '', documentImage: '' },
  });

  useFocusEffect(
    useCallback(() => {
      const beforeRemove = (e: any) => {
        e.preventDefault();
        navigation.navigate('Profile');
      };
      navigation.addListener('beforeRemove', beforeRemove as any);
      return () => navigation.removeListener('beforeRemove', beforeRemove as any);
    }, [navigation])
  );

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await apiClient.post('/users/upgrade-request', { ...data, role: 'provider' });
      await AsyncStorage.setItem('pendingUpgradeRole', 'provider');
      Alert.alert('Success', 'Provider KYC submitted. You will be notified after verification.', [
        { text: 'OK', onPress: () => navigation.navigate('Profile') },
      ]);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={{ padding: SPACING.md, paddingTop: SPACING.lg }}>
        <Text style={{ ...TYPOGRAPHY.h3, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md }}>Provider KYC</Text>

        <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: BORDER_RADIUS.lg, borderWidth:1, borderColor: COLORS.border }}>
          <Text style={{ ...TYPOGRAPHY.body2, fontWeight: '600' }}>Business / Service Name</Text>
          <Controller control={control} name="businessName" render={({ field: { value, onChange } }) => (
            <TextInput value={value} onChangeText={onChange} placeholder="e.g. Spark Home Services" style={{ borderWidth:1, borderColor: COLORS.border, padding: SPACING.sm, borderRadius: BORDER_RADIUS.md, marginTop: SPACING.sm }} />
          )} />

          <Text style={{ ...TYPOGRAPHY.body2, fontWeight: '600', marginTop: SPACING.md }}>Registration Number (optional)</Text>
          <Controller control={control} name="registrationNumber" render={({ field: { value, onChange } }) => (
            <TextInput value={value} onChangeText={onChange} placeholder="Company reg number" style={{ borderWidth:1, borderColor: COLORS.border, padding: SPACING.sm, borderRadius: BORDER_RADIUS.md, marginTop: SPACING.sm }} />
          )} />

          <Text style={{ ...TYPOGRAPHY.body2, fontWeight: '600', marginTop: SPACING.md }}>Document Image URL</Text>
          <Controller control={control} name="documentImage" render={({ field: { value, onChange } }) => (
            <TextInput value={value} onChangeText={onChange} placeholder="Image URL (or upload later)" style={{ borderWidth:1, borderColor: COLORS.border, padding: SPACING.sm, borderRadius: BORDER_RADIUS.md, marginTop: SPACING.sm }} />
          )} />

          <View style={{ marginTop: SPACING.lg }}>
            {loading ? <ActivityIndicator color={COLORS.primary} /> : (
              <TouchableOpacity onPress={handleSubmit(onSubmit)} style={{ backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: BORDER_RADIUS.lg, alignItems:'center' }}>
                <Text style={{ color: COLORS.surface, fontWeight: '700' }}>Submit KYC</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProviderKycScreen;
