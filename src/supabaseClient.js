import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://fhwblvznvikiqrhdbxmw.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZod2JsdnpudmlraXFyaGRieG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NzAyNzQsImV4cCI6MjA3NzM0NjI3NH0.kGXIQXeyJ_wKbrF12_hNXFfgx94d61i6mjW8IXUc5xQ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,       // 🔥 Mantiene la sesión guardada
    autoRefreshToken: true,     // 🔥 Renueva automáticamente
    detectSessionInUrl: true,   // 🔥 Necesario en React
  },
});
