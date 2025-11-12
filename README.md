# Citizens Reporting Solution

A comprehensive web application that allows citizens to report incidents such as accidents, fights, riots, and other events to authorities. The app enables real-time reporting and tracking of incidents with location data, images, and categorization.

## Features

### User Features
- **User Authentication**: Secure login and registration system
- **Incident Reporting**: Submit incidents with title, description, category, location, and images
- **Geolocation**: Automatic capture of incident location (latitude, longitude, and address)
- **Image Upload**: Upload photos of incidents with Firebase Storage integration
- **Category Filtering**: Browse incidents by category (Accident, Fighting, Rioting, etc.)
- **Personal Dashboard**: View and track your own submitted incidents
- **Real-time Updates**: Automatic updates when new incidents are approved
- **Notifications**: Get notified when new incidents are posted

### Admin Features
- **Admin Dashboard**: Dedicated interface for administrators
- **Incident Approval**: Review and approve/reject submitted incidents
- **Status Management**: Update incident status (pending, approved, rejected)

### Technical Features
- **Responsive Design**: Works seamlessly across desktop, tablet, and mobile devices
- **Real-time Database**: Live updates using Supabase real-time functionality
- **Secure Authentication**: Protected routes and user-specific content
- **Modern UI/UX**: Clean, intuitive interface designed with user experience in mind

## Technologies Used

- **Frontend**: React, TypeScript, Vite
- **Backend**: Supabase (Authentication, Database, Storage)
- **Routing**: React Router
- **Styling**: CSS with responsive design
- **Geolocation**: HTML5 Geolocation API

## Setup Instructions

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd citizens-reporting-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to the URL shown in the terminal

## Database Schema

The application uses a PostgreSQL database with the following table:

```sql
CREATE TABLE incidents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  location JSONB, -- for storing latitude, longitude, address
  image_url TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  user_id UUID REFERENCES auth.users(id),
  user_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Admin Access

To access the admin dashboard, register with the email `admin@citizenreport.com`.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.