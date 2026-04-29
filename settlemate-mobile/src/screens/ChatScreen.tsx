import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, Button, ScrollView, StyleSheet, Platform, KeyboardAvoidingView } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

interface Message {
  id?: string;
  senderId: string;
  receiverId?: string;
  content: string;
  type: string;
}

const getSocketUrl = () => {
  // Use the same IP setup as your Axios client for physical device testing
  if (__DEV__) {
    const LOCAL_IP = ''; // e.g., '192.168.1.15'
    if (LOCAL_IP) return `http://${LOCAL_IP}:3000`;
    
    return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
  }
  return 'https://api.settlemate.com';
};

export const ChatScreen = () => {
  const { accessToken, user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Prevent connecting if the user doesn't have an auth token
    if (!accessToken) return;

    const socketUrl = getSocketUrl();
    const socket = io(socketUrl, {
      auth: {
        token: accessToken,
      },
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Live Chat: Connected to Socket.io server');
    });

    socket.on('receive_message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    // Cleanup when component unmounts
    return () => {
      socket.disconnect();
      console.log('Live Chat: Disconnected');
    };
  }, [accessToken]);

  const handleSend = () => {
    if (!inputText.trim() || !socketRef.current) return;

    const payload = {
      receiverId: 'placeholder_id',
      content: inputText,
      type: 'TEXT',
    };

    // Emit event to node.js backend
    socketRef.current.emit('send_message', payload);

    // Optimistically update the UI so the sender sees their message immediately
    const newMessage: Message = {
      id: Math.random().toString(), // Mock ID
      senderId: user?.id || 'me', 
      content: inputText,
      type: 'TEXT',
    };
    
    setMessages((prev) => [...prev, newMessage]);
    setInputText('');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView 
        ref={scrollViewRef}
        contentContainerStyle={styles.chatContainer}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((msg, index) => {
          const isMyMessage = msg.senderId === (user?.id || 'me');
          
          return (
            <View 
              key={msg.id || index} 
              style={[styles.messageBubble, isMyMessage ? styles.myBubble : styles.theirBubble]}
            >
              <Text style={isMyMessage ? styles.myText : styles.theirText}>
                {msg.content}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          placeholderTextColor="#999"
        />
        <Button title="Send" onPress={handleSend} disabled={!inputText.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  chatContainer: {
    padding: 16,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  myBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF', // Blue for sender
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#E5E5EA', // Light gray for receiver
    borderBottomLeftRadius: 4,
  },
  myText: {
    color: '#FFF',
    fontSize: 16,
  },
  theirText: {
    color: '#000',
    fontSize: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#E5E5EA',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    marginRight: 10,
    backgroundColor: '#FAFAFA',
  },
});
