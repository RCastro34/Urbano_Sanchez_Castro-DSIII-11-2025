import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Testconexion() {
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase.from('producto').select('*');
      if (error) {
        console.error('❌ Error al consultar:', error);
        setError(error.message);
      } else {
        console.log('✅ Datos obtenidos:', data);
        setProductos(data);
      }
    }

    fetchData();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h2>🔗 Prueba de conexión con Supabase</h2>

      {error ? (
        <p style={{ color: 'red' }}>Error: {error}</p>
      ) : productos.length > 0 ? (
        <ul>
          {productos.map((p) => (
            <li key={p.id}>{p.nombre}</li>
          ))}
        </ul>
      ) : (
        <p>Cargando o sin datos...</p>
      )}
    </div>
  );
}