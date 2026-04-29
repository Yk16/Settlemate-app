import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../store/authStore';

// Screens
import { HomeScreen } from '../screens/HomeScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { ChatListScreen } from '../screens/ChatListScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MyPropertiesScreen } from '../screens/MyPropertiesScreen';
import { MyListingsScreen } from '../screens/MyListingsScreen';
import { UpgradeRequestScreen } from '../screens/UpgradeRequestScreen';

const Tab = createBottomTabNavigator();

export const MainTabNavigator = () => {
  const { user } = useAuthStore();

  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      {/* Universal Tabs */}
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      
      {/* Conditional Tabs based on User Capabilities */}
      {user?.isOwner && (
        <Tab.Screen name="My Properties" component={MyPropertiesScreen} />
      )}
      
      {user?.isProvider && (
        <Tab.Screen name="My Listings" component={MyListingsScreen} />
      )}

      {/* More Universal Tabs */}
      <Tab.Screen name="Chat" component={ChatListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />

      {/* Hidden Screens (Navigable but no tab button) */}
      <Tab.Screen 
        name="UpgradeRequest" 
        component={UpgradeRequestScreen} 
        options={{ tabBarButton: () => null, title: 'Upgrade Request' }} 
      />
    </Tab.Navigator>
  );
};
