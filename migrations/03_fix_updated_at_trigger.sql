-- Fix the trigger function for updated_at column assignment
-- This fixes the issue where UPDATE operations failed due to incorrect assignment operator

-- Recreate the function with correct assignment operator
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- The trigger should already exist from the first migration, but recreate it to ensure it uses the fixed function
DROP TRIGGER IF EXISTS update_incidents_updated_at ON incidents;

CREATE TRIGGER update_incidents_updated_at 
    BEFORE UPDATE ON incidents 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();