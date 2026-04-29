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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { MessageBubble } from '../components/MessageBubble';
import { ChatMessage } from '../types/chat';
import { COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from '../theme/colors';
import { moderateScale, verticalScale } from '../utils/responsive';

const ROOM_ID = 'room-101';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'chat-1',
    senderId: 'u-101',
    senderName: 'Aisha Khan',
    roomId: ROOM_ID,
    content: 'Hi, I checked the listing and I really like the layout.',
    type: 'TEXT',
    status: 'READ',
    createdAt: '2026-04-29T08:40:00.000Z',
  },
  {
    id: 'chat-2',
    senderId: 'me',
    senderName: 'You',
    roomId: ROOM_ID,
    content: 'Great. I can share a few more photos and answer anything you need.',
    type: 'TEXT',
    status: 'READ',
    createdAt: '2026-04-29T08:43:00.000Z',
  },
  {
    id: 'chat-3',
    senderId: 'u-101',
    senderName: 'Aisha Khan',
    roomId: ROOM_ID,
    content: 'Can we schedule the viewing for tomorrow evening?',
    type: 'TEXT',
    status: 'DELIVERED',
    createdAt: '2026-04-29T09:24:00.000Z',
  },
];

export const ChatScreen = () => {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');

  const conversationMeta = useMemo(
    () => ({
      name: 'Aisha Khan',
      role: 'Property visitor',
      online: true,
      badge: 'Verified',
    }),
    []
  );

  const handleSend = () => {
    const trimmedText = inputText.trim();
    if (!trimmedText) return;

    const newMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      senderId: user?.id || 'me',
      senderName: user?.name || 'You',
      roomId: ROOM_ID,
      content: trimmedText,
      type: 'TEXT',
      status: 'SENDING',
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, newMessage]);
    setInputText('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <View style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>AK</Text>
              </View>
              <View style={styles.headerCopy}>
                <Text style={styles.title}>{conversationMeta.name}</Text>
                <View style={styles.subtitleRow}>
                  <View style={styles.statusDot} />
                  <Text style={styles.subtitle}>{conversationMeta.online ? 'Active now' : 'Offline'}</Text>
                  <Text style={styles.subtitleBullet}>•</Text>
                  <Text style={styles.subtitle}>{conversationMeta.role}</Text>
                </View>
              </View>
            </View>
            <View style={styles.badge}>
              <MaterialCommunityIcons name="shield-check" size={16} color={COLORS.primary} />
              <Text style={styles.badgeText}>{conversationMeta.badge}</Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.threadScroll}
          contentContainerStyle={styles.threadContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dateChip}>
            <Text style={styles.dateChipText}>Today</Text>
          </View>

          <View style={styles.messagesWrap}>
            {messages.map((message) => {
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
        </ScrollView>

        <View style={styles.composerBar}>
          <View style={styles.composerInputWrap}>
            <TouchableOpacity style={styles.actionIcon} hitSlop={8}>
              <Ionicons name="add-circle-outline" size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
            <TextInput
              style={styles.composerInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message"
              placeholderTextColor={COLORS.textMuted}
              multiline
            />
            <TouchableOpacity style={styles.actionIcon} hitSlop={8}>
              <Ionicons name="image-outline" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={18} color={COLORS.surface} />
          </TouchableOpacity>
        </View>

        <View style={styles.helperRow}>
          <Ionicons name="lock-closed-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.helperText}>
            Messages stay readable on all mobile sizes with fixed spacing, max bubble width, and a responsive input bar.
          </Text>
        </View>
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
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: moderateScale(16),
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: SPACING.xs,
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.success,
    marginRight: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
  },
  subtitleBullet: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginHorizontal: SPACING.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.background,
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
  threadScroll: {
    flex: 1,
  },
  threadContent: {
    paddingBottom: SPACING.md,
  },
  dateChip: {
    alignSelf: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.md,
  },
  dateChipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  messagesWrap: {
    gap: SPACING.sm,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  composerInputWrap: {
    flex: 1,
    minHeight: verticalScale(54),
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  actionIcon: {
    width: moderateScale(26),
    height: moderateScale(26),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  composerInput: {
    flex: 1,
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    marginHorizontal: SPACING.sm,
    minHeight: verticalScale(28),
    maxHeight: verticalScale(96),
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
  helperRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: SPACING.md,
    gap: SPACING.xs,
  },
  helperText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    color: COLORS.textMuted,
    lineHeight: moderateScale(18),
  },
});
