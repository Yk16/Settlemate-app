import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { HouseCard } from '../components/HouseCard';
import { fetchHouses } from '../api/housingApi';
import { House } from '../types/housing';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../theme/colors';
import { moderateScale, scale, verticalScale } from '../utils/responsive';
import { Ionicons } from '@expo/vector-icons';

export const HomeScreen = () => {
  const { user } = useAuthStore();
  const isFocused = useIsFocused();
  const navigation = useNavigation<any>();
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = [
    { id: 'All', icon: 'apps' },
    { id: 'Houses', icon: 'home' },
    { id: 'Apartments', icon: 'business' },
    { id: 'Rooms', icon: 'bed' },
    { id: 'Flatmates', icon: 'people' },
    { id: 'Services', icon: 'briefcase' },
  ];

  const loadHouses = async () => {
    try {
      const data = await fetchHouses();
      console.log('[HomeScreen] Fetched houses:', data.length, 'records');
      setHouses(data);
    } catch (error) {
      console.error('[HomeScreen] Error fetching houses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      console.log('[HomeScreen] Screen focused, refetching houses...');
      setLoading(true);
      loadHouses();
    }
  }, [isFocused]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadHouses();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerContainer}>
        <View style={styles.headerTopRow}>
          <View style={styles.greetingSection}>
            <Text style={styles.subtext}>Location</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={20} color={COLORS.primary} />
              <Text style={styles.locationText}>Ahmedabad, Gujarat</Text>
              <Ionicons name="chevron-down" size={16} color={COLORS.text} style={styles.chevron} />
            </View>
          </View>
          <TouchableOpacity style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <View style={styles.searchIcon}>
              <Ionicons name="search" size={20} color={COLORS.textMuted} />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
              autoCapitalize="none"
              keyboardType="default"
              returnKeyType="search"
            />
            <TouchableOpacity style={styles.filterBtn}>
              <Ionicons name="options-outline" size={20} color={COLORS.surface} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.categoriesContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity 
                activeOpacity={0.7}
                style={[
                  styles.categoryChip, 
                  activeCategory === item.id && styles.categoryChipActive
                ]}
                onPress={() => setActiveCategory(item.id)}
              >
                <Ionicons 
                  name={item.icon as any} 
                  size={18} 
                  color={activeCategory === item.id ? COLORS.surface : COLORS.textMuted} 
                  style={styles.categoryIcon}
                />
                <Text 
                  style={[
                    styles.categoryText, 
                    activeCategory === item.id && styles.categoryTextActive
                  ]}
                >
                  {item.id}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.categoryList}
          />
        </View>

        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>Featured Properties</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={houses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HouseCard house={item} onPress={() => navigation.navigate('HouseDetails', { houseId: item.id })} />
          )}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No housing listings available.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContainer: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2, // Extra padding for bottom tabs
  },
  headerContainer: {
    padding: SPACING.md,
    backgroundColor: COLORS.background,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  greetingSection: {
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  locationText: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginLeft: scale(4),
  },
  chevron: {
    marginLeft: scale(4),
    marginTop: verticalScale(2),
  },
  notificationBtn: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  notificationBadge: {
    position: 'absolute',
    top: moderateScale(10),
    right: moderateScale(12),
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: COLORS.error,
    borderWidth: 1,
    borderColor: COLORS.surface,
  },
  subtextDark: {
    ...TYPOGRAPHY.body1,
    color: COLORS.textMuted,
    fontSize: moderateScale(16),
  },
  subtext: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: moderateScale(0.5),
  },
  searchContainer: {
    marginBottom: SPACING.lg,
    width: '100%',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: SPACING.sm,
    fontSize: moderateScale(15),
    color: COLORS.text,
    height: verticalScale(48),
  },
  searchIcon: {
    paddingHorizontal: SPACING.md,
    height: verticalScale(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    borderTopRightRadius: BORDER_RADIUS.md,
    borderBottomRightRadius: BORDER_RADIUS.md,
    height: verticalScale(48),
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    marginBottom: SPACING.lg,
    marginHorizontal: -SPACING.md, // Bleed to edges for scrolling
  },
  categoryList: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryIcon: {
    marginRight: 6,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    ...TYPOGRAPHY.body2,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  categoryTextActive: {
    color: COLORS.surface,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  seeAllText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    minHeight: 200,
  },
  emptyText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
