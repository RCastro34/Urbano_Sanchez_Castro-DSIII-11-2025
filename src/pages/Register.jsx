import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    contraseña: "",
    rol: "usuario",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Normalizamos nombre a minúsculas
      const nombreNormalizado = form.nombre.trim().toLowerCase();

      // Verificar si el usuario ya existe
      const { data: existente } = await supabase
        .from("usuarios")
        .select("*")
        .eq("nombre", nombreNormalizado)
        .single();

      if (existente) {
        setError("⚠️ Este nombre de usuario ya está registrado.");
        setLoading(false);
        return;
      }

      // Insertamos en Supabase
      const { error } = await supabase.from("usuarios").insert([
        {
          nombre: nombreNormalizado,
          correo: form.correo.trim(),
          contraseña: form.contraseña.trim(),
          rol: form.rol,
          estado: true,
        },
      ]);

      if (error) throw error;

      alert("✅ Registro exitoso. Ahora puedes iniciar sesión.");
      navigate("/");
    } catch (err) {
      setError("❌ Error al registrar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.icon}>📝</div>
          <h1 style={styles.title}>Crear cuenta</h1>
          <p style={styles.subtitle}>Completa tus datos para registrarte</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.formGroup}>
            <label style={styles.label}>Nombre de usuario</label>
            <input
              name="nombre"
              type="text"
              placeholder="Ejemplo: juanperez"
              value={form.nombre}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Correo electrónico</label>
            <input
              name="correo"
              type="email"
              placeholder="ejemplo@correo.com"
              value={form.correo}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Contraseña</label>
            <input
              name="contraseña"
              type="password"
              placeholder="Crea una contraseña"
              value={form.contraseña}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Rol</label>
            <select
              name="rol"
              value={form.rol}
              onChange={handleChange}
              style={styles.input}
            >
              <option value="admin">Administrador</option>
              
              <option value="admin">Vendedor</option>
              <option value="admin">Supervisor</option>
              <option value="admin">Almacenista</option>
            </select>
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Registrando..." : "Registrarme"}
          </button>

          <div style={styles.footer}>
            ¿Ya tienes cuenta?{" "}
            <a href="/" style={styles.link}>
              Inicia sesión
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

/* 🎨 Estilos */
const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #90EE90 0%, #6EE7B7 50%, #34D399 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "450px",
    background: "#ffffff",
    borderRadius: "20px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
    color: "#0b3d2e",
  },
  header: {
    background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)",
    padding: "40px",
    color: "white",
    textAlign: "center",
    borderTopLeftRadius: "20px",
    borderTopRightRadius: "20px",
  },
  icon: {
    background: "rgba(255, 255, 255, 0.2)",
    borderRadius: "16px",
    display: "inline-block",
    padding: "15px",
    marginBottom: "15px",
    fontSize: "25px",
  },
  title: { fontSize: "28px", fontWeight: "700", marginBottom: "5px" },
  subtitle: { fontSize: "14px", color: "#e6ffe6" },
  form: {
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  formGroup: { display: "flex", flexDirection: "column" },
  label: {
    fontSize: "14px",
    color: "#14532d",
    fontWeight: "600",
    marginBottom: "6px",
  },
  input: {
    padding: "14px",
    border: "1px solid #a7f3d0",
    borderRadius: "10px",
    background: "#ffffff",
    fontSize: "15px",
    outline: "none",
    color: "#111827",
  },
  button: {
    padding: "14px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
    color: "white",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
  },
  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    borderRadius: "10px",
    padding: "10px",
  },
  footer: { textAlign: "center", marginTop: "20px", color: "#065f46" },
  link: { color: "#16a34a", fontWeight: "700", textDecoration: "none" },
};

export default Register;
