import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { MessageBubble } from '../components/MessageBubble';
import { ChatMessage, Conversation } from '../types/chat';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale, scale, verticalScale } from '../utils/responsive';

const CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    roomId: 'room-101',
    participantId: 'u-101',
    participantName: 'Aisha Khan',
    participantAvatar: 'AK',
    lastMessageAt: '9:24 AM',
    unreadCount: 2,
    isPinned: true,
    status: 'ACTIVE',
    type: 'DIRECT',
    isOnline: true,
    lastMessage: {
      id: 'm-101',
      senderId: 'u-101',
      roomId: 'room-101',
      content: 'Can we schedule the viewing for tomorrow evening?',
      type: 'TEXT',
      status: 'READ',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: 'conv-2',
    roomId: 'room-202',
    participantId: 'u-202',
    participantName: 'Rohit Sharma',
    participantAvatar: 'RS',
    lastMessageAt: '8:02 AM',
    unreadCount: 0,
    isPinned: false,
    status: 'ACTIVE',
    type: 'DIRECT',
    isOnline: false,
    lastMessage: {
      id: 'm-202',
      senderId: 'me',
      roomId: 'room-202',
      content: 'I have shared the service details and price breakdown.',
      type: 'TEXT',
      status: 'READ',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: 'conv-3',
    roomId: 'support-01',
    participantId: 'support',
    participantName: 'Settlemate Support',
    participantAvatar: 'S',
    lastMessageAt: 'Yesterday',
    unreadCount: 1,
    isPinned: false,
    status: 'SUPPORT',
    type: 'SUPPORT',
    isOnline: true,
    lastMessage: {
      id: 'm-303',
      senderId: 'support',
      roomId: 'support-01',
      content: 'We have updated your booking status and shared the latest invoice.',
      type: 'TEXT',
      status: 'DELIVERED',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: 'conv-4',
    roomId: 'room-404',
    participantId: 'u-404',
    participantName: 'Priya Mehta',
    participantAvatar: 'PM',
    lastMessageAt: 'Mon',
    unreadCount: 0,
    isPinned: false,
    status: 'ARCHIVED',
    type: 'DIRECT',
    isOnline: false,
    lastMessage: {
      id: 'm-404',
      senderId: 'u-404',
      roomId: 'room-404',
      content: 'Thanks, I will confirm once I speak to my family.',
      type: 'TEXT',
      status: 'READ',
      createdAt: new Date().toISOString(),
    },
  },
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'room-101': [
    {
      id: 'msg-1',
      senderId: 'u-101',
      senderName: 'Aisha Khan',
      roomId: 'room-101',
      content: 'Hi, is the apartment still available?',
      type: 'TEXT',
      status: 'READ',
      createdAt: '2026-04-29T08:45:00.000Z',
    },
    {
      id: 'msg-2',
      senderId: 'me',
      senderName: 'You',
      roomId: 'room-101',
      content: 'Yes, it is available. I can share more photos if you want.',
      type: 'TEXT',
      status: 'READ',
      createdAt: '2026-04-29T08:47:00.000Z',
    },
    {
      id: 'msg-3',
      senderId: 'u-101',
      senderName: 'Aisha Khan',
      roomId: 'room-101',
      content: 'Can we schedule the viewing for tomorrow evening?',
      type: 'TEXT',
      status: 'DELIVERED',
      createdAt: '2026-04-29T09:24:00.000Z',
    },
  ],
  'room-202': [
    {
      id: 'msg-4',
      senderId: 'me',
      senderName: 'You',
      roomId: 'room-202',
      content: 'I have shared the service details and price breakdown.',
      type: 'TEXT',
      status: 'READ',
      createdAt: '2026-04-29T07:12:00.000Z',
    },
    {
      id: 'msg-5',
      senderId: 'u-202',
      senderName: 'Rohit Sharma',
      roomId: 'room-202',
      content: 'Perfect, that works for me. Let me know the next step.',
      type: 'TEXT',
      status: 'READ',
      createdAt: '2026-04-29T07:58:00.000Z',
    },
  ],
  'support-01': [
    {
      id: 'msg-6',
      senderId: 'support',
      senderName: 'Settlemate Support',
      roomId: 'support-01',
      content: 'We have updated your booking status and shared the latest invoice.',
      type: 'TEXT',
      status: 'DELIVERED',
      createdAt: '2026-04-28T18:20:00.000Z',
    },
  ],
  'room-404': [
    {
      id: 'msg-7',
      senderId: 'u-404',
      senderName: 'Priya Mehta',
      roomId: 'room-404',
      content: 'Thanks, I will confirm once I speak to my family.',
      type: 'TEXT',
      status: 'READ',
      createdAt: '2026-04-26T14:05:00.000Z',
    },
  ],
};

const FILTERS: Array<'All' | 'Unread' | 'Pinned' | 'Support'> = ['All', 'Unread', 'Pinned', 'Support'];

const getInitials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export const ChatListScreen = () => {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Unread' | 'Pinned' | 'Support'>('All');
  const [activeConversationId, setActiveConversationId] = useState(CONVERSATIONS[0].id);
  const [draftMessage, setDraftMessage] = useState('');
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return CONVERSATIONS.filter((conversation) => {
      const matchesQuery =
        !query ||
        conversation.participantName.toLowerCase().includes(query) ||
        conversation.lastMessage?.content.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Unread' && conversation.unreadCount > 0) ||
        (activeFilter === 'Pinned' && conversation.isPinned) ||
        (activeFilter === 'Support' && conversation.type === 'SUPPORT');

      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, searchQuery]);

  const activeConversation =
    filteredConversations.find((conversation) => conversation.id === activeConversationId) ||
    filteredConversations[0] ||
    CONVERSATIONS[0];

  const activeMessages = messagesByRoom[activeConversation.roomId] || [];

  const unreadCount = CONVERSATIONS.reduce((total, conversation) => total + conversation.unreadCount, 0);
  const supportCount = CONVERSATIONS.filter((conversation) => conversation.type === 'SUPPORT').length;

  const handleSend = () => {
    const trimmedMessage = draftMessage.trim();
    if (!trimmedMessage || !activeConversation) return;

    const newMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      senderId: user?.id || 'me',
      senderName: user?.name || 'You',
      roomId: activeConversation.roomId,
      content: trimmedMessage,
      type: 'TEXT',
      status: 'SENDING',
      createdAt: new Date().toISOString(),
    };

    setMessagesByRoom((current) => ({
      ...current,
      [activeConversation.roomId]: [...(current[activeConversation.roomId] || []), newMessage],
    }));
    setDraftMessage('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.heroCopy}>
                <Text style={styles.sectionEyebrow}>Messages</Text>
              </View>
              <View style={styles.heroAvatar}>
                <Text style={styles.heroAvatarText}>
                  {(user?.name || 'SM')
                    .split(' ')
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join('')
                    .toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statChip}>
                <Ionicons name="chatbubbles-outline" size={16} color={COLORS.primary} />
                <Text style={styles.statChipText}>{CONVERSATIONS.length} chats</Text>
              </View>
              <View style={styles.statChip}>
                <Ionicons name="notifications-outline" size={16} color={COLORS.primary} />
                <Text style={styles.statChipText}>{unreadCount} unread</Text>
              </View>
              <View style={styles.statChip}>
                <MaterialCommunityIcons name="headset" size={16} color={COLORS.primary} />
                <Text style={styles.statChipText}>{supportCount} support</Text>
              </View>
            </View>
          </View>

          <View style={styles.searchSection}>
            <View style={styles.searchBar}>
              <View style={styles.searchIconWrap}>
                <Ionicons name="search" size={18} color={COLORS.textMuted} />
              </View>
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search chats..."
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={10}>
                  <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map((filter) => {
              const isActive = filter === activeFilter;
              return (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterChip, isActive && styles.filterChipActive]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent conversations</Text>
            <Text style={styles.sectionMeta}>{filteredConversations.length} visible</Text>
          </View>

          <View style={styles.conversationList}>
            {filteredConversations.map((conversation) => {
              const isActive = conversation.id === activeConversation.id;
              const hasUnread = conversation.unreadCount > 0;

              return (
                <Pressable
                  key={conversation.id}
                  onPress={() => setActiveConversationId(conversation.id)}
                  style={({ pressed }) => [
                    styles.conversationCard,
                    isActive && styles.conversationCardActive,
                    pressed && styles.conversationCardPressed,
                  ]}
                >
                  <View style={styles.avatarWrap}>
                    <View style={[styles.avatar, conversation.type === 'SUPPORT' && styles.supportAvatar]}>
                      <Text style={styles.avatarText}>{getInitials(conversation.participantName)}</Text>
                    </View>
                    {conversation.isOnline ? <View style={styles.onlineDot} /> : null}
                  </View>

                  <View style={styles.conversationBody}>
                    <View style={styles.conversationTopRow}>
                      <View style={styles.conversationTitleWrap}>
                        <Text style={styles.conversationName} numberOfLines={1}>
                          {conversation.participantName}
                        </Text>
                        <View style={styles.pillRow}>
                          <View style={styles.rolePill}>
                            <Text style={styles.rolePillText}>
                              {conversation.type === 'SUPPORT' ? 'Support' : 'Direct'}
                            </Text>
                          </View>
                          {conversation.isPinned ? (
                            <MaterialCommunityIcons name="pin" size={14} color={COLORS.primary} />
                          ) : null}
                        </View>
                      </View>
                      <Text style={styles.timeText}>{conversation.lastMessageAt}</Text>
                    </View>

                    <Text style={styles.messagePreview} numberOfLines={2}>
                      {conversation.lastMessage?.content || 'No messages yet'}
                    </Text>

                    <View style={styles.conversationFooter}>
                      <View style={styles.statusRow}>
                        <Ionicons
                          name={conversation.isOnline ? 'radio-button-on' : 'ellipse'}
                          size={10}
                          color={conversation.isOnline ? COLORS.success : COLORS.textMuted}
                        />
                        <Text style={styles.statusText}>
                          {conversation.isOnline ? 'Online now' : conversation.status.toLowerCase()}
                        </Text>
                      </View>
                      {hasUnread ? (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadBadgeText}>{conversation.unreadCount}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.threadCard}>
            <View style={styles.threadHeader}>
              <View style={styles.threadHeaderLeft}>
                <View style={[styles.threadAvatar, activeConversation.type === 'SUPPORT' && styles.supportAvatar]}>
                  <Text style={styles.threadAvatarText}>{getInitials(activeConversation.participantName)}</Text>
                </View>
                <View>
                  <Text style={styles.threadTitle}>{activeConversation.participantName}</Text>
                  <Text style={styles.threadSubtitle}>
                    {activeConversation.isOnline ? 'Active now' : 'Usually replies within a few hours'}
                  </Text>
                </View>
              </View>
              <View style={styles.threadHeaderRight}>
                <MaterialCommunityIcons name="shield-check" size={18} color={COLORS.primary} />
                <Text style={styles.threadHeaderLabel}>Verified</Text>
              </View>
            </View>

            <View style={styles.messagePanel}>
              {activeMessages.map((message) => {
                const isMyMessage = message.senderId === (user?.id || 'me');
                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isMyMessage={isMyMessage}
                    showAvatar={!isMyMessage}
                  />
                );
              })}
            </View>

            <View style={styles.composer}>
              <View style={styles.composerInputWrap}>
                <Ionicons name="happy-outline" size={18} color={COLORS.textMuted} />
                <TextInput
                  style={styles.composerInput}
                  value={draftMessage}
                  onChangeText={setDraftMessage}
                  placeholder="Write a message..."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                />
              </View>
              <TouchableOpacity
                style={[styles.sendButton, !draftMessage.trim() && styles.sendButtonDisabled]}
                onPress={handleSend}
                disabled={!draftMessage.trim()}
              >
                <Ionicons name="send" size={18} color={COLORS.surface} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footerNote}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.primary} />
            <Text style={styles.footerNoteText}>
              New chats appear after a user sends a message or when support is assigned. The
              design here keeps spacing, cards, and tap targets consistent across screen sizes.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  heroCopy: {
    flex: 1,
  },
  sectionEyebrow: {
    ...TYPOGRAPHY.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  heroTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    lineHeight: moderateScale(30),
  },
  heroSubtitle: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    lineHeight: moderateScale(20),
  },
  heroAvatar: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroAvatarText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: moderateScale(16),
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statChipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  searchSection: {
    marginBottom: SPACING.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    minHeight: verticalScale(50),
  },
  searchIconWrap: {
    width: moderateScale(34),
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    paddingVertical: SPACING.sm,
    minHeight: verticalScale(44),
  },
  filterRow: {
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: COLORS.surface,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  sectionMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  conversationList: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  conversationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  conversationCardActive: {
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  conversationCardPressed: {
    opacity: 0.96,
    transform: [{ scale: 0.995 }],
  },
  avatarWrap: {
    marginRight: SPACING.md,
    alignItems: 'center',
  },
  avatar: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  supportAvatar: {
    backgroundColor: COLORS.secondary,
  },
  avatarText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: moderateScale(15),
  },
  onlineDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surface,
    marginTop: -SPACING.xs,
  },
  conversationBody: {
    flex: 1,
    minWidth: 0,
  },
  conversationTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  conversationTitleWrap: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  conversationName: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  rolePill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rolePillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  messagePreview: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    lineHeight: moderateScale(19),
  },
  conversationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
    textTransform: 'capitalize',
  },
  unreadBadge: {
    minWidth: moderateScale(24),
    height: moderateScale(24),
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.xs,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadBadgeText: {
    color: COLORS.surface,
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  threadCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  threadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  threadHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  threadAvatar: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  threadAvatarText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: moderateScale(15),
  },
  threadTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
  },
  threadSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  threadHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
  },
  threadHeaderLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  messagePanel: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  composerInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: verticalScale(52),
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  composerInput: {
    flex: 1,
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    marginLeft: SPACING.sm,
    minHeight: verticalScale(28),
    maxHeight: verticalScale(96),
    textAlignVertical: 'center',
  },
  sendButton: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.primaryLight,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  footerNoteText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    color: COLORS.textMuted,
    lineHeight: moderateScale(18),
  },
});
