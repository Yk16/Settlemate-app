import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getBaseUrl = () => {
  // Handle Android emulator and iOS simulator localhost mapping
  if (__DEV__) {
    // ⚠️ IMPORTANT: If testing on a PHYSICAL phone via Expo Go, 
    // replace this with your computer's actual Wi-Fi IPv4 address!
    // Example: const LOCAL_IP = '192.168.1.15';
    const LOCAL_IP = '10.202.33.24'; 

    if (LOCAL_IP) {
      return `http://${LOCAL_IP}:3000/api/v1`;
    }

    // Fallback for Emulators/Simulators
    return Platform.OS === 'android'
      ? 'http://10.0.2.2:3000/api/v1'
      : 'http://localhost:3000/api/v1';
  }
  return 'https://api.settlemate.com/v1'; // Production URL
};

const apiClient = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach JWT token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error retrieving access token', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;
