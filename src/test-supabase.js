// test-supabase.js
import { createClient } from '@supabase/supabase-js';

// ✅ Reemplaza con tus datos reales desde Supabase → Settings → API
const supabaseUrl = 'https://fhwblvznvikiqrhdbxmw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZod2JsdnpudmlraXFyaGRieG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NzAyNzQsImV4cCI6MjA3NzM0NjI3NH0.kGXIQXeyJ_wKbrF12_hNXFfgx94d61i6mjW8IXUc5xQ';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  const { data, error } = await supabase.from('productos').select('*');

  if (error) {
    console.error('❌ Error en la conexión o consulta:', error.message);
  } else {
    console.log('✅ Conexión exitosa. Datos obtenidos:');
    console.log(data);
  }
}

testConnection();
