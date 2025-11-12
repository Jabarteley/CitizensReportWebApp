import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { getCurrentUser, onAuthStateChange } from './utils/authService';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './components/Login';
import IncidentForm from './components/IncidentForm';
import IncidentList from './components/IncidentList';
import CategoryFilter from './components/CategoryFilter';
import AdminPage from './components/AdminPage';
import UserDashboard from './components/UserDashboard';
import NotificationSystem from './components/NotificationSystem';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial user state
    getCurrentUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    // Set up auth state listener
    const listener = onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    // Cleanup function
    return () => {
      if (listener) {
        listener.unsubscribe();
      }
    };
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="App">
      <Navbar user={user} />
      {user && <NotificationSystem user={user} />}
      <div className="container">
        <Routes>
          <Route path="/" element={
            <>
              <CategoryFilter />
              <IncidentList />
            </>
          } />
          <Route path="/category/:category" element={
            <>
              <CategoryFilter />
              <IncidentList />
            </>
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/report" element={
            <ProtectedRoute user={user}>
              <IncidentForm />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute user={user}>
              <UserDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute user={user}>
              <AdminPage />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </div>
  );
}

export default App;