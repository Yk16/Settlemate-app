import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_PORT = 3000;

const getBaseUrl = () => {
  // For physical devices on the network, use the machine's actual Wi-Fi IP.
  // Override with API_HOST environment variable if needed.
  const DEV_HOST_IP = (process.env.API_HOST as string) || '10.76.72.24';

  if (__DEV__) {
    return `http://${DEV_HOST_IP}:${BACKEND_PORT}/api/v1`;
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
