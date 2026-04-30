import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  useWindowDimensions,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale } from '../utils/responsive';

interface Flatmate {
  id: string;
  name: string;
  email: string;
  phone: string;
  occupation: string;
  roomNumber: string;
  moveInDate: string;
}

export const FlatmateProfileScreen = () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();

  // Mock flatmates data
  const [flatmates, setFlatmates] = useState<Flatmate[]>([
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      occupation: 'Software Engineer',
      roomNumber: '101',
      moveInDate: '2025-01-15',
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+1234567891',
      occupation: 'Designer',
      roomNumber: '102',
      moveInDate: '2025-02-20',
    },
  ]);

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newFlatmate, setNewFlatmate] = useState({
    name: '',
    email: '',
    phone: '',
    occupation: '',
    roomNumber: '',
    moveInDate: '',
  });

  const handleAddFlatmate = () => {
    if (
      !newFlatmate.name.trim() ||
      !newFlatmate.email.trim() ||
      !newFlatmate.phone.trim()
    ) {
      Alert.alert('Validation Error', 'Please fill all required fields');
      return;
    }

    const flatmate: Flatmate = {
      id: String(flatmates.length + 1),
      ...newFlatmate,
    };

    setFlatmates([...flatmates, flatmate]);
    setNewFlatmate({
      name: '',
      email: '',
      phone: '',
      occupation: '',
      roomNumber: '',
      moveInDate: '',
    });
    setIsAddingNew(false);
    Alert.alert('Success', 'Flatmate profile added successfully!');
  };

  const handleRemoveFlatmate = (id: string) => {
    Alert.alert('Remove Flatmate', 'Are you sure you want to remove this flatmate?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Remove',
        onPress: () => {
          setFlatmates(flatmates.filter((fm) => fm.id !== id));
          Alert.alert('Success', 'Flatmate profile removed successfully!');
        },
        style: 'destructive',
      },
    ]);
  };

  const renderFlatmateCard = ({ item }: { item: Flatmate }) => (
    <View style={styles.flatmateCard}>
      <View style={styles.flatmateHeader}>
        <View style={styles.flatmateAvatar}>
          <Text style={styles.flatmateAvatarText}>
            {item.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </Text>
        </View>
        <View style={styles.flatmateHeaderInfo}>
          <Text style={styles.flatmateName}>{item.name}</Text>
          <Text style={styles.flatmateRole}>{item.occupation}</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleRemoveFlatmate(item.id)}
          style={styles.removeButton}
        >
          <Ionicons name="close" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.flatmateDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="mail-outline" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>{item.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>{item.phone}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="home-outline" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>Room {item.roomNumber}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
          <Text style={styles.detailText}>Moved in: {item.moveInDate}</Text>
        </View>
      </View>
    </View>
  );

  const renderAddFlatmateForm = () => (
    <View style={styles.formCard}>
      <Text style={styles.formTitle}>Add New Flatmate</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter full name"
          value={newFlatmate.name}
          onChangeText={(text) =>
            setNewFlatmate({ ...newFlatmate, name: text })
          }
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter email"
          value={newFlatmate.email}
          onChangeText={(text) =>
            setNewFlatmate({ ...newFlatmate, email: text })
          }
          keyboardType="email-address"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter phone number"
          value={newFlatmate.phone}
          onChangeText={(text) =>
            setNewFlatmate({ ...newFlatmate, phone: text })
          }
          keyboardType="phone-pad"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Occupation</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter occupation"
          value={newFlatmate.occupation}
          onChangeText={(text) =>
            setNewFlatmate({ ...newFlatmate, occupation: text })
          }
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Room Number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter room number"
          value={newFlatmate.roomNumber}
          onChangeText={(text) =>
            setNewFlatmate({ ...newFlatmate, roomNumber: text })
          }
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Move-in Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={newFlatmate.moveInDate}
          onChangeText={(text) =>
            setNewFlatmate({ ...newFlatmate, moveInDate: text })
          }
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.formButtonContainer}>
        <TouchableOpacity
          style={[styles.formButton, { backgroundColor: COLORS.primary }]}
          onPress={handleAddFlatmate}
          activeOpacity={0.8}
        >
          <Text style={styles.formButtonText}>Add Flatmate</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.formButton, { backgroundColor: COLORS.textMuted }]}
          onPress={() => setIsAddingNew(false)}
          activeOpacity={0.8}
        >
          <Text style={styles.formButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: COLORS.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Flatmate Profiles</Text>
        <TouchableOpacity
          onPress={() => setIsAddingNew(!isAddingNew)}
          style={styles.addButton}
        >
          <Ionicons name={isAddingNew ? 'close' : 'add'} size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {isAddingNew && renderAddFlatmateForm()}

      {/* Flatmates List */}
      <FlatList
        data={flatmates}
        renderItem={renderFlatmateCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...TYPOGRAPHY.h3,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    marginLeft: SPACING.sm,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  flatmateCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  flatmateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  flatmateAvatar: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  flatmateAvatarText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: moderateScale(16),
  },
  flatmateHeaderInfo: {
    flex: 1,
  },
  flatmateName: {
    ...TYPOGRAPHY.body1,
    fontWeight: '700',
    color: COLORS.text,
  },
  flatmateRole: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  removeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flatmateDetails: {
    gap: SPACING.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  detailText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    flex: 1,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  formTitle: {
    ...TYPOGRAPHY.h4,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  formGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    ...TYPOGRAPHY.body2,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    fontSize: moderateScale(16),
  },
  formButtonContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  formButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  formButtonText: {
    ...TYPOGRAPHY.body2,
    fontWeight: '700',
    color: COLORS.surface,
  },
});
