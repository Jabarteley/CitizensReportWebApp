// components/UserDashboard.tsx
import React, { useState, useEffect } from 'react';
import type { Incident } from '../utils/types';
import { getUserIncidents } from '../utils/incidentService';
import { getCurrentUser } from '../utils/authService';

const UserDashboard: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserIncidents = async () => {
      try {
        setLoading(true);
        const userResult = await getCurrentUser();
        const user = userResult.data.user;
        if (!user) {
          throw new Error('User not authenticated');
        }
        
        const userIncidents = await getUserIncidents(user.id);
        setIncidents(userIncidents);
      } catch (err: any) {
        setError(err.error_description || 'Failed to fetch your incidents');
        console.error('Error fetching user incidents:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserIncidents();
  }, []);

  if (loading) return <div className="loading">Loading your incidents...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="user-dashboard-container">
      <h2>Your Reported Incidents</h2>
      
      {incidents.length === 0 ? (
        <p>You haven't reported any incidents yet.</p>
      ) : (
        <div className="incident-grid">
          {incidents.map((incident) => (
            <div key={incident.id} className="incident-card">
              <h3>{incident.title}</h3>
              <p className="incident-category">{incident.category}</p>
              <p className="incident-description">{incident.description}</p>
              
              <div className="incident-location">
                <p><strong>Location:</strong> {incident.location.address}</p>
              </div>
              
              <div className="incident-date">
                <p><strong>Date:</strong> {new Date(incident.created_at).toLocaleString()}</p>
              </div>
              
              <div className="incident-status">
                <p><strong>Status:</strong> 
                  <span className={`status-badge ${incident.status}`}>
                    {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                  </span>
                </p>
              </div>
              
              {incident.image_url && (
                <div className="incident-image">
                  <img src={incident.image_url} alt={incident.title} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;