import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

// Ensure these environment variables are set in your project configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://txyvjlimhzpfpvxvxozl.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR4eXZqbGltaHpwZnB2eHZ4b3psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3NTk5NTMsImV4cCI6MjA3NjMzNTk1M30.Y5met72wAPqSlqvLQJwTDDSsD3MhXgiEx82wDxvS8jg';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Use sessionStorage instead of default localStorage. 
    // This means the session is cleared when the browser tab/window is closed.
    storage: globalThis.sessionStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  }
});