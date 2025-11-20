import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";   // 🆕 Página de registro
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Users from "./pages/Users";
import Sales from "./pages/Sales";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        {/* 🏠 Página de inicio: Login */}
        <Route path="/" element={<Login />} />

        {/* 🧾 Página de registro */}
        <Route path="/register" element={<Register />} />

        {/* 🌐 Páginas internas del sistema */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/users" element={<Users />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />

        {/* ⚠️ Ruta no encontrada */}
        <Route path="*" element={<h1 style={{ textAlign: "center" }}>404 - Página no encontrada</h1>} />
      </Routes>
    </Router>
  );
}

export default App;
