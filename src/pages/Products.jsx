import React, { useState, useEffect } from "react";
import "./products.css";
import { supabase } from "../supabaseClient";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newProduct, setNewProduct] = useState({
    id: null,
    nombre: "",
    categoria: "",
    cantidad: "",
    precio: "",
    unidad: "",
  });

  // 🔹 Unidades por categoría
  const unidadesPorCategoria = {
    Granos: "lb",
    Aceites: "litros",
    Lácteos: "unidades",
    Bebidas: "litros",
    Aseo: "unidades",
    Enlatados: "unidades",
    Panadería: "unidades",
  };

  const categorias = [
    "Granos",
    "Aceites",
    "Lácteos",
    "Bebidas",
    "Aseo",
    "Enlatados",
    "Panadería",
  ];

  // 🔹 Cargar productos desde Supabase al iniciar
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("❌ Error al cargar productos:", error);
    } else {
      setProducts(data);
    }
    setLoading(false);
  };

  // 🔹 Abrir modal vacío para agregar
  const handleAdd = () => {
    setNewProduct({
      id: null,
      nombre: "",
      categoria: "",
      cantidad: "",
      precio: "",
      unidad: "",
    });
    setShowModal(true);
  };

  // 🔹 Editar producto existente
  const handleEdit = (product) => {
    setNewProduct(product);
    setShowModal(true);
  };

  // 🔹 Guardar (insertar o actualizar)
  const handleSave = async () => {
    const { id, nombre, categoria, cantidad, precio, unidad } = newProduct;

    if (!nombre || !categoria || !cantidad || !precio) {
      alert("Por favor completa todos los campos");
      return;
    }

    if (id) {
      // 🔸 Actualizar producto
      const { error } = await supabase
        .from("productos")
        .update({ nombre, categoria, cantidad, precio, unidad })
        .eq("id", id);

      if (error) {
        console.error("❌ Error al actualizar producto:", error.message);
      } else {
        console.log("✅ Producto actualizado correctamente");
      }
    } else {
      // 🔸 Insertar nuevo producto
      const { data, error } = await supabase
        .from("productos")
        .insert([{ nombre, categoria, cantidad, precio, unidad }])
        .select();

      if (error) {
        console.error("❌ Error al insertar producto:", error.message);
      } else {
        console.log("✅ Producto insertado correctamente:", data);
      }
    }

    setShowModal(false);
    fetchProducts();
  };

  // 🔹 Eliminar producto
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "¿Seguro que deseas eliminar este producto?"
    );
    if (confirmDelete) {
      const { error } = await supabase.from("productos").delete().eq("id", id);
      if (error) console.error("❌ Error al eliminar producto:", error.message);
      fetchProducts();
    }
  };

  // 🔹 Disminuir cantidad
  const handleDecrease = async (id, cantidadActual) => {
    try {
      const nuevaCantidad = cantidadActual - 1;
      if (nuevaCantidad < 0) {
        alert("⚠️ La cantidad no puede ser menor que 0");
        return;
      }

      const { error } = await supabase
        .from("productos")
        .update({ cantidad: nuevaCantidad })
        .eq("id", id);

      if (error) throw error;

      setProducts(
        products.map((p) =>
          p.id === id ? { ...p, cantidad: nuevaCantidad } : p
        )
      );
    } catch (error) {
      console.error("❌ Error al disminuir cantidad:", error.message);
    }
  };

  return (
    <div className="products-container" translate="no">
      <div className="products-header">
        <h2 translate="no">Gestión de Productos</h2>
        <button className="add-btn" translate="no" onClick={handleAdd}>
          + Agregar Producto
        </button>
      </div>

      <div className="table-box">
        {loading ? (
          <p
            translate="no"
            style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}
          >
            Cargando productos...
          </p>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Cantidad</th>
                <th>Unidad</th>
                <th>Precio</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {products.length > 0 ? (
                products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td>{p.cantidad}</td>
                    <td>{p.unidad}</td>
                    <td>${p.precio}</td>

                    <td>
                      <button
                        className="btn-icon decrease"
                        translate="no"
                        onClick={() => handleDecrease(p.id, p.cantidad)}
                        title="Disminuir cantidad"
                      >
                        ➖
                      </button>

                      <button
                        className="btn-icon edit"
                        translate="no"
                        onClick={() => handleEdit(p)}
                        title="Editar producto"
                      >
                        ✏️
                      </button>

                      <button
                        className="btn-icon delete"
                        translate="no"
                        onClick={() => handleDelete(p.id)}
                        title="Eliminar producto"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty" translate="no">
                    No hay productos registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 translate="no">
              {newProduct.id ? "Editar Producto" : "Agregar Nuevo Producto"}
            </h3>

            <div className="modal-body">
              <div className="form-group">
                <label>Nombre:</label>
                <input
                  type="text"
                  placeholder="Ej: Arroz Diana"
                  value={newProduct.nombre}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, nombre: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Categoría:</label>
                <select
                  value={newProduct.categoria}
                  onChange={(e) => {
                    const categoriaSeleccionada = e.target.value;

                    setNewProduct({
                      ...newProduct,
                      categoria: categoriaSeleccionada,
                      unidad: unidadesPorCategoria[categoriaSeleccionada] || "",
                    });
                  }}
                >
                  <option value="">Selecciona una categoría</option>
                  {categorias.map((cat, index) => (
                    <option key={index} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>
                  Cantidad {newProduct.unidad ? `(${newProduct.unidad})` : ""}:
                </label>

                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={newProduct.cantidad}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, cantidad: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Precio:</label>
                <input
                  type="number"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  value={newProduct.precio}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, precio: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Unidad:</label>
                <input
                  type="text"
                  value={newProduct.unidad}
                  readOnly
                  style={{ background: "#e5e7eb", color: "#374151" }}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="cancel-btn"
                translate="no"
                onClick={() => setShowModal(false)}
              >
                Cancelar
              </button>
              <button className="save-btn" translate="no" onClick={handleSave}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
