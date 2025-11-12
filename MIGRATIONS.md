# Supabase Migrations

This guide explains how to run the database migrations for your Citizens Reporting App.

## Prerequisites

1. Access to your Supabase dashboard
2. Service role key (for administrative operations)

## Steps

1. **Get your Service Role Key** (needed for administrative operations):
   - Go to your Supabase Dashboard
   - Navigate to Project Settings → API
   - Copy the "Service Role Key"

2. **Add the Service Role Key to your environment**:
   Add this to your `.env` file:
   ```
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ```

3. **Run the migrations**:

   ### Option 1: Using the SQL Editor (Recommended)
   - Go to your Supabase Dashboard
   - Navigate to Database → SQL Editor
   - Copy the content from `migrations/01_create_incidents_table.sql` and run it
   - Then copy the content from `migrations/02_create_storage_policies.sql` and run it

   ### Option 2: Using Supabase CLI (if you have it installed)
   ```bash
   npx supabase db remote commit
   npx supabase db push
   ```

4. **Verify the setup**:
   - Check that the `incidents` table exists with the correct columns
   - Verify that the storage bucket `incident-images` exists
   - Confirm that the RLS policies are applied correctly

## Migration Files

- `01_create_incidents_table.sql`: Creates the incidents table with proper RLS policies
- `02_create_storage_policies.sql`: Sets up storage policies for image uploads

## Troubleshooting

If you encounter issues:
- Make sure you're using the Service Role Key for administrative operations
- Verify that your RLS policies are correctly configured
- Check that your Supabase authentication is properly set up

## Note about Service Role Key

⚠️ **Security Warning**: The Service Role Key has full access to your database. Never expose it in client-side code or public repositories.