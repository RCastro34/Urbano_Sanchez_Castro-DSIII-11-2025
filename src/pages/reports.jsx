import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./dashboard.css";
import "./reports.css"; // Nuevo archivo de estilos externo
import { supabase } from "../supabaseClient";

const Reports = () => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const { data: productsData, error: productsError } = await supabase
      .from("productos")
      .select("*")
      .order("nombre", { ascending: true });

    if (!productsError) setProducts(productsData);

    const { data: salesData, error: salesError } = await supabase
      .from("ventas")
      .select("*")
      .order("created_at", { ascending: false });

    if (!salesError) setSales(salesData || []);

    setLoading(false);
  };

  const getFilteredSales = () => {
    if (!dateFrom && !dateTo) return sales;

    return sales.filter((sale) => {
      const saleDate = new Date(sale.created_at);
      const from = dateFrom ? new Date(dateFrom) : null;
      const to = dateTo ? new Date(dateTo) : null;

      if (from && to) return saleDate >= from && saleDate <= to;
      if (from) return saleDate >= from;
      if (to) return saleDate <= to;
      return true;
    });
  };

  const filteredSales = getFilteredSales();

  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalProducts = products.reduce((sum, p) => sum + p.cantidad, 0);
  const lowStockProducts = products.filter((p) => p.cantidad < 10);
  const topSellingCategory = products.reduce((acc, p) => {
    acc[p.categoria] = (acc[p.categoria] || 0) + 1;
    return acc;
  }, {});
  const mostPopularCategory = Object.keys(topSellingCategory).reduce(
    (a, b) => (topSellingCategory[a] > topSellingCategory[b] ? a : b),
    ""
  );

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Sistema de inventario Resolvcom</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item">Dashboard</Link>
          <Link to="/products" className="nav-item">Productos</Link>
          <Link to="/users" className="nav-item">Usuarios</Link>
          <Link to="/sales" className="nav-item">Ventas</Link>
          <Link to="/reports" className="nav-item active">Reportes</Link>
          <Link to="/settings" className="nav-item">Configuración</Link>
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="logout-btn">Cerrar Sesión</Link>
        </div>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Reportes e Informes</h1>
            <p>Análisis detallado de inventario, ventas y estadísticas</p>
          </div>
        </header>

        {/* Filtros de Fecha */}
        <div className="date-filters">
          <h3>Filtrar por Fecha</h3>
          <div className="filters-row">
            <div className="filter-item">
              <label>Desde:</label>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="filter-item">
              <label>Hasta:</label>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <button onClick={() => { setDateFrom(""); setDateTo(""); }}>Limpiar Filtros</button>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="stats-grid">
          <div className="stat-card purple">
            <h3>Total Ventas</h3>
            <p className="stat-number">${totalSales.toFixed(2)}</p>
            <span>{filteredSales.length} transacciones</span>
          </div>

          <div className="stat-card green">
            <h3>Total en Stock</h3>
            <p className="stat-number">{totalProducts}</p>
            <span>{products.length} productos únicos</span>
          </div>

          <div className="stat-card orange">
            <h3>Stock Bajo</h3>
            <p className="stat-number">{lowStockProducts.length}</p>
            <span>Requiere reabastecimiento</span>
          </div>

          <div className="stat-card blue">
            <h3>Categoría Popular</h3>
            <p className="stat-number">{mostPopularCategory || "N/A"}</p>
            <span>Más productos</span>
          </div>
        </div>

        {/* Reportes */}
        <div className="quick-actions">
          <h2>Informes Detallados</h2>
          <div className="actions-grid">
            <div className="action-card full-width">
              <h3>Productos con Stock Bajo</h3>
              {lowStockProducts.length > 0 ? (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Stock</th>
                      <th>Precio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map((product) => (
                      <tr key={product.id}>
                        <td>{product.nombre}</td>
                        <td>{product.categoria}</td>
                        <td className="low-stock">{product.cantidad}</td>
                        <td className="price">${product.precio}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No hay productos con stock bajo</p>
              )}
            </div>

            <div className="action-card full-width">
              <h3>Historial de Ventas Recientes</h3>
              {filteredSales.length > 0 ? (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Fecha</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSales.map((sale) => (
                      <tr key={sale.id}>
                        <td>#{sale.id}</td>
                        <td>{sale.cliente || "N/A"}</td>
                        <td>{new Date(sale.created_at).toLocaleString("es-CO")}</td>
                        <td className="price">${sale.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No hay ventas registradas en este período</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;
