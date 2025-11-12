// utils/incidentService.ts
import { supabase } from '../supabase/config';
import type { Incident } from './types';

export const addIncident = async (incidentData: Omit<Incident, 'id' | 'createdAt' | 'status'>) => {
  try {
    // Verify user is authenticated
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    
    if (authError || !session) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('incidents')
      .insert([{
        ...incidentData,
        status: 'pending',
        created_at: new Date().toISOString()
      }])
      .select('id')
      .single(); // Get the inserted record's id

    if (error) {
      console.error('Supabase insert error:', error);
      throw error;
    }
    
    return data?.id; 
  } catch (error: any) {
    console.error('Error adding incident:', error);
    throw new Error(error.message || 'Failed to create incident');
  }
};

export const getAllIncidents = async (): Promise<Incident[]> => {
  try {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(incident => ({
      id: incident.id,
      title: incident.title,
      description: incident.description,
      category: incident.category,
      location: incident.location,
      image_url: incident.image_url,
      status: incident.status,
      user_id: incident.user_id,
      user_name: incident.user_name,
      created_at: incident.created_at,
      createdAt: new Date(incident.created_at)
    } as Incident));
  } catch (error) {
    console.error('Error getting incidents:', error);
    throw error;
  }
};

export const getUserIncidents = async (userId: string): Promise<Incident[]> => {
  try {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(incident => ({
      id: incident.id,
      title: incident.title,
      description: incident.description,
      category: incident.category,
      location: incident.location,
      image_url: incident.image_url,
      status: incident.status,
      user_id: incident.user_id,
      user_name: incident.user_name,
      created_at: incident.created_at,
      createdAt: new Date(incident.created_at)
    } as Incident));
  } catch (error) {
    console.error('Error getting user incidents:', error);
    throw error;
  }
};

export const getIncidentsByCategory = async (category: string): Promise<Incident[]> => {
  try {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('category', category)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(incident => ({
      id: incident.id,
      title: incident.title,
      description: incident.description,
      category: incident.category,
      location: incident.location,
      image_url: incident.image_url,
      status: incident.status,
      user_id: incident.user_id,
      user_name: incident.user_name,
      created_at: incident.created_at,
      createdAt: new Date(incident.created_at)
    } as Incident));
  } catch (error) {
    console.error('Error getting incidents by category:', error);
    throw error;
  }
};

export const approveIncident = async (incidentId: string) => {
  try {
    const { error } = await supabase
      .from('incidents')
      .update({ status: 'approved' })
      .eq('id', incidentId);

    if (error) throw error;
  } catch (error) {
    console.error('Error approving incident:', error);
    throw error;
  }
};

export const rejectIncident = async (incidentId: string) => {
  try {
    const { error } = await supabase
      .from('incidents')
      .update({ status: 'rejected' })
      .eq('id', incidentId);

    if (error) throw error;
  } catch (error) {
    console.error('Error rejecting incident:', error);
    throw error;
  }
};

export const getAllIncidentsAdmin = async (): Promise<Incident[]> => {
  try {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(incident => ({
      id: incident.id,
      title: incident.title,
      description: incident.description,
      category: incident.category,
      location: incident.location,
      image_url: incident.image_url,
      status: incident.status,
      user_id: incident.user_id,
      user_name: incident.user_name,
      created_at: incident.created_at,
      createdAt: new Date(incident.created_at)
    } as Incident));
  } catch (error) {
    console.error('Error getting incidents for admin:', error);
    throw error;
  }
};

export const subscribeToIncidents = (callback: (incidents: Incident[]) => void) => {
  // Supabase real-time functionality needs to be set up separately
  // For now, we'll fetch periodically
  const fetchAndSubscribe = async () => {
    try {
      const incidents = await getAllIncidents();
      callback(incidents);
    } catch (error) {
      console.error('Error fetching incidents:', error);
    }
  };

  // Initial fetch
  fetchAndSubscribe();

  // Set up interval to fetch updates every 30 seconds
  const intervalId = setInterval(fetchAndSubscribe, 30000);

  // Return function to clear interval
  return () => clearInterval(intervalId);
};

export const subscribeToNewIncidents = (callback: (incident: Incident) => void) => {
  // For this implementation, we'll use a polling approach
  // In a real implementation, we'd use Supabase's real-time feature
  let lastFetchTime = new Date(0);

  const fetchAndSubscribe = async () => {
    try {
      const { data, error } = await supabase
        .from('incidents')
        .select('*')
        .eq('status', 'approved')
        .gt('created_at', lastFetchTime.toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        lastFetchTime = new Date(); // Update the last fetch time
        data.forEach(incident => {
          callback({
            id: incident.id,
            title: incident.title,
            description: incident.description,
            category: incident.category,
            location: incident.location,
            image_url: incident.image_url,
            status: incident.status,
            user_id: incident.user_id,
            user_name: incident.user_name,
            created_at: incident.created_at,
            createdAt: new Date(incident.created_at)
          } as Incident);
        });
      }
    } catch (error) {
      console.error('Error fetching new incidents:', error);
    }
  };

  // Initial fetch
  fetchAndSubscribe();

  // Set up interval to check for new incidents every 30 seconds
  const intervalId = setInterval(fetchAndSubscribe, 30000);

  // Return function to clear interval
  return () => clearInterval(intervalId);
};
