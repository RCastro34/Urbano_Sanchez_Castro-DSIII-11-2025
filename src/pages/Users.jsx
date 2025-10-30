import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import './users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [newUser, setNewUser] = useState({
    nombre: '',
    email: '',
    rol: 'Vendedor',
    estado: 'Activo',
    genero: 'masculino',
  });

  // 🧠 Obtener usuarios de Supabase
  useEffect(() => {
    const fetchUsers = async () => {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('❌ Error al obtener usuarios:', error);
      } else {
        console.log('✅ Usuarios cargados:', data);
        const usersFormatted = data.map(u => ({
          id: u.id,
          nombre: u.nombre,
          email: u.correo,
          rol: u.rol,
          estado: u.estado ? 'Activo' : 'Inactivo',
          genero: u.genero || 'masculino',
        }));
        setUsers(usersFormatted);
      }
    };

    fetchUsers();
  }, []);

  // 🧩 Agregar o editar usuario
  const handleAddUser = async () => {
    if (newUser.nombre && newUser.email) {
      if (editingUser) {
        // 🔹 Editar usuario existente
        const { error } = await supabase
          .from('usuarios')
          .update({
            nombre: newUser.nombre,
            correo: newUser.email,
            rol: newUser.rol,
            estado: newUser.estado === 'Activo',
          })
          .eq('id', editingUser.id);

        if (error) {
          console.error('❌ Error al actualizar usuario:', error);
        } else {
          alert('Usuario actualizado correctamente');
          setUsers(users.map(u =>
            u.id === editingUser.id
              ? { ...u, ...newUser }
              : u
          ));
        }
      } else {
        // 🔹 Agregar nuevo usuario
        const { data, error } = await supabase
          .from('usuarios')
          .insert([
            {
              nombre: newUser.nombre,
              correo: newUser.email,
              rol: newUser.rol,
              estado: newUser.estado === 'Activo',
            },
          ])
          .select();

        if (error) {
          console.error('❌ Error al insertar usuario:', error);
        } else {
          console.log('✅ Usuario agregado:', data[0]);
          setUsers([...users, {
            id: data[0].id,
            nombre: data[0].nombre,
            email: data[0].correo,
            rol: data[0].rol,
            estado: data[0].estado ? 'Activo' : 'Inactivo',
            genero: newUser.genero,
          }]);
          alert('Usuario agregado correctamente');
        }
      }

      setNewUser({ nombre: '', email: '', rol: 'Vendedor', estado: 'Activo', genero: 'masculino' });
      setShowModal(false);
      setEditingUser(null);
    }
  };

  // 🧩 Editar usuario
  const handleEditUser = (user) => {
    setEditingUser(user);
    setNewUser({
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      estado: user.estado,
      genero: user.genero,
    });
    setShowModal(true);
  };

  // 🧩 Eliminar usuario
  const handleDeleteUser = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este usuario?')) {
      const { error } = await supabase.from('usuarios').delete().eq('id', id);
      if (error) {
        console.error('❌ Error al eliminar usuario:', error);
      } else {
        setUsers(users.filter(u => u.id !== id));
        alert('Usuario eliminado correctamente');
      }
    }
  };

  // 🧩 Cambiar estado Activo/Inactivo
  const handleToggleStatus = async (id) => {
    const user = users.find(u => u.id === id);
    const nuevoEstado = user.estado === 'Activo' ? false : true;

    const { error } = await supabase
      .from('usuarios')
      .update({ estado: nuevoEstado })
      .eq('id', id);

    if (error) {
      console.error('❌ Error al actualizar estado:', error);
    } else {
      setUsers(users.map(u =>
        u.id === id ? { ...u, estado: nuevoEstado ? 'Activo' : 'Inactivo' } : u
      ));
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setNewUser({ nombre: '', email: '', rol: 'Vendedor', estado: 'Activo', genero: 'masculino' });
  };

  // 🧩 Filtro de búsqueda
  const filteredUsers = users.filter(u =>
    u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.rol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="users-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Inventario Pro</span>
          </div>
          <div className="sidebar-footer">
            <Link to="/" className="logout-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Cerrar Sesión</span>
            </Link>
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item">Dashboard</Link>
          <Link to="/products" className="nav-item">Productos</Link>
          <Link to="/users" className="nav-item active">Usuarios</Link>
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="main-content">
        <div className="users-header">
          <div>
            <h1>Gestión de Usuarios</h1>
            <p>Administre usuarios y permisos del sistema</p>
          </div>
          <button className="btn-add" onClick={() => setShowModal(true)}>
            Agregar Usuario
          </button>
        </div>

        {/* Tabla de usuarios */}
        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td>{u.nombre}</td>
                    <td>{u.email}</td>
                    <td>{u.rol}</td>
                    <td>
                      <button
                        className={`badge-status ${u.estado.toLowerCase()}`}
                        onClick={() => handleToggleStatus(u.id)}
                      >
                        {u.estado}
                      </button>
                    </td>
                    <td>
                      <button onClick={() => handleEditUser(u)}>Editar</button>
                      <button onClick={() => handleDeleteUser(u.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="6">No hay usuarios</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Editar Usuario' : 'Agregar Nuevo Usuario'}</h2>
              <button className="btn-close" onClick={handleCloseModal}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  placeholder="Ej: Pedro Ramírez"
                  value={newUser.nombre}
                  onChange={(e) => setNewUser({ ...newUser, nombre: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Rol</label>
                <select
                  value={newUser.rol}
                  onChange={(e) => setNewUser({ ...newUser, rol: e.target.value })}
                >
                  <option value="Administrador">Administrador</option>
                  <option value="Vendedor">Vendedor</option>
                  <option value="Almacenista">Almacenista</option>
                  <option value="Supervisor">Supervisor</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={handleCloseModal}>Cancelar</button>
              <button className="btn-save" onClick={handleAddUser}>
                {editingUser ? 'Guardar Cambios' : 'Guardar Usuario'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
