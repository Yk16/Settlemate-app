import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { House } from '../types/housing';

interface HouseCardProps {
  house: House;
  onPress?: () => void;
}

export const HouseCard = ({ house, onPress }: HouseCardProps) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image 
        source={{ uri: house.images?.[0] || 'https://via.placeholder.com/400x250?text=No+Image+Available' }} 
        style={styles.image} 
      />
      <View style={styles.content}>
        <Text style={styles.price}>${house.rent.toLocaleString()}<Text style={styles.period}>/month</Text></Text>
        <Text style={styles.title} numberOfLines={1}>{house.title}</Text>
        <Text style={styles.location}>{house.city}</Text>
        
        <View style={styles.footer}>
          <Text style={styles.tag}>{house.furnishing || 'Unspecified'}</Text>
          <Text style={styles.deposit}>Dep: ${house.deposit.toLocaleString()}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: '#e1e4e8',
  },
  content: {
    padding: 16,
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2ecc71',
    marginBottom: 4,
  },
  period: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'normal',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    color: '#555',
    fontWeight: '500',
  },
  deposit: {
    fontSize: 12,
    color: '#888',
  }
});
