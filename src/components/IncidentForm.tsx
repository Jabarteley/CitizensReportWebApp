// components/IncidentForm.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addIncident } from '../utils/incidentService';
import { uploadImage } from '../utils/imageUpload';
import { getCurrentUser } from '../utils/authService';

const categories = [
  'Accident',
  'Fighting',
  'Rioting',
  'Theft',
  'Vandalism',
  'Fire',
  'Medical Emergency',
  'Other'
];

const IncidentForm: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number; address: string } | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // In a real app, you would use a geocoding service to get the address
          setLocation({
            latitude,
            longitude,
            address: `Latitude: ${latitude}, Longitude: ${longitude}`
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          setError('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      
      // Preview image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      if (!location) {
        throw new Error('Location is required');
      }

      let uploadedImageUrl = '';
      if (image) {
        // Upload image to Supabase Storage
        const userResult = await getCurrentUser();
        const user = userResult.data.user;
        const userId = user?.id;
        const imagePath = `incidents/${userId}/${Date.now()}_${image.name}`;
        uploadedImageUrl = await uploadImage(image, imagePath);
      }

      const userResult = await getCurrentUser();
      const user = userResult.data.user;
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Add incident to Supabase
      const incidentId = await addIncident({
        title,
        description,
        category,
        location,
        image_url: uploadedImageUrl,
        user_id: user.id,
        user_name: user.user_metadata?.full_name || user.email || 'Anonymous'
      });

      if (!incidentId) {
        throw new Error('Failed to create incident');
      }

      setSuccess(true);
      setTitle('');
      setDescription('');
      setCategory(categories[0]);
      setImage(null);
      setImageUrl(null);
      if (imageInputRef.current) {
        imageInputRef.current.value = '';
      }
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting the incident');
      console.error('Error submitting incident:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="incident-form-container">
      <h2>Report New Incident</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">Incident reported successfully! Redirecting...</div>}
      
      <form onSubmit={handleSubmit} className="incident-form">
        <div className="form-group">
          <label htmlFor="title">Title:</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="category">Category:</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label>Location:</label>
          {location ? (
            <div className="location-info">
              <p>Lat: {location.latitude.toFixed(6)}, Lng: {location.longitude.toFixed(6)}</p>
              <p>Address: {location.address}</p>
            </div>
          ) : (
            <p>Getting your location...</p>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="image">Upload Image:</label>
          <input
            type="file"
            id="image"
            accept="image/*"
            onChange={handleImageChange}
            ref={imageInputRef}
          />
        </div>
        
        {imageUrl && (
          <div className="image-preview">
            <h3>Image Preview:</h3>
            <img src={imageUrl} alt="Preview" style={{ maxWidth: '300px', maxHeight: '300px' }} />
          </div>
        )}
        
        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? 'Submitting...' : 'Submit Incident'}
        </button>
      </form>
    </div>
  );
};

export default IncidentForm;