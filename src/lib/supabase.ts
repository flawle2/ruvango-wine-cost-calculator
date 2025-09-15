import { createClient } from '@supabase/supabase-js';


// Initialize Supabase client
// Using direct values from project configuration
const supabaseUrl = 'https://qexmaojqkvmytwhunxvs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFleG1hb2pxa3ZteXR3aHVueHZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg5ODg0OTMsImV4cCI6MjA2NDU2NDQ5M30.eUlC_l4D15bkpEa5gpn4pdc1zUE5-xrjuaLq22DP79k';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };