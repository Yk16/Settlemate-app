import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { createService, CreateServiceInput } from '../api/createServiceApi';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale, verticalScale } from '../utils/responsive';
import { Ionicons } from '@expo/vector-icons';

export const AddServiceScreen = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateServiceInput>({
    type: 'MAID',
    title: '',
    description: '',
    price: 0,
    pricingModel: 'PER_MONTH',
  });

  const handleInputChange = (key: keyof CreateServiceInput, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const onSubmit = async () => {
    if (!formData.title || !formData.title.trim()) {
      Alert.alert('Error', 'Please enter a service title');
      return;
    }

    if (formData.title.length < 3) {
      Alert.alert('Error', 'Service title must be at least 3 characters');
      return;
    }

    if (!formData.price || formData.price <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    setLoading(true);
    try {
      const response = await createService(formData);
      console.log('Service created:', response);
      Alert.alert('Success', 'Service created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err: any) {
      console.error('Submit error', err);
      const errorMessage = err?.response?.data?.error?.message 
        || err?.response?.data?.message 
        || err?.message 
        || 'Failed to create service';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="lock-closed" size={64} color={COLORS.textMuted} />
          <Text style={styles.errorTitle}>Not Logged In</Text>
          <Text style={styles.errorText}>Please log in to add services.</Text>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.buttonText}>Go to Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (user?.status !== 'VERIFIED') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="lock-closed" size={64} color={COLORS.textMuted} />
          <Text style={styles.errorTitle}>Account Not Verified</Text>
          <Text style={styles.errorText}>You must verify your KYC to add services.</Text>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.navigate('Profile', { screen: 'ProfileHome' })}
          >
            <Text style={styles.buttonText}>Go to Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!user?.isProvider) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="business" size={64} color={COLORS.textMuted} />
          <Text style={styles.errorTitle}>Not a Provider</Text>
          <Text style={styles.errorText}>You must be registered as a provider to add services.</Text>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.navigate('Profile', { screen: 'ProfileHome' })}
          >
            <Text style={styles.buttonText}>Upgrade to Provider</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Add Your Service</Text>
          <Text style={styles.subtitle}>Fill in the details below to list your service</Text>
        </View>

        <View style={styles.formContainer}>
          {/* Service Type */}
          <Text style={styles.label}>Service Type *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.type}
              onValueChange={(v: any) => handleInputChange('type', v)}
              style={styles.picker}
            >
              <Picker.Item label="Maid" value="MAID" />
              <Picker.Item label="Cook" value="COOK" />
              <Picker.Item label="Laundry" value="LAUNDRY" />
              <Picker.Item label="Furniture" value="FURNITURE" />
              <Picker.Item label="Appliance" value="APPLIANCE" />
            </Picker>
          </View>

          {/* Title */}
          <Text style={styles.label}>Service Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Professional Cleaning"
            value={formData.title}
            onChangeText={(v) => handleInputChange('title', v)}
          />

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, { height: verticalScale(100) }]}
            placeholder="Describe your service..."
            multiline
            value={formData.description}
            onChangeText={(v) => handleInputChange('description', v)}
          />

          {/* Price */}
          <Text style={styles.label}>Price *</Text>
          <TextInput
            style={styles.input}
            placeholder="Amount in INR"
            keyboardType="numeric"
            value={String(formData.price || '')}
            onChangeText={(v) => handleInputChange('price', parseInt(v) || 0)}
          />

          {/* Pricing Model */}
          <Text style={styles.label}>Pricing Model *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.pricingModel}
              onValueChange={(v: any) => handleInputChange('pricingModel', v)}
              style={styles.picker}
            >
              <Picker.Item label="Per Month" value="PER_MONTH" />
              <Picker.Item label="Per Job" value="PER_JOB" />
              <Picker.Item label="One Time" value="ONE_TIME" />
            </Picker>
          </View>

          {/* Submit */}
          <TouchableOpacity 
            style={[styles.button, loading && { opacity: 0.6 }]}
            onPress={onSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.surface} />
            ) : (
              <Text style={styles.buttonText}>Add Service</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.md },
  header: { marginBottom: SPACING.lg },
  title: { ...TYPOGRAPHY.h2, color: COLORS.text, marginBottom: SPACING.xs },
  subtitle: { ...TYPOGRAPHY.body2, color: COLORS.textMuted },
  formContainer: { marginBottom: SPACING.xl },
  label: { ...TYPOGRAPHY.body1, color: COLORS.text, marginBottom: SPACING.xs, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
    color: COLORS.text,
  },
  pickerContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  picker: { height: verticalScale(50) },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  buttonText: { color: COLORS.surface, ...TYPOGRAPHY.body1, fontWeight: '700' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SPACING.lg },
  errorTitle: { ...TYPOGRAPHY.h2, color: COLORS.text, marginTop: SPACING.lg },
  errorText: { ...TYPOGRAPHY.body2, color: COLORS.textMuted, marginVertical: SPACING.md, textAlign: 'center' },
});
