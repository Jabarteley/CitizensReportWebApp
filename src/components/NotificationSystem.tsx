// components/NotificationSystem.tsx
import React, { useEffect, useState } from 'react';
import { subscribeToNewIncidents } from '../utils/incidentService';
import type { Incident } from '../utils/types';

interface NotificationSystemProps {
  user: any; // The authenticated user object
}

const NotificationSystem: React.FC<NotificationSystemProps> = ({ user }) => {
  const [notifications, setNotifications] = useState<Incident[]>([]);

  useEffect(() => {
    // Request notification permission
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Subscribe to new incidents
    const unsubscribe = subscribeToNewIncidents((newIncident) => {
      // Add to notifications
      setNotifications(prev => [newIncident, ...prev.slice(0, 4)]); // Keep only the last 5 notifications
      
      // Show browser notification if permission is granted
      if (Notification.permission === 'granted') {
        new Notification('New Incident Reported', {
          body: `${newIncident.title} - ${newIncident.category}`,
          icon: '/favicon.ico'
        });
      }
    });

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, []);

  const closeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="notification-container">
      <div className="notification-list">
        {notifications.map((incident) => (
          <div key={incident.id} className="notification-item">
            <div className="notification-content">
              <h4>New Incident: {incident.title}</h4>
              <p>{incident.category} - {incident.location.address}</p>
              <small>{new Date(incident.created_at).toLocaleString()}</small>
            </div>
            <button 
              className="close-btn" 
              onClick={() => closeNotification(incident.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationSystem;