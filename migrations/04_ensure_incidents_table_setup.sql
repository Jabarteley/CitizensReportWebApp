-- Migration to ensure incidents table has all required columns and triggers
-- This migration handles cases where the table was created without proper columns or triggers

-- Add updated_at column if it doesn't exist
ALTER TABLE incidents ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Ensure the update_updated_at_column function exists with correct syntax
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Ensure the trigger exists and is properly configured
DO $$
BEGIN
    -- Drop the trigger if it exists
    DROP TRIGGER IF EXISTS update_incidents_updated_at ON incidents;
    
    -- Create the trigger
    CREATE TRIGGER update_incidents_updated_at 
        BEFORE UPDATE ON incidents 
        FOR EACH ROW 
        EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN undefined_table THEN
        -- If the table doesn't exist, skip trigger creation
        RAISE NOTICE 'Table incidents does not exist, skipping trigger creation';
END $$;

-- Verify RLS is enabled for the incidents table
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

-- Make sure policies exist for the incidents table
-- Insert policy
DO $$
BEGIN
    CREATE POLICY "Allow authenticated users to insert incidents" ON incidents
      FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
EXCEPTION
    WHEN duplicate_object THEN
        -- Policy already exists, do nothing
        RAISE NOTICE 'Insert policy already exists';
END $$;

-- Select policy for authenticated users
DO $$
BEGIN
    CREATE POLICY "Allow authenticated users to select incidents" ON incidents
      FOR SELECT USING (auth.uid() IS NOT NULL);
EXCEPTION
    WHEN duplicate_object THEN
        -- Policy already exists, do nothing
        RAISE NOTICE 'Select policy for authenticated users already exists';
END $$;

-- Update policy for own incidents
DO $$
BEGIN
    CREATE POLICY "Allow users to update their own incidents" ON incidents
      FOR UPDATE USING (auth.uid() = user_id);
EXCEPTION
    WHEN duplicate_object THEN
        -- Policy already exists, do nothing
        RAISE NOTICE 'Update policy for own incidents already exists';
END $$;

-- Delete policy for own incidents
DO $$
BEGIN
    CREATE POLICY "Allow users to delete their own incidents" ON incidents
      FOR DELETE USING (auth.uid() = user_id);
EXCEPTION
    WHEN duplicate_object THEN
        -- Policy already exists, do nothing
        RAISE NOTICE 'Delete policy for own incidents already exists';
END $$;

-- Select policy for public approved incidents
DO $$
BEGIN
    CREATE POLICY "Allow public to view approved incidents" ON incidents
      FOR SELECT USING (status = 'approved');
EXCEPTION
    WHEN duplicate_object THEN
        -- Policy already exists, do nothing
        RAISE NOTICE 'Select policy for approved incidents already exists';
END $$;