// migrate.js - Script to run your Supabase migrations
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // This should be your service role key

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: Missing Supabase environment variables');
  process.exit(1);
}

// Use the service role key for administrative operations
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey || supabaseAnonKey);

async function runMigration(filePath) {
  console.log(`Running migration: ${filePath}`);
  
  try {
    const sql = fs.readFileSync(filePath, 'utf8');
    
    // Note: Supabase JS client doesn't have direct SQL execution
    // For now, this is a placeholder - you'll need to run these manually in the SQL editor
    console.log(`Migration content loaded from ${filePath}`);
    console.log("Please run this migration in the Supabase SQL editor:");
    console.log("--- SQL START ---");
    console.log(sql);
    console.log("--- SQL END ---");
  } catch (error) {
    console.error(`Error reading migration file ${filePath}:`, error);
    throw error;
  }
}

async function runMigrations() {
  console.log('Starting migrations...');
  
  const migrationsDir = path.join(__dirname, 'migrations');
  const migrationFiles = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort(); // Sort to ensure proper execution order
  
  for (const file of migrationFiles) {
    const filePath = path.join(migrationsDir, file);
    await runMigration(filePath);
  }
  
  console.log('Migrations completed! Please run the above SQL in your Supabase SQL editor.');
}

// Run the migrations
runMigrations().catch(console.error);