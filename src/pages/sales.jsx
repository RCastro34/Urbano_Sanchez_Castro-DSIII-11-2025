import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./sales.css";
import { supabase } from "../supabaseClient";

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientName, setClientName] = useState("");

  // Cargar productos desde Supabase
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .gt("cantidad", 0)
      .order("nombre", { ascending: true });

    if (error) {
      console.error("❌ Error al cargar productos:", error);
    } else {
      setProducts(data);
    }
    setLoading(false);
  };

  // Agregar al carrito
  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      if (existingItem.cantidadVenta < product.cantidad) {
        setCart(
          cart.map((item) =>
            item.id === product.id
              ? { ...item, cantidadVenta: item.cantidadVenta + 1 }
              : item
          )
        );
      } else {
        alert("⚠️ No hay suficiente stock disponible");
      }
    } else {
      setCart([...cart, { ...product, cantidadVenta: 1 }]);
    }
  };

  // Eliminar del carrito
  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  // Actualizar cantidad en carrito
  const updateCartQuantity = (productId, newQuantity) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    if (newQuantity > product.cantidad) {
      alert("⚠️ No hay suficiente stock disponible");
      return;
    }

    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(
        cart.map((item) =>
          item.id === productId
            ? { ...item, cantidadVenta: newQuantity }
            : item
        )
      );
    }
  };

  // Calcular total
  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.precio * item.cantidadVenta, 0);
  };

  // Procesar venta
  const processSale = async () => {
    if (cart.length === 0) {
      alert("⚠️ El carrito está vacío");
      return;
    }

    if (!clientName.trim()) {
      alert("⚠️ Ingresa el nombre del cliente");
      return;
    }

    const confirmSale = window.confirm(
      `¿Confirmar venta a ${clientName} por $${calculateTotal().toFixed(2)}?`
    );
    if (!confirmSale) return;

    try {
      // 🔹 Actualizar stock de productos vendidos
      for (const item of cart) {
        const { error: updateError } = await supabase
          .from("productos")
          .update({ cantidad: item.cantidad - item.cantidadVenta })
          .eq("id", item.id);

        if (updateError) throw updateError;
      }

      // 🔹 Registrar venta en tabla "ventas"
      const venta = {
        cliente: clientName,
        productos: cart.map((p) => ({
          id: p.id,
          nombre: p.nombre,
          cantidad: p.cantidadVenta,
          precio: p.precio,
        })),
        total: calculateTotal(),
      };

      const { error: insertError } = await supabase
        .from("ventas")
        .insert([{ ...venta }]);

      if (insertError) throw insertError;

      alert("✅ Venta registrada exitosamente");

      // Limpiar carrito y recargar productos
      setCart([]);
      setClientName("");
      fetchProducts();
    } catch (error) {
      console.error("❌ Error al procesar venta:", error);
      alert("Ocurrió un error al procesar la venta.");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Sistema de Inventario Resolvcom</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item">Dashboard</Link>
          <Link to="/products" className="nav-item">Productos</Link>
          <Link to="/users" className="nav-item">Usuarios</Link>
          <Link to="/sales" className="nav-item active">Ventas</Link>
          <Link to="/reports" className="nav-item">Reportes</Link>
          <Link to="/settings" className="nav-item">Configuración</Link>
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="logout-btn">
            <span>Cerrar Sesión</span>
          </Link>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Punto de Venta</h1>
            <p>Registra ventas y gestiona el inventario en tiempo real</p>
          </div>
        </header>

        <div className="quick-actions">
          <div className="actions-grid" style={{ gridTemplateColumns: "2fr 1fr", gap: "25px" }}>
            
            {/* 🔹 Lista de productos */}
            <div className="action-card" style={{ padding: "25px" }}>
              <h3>Productos Disponibles</h3>
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "100%", padding: "12px", marginBottom: "20px" }}
              />

              <div style={{ maxHeight: "500px", overflowY: "auto" }}>
                {loading ? (
                  <p>Cargando productos...</p>
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => addToCart(product)}
                      style={{
                        padding: "12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        marginBottom: "8px",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <h4>{product.nombre}</h4>
                        <p>{product.categoria} • Stock: {product.cantidad}</p>
                        <strong>${product.precio}</strong>
                      </div>
                      <button style={{
                        background: "#10b981",
                        color: "white",
                        border: "none",
                        borderRadius: "50%",
                        width: "30px",
                        height: "30px",
                      }}>+</button>
                    </div>
                  ))
                ) : (
                  <p>No se encontraron productos</p>
                )}
              </div>
            </div>

            {/* 🔹 Carrito */}
            <div className="action-card" style={{ padding: "25px" }}>
              <h3>Carrito</h3>

              <input
                type="text"
                placeholder="Nombre del cliente"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                style={{ width: "100%", padding: "12px", marginBottom: "20px" }}
              />

              {cart.length > 0 ? (
                <>
                  {cart.map((item) => (
                    <div key={item.id} style={{ marginBottom: "10px" }}>
                      <strong>{item.nombre}</strong> (${item.precio})
                      <div>
                        <button onClick={() => updateCartQuantity(item.id, item.cantidadVenta - 1)}>-</button>
                        <span>{item.cantidadVenta}</span>
                        <button onClick={() => updateCartQuantity(item.id, item.cantidadVenta + 1)}>+</button>
                        <button onClick={() => removeFromCart(item.id)}>🗑️</button>
                      </div>
                    </div>
                  ))}

                  <h3>Total: ${calculateTotal().toFixed(2)}</h3>

                  <button onClick={processSale} style={{ background: "#10b981", color: "white", padding: "10px", width: "100%" }}>
                    💳 Procesar Venta
                  </button>
                  <button onClick={() => setCart([])} style={{ marginTop: "10px", width: "100%" }}>
                    🗑️ Vaciar Carrito
                  </button>
                </>
              ) : (
                <p>El carrito está vacío</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Sales;
