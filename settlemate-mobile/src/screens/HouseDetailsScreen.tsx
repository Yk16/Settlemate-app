import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { fetchHouseById } from '../api/housingApi';
import { createBooking } from '../api/bookingApi';
import { House } from '../types/housing';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { verticalScale } from '../utils/responsive';

const formatInr = (value: number) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const DetailRow = ({ label, value }: { label: string; value?: string | number | boolean | null }) => {
  if (value === undefined || value === null || value === '') return null;

  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{String(value)}</Text>
    </View>
  );
};

export const HouseDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user } = useAuthStore();
  const routeHouse = route?.params?.house as House | undefined;
  const houseId = useMemo(() => route?.params?.houseId ?? routeHouse?.id, [route?.params, routeHouse?.id]);
  const [house, setHouse] = useState<House | null>(routeHouse ?? null);
  const [loading, setLoading] = useState(!routeHouse);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (!houseId) {
      setLoading(false);
      return;
    }

    if (routeHouse) {
      setHouse(routeHouse);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchHouseById(String(houseId))
      .then((result) => setHouse(result))
      .catch((error) => {
        console.error('[HouseDetailsScreen] Failed to load house', error);
        Alert.alert('Error', 'Failed to load property details');
      })
      .finally(() => setLoading(false));
  }, [houseId, routeHouse]);

  const handleBooking = async () => {
    if (!house) return;

    if (!bookingMessage.trim() && !checkInDate.trim()) {
      Alert.alert('Information', 'Please add a message or check-in date for your booking request');
      return;
    }

    setBookingLoading(true);
    try {
      const bookingData: any = {
        houseId: Number(house.id),
      };

      if (bookingMessage.trim()) {
        bookingData.message = bookingMessage.trim();
      }

      if (checkInDate.trim()) {
        // Validate date format
        const date = new Date(checkInDate);
        if (isNaN(date.getTime())) {
          Alert.alert('Invalid Date', 'Please enter a valid date');
          setBookingLoading(false);
          return;
        }
        bookingData.checkInDate = date.toISOString();
      }

      await createBooking(bookingData);
      Alert.alert('Success', 'Your booking request has been sent to the owner!');
      setBookingModalVisible(false);
      setBookingMessage('');
      setCheckInDate('');
    } catch (error: any) {
      console.error('[HouseDetailsScreen] Booking error:', error);
      Alert.alert('Error', error?.response?.data?.message || 'Failed to create booking request');
    } finally {
      setBookingLoading(false);
    }
  };

  const isOwner = Boolean(user?.id && house?.owner?.id && Number(user.id) === Number(house.owner.id));
  const canEdit = isOwner && house?.status !== 'RENTED';
  const photos = house?.images?.length ? house.images : ['https://via.placeholder.com/900x600?text=No+Image+Available'];

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!house) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Ionicons name="home-outline" size={56} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>Property not found</Text>
          <Text style={styles.emptyText}>The listing may have been removed or is unavailable.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FlatList
          data={photos}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => `${item}-${index}`}
          renderItem={({ item }) => <Image source={{ uri: item }} style={styles.heroImage} />}
          contentContainerStyle={styles.photoList}
        />

        <View style={styles.headerCard}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.price}>{formatInr(house.rent)} <Text style={styles.priceSub}>/ month</Text></Text>
              <Text style={styles.title}>{house.title}</Text>
              <Text style={styles.location}>{[house.addressLine1, house.city, house.state].filter(Boolean).join(', ')}</Text>
            </View>
            {house.status ? <View style={styles.statusChip}><Text style={styles.statusChipText}>{house.status.replaceAll('_', ' ')}</Text></View> : null}
          </View>

          <View style={styles.actionRow}>
            {canEdit ? (
              <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('AddHouse', { house })}>
                <Ionicons name="create-outline" size={18} color={COLORS.surface} />
                <Text style={styles.primaryButtonText}>Edit Listing</Text>
              </TouchableOpacity>
            ) : isOwner ? (
              <View style={styles.lockedNotice}>
                <Ionicons name="lock-closed-outline" size={16} color={COLORS.textMuted} />
                <Text style={styles.lockedNoticeText}>Editing is locked while this property is rented</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.primaryButton} onPress={() => setBookingModalVisible(true)}>
                <Ionicons name="calendar-outline" size={18} color={COLORS.surface} />
                <Text style={styles.primaryButtonText}>Book Now</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.description}>{house.description || 'No description provided.'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property Details</Text>
          <View style={styles.detailCard}>
            <DetailRow label="Type" value={house.type} />
            <DetailRow label="Bedrooms" value={house.bedrooms} />
            <DetailRow label="Bathrooms" value={house.bathrooms} />
            <DetailRow label="Area" value={house.area ? `${house.area} sq ft` : null} />
            <DetailRow label="Floor" value={house.floor} />
            <DetailRow label="Total Floors" value={house.totalFloors} />
            <DetailRow label="Furnishing" value={house.furnishing} />
            <DetailRow label="Maintenance" value={house.maintenanceCharges !== undefined ? formatInr(house.maintenanceCharges) : null} />
            <DetailRow label="Deposit" value={formatInr(house.deposit)} />
            <DetailRow label="Pets Allowed" value={house.petsAllowed ? 'Yes' : 'No'} />
            <DetailRow label="Available From" value={house.availableFrom ? new Date(house.availableFrom).toDateString() : null} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.detailCard}>
            <DetailRow label="Address Line 1" value={house.addressLine1} />
            <DetailRow label="Address Line 2" value={house.addressLine2} />
            <DetailRow label="City" value={house.city} />
            <DetailRow label="State" value={house.state} />
            <DetailRow label="Pincode" value={house.pincode} />
            <DetailRow label="Latitude" value={house.latitude} />
            <DetailRow label="Longitude" value={house.longitude} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.chipWrap}>
            {(house.amenities?.length ? house.amenities : ['No amenities listed']).map((item) => (
              <Text key={item} style={styles.chip}>{item}</Text>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferred Tenants</Text>
          <View style={styles.chipWrap}>
            {(house.preferredTenants?.length ? house.preferredTenants : ['Not specified']).map((item) => (
              <Text key={item} style={styles.chip}>{item}</Text>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Owner</Text>
          <View style={styles.ownerCard}>
            {house.owner?.avatar ? (
              <Image source={{ uri: house.owner.avatar }} style={styles.ownerAvatar} />
            ) : (
              <View style={styles.ownerAvatarFallback}>
                <Ionicons name="person" size={22} color={COLORS.textMuted} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.ownerName}>{house.owner?.name || 'Owner'}</Text>
              <Text style={styles.ownerMeta}>Trust score: {house.owner?.trustScore ?? 'N/A'}</Text>
              <Text style={styles.ownerMeta}>{house.owner?.aadhaarVerified ? 'Verified identity' : 'Identity not verified'}</Text>
            </View>
          </View>
        </View>

        {isOwner ? (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.secondaryButton, house.status === 'RENTED' && styles.disabledButton]}
              disabled={house.status === 'RENTED'}
              onPress={() => navigation.navigate('AddHouse', { house })}
            >
              <Text style={[styles.secondaryButtonText, house.status === 'RENTED' && styles.disabledButtonText]}>Open editor</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      <Modal
        visible={bookingModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setBookingModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Book Property</Text>
                <TouchableOpacity
                  onPress={() => setBookingModalVisible(false)}
                  style={styles.modalCloseBtn}
                >
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Message (Optional)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Add your message or questions..."
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    numberOfLines={4}
                    value={bookingMessage}
                    onChangeText={setBookingMessage}
                    editable={!bookingLoading}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Desired Check-in Date (Optional)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="YYYY-MM-DD (e.g., 2026-06-15)"
                    placeholderTextColor={COLORS.textMuted}
                    value={checkInDate}
                    onChangeText={setCheckInDate}
                    editable={!bookingLoading}
                  />
                  <Text style={styles.formHint}>Enter the date you'd like to move in</Text>
                </View>
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setBookingModalVisible(false)}
                  disabled={bookingLoading}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.submitButton, bookingLoading && styles.disabledButton]}
                  onPress={handleBooking}
                  disabled={bookingLoading}
                >
                  {bookingLoading ? (
                    <ActivityIndicator color={COLORS.surface} size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>Send Request</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptyText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  photoList: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  heroImage: {
    width: verticalScale(280),
    height: verticalScale(190),
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.border,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
  },
  price: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
  },
  priceSub: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  location: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  statusChip: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    overflow: 'hidden',
  },
  statusChipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    fontWeight: '700',
  },
  actionRow: {
    marginTop: SPACING.md,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontWeight: '700',
  },
  lockedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  lockedNoticeText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    flex: 1,
  },
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  description: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    lineHeight: 22,
  },
  detailCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  detailRow: {
    marginBottom: SPACING.sm,
  },
  detailLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  detailValue: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    marginTop: 2,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    color: COLORS.text,
  },
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  ownerAvatar: {
    width: verticalScale(54),
    height: verticalScale(54),
    borderRadius: verticalScale(27),
    backgroundColor: COLORS.border,
  },
  ownerAvatarFallback: {
    width: verticalScale(54),
    height: verticalScale(54),
    borderRadius: verticalScale(27),
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ownerName: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '700',
  },
  ownerMeta: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  disabledButton: {
    borderColor: COLORS.border,
  },
  disabledButtonText: {
    color: COLORS.textMuted,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  modalCloseBtn: {
    padding: SPACING.sm,
  },
  modalBody: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  formGroup: {
    marginBottom: SPACING.lg,
  },
  formLabel: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  formHint: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    ...TYPOGRAPHY.body2,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: COLORS.surface,
    fontWeight: '700',
  },
});
