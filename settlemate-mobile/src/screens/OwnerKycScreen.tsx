import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale } from '../utils/responsive';

const schema = z.object({
  documentType: z.enum(['aadhaar','pan']),
  documentNumber: z.string().min(1),
  documentImage: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

export const OwnerKycScreen = () => {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { documentType: 'aadhaar', documentNumber: '', documentImage: '' },
  });

  // Ensure back/gesture goes to Profile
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
      await apiClient.post('/users/upgrade-request', { ...data, role: 'owner' });
      await AsyncStorage.setItem('pendingUpgradeRole', 'owner');
      Alert.alert('Success', 'KYC request submitted. You will be notified after verification.', [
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
        <Text style={{ ...TYPOGRAPHY.h3, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md }}>House Owner KYC</Text>

        <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: BORDER_RADIUS.lg, borderWidth:1, borderColor: COLORS.border }}>
          <Text style={{ ...TYPOGRAPHY.body2, fontWeight: '600', marginBottom: SPACING.sm }}>Document Type</Text>
          <Controller control={control} name="documentType" render={({ field: { value, onChange } }) => (
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <TouchableOpacity onPress={() => onChange('aadhaar')} style={{ flex:1, padding: SPACING.sm, borderWidth:1, borderColor: value==='aadhaar'?COLORS.primary:COLORS.border, borderRadius: BORDER_RADIUS.md, alignItems:'center' }}>
                <Text style={{ color: value==='aadhaar'? COLORS.primary: COLORS.text }}>Aadhaar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onChange('pan')} style={{ flex:1, padding: SPACING.sm, borderWidth:1, borderColor: value==='pan'?COLORS.primary:COLORS.border, borderRadius: BORDER_RADIUS.md, alignItems:'center' }}>
                <Text style={{ color: value==='pan'? COLORS.primary: COLORS.text }}>PAN</Text>
              </TouchableOpacity>
            </View>
          )} />

          <Text style={{ ...TYPOGRAPHY.body2, fontWeight: '600', marginTop: SPACING.md }}>Document Number</Text>
          <Controller control={control} name="documentNumber" render={({ field: { value, onChange } }) => (
            <TextInput value={value} onChangeText={onChange} placeholder="Enter document number" style={{ borderWidth:1, borderColor: COLORS.border, padding: SPACING.sm, borderRadius: BORDER_RADIUS.md, marginTop: SPACING.sm }} />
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

export default OwnerKycScreen;
