import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigation } from '@react-navigation/native';
import apiClient from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/authStore';

const upgradeSchema = z.object({
  documentType: z.enum(['aadhaar', 'pan'], { message: 'Please select a document type' }),
  documentNumber: z.string().min(1, 'Document number is required'),
  documentImage: z.string().min(1, 'Document image is required'),
});

type UpgradeFormData = z.infer<typeof upgradeSchema>;

export const UpgradeRequestScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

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
    setIsLoading(true);
    try {
      await apiClient.post('/users/upgrade-request', data);
      // Refresh profile in app state so KYC flags/status are up-to-date
      try {
        const profileRes = await apiClient.get('/users/me');
        const profile = profileRes.data;
        await AsyncStorage.setItem('user', JSON.stringify(profile));
        // Restore session from storage to update Zustand state
        await useAuthStore.getState().restoreSession();
      } catch (e) {
        console.warn('Failed to refresh profile after upgrade request', e);
      }
      Alert.alert(
        'Success',
        'Upgrade request submitted to Admin.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Upgrade request error:', error);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Become a Host/Provider</Text>
      <Text style={styles.subtitle}>Submit your KYC details to request an upgrade.</Text>

      <Text style={styles.label}>Document Type</Text>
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
      {errors.documentType && <Text style={styles.error}>{errors.documentType.message}</Text>}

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
          />
        )}
      />
      {errors.documentNumber && <Text style={styles.error}>{errors.documentNumber.message}</Text>}

      <View style={styles.submitContainer}>
        {isLoading ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <Button title="Submit Request" onPress={handleSubmit(onSubmit)} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 15 },
  tabContainer: { flexDirection: 'row', marginBottom: 10 },
  tab: { flex: 1, padding: 12, borderWidth: 1, borderColor: '#ccc', alignItems: 'center' },
  activeTab: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  tabText: { fontSize: 16, color: '#333' },
  activeTabText: { color: '#fff', fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 5 },
  inputError: { borderColor: 'red' },
  error: { color: 'red', fontSize: 14, marginBottom: 10 },
  submitContainer: { marginTop: 30 }
});
