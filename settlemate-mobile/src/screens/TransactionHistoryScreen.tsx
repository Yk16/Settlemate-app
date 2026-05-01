import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale } from '../utils/responsive';

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'credit' | 'debit';
  date: string;
  status: 'completed' | 'pending' | 'failed';
  description: string;
}

export const TransactionHistoryScreen = () => {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();

  // Mock transaction data
  const [transactions] = useState<Transaction[]>([
    {
      id: '1',
      title: 'Booking Payment',
      amount: 150.00,
      type: 'debit',
      date: '2025-04-25',
      status: 'completed',
      description: 'Payment for property booking',
    },
    {
      id: '2',
      title: 'Refund',
      amount: 50.00,
      type: 'credit',
      date: '2025-04-24',
      status: 'completed',
      description: 'Cancellation refund',
    },
    {
      id: '3',
      title: 'Service Fee',
      amount: 25.00,
      type: 'debit',
      date: '2025-04-23',
      status: 'completed',
      description: 'Platform service fee',
    },
    {
      id: '4',
      title: 'Hosting Payout',
      amount: 500.00,
      type: 'credit',
      date: '2025-04-20',
      status: 'completed',
      description: 'Monthly hosting earnings',
    },
    {
      id: '5',
      title: 'Pending Payment',
      amount: 100.00,
      type: 'debit',
      date: '2025-04-22',
      status: 'pending',
      description: 'Pending booking payment',
    },
  ]);

  const [selectedFilter, setSelectedFilter] = useState<'all' | 'credit' | 'debit'>('all');

  const filteredTransactions = transactions.filter((tx) => {
    if (selectedFilter === 'all') return true;
    return tx.type === selectedFilter;
  });

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionContent}>
        <View style={styles.transactionIcon}>
          <Text style={styles.transactionIconText}>
            {item.type === 'credit' ? '⬆️' : '⬇️'}
          </Text>
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionTitle}>{item.title}</Text>
          <Text style={styles.transactionDescription} numberOfLines={1}>
            {item.description}
          </Text>
          <Text style={styles.transactionDate}>{item.date}</Text>
        </View>
      </View>

      <View style={styles.transactionRight}>
        <Text
          style={[
            styles.transactionAmount,
            {
              color: item.type === 'credit' ? '#10B981' : '#EF4444',
            },
          ]}
        >
          {item.type === 'credit' ? '+' : '-'} ${item.amount.toFixed(2)}
        </Text>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                item.status === 'completed'
                  ? '#D1FAE5'
                  : item.status === 'pending'
                  ? '#FEF3C7'
                  : '#FEE2E2',
            },
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              {
                color:
                  item.status === 'completed'
                    ? '#065F46'
                    : item.status === 'pending'
                    ? '#92400E'
                    : '#7F1D1D',
              },
            ]}
          >
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: COLORS.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.pageTitle, { fontSize: moderateScale(28) }]}>Transaction History</Text>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {(['all', 'credit', 'debit'] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterTab,
                selectedFilter === filter && styles.filterTabActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterTabText,
                  selectedFilter === filter && styles.filterTabTextActive,
                ]}
              >
                {filter === 'all'
                  ? 'All'
                  : filter === 'credit'
                  ? 'Income'
                  : 'Expenses'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { backgroundColor: '#D1FAE5' }]}>
            <Text style={styles.summaryLabel}>Total Income</Text>
            <Text style={[styles.summaryAmount, { color: '#10B981' }]}>
              +$550.00
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#FEE2E2' }]}>
            <Text style={styles.summaryLabel}>Total Expenses</Text>
            <Text style={[styles.summaryAmount, { color: '#EF4444' }]}>
              -$275.00
            </Text>
          </View>
        </View>

        {/* Transactions List */}
        {filteredTransactions.map((item) => (
          <View key={item.id}>
            {renderTransaction({ item })}
          </View>
        ))}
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
  },
  filterContainer: {
    flexDirection: 'row',
    marginVertical: SPACING.lg,
    gap: SPACING.sm,
  },
  filterTab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterTabText: {
    ...TYPOGRAPHY.body2,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterTabTextActive: {
    color: COLORS.surface,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  summaryCard: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  summaryAmount: {
    ...TYPOGRAPHY.h3,
    fontWeight: '700',
  },
  transactionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  transactionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  transactionIconText: {
    fontSize: moderateScale(20),
  },
  transactionInfo: {
    flex: 1,
    minWidth: 0,
  },
  transactionTitle: {
    ...TYPOGRAPHY.body2,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  transactionDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  transactionDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontSize: moderateScale(11),
  },
  transactionRight: {
    alignItems: 'flex-end',
    marginLeft: SPACING.md,
  },
  transactionAmount: {
    ...TYPOGRAPHY.body2,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusBadgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    fontSize: moderateScale(11),
  },
});
