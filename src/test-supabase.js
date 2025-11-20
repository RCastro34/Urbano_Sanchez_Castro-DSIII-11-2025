// supabase.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fhwblvznvikiqrhdbxmw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZod2JsdnpudmlraXFyaGRieG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NzAyNzQsImV4cCI6MjA3NzM0NjI3NH0.kGXIQXeyJ_wKbrF12_hNXFfgx94d61i6mjW8IXUc5xQ';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,       // 🔥 Mantiene la sesión activa
    autoRefreshToken: true,     // 🔥 Renueva token automáticamente
    detectSessionInUrl: true,   // 🔥 Necesario para SPA (React)
  },
});
