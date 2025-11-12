// components/AdminPage.tsx
import React, { useState, useEffect } from 'react';
import type { Incident } from '../utils/types';
import { 
  getAllIncidentsAdmin, 
  approveIncident, 
  rejectIncident 
} from '../utils/incidentService';

const AdminPage: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        const adminIncidents = await getAllIncidentsAdmin();
        setIncidents(adminIncidents);
      } catch (err: any) {
        setError(err.error_description || 'Failed to fetch incidents');
        console.error('Error fetching incidents:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  const handleApprove = async (incidentId: string) => {
    try {
      await approveIncident(incidentId);
      // Update local state to reflect the change
      setIncidents(incidents.map(incident => 
        incident.id === incidentId ? { ...incident, status: 'approved' } : incident
      ));
    } catch (err) {
      setError('Failed to approve incident');
      console.error('Error approving incident:', err);
    }
  };

  const handleReject = async (incidentId: string) => {
    try {
      await rejectIncident(incidentId);
      // Update local state to reflect the change
      setIncidents(incidents.map(incident => 
        incident.id === incidentId ? { ...incident, status: 'rejected' } : incident
      ));
    } catch (err) {
      setError('Failed to reject incident');
      console.error('Error rejecting incident:', err);
    }
  };

  if (loading) return <div className="loading">Loading incidents...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="admin-page-container">
      <h2>Admin Dashboard - Incident Approval</h2>
      <p>Review and approve/reject submitted incidents</p>
      
      {incidents.length === 0 ? (
        <p>No incidents to review.</p>
      ) : (
        <div className="incident-approval-list">
          {incidents.map((incident) => (
            <div key={incident.id} className="incident-approval-card">
              <div className="incident-content">
                <h3>{incident.title}</h3>
                <p className="incident-category">{incident.category}</p>
                <p className="incident-description">{incident.description}</p>
                
                <div className="incident-location">
                  <p><strong>Location:</strong> {incident.location.address}</p>
                </div>
                
                <div className="incident-user">
                  <p><strong>Reported by:</strong> {incident.userName}</p>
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
                
                {incident.imageUrl && (
                  <div className="incident-image">
                    <img src={incident.imageUrl} alt={incident.title} />
                  </div>
                )}
              </div>
              
              <div className="approval-actions">
                {incident.status === 'pending' ? (
                  <>
                    <button 
                      className="approve-btn" 
                      onClick={() => handleApprove(incident.id)}
                    >
                      Approve
                    </button>
                    <button 
                      className="reject-btn" 
                      onClick={() => handleReject(incident.id)}
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  <p>Incident already {incident.status}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPage;