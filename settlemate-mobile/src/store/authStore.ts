import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  isAdmin: boolean;
  isOwner: boolean;
  isProvider: boolean;
  status?: 'PENDING' | 'VERIFIED' | 'BLOCKED';
  aadhaarVerified?: boolean;
  panVerified?: boolean;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  handleAuthError: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isLoading: true, // Starts true to show splash/loading during hydration

  login: async (user, token) => {
    await AsyncStorage.setItem('accessToken', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user, accessToken: token, isLoading: false });
  },

  logout: async () => {
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
    await AsyncStorage.removeItem('user');
    set({ user: null, accessToken: null, isLoading: false });
  },

  restoreSession: async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      const userData = await AsyncStorage.getItem('user');
      
      if (token && userData) {
        set({ user: JSON.parse(userData), accessToken: token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Session restoral error:', error);
      set({ isLoading: false });
    }
  },

  handleAuthError: async () => {
    console.log('Handling authentication error - clearing session');
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
    await AsyncStorage.removeItem('user');
    set({ user: null, accessToken: null, isLoading: false });
  },
}));
