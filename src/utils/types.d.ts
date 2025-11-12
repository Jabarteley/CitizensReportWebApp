// utils/types.ts
export interface Incident = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  image_url: string;
  status: 'pending' | 'approved' | 'rejected';
  user_id: string;
  user_name: string;
  created_at: string; 
  createdAt?: Date; 
}