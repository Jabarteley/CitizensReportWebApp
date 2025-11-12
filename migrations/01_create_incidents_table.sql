-- Create incidents table
CREATE TABLE IF NOT EXISTS incidents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  location JSONB NOT NULL, -- Contains latitude, longitude, and address
  image_url TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users to insert incidents
CREATE POLICY "Allow authenticated users to insert incidents" ON incidents
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Create policy for allowing users to select all incidents (for admin)  
CREATE POLICY "Allow authenticated users to select incidents" ON incidents
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Create policy for allowing users to update their own incidents
CREATE POLICY "Allow users to update their own incidents" ON incidents
  FOR UPDATE USING (auth.uid() = user_id);

-- Create policy for allowing users to delete their own incidents  
CREATE POLICY "Allow users to delete their own incidents" ON incidents
  FOR DELETE USING (auth.uid() = user_id);

-- Create policy to allow public access to approved incidents
CREATE POLICY "Allow public to view approved incidents" ON incidents
  FOR SELECT USING (status = 'approved');

-- Create a trigger to automatically update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_incidents_updated_at 
    BEFORE UPDATE ON incidents 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_category ON incidents(category);
CREATE INDEX IF NOT EXISTS idx_incidents_user_id ON incidents(user_id);
CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON incidents(created_at DESC);