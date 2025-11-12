// components/IncidentList.tsx
import React, { useState, useEffect } from 'react';
import type { Incident } from '../utils/types';
import { getAllIncidents } from '../utils/incidentService';

interface IncidentListProps {
  category?: string;
}

const IncidentList: React.FC<IncidentListProps> = ({ category }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        let fetchedIncidents: Incident[];
        
        if (category) {
          const { getIncidentsByCategory } = await import('../utils/incidentService');
          fetchedIncidents = await getIncidentsByCategory(category);
        } else {
          fetchedIncidents = await getAllIncidents();
        }
        
        setIncidents(fetchedIncidents);
      } catch (err: any) {
        setError(err.error_description || 'Failed to fetch incidents');
        console.error('Error fetching incidents:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, [category]);

  if (loading) return <div className="loading">Loading incidents...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="incident-list-container">
      <h2>{category ? `${category} Incidents` : 'All Incidents'}</h2>
      {incidents.length === 0 ? (
        <p>No incidents reported yet.</p>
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
              
              <div className="incident-user">
                <p><strong>Reported by:</strong> {incident.user_name}</p>
              </div>
              
              <div className="incident-date">
                <p><strong>Date:</strong> {new Date(incident.created_at).toLocaleString()}</p>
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

export default IncidentList;