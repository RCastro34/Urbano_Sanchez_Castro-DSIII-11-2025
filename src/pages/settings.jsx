import React from "react";
import "./settings.css";

const Settings = () => {
  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2>Configuración del Sistema</h2>
        <p>Administra los ajustes generales y preferencias del sistema.</p>
      </div>

      <div className="settings-content">
        <div className="settings-card">
          <h3>Preferencias de la cuenta</h3>
          <div className="settings-group">
            <label>Nombre de usuario</label>
            <input type="text" placeholder="Ej: Admin01" />
          </div>

          <div className="settings-group">
            <label>Correo electrónico</label>
            <input type="email" placeholder="admin@ejemplo.com" />
          </div>

          <div className="settings-group">
            <label>Idioma del sistema</label>
            <select>
              <option>Español</option>
              <option>Inglés</option>
            </select>
          </div>

          <button className="save-btn">Guardar cambios</button>
        </div>

        <div className="settings-card">
          <h3>Seguridad</h3>
          <div className="settings-group">
            <label>Contraseña actual</label>
            <input type="password" placeholder="********" />
          </div>

          <div className="settings-group">
            <label>Nueva contraseña</label>
            <input type="password" placeholder="********" />
          </div>

          <div className="settings-group">
            <label>Confirmar contraseña</label>
            <input type="password" placeholder="********" />
          </div>

          <button className="save-btn">Actualizar contraseña</button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
