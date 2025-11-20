import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "./login.css";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const correoNormalizado = correo.trim().toLowerCase();

      // 🔍 Consultar usuario en Supabase por correo
      const { data, error: queryError } = await supabase
        .from("usuarios")
        .select("*")
        .eq("correo", correoNormalizado);

      console.log("🧩 Resultado Supabase:", data);

      if (queryError) {
        console.error("Error al consultar Supabase:", queryError);
        setError("⚠️ Error al consultar la base de datos.");
        return;
      }

      // Si no encontró ningún usuario
      if (!data || data.length === 0) {
        setError("❌ Usuario no encontrado");
        return;
      }

      const usuario = data[0];

      // Compara la contraseña
      if (usuario.contraseña.trim() !== password.trim()) {
        setError("❌ Contraseña incorrecta");
        return;
      }

      console.log("✅ Usuario autenticado correctamente:", usuario);

      // Redirigir al dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      setError("⚠️ Error interno: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background"></div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h1>Sistema de Inventario Resolvcom</h1>
          <p>Ingrese su correo y contraseña</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          {error && (
            <div className="error-message">
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label>Correo electrónico</label>
            <div className="input-wrapper">
              <input
                type="email"
                placeholder="Ingrese su correo"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="Ingrese su contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-login" disabled={isLoading}>
            {isLoading ? "Ingresando..." : "Iniciar Sesión"}
          </button>
        </form>

        <div className="login-footer">
          <p>
            ¿No tienes una cuenta? <a href="/register">Regístrate aquí</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
