import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';

export const ProfileScreen = () => {
  const { user, logout } = useAuthStore();
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      
      {user ? (
        <View style={styles.infoContainer}>
          <Text style={styles.text}>Email: {user.email}</Text>
          <Text style={styles.text}>
            Name: {user.firstName} {user.lastName}
          </Text>
          
          <View style={styles.capabilities}>
            <Text style={styles.subtitle}>Capabilities:</Text>
            <Text style={styles.text}>Owner: {user.isOwner ? '✅' : '❌'}</Text>
            <Text style={styles.text}>Service Provider: {user.isProvider ? '✅' : '❌'}</Text>
            <Text style={styles.text}>Admin: {user.isAdmin ? '✅' : '❌'}</Text>
          </View>
          
          {(!user.isOwner && !user.isProvider) && (
            <View style={styles.upgradeSection}>
              <Button 
                title="Become a Host/Provider" 
                onPress={() => navigation.navigate('UpgradeRequest')} 
              />
            </View>
          )}
        </View>
      ) : (
        <Text style={styles.text}>Not logged in</Text>
      )}

      <View style={styles.logoutSection}>
        <Button title="Logout" color="red" onPress={logout} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  infoContainer: { marginBottom: 30 },
  text: { fontSize: 16, marginBottom: 5 },
  subtitle: { fontSize: 18, fontWeight: 'bold', marginTop: 15, marginBottom: 10 },
  capabilities: { backgroundColor: '#f0f0f0', padding: 15, borderRadius: 8, marginTop: 10 },
  upgradeSection: { marginTop: 20 },
  logoutSection: { marginTop: 40 },
});
