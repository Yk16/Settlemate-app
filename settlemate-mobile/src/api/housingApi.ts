import apiClient from './client';
import { House } from '../types/housing';

export const fetchHouses = async (): Promise<House[]> => {
  try {
    const response = await apiClient.get('/houses');
    return response.data;
  } catch (error) {
    console.warn('Backend reachable failed. Returning mock data.', error);
    
    // Return mock data so you can see the UI while backend is down/unreachable
    return [
      {
        id: '1',
        title: 'Spacious 2BHK in Downtown',
        description: 'A beautiful 2 bedroom apartment in the heart of the city.',
        rent: 2500,
        deposit: 5000,
        city: 'New York',
        furnishing: 'Fully Furnished',
        images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80']
      },
      {
        id: '2',
        title: 'Cozy Studio near Campus',
        description: 'Perfect for students, 5 mins walk to university.',
        rent: 1200,
        deposit: 1200,
        city: 'Boston',
        furnishing: 'Semi Furnished',
        images: ['https://images.unsplash.com/photo-1502672260266-1c1e52504437?w=400&q=80']
      },
      {
        id: '3',
        title: 'Luxury Villa with Pool',
        description: 'Stunning 4 bedroom villa with a private swimming pool.',
        rent: 4500,
        deposit: 9000,
        city: 'Los Angeles',
        furnishing: 'Fully Furnished',
        images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&q=80']
      }
    ];
  }
};
