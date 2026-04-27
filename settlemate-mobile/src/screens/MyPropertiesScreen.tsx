import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const MyPropertiesScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>My Properties (Owner Only)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 18, fontWeight: 'bold' },
});
