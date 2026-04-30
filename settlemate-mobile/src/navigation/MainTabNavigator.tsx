import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

// Screens
import { HomeScreen } from '../screens/HomeScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { ChatNavigator } from './ChatNavigator';
import { ProfileNavigator } from './ProfileNavigator';
import { MyPropertiesScreen } from '../screens/MyPropertiesScreen';
import { MyListingsScreen } from '../screens/MyListingsScreen';
import { UpgradeRequestScreen } from '../screens/UpgradeRequestScreen';
import { AdminUsersScreen } from '../screens/AdminUsersScreen';

const Tab = createBottomTabNavigator();

export const MainTabNavigator = () => {
  const { user } = useAuthStore();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help-circle';

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Services') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'My Properties' || route.name === 'My Listings') {
            iconName = focused ? 'list' : 'list-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      {/* Universal Tabs */}
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      
      {/* Conditional Tabs based on User Capabilities */}
      {user?.isOwner && (
        <Tab.Screen name="My Properties" component={MyPropertiesScreen} />
      )}
      
      {user?.isProvider && (
        <Tab.Screen name="My Listings" component={MyListingsScreen} />
      )}

      {/* More Universal Tabs */}
      <Tab.Screen name="Chat" component={ChatNavigator} options={{ headerShown: false }} />
      <Tab.Screen name="Profile" component={ProfileNavigator} options={{ headerShown: false }} />

      {/* Admin tab visible only to admins */}
      {user?.isAdmin && (
        <Tab.Screen name="Admin" component={AdminUsersScreen} options={{ title: 'Admin' }} />
      )}

      {/* Hidden Screens (Navigable but no tab button) */}
      <Tab.Screen 
        name="UpgradeRequest" 
        component={UpgradeRequestScreen} 
        options={{ tabBarButton: () => null, title: 'Upgrade Request' }} 
      />
    </Tab.Navigator>
  );
};
